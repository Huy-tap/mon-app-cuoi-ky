import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import { getTranscriptLines } from '../data/exhibitAudios';
import {
  formatDurationMMSS,
  getExhibitByCode,
  loadAppSettings,
  ROOM_METADATA,
  toggleExhibitBookmark,
  type AudioSpeedOption,
  type ExhibitWithState,
} from '../db';
import { audioManager, useAudioState } from '../services/audioManager';
import { DauVietLogo } from '../components/DauVietLogo';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface AudioPlayerScreenProps {
  exhibitCode: string;
  onMinimize: () => void;
}

const SPEED_CYCLE: AudioSpeedOption[] = [0.75, 1, 1.25, 1.5];

const WAVEFORM_HEIGHTS = [
  10, 16, 12, 22, 18, 28, 34, 24, 15, 20, 14, 18, 26, 20, 16, 22, 32, 38, 28,
  20, 14, 24, 30, 18, 12, 26, 36, 24, 16, 22, 30, 20, 14, 28, 34, 22, 18, 26,
  20, 14, 18, 12,
];

function formatSpeedLabel(speed: AudioSpeedOption): string {
  return `${String(speed).replace('.', ',')}×`;
}

/**
 * Screens 43 & 44: Fullscreen Audio Narration Player ("Phát thuyết minh" & "Tạm dừng và tua").
 * Features real expo-audio playback, interactive waveform scrubber, ±10s seek,
 * playback speed cycle persisted in SQLite, bookmark toggle, and synced transcript card.
 */
export function AudioPlayerScreen({
  exhibitCode,
  onMinimize,
}: AudioPlayerScreenProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();

  const [exhibit, setExhibit] = useState<ExhibitWithState | null>(null);
  const [showTranscript, setShowTranscript] = useState<boolean>(true);
  const [waveformWidth, setWaveformWidth] = useState<number>(300);

  useEffect(() => {
    let mounted = true;
    Promise.all([getExhibitByCode(exhibitCode), loadAppSettings()])
      .then(([ex, prefs]) => {
        if (!mounted || !ex) return;
        setExhibit(ex);
        setShowTranscript(prefs.showTranscript);

        // Start playing if not already loaded as this exhibit
        const current = audioManager.getSnapshot();
        if (current.exhibit?.code !== ex.code) {
          audioManager.playExhibit(ex).catch(() => {});
        }
      })
      .catch((err) => console.warn('[AudioPlayer] Load error:', err));

    return () => {
      mounted = false;
    };
  }, [exhibitCode]);

  const activeExhibit = exhibit;
  const isThisLoaded = audio.exhibit?.code === exhibitCode;
  const currentTime = isThisLoaded ? audio.currentTimeSec : 0;
  const totalDuration =
    isThisLoaded && audio.durationSec > 0
      ? audio.durationSec
      : activeExhibit?.audioDurationSec ?? 25;
  const isPlaying = isThisLoaded && audio.isPlaying;
  const progress =
    totalDuration > 0 ? Math.max(0, Math.min(1, currentTime / totalDuration)) : 0;

  const transcriptLines = useMemo(() => {
    if (!activeExhibit) return [];
    return getTranscriptLines(activeExhibit.code, activeExhibit.description);
  }, [activeExhibit]);

  const activeLineIndex = useMemo(() => {
    if (transcriptLines.length === 0) return 0;
    const idx = Math.floor(progress * transcriptLines.length);
    return Math.min(transcriptLines.length - 1, Math.max(0, idx));
  }, [progress, transcriptLines.length]);

  const handleToggleBookmark = async () => {
    if (!activeExhibit) return;
    const next = await toggleExhibitBookmark(activeExhibit.code);
    setExhibit((prev) => (prev ? { ...prev, isBookmarked: next } : prev));
  };

  const handleCycleSpeed = () => {
    const idx = SPEED_CYCLE.indexOf(audio.playbackRate);
    const nextSpeed = SPEED_CYCLE[(idx + 1) % SPEED_CYCLE.length];
    audioManager.setPlaybackRate(nextSpeed, true).catch(() => {});
  };

  const handleWaveformLayout = (e: LayoutChangeEvent) => {
    setWaveformWidth(Math.max(1, e.nativeEvent.layout.width));
  };

  const handleSeekPress = (locationX: number) => {
    if (!activeExhibit) return;
    const ratio = Math.max(0, Math.min(1, locationX / waveformWidth));
    const targetSec = ratio * totalDuration;
    if (!isThisLoaded) {
      audioManager
        .playExhibit(activeExhibit)
        .then(() => audioManager.seekTo(targetSec))
        .catch(() => {});
    } else {
      audioManager.seekTo(targetSec).catch(() => {});
    }
  };

  if (!activeExhibit) {
    return <View style={styles.root} />;
  }

  const imgSrc = EXHIBIT_IMAGES[activeExhibit.imageKey];
  const shortRoom =
    ROOM_METADATA[activeExhibit.room]?.shortTitle ?? activeExhibit.room;
  const playheadBarIndex = Math.round(progress * (WAVEFORM_HEIGHTS.length - 1));

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      {/* Compact Brand Header */}
      <View style={styles.brandHeader}>
        <DauVietLogo size={36} showWordmark />
        <View style={styles.brandDivider} />
        <Text style={styles.brandSub} numberOfLines={2}>
          Bảo tàng Lịch sử{'\n'}Quốc gia Việt Nam
        </Text>
      </View>

      {/* Screen Title Bar: Minimize (∨) | Thuyết minh | Heart */}
      <View style={styles.navBar}>
        <Pressable
          onPress={onMinimize}
          hitSlop={12}
          style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.65 }]}
          accessibilityRole="button"
          accessibilityLabel="Thu nhỏ trình phát"
        >
          <Feather name="chevron-down" size={26} color={COLORS.textPrimary} />
        </Pressable>

        <Text style={styles.navTitle}>Thuyết minh</Text>

        <Pressable
          onPress={handleToggleBookmark}
          hitSlop={12}
          style={({ pressed }) => [
            styles.navBtn,
            { alignItems: 'flex-end' },
            pressed && { opacity: 0.65 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Lưu yêu thích"
        >
          <Ionicons
            name={activeExhibit.isBookmarked ? 'heart' : 'heart-outline'}
            size={24}
            color={
              activeExhibit.isBookmarked ? COLORS.goldPrimary : COLORS.textPrimary
            }
          />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 18 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Square Exhibit Artwork (uncropped museum frame) */}
        <View style={styles.artworkWrap}>
          {imgSrc && (
            <>
              <Image
                source={imgSrc}
                style={styles.artworkBackdrop}
                resizeMode="cover"
                blurRadius={20}
              />
              <View style={styles.artworkScrim} />
              <View style={styles.artworkPad}>
                <Image
                  source={imgSrc}
                  style={styles.artworkImg}
                  resizeMode="contain"
                />
              </View>
            </>
          )}
        </View>

        {/* Centered Title & Exhibit Meta */}
        <Text style={styles.exhibitTitle} numberOfLines={2}>
          {activeExhibit.title}
        </Text>
        <Text style={styles.exhibitMeta}>
          {activeExhibit.code}  •  {shortRoom}
        </Text>

        {/* Interactive Waveform Progress Scrubber (Màn 43 & 44) */}
        <Pressable
          onLayout={handleWaveformLayout}
          onPress={(e) => handleSeekPress(e.nativeEvent.locationX)}
          style={styles.waveformTouchArea}
          accessibilityRole="adjustable"
          accessibilityLabel="Tua vị trí thuyết minh"
        >
          <View style={styles.waveformBarsRow}>
            {WAVEFORM_HEIGHTS.map((h, i) => {
              const isPlayed = i <= playheadBarIndex;
              return (
                <View
                  key={i}
                  style={[
                    styles.waveBar,
                    {
                      height: h,
                      backgroundColor: isPlayed
                        ? COLORS.goldPrimary
                        : 'rgba(155, 168, 171, 0.42)',
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Crisp White Playhead Dot */}
          <View
            pointerEvents="none"
            style={[
              styles.playheadDot,
              {
                left: Math.max(
                  0,
                  Math.min(waveformWidth - 14, progress * waveformWidth - 7)
                ),
              },
            ]}
          />
        </Pressable>

        {/* Elapsed / Total Time */}
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>
            {formatDurationMMSS(Math.floor(currentTime))}
          </Text>
          <Text style={styles.timeText}>
            {formatDurationMMSS(Math.round(totalDuration))}
          </Text>
        </View>

        {/* Playback Controls: Speed | -10s | Gold Play/Pause | +10s | Transcript */}
        <View style={styles.controlsRow}>
          <Pressable
            onPress={handleCycleSpeed}
            hitSlop={10}
            style={({ pressed }) => [styles.sideControl, pressed && { opacity: 0.65 }]}
          >
            <Text style={styles.speedLabel}>
              {formatSpeedLabel(audio.playbackRate)}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => audioManager.seekBy(-10)}
            hitSlop={10}
            style={({ pressed }) => [styles.sideControl, pressed && { opacity: 0.65 }]}
            accessibilityLabel="Tua lùi 10 giây"
          >
            <MaterialCommunityIcons
              name="rewind-10"
              size={30}
              color={COLORS.textPrimary}
            />
          </Pressable>

          <Pressable
            onPress={() => audioManager.togglePlayPause(activeExhibit)}
            style={({ pressed }) => [
              styles.playPauseBtn,
              pressed && { backgroundColor: COLORS.goldPressed },
            ]}
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? 'Tạm dừng' : 'Phát thuyết minh'}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={30}
              color={COLORS.textOnGold}
              style={!isPlaying ? { marginLeft: 3 } : undefined}
            />
          </Pressable>

          <Pressable
            onPress={() => audioManager.seekBy(10)}
            hitSlop={10}
            style={({ pressed }) => [styles.sideControl, pressed && { opacity: 0.65 }]}
            accessibilityLabel="Tua tiến 10 giây"
          >
            <MaterialCommunityIcons
              name="fast-forward-10"
              size={30}
              color={COLORS.textPrimary}
            />
          </Pressable>

          <Pressable
            onPress={() => setShowTranscript((prev) => !prev)}
            hitSlop={10}
            style={({ pressed }) => [
              styles.sideControl,
              styles.transcriptToggleBtn,
              showTranscript && styles.transcriptToggleBtnActive,
              pressed && { opacity: 0.7 },
            ]}
            accessibilityLabel="Hiện hoặc ẩn lời thuyết minh"
          >
            <Feather
              name="file-text"
              size={20}
              color={showTranscript ? COLORS.goldPrimary : COLORS.textPrimary}
            />
          </Pressable>
        </View>

        {/* Audio Error Fallback (if any) */}
        {audio.error && (
          <View style={styles.errorBanner}>
            <Feather name="alert-circle" size={16} color={COLORS.danger} />
            <Text style={styles.errorText}>{audio.error}</Text>
          </View>
        )}

        {/* Synced Transcript Panel (Màn 43 Teal when playing / Màn 44 Dark when paused) */}
        {showTranscript && (
          <View
            style={[
              styles.transcriptCard,
              isPlaying
                ? styles.transcriptCardPlaying
                : styles.transcriptCardPaused,
            ]}
          >
            <Text
              style={[
                styles.transcriptHeading,
                !isPlaying && { color: COLORS.goldPrimary },
              ]}
            >
              Lời thuyết minh
            </Text>

            {transcriptLines.map((line, idx) => {
              const isActive = idx === activeLineIndex;
              const isPast = idx < activeLineIndex;
              // Show previous + active + next cleanly when compact, or all sentences clickable
              return (
                <Pressable
                  key={idx}
                  onPress={() => {
                    const seekSec =
                      (idx / Math.max(1, transcriptLines.length)) * totalDuration;
                    audioManager.seekTo(seekSec).catch(() => {});
                  }}
                  style={styles.transcriptLineTouch}
                >
                  <Text
                    style={[
                      styles.transcriptLine,
                      isActive && styles.transcriptLineActive,
                      isPast && styles.transcriptLinePast,
                    ]}
                  >
                    {line}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    paddingBottom: 6,
    gap: 12,
  },
  brandDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  brandSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingVertical: 6,
  },
  navBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  navTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 21,
    color: COLORS.textPrimary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: 8,
  },
  artworkWrap: {
    width: '100%',
    aspectRatio: 1.05,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    backgroundColor: '#0E1416',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 18,
    position: 'relative',
  },
  artworkBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.4,
    transform: [{ scale: 1.12 }],
  },
  artworkScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11, 15, 16, 0.45)',
  },
  artworkPad: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkImg: {
    width: '100%',
    height: '100%',
  },
  exhibitTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 28,
    lineHeight: 35,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  exhibitMeta: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 18,
  },
  waveformTouchArea: {
    height: 46,
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 4,
  },
  waveformBarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 40,
  },
  waveBar: {
    width: 3,
    borderRadius: 2,
  },
  playheadDot: {
    position: 'absolute',
    top: 16,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#F5F0E6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.45,
    shadowRadius: 4,
    elevation: 4,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  timeText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
    color: COLORS.textSecondary,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    marginBottom: 22,
  },
  sideControl: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  playPauseBtn: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  transcriptToggleBtn: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  transcriptToggleBtnActive: {
    borderColor: 'rgba(221, 168, 83, 0.55)',
    backgroundColor: 'rgba(221, 168, 83, 0.12)',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(217, 83, 79, 0.14)',
    borderRadius: RADII.md,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
    color: COLORS.danger,
    flex: 1,
  },
  transcriptCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  transcriptCardPlaying: {
    backgroundColor: '#153F43',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  transcriptCardPaused: {
    backgroundColor: COLORS.bgSurface,
    borderColor: COLORS.borderSubtle,
  },
  transcriptHeading: {
    fontFamily: FONTS.serifBold,
    fontSize: 18,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  transcriptLineTouch: {
    paddingVertical: 4,
  },
  transcriptLine: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: 'rgba(245, 240, 230, 0.65)',
  },
  transcriptLinePast: {
    color: COLORS.textMuted,
  },
  transcriptLineActive: {
    fontFamily: FONTS.sansSemiBold,
    color: COLORS.goldPrimary,
  },
});
