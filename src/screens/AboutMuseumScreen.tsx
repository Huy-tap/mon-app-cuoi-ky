import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { getMuseumStats, type MuseumStats } from '../db';
import { DauVietLogo } from '../components/DauVietLogo';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface AboutMuseumScreenProps {
  onBack: () => void;
  onOpenGuide: () => void;
  onOpenSettings: () => void;
  onOpenMap: () => void;
}

export function AboutMuseumScreen({
  onBack,
  onOpenGuide,
  onOpenSettings,
  onOpenMap,
}: AboutMuseumScreenProps) {
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<MuseumStats>({
    roomCount: 5,
    exhibitCount: 30,
    tourCount: 4,
    model3dCount: 12,
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    getMuseumStats()
      .then((res) => {
        if (mounted) setStats(res);
      })
      .catch((err) => console.warn('[About] Stats error:', err));

    return () => {
      mounted = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  };

  return (
    <View style={styles.root}>
      {/* Top Navigation Header: Back | Về bảo tàng | Sun Emblem */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          onPress={onBack}
          hitSlop={12}
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
          accessibilityRole="button"
          accessibilityLabel="Quay lại Trang chủ"
        >
          <Feather name="chevron-left" size={26} color={COLORS.textPrimary} />
        </Pressable>

        <Text style={styles.headerTitle}>Về bảo tàng</Text>

        <View style={styles.logoRight}>
          <DauVietLogo size={38} showWordmark={false} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Full-bleed Museum Photo Banner */}
        <View style={styles.heroWrap}>
          <Image
            source={BRAND_ASSETS.heroMuseumWelcome}
            style={styles.heroImg}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(11, 15, 16, 0.55)', COLORS.bgPrimary]}
            locations={[0.45, 0.8, 1]}
            style={styles.heroBottomFade}
          />
        </View>

        <View style={styles.body}>
          {/* Museum Title */}
          <Text style={styles.museumTitle}>
            Bảo tàng Lịch sử{'\n'}Quốc gia Việt Nam
          </Text>

          {/* Gold Address Row */}
          <View style={styles.addressRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={COLORS.goldPrimary}
              style={{ marginRight: 6 }}
            />
            <Text style={styles.addressText}>1 Tràng Tiền, Hà Nội</Text>
          </View>

          {/* Short Description */}
          <Text style={styles.descText}>
            Khám phá câu chuyện lịch sử Việt Nam qua hiện vật khảo cổ, cổ vật
            cung đình và nghệ thuật truyền thống.
          </Text>

          {/* Subtle Divider */}
          <View style={styles.divider} />

          {/* Deep Teal Stats Card — live counts from SQLite */}
          <View style={styles.statsCard}>
            <Text style={styles.statsHeader}>Trong ứng dụng</Text>
            <View style={styles.statsRow}>
              <View style={styles.statCol}>
                <Text style={styles.statNumber}>{stats.roomCount}</Text>
                <Text style={styles.statLabel}>phòng</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statCol}>
                <Text style={styles.statNumber}>{stats.exhibitCount}</Text>
                <Text style={styles.statLabel}>hiện vật</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statCol}>
                <Text style={styles.statNumber}>{stats.tourCount}</Text>
                <Text style={styles.statLabel}>tuyến</Text>
              </View>
            </View>
          </View>

          {/* Menu Row 1: Hướng dẫn tham quan -> Opens Screen 07 */}
          <Pressable
            onPress={onOpenGuide}
            style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.8 }]}
          >
            <View style={styles.menuRowLeft}>
              <Feather name="map" size={20} color={COLORS.textPrimary} />
              <Text style={styles.menuRowText}>Hướng dẫn tham quan</Text>
            </View>
            <Feather name="chevron-right" size={20} color={COLORS.goldPrimary} />
          </Pressable>

          {/* Menu Row 2: Cài đặt -> Opens Screen 08 */}
          <Pressable
            onPress={onOpenSettings}
            style={({ pressed }) => [styles.menuRow, pressed && { opacity: 0.8 }]}
          >
            <View style={styles.menuRowLeft}>
              <Feather name="settings" size={20} color={COLORS.textPrimary} />
              <Text style={styles.menuRowText}>Cài đặt</Text>
            </View>
            <Feather name="chevron-right" size={20} color={COLORS.goldPrimary} />
          </Pressable>

          {/* Primary Gold CTA: Xem bản đồ */}
          <Pressable
            onPress={onOpenMap}
            style={({ pressed }) => [
              styles.mapCtaBtn,
              pressed && { backgroundColor: COLORS.goldPressed },
            ]}
          >
            <Feather name="map" size={21} color={COLORS.textOnGold} />
            <Text style={styles.mapCtaText}>Xem bản đồ</Text>
          </Pressable>
        </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 10,
    backgroundColor: COLORS.bgPrimary,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 20,
    color: COLORS.textPrimary,
  },
  logoRight: {
    width: 40,
    alignItems: 'flex-end',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroWrap: {
    width: '100%',
    height: 235,
    position: 'relative',
    overflow: 'hidden',
  },
  heroImg: {
    width: '100%',
    height: '132%',
    marginTop: -40,
  },
  heroBottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 75,
  },
  body: {
    paddingHorizontal: SPACING.xxl,
    paddingTop: 6,
  },
  museumTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 31,
    lineHeight: 39,
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.goldPrimary,
  },
  descText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 18,
  },
  statsCard: {
    backgroundColor: COLORS.tealSurface,
    borderRadius: RADII.lg,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  statsHeader: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: '#CBE0E1',
    marginBottom: 10,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontFamily: FONTS.serifBold,
    fontSize: 28,
    color: COLORS.textPrimary,
    lineHeight: 34,
  },
  statLabel: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    color: '#CBE0E1',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 54,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  menuRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuRowText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  mapCtaBtn: {
    marginTop: 8,
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  mapCtaText: {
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
    marginHorizontal: 20,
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
    flexShrink: 1,
  },
});
