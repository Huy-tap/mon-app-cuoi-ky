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
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import {
  computeTourProgress,
  getActiveTourId,
  getTourStopsWithExhibits,
  ROOM_METADATA,
  setActiveTourId,
  type TourStopExhibit,
  type TourWithMeta,
} from '../db';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface TourItineraryScreenProps {
  tour: TourWithMeta;
  onBack: () => void;
  onOpenTourMap: (tour: TourWithMeta) => void;
  onOpenExhibit: (code: string) => void;
  onStartTour: (tour: TourWithMeta) => void;
  onTourCompleted: (tour: TourWithMeta) => void;
}

export function TourItineraryScreen({
  tour,
  onBack,
  onOpenTourMap,
  onOpenExhibit,
  onStartTour,
  onTourCompleted,
}: TourItineraryScreenProps) {
  const insets = useSafeAreaInsets();
  const [stops, setStops] = useState<TourStopExhibit[]>([]);
  const [isCurrentActiveTour, setIsCurrentActiveTour] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([getTourStopsWithExhibits(tour.id), getActiveTourId()])
      .then(([list, activeId]) => {
        if (!mounted) return;
        setStops(list);
        setIsCurrentActiveTour(activeId === tour.id);
      })
      .catch((err) => console.warn('[Itinerary] Query error:', err));

    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [tour.id]);

  const progress = computeTourProgress(stops);
  const nextUnvisited = stops.find((s) => !s.isVisited) ?? null;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400);
  };

  const handlePrimaryAction = async () => {
    if (!isCurrentActiveTour) {
      await setActiveTourId(tour.id);
      onStartTour(tour);
      return;
    }
    if (progress.percent === 100) {
      onTourCompleted(tour);
      return;
    }
    if (nextUnvisited) {
      onOpenExhibit(nextUnvisited.code);
      return;
    }
    onStartTour(tour);
  };

  const primaryCtaLabel = !isCurrentActiveTour
    ? 'Bắt đầu tham quan'
    : progress.percent === 100
      ? 'Xem hoàn thành tuyến'
      : progress.remaining === 1
        ? 'Đến điểm cuối'
        : 'Đến điểm tiếp theo';

  return (
    <View style={styles.root}>
      <SubHeader
        title={isCurrentActiveTour ? 'Tiến độ tham quan' : 'Lộ trình'}
        onBack={onBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Tour Header Card */}
        <View style={styles.tourBanner}>
          <Image
            source={BRAND_ASSETS.tourBannerDongSon}
            style={styles.bannerImg}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['#121A1C', '#121A1C', 'rgba(18, 26, 28, 0.7)', 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            locations={[0, 0.42, 0.65, 1]}
            style={styles.bannerGradient}
          >
            <Text style={styles.bannerTitle} numberOfLines={2}>
              {tour.title}
            </Text>
            <Text style={styles.bannerMeta}>
              {stops.length || tour.stopCount} điểm dừng  •  {tour.estimatedMinutes} phút
            </Text>
          </LinearGradient>
        </View>

        {/* MÀN 54: Live Progress Bar Card when tour is active or has visited stops */}
        {(isCurrentActiveTour || progress.completed > 0) && stops.length > 0 && (
          <View style={styles.progressCard}>
            <View style={styles.progressRow}>
              <Text style={styles.progressText}>
                Đã xem {progress.completed}/{progress.total}  •  Còn{' '}
                {progress.remaining} điểm
              </Text>
              <Text style={styles.progressPct}>{progress.percent}%</Text>
            </View>
            <View style={styles.progressBg}>
              <View
                style={[styles.progressFill, { width: `${progress.percent}%` }]}
              />
            </View>
          </View>
        )}

        {/* Vertical Timeline of Numbered Stops (1 -> N) */}
        <View style={styles.timelineContainer}>
          {stops.map((stop, idx) => {
            const isLast = idx === stops.length - 1;
            const isNextHighlight =
              isCurrentActiveTour && nextUnvisited?.code === stop.code;
            const thumb = EXHIBIT_IMAGES[stop.imageKey];
            const shortRoom =
              ROOM_METADATA[stop.room]?.shortTitle.replace(/^Phòng\s+/i, '') ??
              stop.room;

            return (
              <View key={stop.code} style={styles.timelineRow}>
                {/* Left Timeline Column: Number Circle + Vertical Connector */}
                <View style={styles.railCol}>
                  <View
                    style={[
                      styles.stepCircle,
                      stop.isVisited && styles.stepCircleVisited,
                    ]}
                  >
                    {stop.isVisited ? (
                      <Feather name="check" size={14} color="#FFFFFF" />
                    ) : (
                      <Text style={styles.stepCircleText}>{stop.stopOrder}</Text>
                    )}
                  </View>
                  {!isLast && <View style={styles.railLine} />}
                </View>

                {/* Right Exhibit Content Card (Màn 54 highlights active next stop in Deep Teal) */}
                <Pressable
                  onPress={() => onOpenExhibit(stop.code)}
                  style={({ pressed }) => [
                    styles.itemContent,
                    isNextHighlight && styles.itemContentHighlight,
                    !isNextHighlight && !isLast && styles.itemBorder,
                    pressed && { opacity: 0.78 },
                  ]}
                >
                  {thumb && (
                    <Image
                      source={thumb}
                      style={styles.itemThumb}
                      resizeMode="cover"
                    />
                  )}
                  <View style={styles.itemTextCol}>
                    <Text style={styles.itemTitle} numberOfLines={2}>
                      {stop.title}
                    </Text>
                    <Text style={styles.itemSub} numberOfLines={1}>
                      {stop.code}  •  {shortRoom}
                    </Text>
                  </View>
                  <Feather
                    name="chevron-right"
                    size={20}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>
            );
          })}
        </View>

        {/* Map Action Row -> Opens Màn 18 (Sơ đồ tuyến) */}
        <Pressable
          onPress={() => onOpenTourMap(tour)}
          style={({ pressed }) => [styles.mapRow, pressed && { opacity: 0.82 }]}
        >
          <View style={styles.mapRowLeft}>
            <Feather name="map" size={21} color={COLORS.goldPrimary} />
            <View style={styles.vDivider} />
            <Text style={styles.mapRowText}>Xem bản đồ tuyến</Text>
          </View>
          <Feather name="chevron-right" size={20} color={COLORS.textPrimary} />
        </Pressable>

        {/* Primary Gold CTA: Bắt đầu / Đến điểm tiếp theo / Đến điểm cuối / Xem hoàn thành */}
        <Pressable
          onPress={handlePrimaryAction}
          style={({ pressed }) => [
            styles.startBtn,
            pressed && { backgroundColor: COLORS.goldPressed },
          ]}
        >
          <Text style={styles.startBtnText}>{primaryCtaLabel}</Text>
          <Feather name="arrow-right" size={20} color={COLORS.textOnGold} />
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
    paddingTop: 6,
  },
  tourBanner: {
    height: 118,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: '#121A1C',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 20,
  },
  bannerImg: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '62%',
    height: '100%',
  },
  bannerGradient: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  bannerTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 20,
    lineHeight: 26,
    color: COLORS.textPrimary,
    maxWidth: '72%',
  },
  bannerMeta: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  timelineContainer: {
    marginBottom: 14,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  railCol: {
    width: 36,
    alignItems: 'center',
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: COLORS.goldPrimary,
    backgroundColor: COLORS.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },
  stepCircleVisited: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  stepCircleText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13.5,
    color: COLORS.goldPrimary,
  },
  railLine: {
    flex: 1,
    width: 1.5,
    backgroundColor: 'rgba(221, 168, 83, 0.5)',
    marginVertical: 4,
  },
  itemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    marginLeft: 8,
    gap: 12,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  itemThumb: {
    width: 72,
    height: 72,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  itemTextCol: {
    flex: 1,
  },
  itemTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  itemSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  mapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  mapRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  vDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.borderSubtle,
  },
  mapRowText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  startBtn: {
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  progressCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 16,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 9,
  },
  progressText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  progressPct: {
    fontFamily: FONTS.sansBold,
    fontSize: 14.5,
    color: COLORS.textPrimary,
  },
  progressBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: COLORS.goldPrimary,
  },
  itemContentHighlight: {
    backgroundColor: '#163F42',
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: 'rgba(221, 168, 83, 0.45)',
    paddingHorizontal: 10,
    marginVertical: 4,
  },
  startBtnText: {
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
