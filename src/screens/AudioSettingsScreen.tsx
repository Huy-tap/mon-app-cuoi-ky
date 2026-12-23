import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import {
  DEFAULT_APP_SETTINGS,
  getExhibitByCode,
  loadAppSettings,
  saveAppSettings,
  type AppSettings,
  type AudioSpeedOption,
} from '../db';
import { audioManager, useAudioState } from '../services/audioManager';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface AudioSettingsScreenProps {
  onBack: () => void;
}

const SPEED_OPTIONS: { value: AudioSpeedOption; label: string }[] = [
  { value: 0.75, label: '0,75×' },
  { value: 1, label: '1×' },
  { value: 1.25, label: '1,25×' },
  { value: 1.5, label: '1,5×' },
];

const BASE_WAVE_BARS = [
  4, 6, 8, 13, 18, 26, 16, 11, 8, 12, 22, 30, 18, 12, 9, 14, 24, 28, 19, 11,
  14, 22, 16, 9, 6, 4,
];

export function AudioSettingsScreen({ onBack }: AudioSettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [waveTick, setWaveTick] = useState<number>(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTesting = audio.isPlaying && audio.exhibit?.code === 'EX-001';

  useEffect(() => {
    let mounted = true;
    loadAppSettings()
      .then((prefs) => {
        if (mounted) setSettings(prefs);
      })
      .catch(() => {});
    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!isTesting) return;
    const intervalMs = Math.round(140 / settings.audioSpeed);
    const id = setInterval(() => {
      setWaveTick((t) => (t + 1) % BASE_WAVE_BARS.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [isTesting, settings.audioSpeed]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
  };

  const handleSave = async () => {
    await saveAppSettings(settings);
    await audioManager.setPlaybackRate(settings.audioSpeed, false);
    showToast(`Đã lưu tốc độ thuyết minh ${String(settings.audioSpeed).replace('.', ',')}×`);
  };

  const handleTogglePreview = async () => {
    await audioManager.setPlaybackRate(settings.audioSpeed, false);
    if (isTesting) {
      await audioManager.togglePlayPause();
      return;
    }
    const sample = await getExhibitByCode('EX-001');
    if (sample) {
      await audioManager.playExhibit(sample);
    }
  };

  return (
    <View style={styles.root}>
      <SubHeader title="Cài đặt thuyết minh" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Heritage Headphones Hero Card */}
        <View style={styles.heroCard}>
          <Image
            source={BRAND_ASSETS.audioBannerHero}
            style={styles.heroImg}
            resizeMode="cover"
          />
        </View>

        {/* Playback Speed Segmented Picker */}
        <Text style={styles.sectionHeading}>Tốc độ phát</Text>
        <View style={styles.speedBar}>
          {SPEED_OPTIONS.map((opt) => {
            const active = settings.audioSpeed === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => {
                  setSettings((p) => ({ ...p, audioSpeed: opt.value }));
                  audioManager.setPlaybackRate(opt.value, false).catch(() => {});
                }}
                style={[styles.speedItem, active && styles.speedItemActive]}
              >
                <Text style={[styles.speedText, active && styles.speedTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Preview Sound Bar (plays real EX-001 offline audio at chosen speed) */}
        <Pressable
          onPress={handleTogglePreview}
          style={({ pressed }) => [styles.previewRow, pressed && { opacity: 0.85 }]}
        >
          <View style={styles.playCircle}>
            <Ionicons
              name={isTesting ? 'pause' : 'play'}
              size={20}
              color={COLORS.textOnGold}
              style={!isTesting ? { marginLeft: 2 } : undefined}
            />
          </View>
          <Text style={styles.previewLabel}>
            {isTesting ? 'Đang thử...' : 'Nghe thử'}
          </Text>
          <View style={styles.waveContainer}>
            {BASE_WAVE_BARS.map((h, i) => {
              const dynamicHeight = isTesting
                ? BASE_WAVE_BARS[(i + waveTick) % BASE_WAVE_BARS.length]
                : h;
              return (
                <View
                  key={i}
                  style={[
                    styles.waveBar,
                    {
                      height: dynamicHeight,
                      opacity: isTesting ? 1 : 0.78,
                    },
                  ]}
                />
              );
            })}
          </View>
        </Pressable>

        {/* Toggle 1: Tự phát khi mở hiện vật */}
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Tự phát khi mở hiện vật</Text>
          <Switch
            value={settings.autoPlayAudio}
            onValueChange={(v) => setSettings((p) => ({ ...p, autoPlayAudio: v }))}
            trackColor={{ false: '#3A4346', true: '#216869' }}
            thumbColor="#F5F0E6"
            ios_backgroundColor="#3A4346"
          />
        </View>

        {/* Toggle 2: Hiện lời thuyết minh */}
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Hiện lời thuyết minh</Text>
          <Switch
            value={settings.showTranscript}
            onValueChange={(v) => setSettings((p) => ({ ...p, showTranscript: v }))}
            trackColor={{ false: '#3A4346', true: '#216869' }}
            thumbColor="#F5F0E6"
            ios_backgroundColor="#3A4346"
          />
        </View>

        {/* Headphone Etiquette Callout */}
        <View style={styles.tipBox}>
          <Feather name="headphones" size={24} color={COLORS.goldPrimary} />
          <View style={styles.tipDivider} />
          <Text style={styles.tipText}>
            Dùng tai nghe để giữ yên tĩnh trong phòng trưng bày.
          </Text>
        </View>

        {/* Save Gold CTA */}
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            pressed && { backgroundColor: COLORS.goldPressed },
          ]}
        >
          <Text style={styles.saveBtnText}>Lưu thay đổi</Text>
        </Pressable>
      </ScrollView>

      {toastMsg && (
        <View style={[styles.toastPill, { top: insets.top + 62 }]} pointerEvents="none">
          <View style={styles.toastDot} />
          <Text style={styles.toastText}>{toastMsg}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: 8,
  },
  heroCard: {
    height: 205,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  sectionHeading: {
    fontFamily: FONTS.serifBold,
    fontSize: 21,
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  speedBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 4,
    marginBottom: 14,
  },
  speedItem: {
    flex: 1,
    height: 44,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedItemActive: {
    backgroundColor: COLORS.tealSurface,
  },
  speedText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  speedTextActive: {
    fontFamily: FONTS.sansBold,
    color: COLORS.textPrimary,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 64,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 14,
    gap: 12,
    marginBottom: 14,
  },
  playCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
    minWidth: 74,
  },
  waveContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 32,
  },
  waveBar: {
    width: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 54,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  toggleLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#143337',
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
    marginTop: 6,
    marginBottom: 18,
  },
  tipDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  tipText: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 19,
    color: '#D2E2E3',
  },
  saveBtn: {
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontFamily: FONTS.serifBold,
    fontSize: 18,
    color: COLORS.textOnGold,
  },
  toastPill: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(19, 25, 27, 0.96)',
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    zIndex: 50,
  },
  toastDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.goldPrimary,
  },
  toastText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
});
