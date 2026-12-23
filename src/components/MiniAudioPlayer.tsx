import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import { formatDurationMMSS } from '../db';
import { audioManager, useAudioState } from '../services/audioManager';
import { COLORS, FONTS, RADII } from '../theme/tokens';

interface MiniAudioPlayerProps {
  /** True when the current screen renders the 4-tab BottomTabBar */
  hasBottomTabBar: boolean;
  onOpenFullPlayer: (exhibitCode: string) => void;
}

/**
 * Screen 46: Floating Mini Audio Player ("Trình phát thu nhỏ").
 * Stays docked cleanly above BottomTabBar (or safe area bottom) across screens
 * whenever an exhibit narration is active.
 */
export function MiniAudioPlayer({
  hasBottomTabBar,
  onOpenFullPlayer,
}: MiniAudioPlayerProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();

  if (!audio.exhibit) return null;

  const { exhibit, isPlaying, currentTimeSec, durationSec } = audio;
  const imgSrc = EXHIBIT_IMAGES[exhibit.imageKey];
  const totalSec = durationSec > 0 ? durationSec : exhibit.audioDurationSec;
  const progressPct =
    totalSec > 0 ? Math.min(100, Math.max(0, (currentTimeSec / totalSec) * 100)) : 0;

  // BottomTabBar height is ~58px + max(insets.bottom, 8) + 8 padding
  const bottomOffset = hasBottomTabBar
    ? 68 + Math.max(insets.bottom, 8)
    : Math.max(insets.bottom, 12) + 8;

  return (
    <View style={[styles.wrapper, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View style={styles.bar}>
        {/* Left/Center Tap Target -> Expand Full AudioPlayerScreen (Màn 43–44) */}
        <Pressable
          onPress={() => onOpenFullPlayer(exhibit.code)}
          style={styles.infoArea}
          accessibilityRole="button"
          accessibilityLabel={`Mở trình phát thuyết minh ${exhibit.title}`}
        >
          {imgSrc && (
            <Image source={imgSrc} style={styles.thumb} resizeMode="cover" />
          )}

          <View style={styles.textCol}>
            <Text style={styles.title} numberOfLines={1}>
              {exhibit.title}
            </Text>
            <Text style={styles.time}>
              {formatDurationMMSS(Math.floor(currentTimeSec))} /{' '}
              {formatDurationMMSS(Math.round(totalSec))}
            </Text>

            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>
          </View>
        </Pressable>

        {/* Gold Play / Pause Circle */}
        <Pressable
          onPress={() => audioManager.togglePlayPause(exhibit)}
          hitSlop={8}
          style={({ pressed }) => [
            styles.playBtn,
            pressed && { backgroundColor: COLORS.goldPressed },
          ]}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Tạm dừng' : 'Tiếp tục phát'}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={20}
            color={COLORS.textOnGold}
            style={!isPlaying ? { marginLeft: 2 } : undefined}
          />
        </Pressable>

        <View style={styles.divider} />

        {/* Close / Stop Audio Button */}
        <Pressable
          onPress={() => audioManager.stopAndClear()}
          hitSlop={10}
          style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.65 }]}
          accessibilityRole="button"
          accessibilityLabel="Đóng trình phát"
        >
          <Feather name="x" size={20} color={COLORS.textPrimary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 12,
    right: 12,
    zIndex: 60,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#163F42',
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 9,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 10,
  },
  infoArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#0E2426',
  },
  textCol: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.serifBold,
    fontSize: 15,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  time: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11.5,
    color: '#B5CFD1',
    marginBottom: 5,
  },
  progressBg: {
    height: 3.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.goldPrimary,
  },
  playBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  closeBtn: {
    width: 30,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
