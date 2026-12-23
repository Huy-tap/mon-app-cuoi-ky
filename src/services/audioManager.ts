import { useEffect, useState } from 'react';
import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
  type AudioStatus,
} from 'expo-audio';
import { EXHIBIT_AUDIOS } from '../data/exhibitAudios';
import {
  loadAppSettings,
  saveAppSettings,
  type AudioSpeedOption,
} from '../db';
import { type Exhibit } from '../types/museum';

export interface AudioPlayerSnapshot {
  exhibit: Exhibit | null;
  isPlaying: boolean;
  isLoading: boolean;
  currentTimeSec: number;
  durationSec: number;
  playbackRate: AudioSpeedOption;
  error: string | null;
}

type Listener = (snapshot: AudioPlayerSnapshot) => void;

/**
 * Single Audio Manager (NFR05):
 * Guarantees ONLY ONE expo-audio AudioPlayer instance exists app-wide.
 * Switching to Exhibit B immediately stops and replaces Exhibit A's audio.
 */
class SingleAudioManager {
  private player: AudioPlayer | null = null;
  private audioModeReady = false;
  private listeners = new Set<Listener>();
  private state: AudioPlayerSnapshot = {
    exhibit: null,
    isPlaying: false,
    isLoading: false,
    currentTimeSec: 0,
    durationSec: 0,
    playbackRate: 1,
    error: null,
  };

  constructor() {
    // Hydrate saved speed preference asynchronously from SQLite
    loadAppSettings()
      .then((prefs) => {
        if (prefs.audioSpeed !== this.state.playbackRate) {
          this.setState({ playbackRate: prefs.audioSpeed });
        }
      })
      .catch(() => {});
  }

  getSnapshot(): AudioPlayerSnapshot {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setState(patch: Partial<AudioPlayerSnapshot>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn(this.state));
  }

  private async ensureAudioMode() {
    if (this.audioModeReady) return;
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: false,
      });
      this.audioModeReady = true;
    } catch (err) {
      console.warn('[AudioManager] setAudioModeAsync error:', err);
    }
  }

  private ensurePlayer(): AudioPlayer {
    if (this.player) return this.player;

    const player = createAudioPlayer(null, { updateInterval: 200 });
    player.shouldCorrectPitch = true;

    player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      const duration =
        status.duration && status.duration > 0
          ? status.duration
          : this.state.exhibit?.audioDurationSec ?? this.state.durationSec;

      if (status.didJustFinish) {
        this.setState({
          isPlaying: false,
          isLoading: false,
          currentTimeSec: duration,
          durationSec: duration,
        });
        return;
      }

      this.setState({
        isPlaying: status.playing,
        isLoading: !status.isLoaded && status.isBuffering,
        currentTimeSec: status.currentTime ?? this.state.currentTimeSec,
        durationSec: duration,
        error: status.error ?? null,
      });
    });

    this.player = player;
    return player;
  }

  /**
   * Loads & plays an exhibit narration. Immediately stops any previous exhibit audio.
   */
  async playExhibit(exhibit: Exhibit): Promise<void> {
    await this.ensureAudioMode();
    const player = this.ensurePlayer();

    // Sync latest saved speed from SQLite before playing
    let rate = this.state.playbackRate;
    try {
      const prefs = await loadAppSettings();
      rate = prefs.audioSpeed;
    } catch {
      // Keep current rate
    }

    // Same exhibit already loaded -> resume or replay from 0 if finished
    if (this.state.exhibit?.code === exhibit.code) {
      const dur = this.state.durationSec || exhibit.audioDurationSec;
      if (this.state.currentTimeSec >= dur - 0.35) {
        await player.seekTo(0).catch(() => {});
        this.setState({ currentTimeSec: 0 });
      }
      try {
        player.setPlaybackRate(rate);
      } catch {
        // Safe fallback
      }
      player.play();
      this.setState({ isPlaying: true, playbackRate: rate, error: null });
      return;
    }

    // Different exhibit -> strictly stop & replace previous audio (Single Audio Manager)
    const source = EXHIBIT_AUDIOS[exhibit.audioKey];
    if (!source) {
      this.setState({
        exhibit,
        isPlaying: false,
        isLoading: false,
        currentTimeSec: 0,
        durationSec: exhibit.audioDurationSec,
        error: `Không tìm thấy tệp âm thanh ${exhibit.audioKey}`,
      });
      return;
    }

    try {
      player.pause();
      this.setState({
        exhibit,
        isPlaying: true,
        isLoading: true,
        currentTimeSec: 0,
        durationSec: exhibit.audioDurationSec,
        playbackRate: rate,
        error: null,
      });
      player.replace(source);
      try {
        player.setPlaybackRate(rate);
      } catch {
        // Apply after load if needed
      }
      player.play();
    } catch (err) {
      console.warn('[AudioManager] playExhibit error:', err);
      this.setState({
        isPlaying: false,
        isLoading: false,
        error: 'Không thể phát tệp thuyết minh ngoại tuyến.',
      });
    }
  }

  async togglePlayPause(exhibit?: Exhibit): Promise<void> {
    if (exhibit && this.state.exhibit?.code !== exhibit.code) {
      await this.playExhibit(exhibit);
      return;
    }

    const activeExhibit = exhibit ?? this.state.exhibit;
    if (!activeExhibit) return;

    const player = this.ensurePlayer();
    if (this.state.isPlaying) {
      player.pause();
      this.setState({ isPlaying: false });
    } else {
      await this.playExhibit(activeExhibit);
    }
  }

  async seekTo(seconds: number): Promise<void> {
    if (!this.player || !this.state.exhibit) return;
    const maxDur =
      this.state.durationSec > 0
        ? this.state.durationSec
        : this.state.exhibit.audioDurationSec;
    const clamped = Math.max(0, Math.min(maxDur, seconds));
    this.setState({ currentTimeSec: clamped });
    try {
      await this.player.seekTo(clamped);
    } catch (err) {
      console.warn('[AudioManager] seekTo error:', err);
    }
  }

  async seekBy(deltaSec: number): Promise<void> {
    await this.seekTo(this.state.currentTimeSec + deltaSec);
  }

  async setPlaybackRate(
    rate: AudioSpeedOption,
    persist = true
  ): Promise<void> {
    this.setState({ playbackRate: rate });
    if (this.player) {
      try {
        this.player.setPlaybackRate(rate);
      } catch (err) {
        console.warn('[AudioManager] setPlaybackRate error:', err);
      }
    }
    if (persist) {
      try {
        const prefs = await loadAppSettings();
        await saveAppSettings({ ...prefs, audioSpeed: rate });
      } catch {
        // Non-blocking
      }
    }
  }

  stopAndClear(): void {
    if (this.player) {
      try {
        this.player.pause();
      } catch {
        // Ignore
      }
    }
    this.setState({
      exhibit: null,
      isPlaying: false,
      isLoading: false,
      currentTimeSec: 0,
      durationSec: 0,
      error: null,
    });
  }
}

export const audioManager = new SingleAudioManager();

export function useAudioState(): AudioPlayerSnapshot {
  const [snapshot, setSnapshot] = useState<AudioPlayerSnapshot>(() =>
    audioManager.getSnapshot()
  );

  useEffect(() => {
    return audioManager.subscribe(setSnapshot);
  }, []);

  return snapshot;
}
