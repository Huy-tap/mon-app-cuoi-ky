import React, { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import {
  formatDurationMMSS,
  getTourStopsWithExhibits,
  type TourStopExhibit,
  type TourWithMeta,
} from '../db';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface StartTourScreenProps {
  tour: TourWithMeta;
  onBack: () => void;
  onOpenDirectionsMap: (tour: TourWithMeta, focusExhibitCode: string) => void;
  onOpenItinerary: (tour: TourWithMeta) => void;
}

export function StartTourScreen({
  tour,
  onBack,
  onOpenDirectionsMap,
  onOpenItinerary,
}: StartTourScreenProps) {
  const insets = useSafeAreaInsets();
  const [nextStop, setNextStop] = useState<TourStopExhibit | null>(null);

  useEffect(() => {
    let mounted = true;
    getTourStopsWithExhibits(tour.id)
      .then((stops) => {
        if (!mounted || stops.length === 0) return;
        const firstUnvisited = stops.find((s) => !s.isVisited) ?? stops[0];
        setNextStop(firstUnvisited);
      })
      .catch((err) => console.warn('[StartTour] Query error:', err));
    return () => {
      mounted = false;
    };
  }, [tour.id]);

  const heroSource =
    nextStop?.code === 'EX-001' || tour.id === 'TOUR-01'
      ? BRAND_ASSETS.startTourHero
      : (nextStop && EXHIBIT_IMAGES[nextStop.imageKey]) || BRAND_ASSETS.startTourHero;

  const isFirstStop = !nextStop || nextStop.stopOrder === 1;

  return (
    <View style={styles.root}>
      <SubHeader title="Bắt đầu tham quan" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 22 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Atmospheric Gallery Hero */}
        <View style={styles.heroWrap}>
          <Image source={heroSource} style={styles.heroImg} resizeMode="cover" />
          <LinearGradient
            colors={['transparent', 'rgba(11, 15, 16, 0.5)', COLORS.bgPrimary]}
            locations={[0.45, 0.8, 1]}
            style={styles.heroFade}
          />
          {tour.id !== 'TOUR-01' && nextStop && (
            <View style={styles.floatingPin}>
              <Text style={styles.floatingPinText}>{nextStop.stopOrder}</Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          {/* Overline */}
          <Text style={styles.overline}>
            {isFirstStop ? 'ĐIỂM ĐẦU TIÊN' : `ĐIỂM TIẾP THEO • SỐ ${nextStop?.stopOrder}`}
          </Text>

          {/* Exhibit Title */}
          <Text style={styles.exhibitTitle}>
            {nextStop?.title ?? 'Trống đồng Ngọc Lũ'}
          </Text>

          {/* Room + Code */}
          <View style={styles.locRow}>
            <Ionicons
              name="location-outline"
              size={17}
              color={COLORS.textSecondary}
              style={{ marginRight: 5 }}
            />
            <Text style={styles.locText}>
              {nextStop?.room ?? 'Phòng Văn hóa Đông Sơn'}  •  {nextStop?.code ?? 'EX-001'}
            </Text>
          </View>

          {/* Visitor Hint */}
          <Text style={styles.hintText}>
            Đến tủ trưng bày và quét mã QR trên nhãn.
          </Text>

          {/* Audio Duration Info Bar */}
          <View style={styles.audioInfoBar}>
            <View style={styles.audioLeft}>
              <Feather name="headphones" size={20} color={COLORS.goldPrimary} />
              <View style={styles.vDivider} />
              <Text style={styles.audioLabel}>Thuyết minh</Text>
            </View>
            <Text style={styles.audioDuration}>
              {formatDurationMMSS(nextStop?.audioDurationSec ?? 25)}
            </Text>
          </View>

          {/* Primary Gold CTA -> Opens Màn 20 (Bản đồ khi bắt đầu) */}
          <Pressable
            onPress={() =>
              onOpenDirectionsMap(tour, nextStop?.code ?? 'EX-001')
            }
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && { backgroundColor: COLORS.goldPressed },
            ]}
          >
            <Feather name="map" size={21} color={COLORS.textOnGold} />
            <Text style={styles.primaryBtnText}>Chỉ đường đến hiện vật</Text>
          </Pressable>

          {/* Secondary Dark Row -> Opens Màn 17 (Xem lộ trình) */}
          <Pressable
            onPress={() => onOpenItinerary(tour)}
            style={({ pressed }) => [
              styles.secondaryBtn,
              pressed && { opacity: 0.8 },
            ]}
          >
            <MaterialCommunityIcons
              name="map-marker-path"
              size={22}
              color={COLORS.textPrimary}
            />
            <View style={styles.vDivider} />
            <Text style={styles.secondaryBtnText}>Xem lộ trình</Text>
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
    height: 310,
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
    height: 92,
  },
  floatingPin: {
    position: 'absolute',
    top: 32,
    right: 28,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(11, 15, 16, 0.85)',
    borderWidth: 2,
    borderColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingPinText: {
    fontFamily: FONTS.sansBold,
    fontSize: 16,
    color: COLORS.goldPrimary,
  },
  body: {
    paddingHorizontal: SPACING.xl,
    paddingTop: 4,
  },
  overline: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12.5,
    letterSpacing: 2.2,
    color: COLORS.goldPrimary,
    marginBottom: 8,
  },
  exhibitTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 30,
    lineHeight: 38,
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  locText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  hintText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    color: COLORS.textSecondary,
    marginBottom: 18,
  },
  audioInfoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 54,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  audioLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  vDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.borderSubtle,
  },
  audioLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  audioDuration: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  primaryBtn: {
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 12,
  },
  primaryBtnText: {
    fontFamily: FONTS.serifBold,
    fontSize: 18,
    color: COLORS.textOnGold,
  },
  secondaryBtn: {
    height: 54,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  secondaryBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
});
