import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface TourGuideScreenProps {
  onBack: () => void;
  onOpenSettings: () => void;
}

const GUIDE_STEPS = [
  {
    key: 'tour',
    title: 'Chọn tuyến',
    desc: 'Xem thứ tự và thời gian các điểm dừng.',
  },
  {
    key: 'qr',
    title: 'Nhận diện hiện vật',
    desc: 'Quét mã QR hoặc nhập mã trên nhãn.',
  },
  {
    key: 'audio',
    title: 'Nghe thuyết minh',
    desc: 'Dùng tai nghe khi tham quan.',
  },
] as const;

export function TourGuideScreen({ onBack, onOpenSettings }: TourGuideScreenProps) {
  const insets = useSafeAreaInsets();

  const renderIcon = (key: (typeof GUIDE_STEPS)[number]['key']) => {
    switch (key) {
      case 'tour':
        return (
          <MaterialCommunityIcons
            name="map-marker-path"
            size={34}
            color={COLORS.goldPrimary}
          />
        );
      case 'qr':
        return (
          <MaterialCommunityIcons
            name="qrcode-scan"
            size={32}
            color={COLORS.goldPrimary}
          />
        );
      case 'audio':
        return <Feather name="headphones" size={32} color={COLORS.goldPrimary} />;
    }
  };

  return (
    <View style={styles.root}>
      <SubHeader title="Hướng dẫn tham quan" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Museum Gallery Hall Hero Banner */}
        <View style={styles.heroWrap}>
          <Image
            source={BRAND_ASSETS.guideHallHero}
            style={styles.heroImg}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(11, 15, 16, 0.5)', COLORS.bgPrimary]}
            locations={[0.45, 0.8, 1]}
            style={styles.heroFade}
          />
        </View>

        <View style={styles.body}>
          <Text style={styles.heading}>Trước khi bắt đầu</Text>

          {/* 3 Guided Steps */}
          {GUIDE_STEPS.map((step, index) => (
            <View key={step.key}>
              <View style={styles.stepRow}>
                <View style={styles.iconBox}>{renderIcon(step.key)}</View>
                <View style={styles.stepTextCol}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepDesc}>{step.desc}</Text>
                </View>
              </View>
              {index < GUIDE_STEPS.length - 1 && <View style={styles.divider} />}
            </View>
          ))}

          {/* Deep Teal CTA -> Opens Screen 08 (Cài đặt) */}
          <Pressable
            onPress={onOpenSettings}
            style={({ pressed }) => [
              styles.ctaBtn,
              pressed && { backgroundColor: COLORS.tealHighlight },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Tùy chỉnh trải nghiệm"
          >
            <Feather name="sliders" size={20} color={COLORS.textPrimary} />
            <Text style={styles.ctaText}>Tùy chỉnh trải nghiệm</Text>
          </Pressable>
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
    flexGrow: 1,
  },
  heroWrap: {
    width: '100%',
    height: 250,
    position: 'relative',
    overflow: 'hidden',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
  },
  body: {
    paddingHorizontal: SPACING.xxl,
    paddingTop: 8,
  },
  heading: {
    fontFamily: FONTS.serifBold,
    fontSize: 31,
    color: COLORS.textPrimary,
    marginBottom: 22,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 18,
  },
  iconBox: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTextCol: {
    flex: 1,
  },
  stepTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  stepDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
  },
  ctaBtn: {
    marginTop: 28,
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.tealSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  ctaText: {
    fontFamily: FONTS.serifBold,
    fontSize: 17,
    color: COLORS.textPrimary,
  },
});
