import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import {
  DEFAULT_APP_SETTINGS,
  getMuseumStats,
  loadAppSettings,
  saveAppSettings,
  type AppSettings,
  type MuseumStats,
} from '../db';
import { SubHeader } from '../components/SubHeader';
import { DauVietLogo } from '../components/DauVietLogo';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface SettingsScreenProps {
  onBack: () => void;
  onOpenDisplaySettings: () => void;
  onOpenAudioSettings: () => void;
  onOpenGuide: () => void;
  onOpenAbout: () => void;
}

export function SettingsScreen({
  onBack,
  onOpenDisplaySettings,
  onOpenAudioSettings,
  onOpenGuide,
  onOpenAbout,
}: SettingsScreenProps) {
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<MuseumStats>({
    roomCount: 5,
    exhibitCount: 30,
    tourCount: 4,
    model3dCount: 12,
  });
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);

  useEffect(() => {
    let mounted = true;
    Promise.all([getMuseumStats(), loadAppSettings()])
      .then(([s, prefs]) => {
        if (!mounted) return;
        setStats(s);
        setSettings(prefs);
      })
      .catch((err) => console.warn('[Settings] Load error:', err));
    return () => {
      mounted = false;
    };
  }, []);

  const updateToggle = (key: 'vibrateOnScan' | 'keepScreenAwake', val: boolean) => {
    const next = { ...settings, [key]: val };
    setSettings(next);
    saveAppSettings(next).catch((err) => console.warn('[Settings] Save error:', err));
  };

  return (
    <View style={styles.root}>
      <SubHeader title="Cài đặt" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Offline Ready Hero Card */}
        <View style={styles.offlineBanner}>
          <Image
            source={BRAND_ASSETS.tourBannerDongSon}
            style={styles.bannerImg}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['#102B2F', '#113034', 'rgba(17, 48, 52, 0.78)', 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            locations={[0, 0.42, 0.62, 0.94]}
            style={styles.bannerGradient}
          >
            <MaterialCommunityIcons
              name="cloud-check-outline"
              size={30}
              color={COLORS.goldPrimary}
            />
            <Text style={styles.bannerTitle}>Sẵn sàng{'\n'}ngoại tuyến</Text>
            <Text style={styles.bannerMeta}>
              {stats.exhibitCount} hiện vật  •  {stats.tourCount} tuyến  •  {stats.model3dCount} mô hình 3D
            </Text>
          </LinearGradient>
        </View>

        {/* Group 1: Trải nghiệm */}
        <Text style={styles.groupHeading}>Trải nghiệm</Text>
        <View style={styles.groupCard}>
          <Pressable
            onPress={onOpenDisplaySettings}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.75 }]}
          >
            <View style={styles.rowLeft}>
              <Feather name="monitor" size={20} color={COLORS.goldPrimary} />
              <Text style={styles.rowLabel}>Hiển thị</Text>
            </View>
            <Feather name="chevron-right" size={20} color={COLORS.goldPrimary} />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable
            onPress={onOpenAudioSettings}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.75 }]}
          >
            <View style={styles.rowLeft}>
              <Feather name="headphones" size={20} color={COLORS.goldPrimary} />
              <Text style={styles.rowLabel}>Thuyết minh</Text>
            </View>
            <Feather name="chevron-right" size={20} color={COLORS.goldPrimary} />
          </Pressable>
        </View>

        {/* Group 2: Khi tham quan */}
        <Text style={styles.groupHeading}>Khi tham quan</Text>
        <View style={styles.groupCard}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialCommunityIcons
                name="vibrate"
                size={21}
                color={COLORS.goldPrimary}
              />
              <Text style={styles.rowLabel}>Rung khi quét mã</Text>
            </View>
            <Switch
              value={settings.vibrateOnScan}
              onValueChange={(v) => updateToggle('vibrateOnScan', v)}
              trackColor={{ false: '#3A4346', true: '#216869' }}
              thumbColor="#F5F0E6"
              ios_backgroundColor="#3A4346"
            />
          </View>

          <View style={styles.rowDivider} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Feather name="sun" size={20} color={COLORS.goldPrimary} />
              <Text style={styles.rowLabel}>Giữ màn hình sáng</Text>
            </View>
            <Switch
              value={settings.keepScreenAwake}
              onValueChange={(v) => updateToggle('keepScreenAwake', v)}
              trackColor={{ false: '#3A4346', true: '#216869' }}
              thumbColor="#F5F0E6"
              ios_backgroundColor="#3A4346"
            />
          </View>
        </View>

        {/* Group 3: Thông tin */}
        <Text style={styles.groupHeading}>Thông tin</Text>
        <View style={styles.groupCard}>
          <Pressable
            onPress={onOpenGuide}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.75 }]}
          >
            <View style={styles.rowLeft}>
              <Feather name="book-open" size={20} color={COLORS.goldPrimary} />
              <Text style={styles.rowLabel}>Hướng dẫn sử dụng</Text>
            </View>
            <Feather name="chevron-right" size={20} color={COLORS.goldPrimary} />
          </Pressable>

          <View style={styles.rowDivider} />

          <Pressable
            onPress={onOpenAbout}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.75 }]}
          >
            <View style={styles.rowLeft}>
              <Feather name="info" size={20} color={COLORS.goldPrimary} />
              <Text style={styles.rowLabel}>Về Dấu Việt</Text>
            </View>
            <Feather name="chevron-right" size={20} color={COLORS.goldPrimary} />
          </Pressable>
        </View>

        {/* Brand Footer */}
        <View style={styles.footerBrand}>
          <DauVietLogo size={34} showWordmark />
        </View>
      </ScrollView>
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
  offlineBanner: {
    height: 152,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: '#102B2F',
    borderWidth: 1,
    borderColor: 'rgba(221, 168, 83, 0.2)',
    marginBottom: 22,
  },
  bannerImg: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '60%',
    height: '100%',
  },
  bannerGradient: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 14,
    justifyContent: 'space-between',
  },
  bannerTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 23,
    lineHeight: 29,
    color: COLORS.textPrimary,
  },
  bannerMeta: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: '#C7DBDC',
  },
  groupHeading: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textPrimary,
    marginBottom: 10,
    marginTop: 4,
  },
  groupCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
    marginBottom: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 54,
    paddingHorizontal: 16,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  rowLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginHorizontal: 14,
  },
  footerBrand: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
});
