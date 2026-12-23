import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  type ImageSourcePropType,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { DauVietLogo } from '../components/DauVietLogo';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  image: ImageSourcePropType;
  title: string;
  subtitle: string;
  ctaLabel: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'slide-02',
    image: BRAND_ASSETS.onboarding02Tour,
    title: 'Chọn tuyến tham quan',
    subtitle: 'Theo lộ trình gợi ý hoặc tự khám phá từng phòng trưng bày.',
    ctaLabel: 'Tiếp theo',
  },
  {
    id: 'slide-03',
    image: BRAND_ASSETS.onboarding03ThreeD,
    title: 'Chạm vào hiện vật',
    subtitle: 'Xoay mô hình 3D và chạm vào từng chi tiết để nghe câu chuyện phía sau.',
    ctaLabel: 'Tiếp theo',
  },
  {
    id: 'slide-04',
    image: BRAND_ASSETS.onboarding04Offline,
    title: 'Khám phá ngoại tuyến',
    subtitle: 'Bản đồ, hình ảnh và thuyết minh luôn sẵn sàng, kể cả khi không có mạng.',
    ctaLabel: 'Vào trang chủ',
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
  onSkip: () => void;
}

export function OnboardingScreen({ onComplete, onSkip }: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const handleMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    if (idx >= 0 && idx < SLIDES.length) {
      setActiveIndex(idx);
    }
  };

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      const nextIdx = activeIndex + 1;
      setActiveIndex(nextIdx);
      listRef.current?.scrollToIndex({ index: nextIdx, animated: true });
    } else {
      onComplete();
    }
  };

  const currentSlide = SLIDES[activeIndex];

  return (
    <View style={styles.root}>
      {/* Top Bar: Dấu Việt Logo + Bỏ qua */}
      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        <DauVietLogo size={42} showWordmark />
        <Pressable
          onPress={onSkip}
          hitSlop={12}
          style={({ pressed }) => [styles.skipBtn, pressed && { opacity: 0.6 }]}
          accessibilityRole="button"
          accessibilityLabel="Bỏ qua giới thiệu"
        >
          <Text style={styles.skipText}>Bỏ qua</Text>
        </Pressable>
      </View>

      {/* Horizontal Swipable Artwork Carousel (Screens 02 -> 03 -> 04) */}
      <View style={styles.carouselContainer}>
        <FlatList
          ref={listRef}
          data={SLIDES}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          renderItem={({ item }) => (
            <View style={styles.slideFrame}>
              <Image source={item.image} style={styles.slideImage} resizeMode="cover" />
              {/* Top & bottom soft gradient blends seamlessly into #0B0F10 */}
              <LinearGradient
                colors={[COLORS.bgPrimary, 'transparent']}
                style={styles.slideTopFade}
                pointerEvents="none"
              />
              <LinearGradient
                colors={['transparent', 'rgba(11, 15, 16, 0.72)', COLORS.bgPrimary]}
                locations={[0, 0.65, 1]}
                style={styles.slideBottomFade}
                pointerEvents="none"
              />
            </View>
          )}
        />
      </View>

      {/* Bottom Copy + 3-Dash Indicator + Gold CTA Button */}
      <View
        style={[
          styles.bottomPanel,
          { paddingBottom: Math.max(insets.bottom, 16) + 14 },
        ]}
      >
        {/* 3-Dash Progress Indicator matching Designs 02, 03, 04 */}
        <View style={styles.indicatorRow}>
          {SLIDES.map((s, idx) => {
            const isActive = idx === activeIndex;
            return (
              <View
                key={s.id}
                style={[styles.indicatorDash, isActive && styles.indicatorDashActive]}
              />
            );
          })}
        </View>

        {/* Serif Headline */}
        <Text style={styles.title}>{currentSlide.title}</Text>

        {/* Subtitle */}
        <Text style={styles.subtitle}>{currentSlide.subtitle}</Text>

        {/* Gold Primary Action Button */}
        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.ctaButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={currentSlide.ctaLabel}
        >
          <Text style={styles.ctaText}>{currentSlide.ctaLabel}</Text>
          <View style={styles.arrowPos}>
            <Feather name="arrow-right" size={20} color={COLORS.textOnGold} />
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingBottom: 6,
    zIndex: 10,
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  skipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  carouselContainer: {
    flex: 1,
    width: '100%',
  },
  slideFrame: {
    width: SCREEN_WIDTH,
    flex: 1,
    position: 'relative',
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  slideTopFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 36,
  },
  slideBottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 92,
  },
  bottomPanel: {
    paddingHorizontal: SPACING.xxl,
    paddingTop: 8,
    backgroundColor: COLORS.bgPrimary,
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  indicatorDash: {
    width: 18,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  indicatorDashActive: {
    width: 34,
    backgroundColor: COLORS.goldPrimary,
  },
  title: {
    fontFamily: FONTS.serifBold,
    fontSize: 31,
    lineHeight: 39,
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textSecondary,
    minHeight: 48,
    marginBottom: 24,
  },
  ctaButton: {
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  ctaButtonPressed: {
    backgroundColor: COLORS.goldPressed,
    transform: [{ scale: 0.985 }],
  },
  ctaText: {
    fontFamily: FONTS.sansBold,
    fontSize: 16,
    color: COLORS.textOnGold,
  },
  arrowPos: {
    position: 'absolute',
    right: 20,
  },
});
