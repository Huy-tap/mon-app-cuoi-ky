import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { DauVietLogo } from '../components/DauVietLogo';
import { OfflineBadge } from '../components/OfflineBadge';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface WelcomeScreenProps {
  dbSummary: { exhibitCount: number; tourCount: number } | null;
  onStartExplore: () => void;
  onSkipIntro: () => void;
}

export function WelcomeScreen({
  dbSummary,
  onStartExplore,
  onSkipIntro,
}: WelcomeScreenProps) {
  const insets = useSafeAreaInsets();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 650,
        useNativeDriver: true,
      }),
    ]).start();

    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [fadeAnim, slideAnim]);

  const showPreviewToast = (label: string) => {
    const dbInfo = dbSummary
      ? ` • SQLite sẵn sàng (${dbSummary.exhibitCount} hiện vật, ${dbSummary.tourCount} tuyến)`
      : '';
    setToastMessage(`${label}${dbInfo}`);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3200);
  };

  const handleStart = () => {
    onStartExplore();
  };

  const handleSkip = () => {
    onSkipIntro();
  };

  return (
    <View style={styles.root}>
      <ImageBackground
        source={BRAND_ASSETS.heroMuseumWelcome}
        style={styles.heroBg}
        resizeMode="cover"
      >
        {/* Subtle top vignette for header legibility */}
        <LinearGradient
          colors={['rgba(7, 13, 15, 0.62)', 'rgba(7, 13, 15, 0.16)', 'transparent']}
          locations={[0, 0.55, 1]}
          style={[styles.topVignette, { height: insets.top + 115 }]}
          pointerEvents="none"
        />

        {/* Smooth bottom fade into deep obsidian #0B0F10 matching Screen 01 */}
        <LinearGradient
          colors={[
            'transparent',
            'rgba(11, 15, 16, 0.25)',
            'rgba(11, 15, 16, 0.86)',
            COLORS.bgPrimary,
            COLORS.bgPrimary,
          ]}
          locations={[0, 0.34, 0.54, 0.68, 1]}
          style={styles.bottomGradient}
          pointerEvents="none"
        />

        {/* Top Bar: Dấu Việt Logo + Ngoại tuyến */}
        <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
          <DauVietLogo size={44} showWordmark />
          <OfflineBadge />
        </View>

        {/* Bottom Content Section */}
        <Animated.View
          style={[
            styles.bottomContent,
            {
              paddingBottom: Math.max(insets.bottom, 16) + 12,
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Gold Accent Rule */}
          <View style={styles.goldAccentBar} />

          {/* Overline */}
          <Text style={styles.overline}>HÀ NỘI  •  VIỆT NAM</Text>

          {/* Main Museum Serif Title */}
          <Text style={styles.heroTitle}>
            Bảo tàng Lịch sử{'\n'}Quốc gia Việt Nam
          </Text>

          {/* Address Row */}
          <View style={styles.addressRow}>
            <Ionicons
              name="location-outline"
              size={17}
              color={COLORS.textSecondary}
              style={styles.addressIcon}
            />
            <Text style={styles.addressText}>1 Tràng Tiền, Hà Nội</Text>
          </View>

          {/* Primary Gold CTA Button */}
          <Pressable
            onPress={handleStart}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Bắt đầu khám phá"
          >
            <Text style={styles.primaryButtonText}>Bắt đầu khám phá</Text>
            <View style={styles.arrowContainer}>
              <Feather name="arrow-right" size={20} color={COLORS.textOnGold} />
            </View>
          </Pressable>

          {/* Secondary Skip Action */}
          <Pressable
            onPress={handleSkip}
            style={({ pressed }) => [styles.skipButton, pressed && { opacity: 0.6 }]}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Bỏ qua giới thiệu"
          >
            <Text style={styles.skipText}>Bỏ qua giới thiệu</Text>
          </Pressable>
        </Animated.View>

        {/* Interactive status toast while previewing Screen 01 */}
        {toastMessage && (
          <View
            style={[styles.toastPill, { top: insets.top + 72 }]}
            pointerEvents="none"
          >
            <View style={styles.toastDot} />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        )}
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  heroBg: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
  },
  topVignette: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '62%',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
  },
  bottomContent: {
    paddingHorizontal: SPACING.xxl,
  },
  goldAccentBar: {
    width: 34,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginBottom: 12,
  },
  overline: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.goldPrimary,
    letterSpacing: 2.3,
    marginBottom: 10,
  },
  heroTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 33,
    lineHeight: 42,
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  addressIcon: {
    marginRight: 6,
  },
  addressText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  primaryButton: {
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryButtonPressed: {
    backgroundColor: COLORS.goldPressed,
    transform: [{ scale: 0.985 }],
  },
  primaryButtonText: {
    fontFamily: FONTS.sansBold,
    fontSize: 16,
    color: COLORS.textOnGold,
    letterSpacing: 0.1,
  },
  arrowContainer: {
    position: 'absolute',
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButton: {
    alignSelf: 'center',
    marginTop: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  skipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  toastPill: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(19, 25, 27, 0.94)',
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    marginHorizontal: 20,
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
