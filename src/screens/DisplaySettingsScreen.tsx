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
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import {
  DEFAULT_APP_SETTINGS,
  loadAppSettings,
  saveAppSettings,
  type AppSettings,
  type FontSizeOption,
} from '../db';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface DisplaySettingsScreenProps {
  onBack: () => void;
}

const FONT_STEPS: { key: FontSizeOption; label: string; titlePx: number; bodyPx: number }[] = [
  { key: 'small', label: 'Nhỏ', titlePx: 19, bodyPx: 12 },
  { key: 'medium', label: 'Vừa', titlePx: 23, bodyPx: 13.5 },
  { key: 'large', label: 'Lớn', titlePx: 27, bodyPx: 15.5 },
];

export function DisplaySettingsScreen({ onBack }: DisplaySettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
  };

  const handleSave = async () => {
    await saveAppSettings(settings);
    showToast('Đã lưu cài đặt hiển thị vào SQLite');
  };

  const handleReset = async () => {
    const resetVal: AppSettings = {
      ...settings,
      fontSize: DEFAULT_APP_SETTINGS.fontSize,
      highContrast: DEFAULT_APP_SETTINGS.highContrast,
      reduceMotion: DEFAULT_APP_SETTINGS.reduceMotion,
    };
    setSettings(resetVal);
    await saveAppSettings(resetVal);
    showToast('Đã đặt lại cài đặt hiển thị mặc định');
  };

  const activeStepIndex = FONT_STEPS.findIndex((s) => s.key === settings.fontSize);
  const activeStep = FONT_STEPS[Math.max(0, activeStepIndex)];
  const fillPercent = activeStepIndex === 0 ? '14%' : activeStepIndex === 1 ? '50%' : '86%';

  return (
    <View style={styles.root}>
      <SubHeader title="Hiển thị" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Preview Section */}
        <Text style={styles.sectionHeading}>Xem trước</Text>
        <View
          style={[
            styles.previewCard,
            settings.highContrast && styles.previewCardHighContrast,
          ]}
        >
          <Image
            source={BRAND_ASSETS.onboarding03ThreeD}
            style={styles.previewDrumImg}
            resizeMode="cover"
          />
          <View style={styles.previewTextCol}>
            <Text
              style={[
                styles.previewTitle,
                { fontSize: activeStep.titlePx, lineHeight: activeStep.titlePx + 6 },
                settings.highContrast && { color: '#FFFFFF' },
              ]}
            >
              Trống đồng{'\n'}Ngọc Lũ
            </Text>
            <Text
              style={[
                styles.previewBody,
                { fontSize: activeStep.bodyPx, lineHeight: activeStep.bodyPx + 6 },
                settings.highContrast && { color: '#FFF6D8' },
              ]}
            >
              Trên mặt trống là ngôi sao 14 cánh.
            </Text>
          </View>
        </View>

        {/* Font Size Slider */}
        <Text style={styles.sectionHeading}>Cỡ chữ</Text>
        <View style={styles.sliderSection}>
          <View style={styles.sliderTrackRow}>
            <Text style={styles.smallA}>A</Text>

            <View style={styles.trackArea}>
              <View style={styles.trackBase} />
              <View style={[styles.trackFill, { width: fillPercent }]} />

              <View style={styles.stopsOverlay}>
                {FONT_STEPS.map((step) => {
                  const selected = step.key === settings.fontSize;
                  return (
                    <Pressable
                      key={step.key}
                      onPress={() => setSettings((p) => ({ ...p, fontSize: step.key }))}
                      hitSlop={16}
                      style={styles.stopHitArea}
                    >
                      <View
                        style={[
                          styles.stopDot,
                          selected && styles.stopThumbActive,
                        ]}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Text style={styles.largeA}>A</Text>
          </View>

          <View style={styles.stopLabelsRow}>
            {FONT_STEPS.map((step) => {
              const selected = step.key === settings.fontSize;
              return (
                <Pressable
                  key={step.key}
                  onPress={() => setSettings((p) => ({ ...p, fontSize: step.key }))}
                  style={styles.stopLabelBtn}
                >
                  <Text
                    style={[
                      styles.stopLabelText,
                      selected && styles.stopLabelTextActive,
                    ]}
                  >
                    {step.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Reading Options */}
        <Text style={styles.sectionHeading}>Tùy chọn đọc</Text>

        <View style={styles.optionCard}>
          <View style={styles.optionLeft}>
            <MaterialCommunityIcons
              name="contrast-circle"
              size={22}
              color={COLORS.textPrimary}
            />
            <View style={styles.vDivider} />
            <Text style={styles.optionLabel}>Tăng độ tương phản</Text>
          </View>
          <Switch
            value={settings.highContrast}
            onValueChange={(v) => setSettings((p) => ({ ...p, highContrast: v }))}
            trackColor={{ false: '#3A4346', true: '#216869' }}
            thumbColor="#F5F0E6"
            ios_backgroundColor="#3A4346"
          />
        </View>

        <View style={styles.optionCard}>
          <View style={styles.optionLeft}>
            <Feather name="copy" size={20} color={COLORS.textPrimary} />
            <View style={styles.vDivider} />
            <Text style={styles.optionLabel}>Giảm chuyển động</Text>
          </View>
          <Switch
            value={settings.reduceMotion}
            onValueChange={(v) => setSettings((p) => ({ ...p, reduceMotion: v }))}
            trackColor={{ false: '#3A4346', true: '#216869' }}
            thumbColor="#F5F0E6"
            ios_backgroundColor="#3A4346"
          />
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

        {/* Reset Default Link */}
        <Pressable
          onPress={handleReset}
          hitSlop={10}
          style={({ pressed }) => [styles.resetBtn, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.resetText}>Đặt lại mặc định</Text>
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
    paddingTop: 10,
  },
  sectionHeading: {
    fontFamily: FONTS.serifBold,
    fontSize: 22,
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#13353A',
    borderRadius: RADII.lg,
    overflow: 'hidden',
    minHeight: 162,
    marginBottom: 26,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  previewCardHighContrast: {
    backgroundColor: '#0A1F22',
    borderColor: COLORS.goldPrimary,
    borderWidth: 1.5,
  },
  previewDrumImg: {
    width: '45%',
    height: '100%',
    minHeight: 162,
  },
  previewTextCol: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 16,
  },
  previewTitle: {
    fontFamily: FONTS.serifBold,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  previewBody: {
    fontFamily: FONTS.sansRegular,
    color: '#CFDCDF',
  },
  sliderSection: {
    marginBottom: 26,
  },
  sliderTrackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  smallA: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  largeA: {
    fontFamily: FONTS.serifBold,
    fontSize: 27,
    color: COLORS.textPrimary,
  },
  trackArea: {
    flex: 1,
    height: 30,
    justifyContent: 'center',
  },
  trackBase: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
    borderRadius: 2,
  },
  trackFill: {
    position: 'absolute',
    left: 0,
    height: 3,
    backgroundColor: COLORS.goldPrimary,
    borderRadius: 2,
  },
  stopsOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  stopHitArea: {
    padding: 8,
  },
  stopDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#A9B2B5',
  },
  stopThumbActive: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.goldPrimary,
    borderWidth: 3,
    borderColor: '#F5F0E6',
  },
  stopLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 26,
    marginTop: 4,
  },
  stopLabelBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  stopLabelText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: COLORS.textMuted,
  },
  stopLabelTextActive: {
    fontFamily: FONTS.sansSemiBold,
    color: COLORS.goldPrimary,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 58,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  vDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.borderSubtle,
  },
  optionLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  saveBtn: {
    marginTop: 18,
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
  resetBtn: {
    alignSelf: 'center',
    marginTop: 16,
    paddingVertical: 6,
  },
  resetText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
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
