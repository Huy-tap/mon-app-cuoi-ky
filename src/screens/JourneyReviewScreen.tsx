import React, { useEffect, useMemo, useState } from 'react';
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
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import {
  computeTourProgress,
  getAllExhibitsWithState,
  getTourStopsWithExhibits,
  ROOM_METADATA,
  type TourStopExhibit,
  type TourWithMeta,
} from '../db';
import { useAudioState } from '../services/audioManager';
import { DauVietLogo } from '../components/DauVietLogo';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface JourneyReviewScreenProps {
  tour: TourWithMeta;
  onBack: () => void;
  onOpenExhibit: (exhibitCode: string) => void;
  onGoHome: () => void;
}

/**
 * Screen 57: Journey Review ("Hành trình của bạn").
 * Displays the completed tour summary, timeline of all visited stops with inline
 * bookmark hearts from SQLite, and a golden "Về trang chủ" CTA.
 */
export function JourneyReviewScreen({
  tour,
  onBack,
  onOpenExhibit,
  onGoHome,
}: JourneyReviewScreenProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();

  const [stops, setStops] = useState<TourStopExhibit[]>([]);
  const [bookmarkedCodes, setBookmarkedCodes] = useState<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;
    Promise.all([getTourStopsWithExhibits(tour.id), getAllExhibitsWithState()])
      .then(([stopList, allExhibits]) => {
        if (!mounted) return;
        setStops(stopList);
        setBookmarkedCodes(
          new Set(allExhibits.filter((e) => e.isBookmarked).map((e) => e.code))
        );
      })
      .catch((err) => console.warn('[JourneyReview] Load error:', err));
    return () => {
      mounted = false;
    };
  }, [tour.id]);

  const progress = useMemo(() => computeTourProgress(stops), [stops]);

  return (
    <View style={styles.root}>
      {/* Custom Header: Back | Hành trình của bạn | Dong Son Logo */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          onPress={onBack}
          hitSlop={12}
          style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.6 }]}
        >
          <Feather name="chevron-left" size={26} color={COLORS.textPrimary} />
        </Pressable>

        <Text style={styles.headerTitle}>Hành trình của bạn</Text>

        <View style={[styles.headerBtn, { alignItems: 'flex-end' }]}>
          <DauVietLogo size={34} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingBottom:
              Math.max(insets.bottom, 16) + (audio.exhibit ? 104 : 24),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Tour Hero Card */}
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
            <Text style={styles.bannerTitle} numberOfLines={3}>
              {tour.title}
            </Text>
          </LinearGradient>
        </View>

        {/* Summary Row: ✓ Hoàn thành N/N  |  100% */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryLeft}>
            <View style={styles.goldCheckCircle}>
              <Feather name="check" size={14} color={COLORS.textOnGold} />
            </View>
            <Text style={styles.summaryTitle}>
              Hoàn thành {progress.completed}/{progress.total || tour.stopCount}
            </Text>
          </View>
          <Text style={styles.summaryPct}>{progress.percent}%</Text>
        </View>

        {/* Completed Vertical Timeline */}
        <View style={styles.timelineWrap}>
          {stops.map((stop, idx) => {
            const isLast = idx === stops.length - 1;
            const thumb = EXHIBIT_IMAGES[stop.imageKey];
            const shortRoom =
              ROOM_METADATA[stop.room]?.shortTitle.replace(/^Phòng\s+/i, '') ??
              stop.room;
            const isBookmarked = bookmarkedCodes.has(stop.code);

            return (
              <View key={stop.code} style={styles.timelineRow}>
                {/* Left Vertical Gold Line + Teal Checkmark */}
                <View style={styles.railCol}>
                  <View
                    style={[
                      styles.checkNode,
                      !stop.isVisited && styles.checkNodePending,
                    ]}
                  >
                    {stop.isVisited ? (
                      <Feather name="check" size={13} color="#FFFFFF" />
                    ) : (
                      <Text style={styles.checkNodeNum}>{stop.stopOrder}</Text>
                    )}
                  </View>
                  {!isLast && <View style={styles.railLine} />}
                </View>

                {/* Exhibit Card */}
                <Pressable
                  onPress={() => onOpenExhibit(stop.code)}
                  style={({ pressed }) => [
                    styles.stopCard,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  {thumb && (
                    <Image
                      source={thumb}
                      style={styles.stopThumb}
                      resizeMode="cover"
                    />
                  )}
                  <View style={styles.stopInfo}>
                    <Text style={styles.stopTitle} numberOfLines={1}>
                      {stop.title}
                    </Text>
                    <View style={styles.stopMetaRow}>
                      <Text style={styles.stopMeta} numberOfLines={1}>
                        {stop.code}  •  {shortRoom}
                      </Text>
                      {isBookmarked && (
                        <Ionicons
                          name="heart"
                          size={14}
                          color={COLORS.goldPrimary}
                        />
                      )}
                    </View>
                  </View>
                  <Feather
                    name="chevron-right"
                    size={19}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>
            );
          })}
        </View>

        {/* Bottom Gold CTA: Về trang chủ */}
        <Pressable
          onPress={onGoHome}
          style={({ pressed }) => [
            styles.homeBtn,
            pressed && { backgroundColor: COLORS.goldPressed },
          ]}
        >
          <Feather name="home" size={20} color={COLORS.textOnGold} />
          <Text style={styles.homeBtnText}>Về trang chủ</Text>
        </Pressable>
      </ScrollView>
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
    paddingHorizontal: SPACING.xl,
    paddingBottom: 10,
  },
  headerBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 22,
    color: COLORS.textPrimary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: 6,
  },
  tourBanner: {
    height: 122,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: '#121A1C',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 18,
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
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  bannerTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 23,
    lineHeight: 30,
    color: COLORS.textPrimary,
    maxWidth: '64%',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  goldCheckCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textPrimary,
  },
  summaryPct: {
    fontFamily: FONTS.sansBold,
    fontSize: 17,
    color: COLORS.textPrimary,
  },
  timelineWrap: {
    marginBottom: 20,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  railCol: {
    width: 30,
    alignItems: 'center',
  },
  checkNode: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2B7A78',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
  },
  checkNodePending: {
    backgroundColor: COLORS.bgPrimary,
    borderWidth: 1.5,
    borderColor: COLORS.goldPrimary,
  },
  checkNodeNum: {
    fontFamily: FONTS.sansBold,
    fontSize: 11,
    color: COLORS.goldPrimary,
  },
  railLine: {
    flex: 1,
    width: 1.5,
    backgroundColor: 'rgba(221, 168, 83, 0.55)',
    marginVertical: 3,
  },
  stopCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 8,
    paddingRight: 12,
    marginLeft: 8,
    marginBottom: 10,
    gap: 11,
  },
  stopThumb: {
    width: 78,
    height: 58,
    borderRadius: RADII.md,
    backgroundColor: '#161D1F',
  },
  stopInfo: {
    flex: 1,
  },
  stopTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 16,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  stopMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stopMeta: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    color: COLORS.textMuted,
    flexShrink: 1,
  },
  homeBtn: {
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  homeBtnText: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textOnGold,
  },
});
