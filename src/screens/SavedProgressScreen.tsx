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
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import {
  computeTourProgress,
  getActiveTourId,
  getAllExhibitsWithState,
  getAllTours,
  getTourStopsWithExhibits,
  ROOM_METADATA,
  toggleExhibitBookmark,
  type ExhibitWithState,
  type TourStopExhibit,
  type TourWithMeta,
} from '../db';
import { DauVietLogo } from '../components/DauVietLogo';
import { OfflineBadge } from '../components/OfflineBadge';
import { BottomTabBar, type BottomTabKey } from '../components/BottomTabBar';
import { useAudioState } from '../services/audioManager';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface SavedProgressScreenProps {
  onOpenExhibit: (code: string) => void;
  onContinueTour: (tour: TourWithMeta) => void;
  onOpenCatalog: () => void;
  onSelectTab: (tab: BottomTabKey) => void;
}

export function SavedProgressScreen({
  onOpenExhibit,
  onContinueTour,
  onOpenCatalog,
  onSelectTab,
}: SavedProgressScreenProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();
  const [allExhibits, setAllExhibits] = useState<ExhibitWithState[]>([]);
  const [activeTour, setActiveTour] = useState<TourWithMeta | null>(null);
  const [hasExplicitActiveTour, setHasExplicitActiveTour] = useState<boolean>(false);
  const [tourStops, setTourStops] = useState<TourStopExhibit[]>([]);
  const [subTab, setSubTab] = useState<'bookmarked' | 'visited'>('bookmarked');

  useEffect(() => {
    let mounted = true;
    async function load() {
      const [exhibits, tours, activeId] = await Promise.all([
        getAllExhibitsWithState(),
        getAllTours(),
        getActiveTourId(),
      ]);
      if (!mounted) return;
      setAllExhibits(exhibits);
      setHasExplicitActiveTour(Boolean(activeId));

      const targetTour =
        tours.find((t) => t.id === activeId) ?? tours[0] ?? null;
      setActiveTour(targetTour);
      if (targetTour) {
        const stops = await getTourStopsWithExhibits(targetTour.id);
        if (mounted) setTourStops(stops);
      }
    }
    load().catch((err) => console.warn('[Saved] Load error:', err));
    return () => {
      mounted = false;
    };
  }, []);

  const tourStopCodeSet = useMemo(
    () => new Set(tourStops.map((s) => s.code)),
    [tourStops]
  );

  const bookmarkedList = useMemo(
    () => allExhibits.filter((e) => e.isBookmarked),
    [allExhibits]
  );
  const visitedList = useMemo(
    () => allExhibits.filter((e) => e.isVisited),
    [allExhibits]
  );
  const tourProgress = useMemo(
    () => computeTourProgress(tourStops),
    [tourStops]
  );

  const displayedList =
    subTab === 'bookmarked' ? bookmarkedList : visitedList;

  const handleToggleHeart = async (code: string) => {
    const next = await toggleExhibitBookmark(code);
    setAllExhibits((prev) =>
      prev.map((e) => (e.code === code ? { ...e, isBookmarked: next } : e))
    );
  };

  return (
    <View style={styles.root}>
      {/* Top Brand Header */}
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <DauVietLogo size={42} showWordmark />
        <OfflineBadge />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          audio.exhibit ? { paddingBottom: 100 } : undefined,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Đã lưu & Tiến độ</Text>
        <View style={styles.goldBar} />

        {/* 3-Column Deep Teal Stats Card (Yêu thích | Đã xem | Tuyến đi) */}
        <View style={styles.statsCard}>
          <View style={styles.statCol}>
            <Ionicons name="heart-outline" size={24} color={COLORS.goldPrimary} />
            <Text style={styles.statNumber}>{bookmarkedList.length}</Text>
            <Text style={styles.statLabel}>Yêu thích</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statCol}>
            <Feather name="eye" size={23} color={COLORS.textPrimary} />
            <Text style={styles.statNumber}>
              {visitedList.length}/{allExhibits.length || 30}
            </Text>
            <Text style={styles.statLabel}>Đã xem</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statCol}>
            <MaterialCommunityIcons
              name="map-marker-path"
              size={24}
              color={COLORS.goldPrimary}
            />
            <Text style={styles.statNumber}>
              {tourProgress.completed}/{tourProgress.total || 6}
            </Text>
            <Text style={styles.statLabel}>Tuyến đi</Text>
          </View>
        </View>

        {/* Active Tour Progress Card */}
        {activeTour && (
          <Pressable
            onPress={() => onContinueTour(activeTour)}
            style={({ pressed }) => [styles.tourCard, pressed && { opacity: 0.9 }]}
          >
            <Image
              source={BRAND_ASSETS.tourBannerDongSon}
              style={styles.tourBgImg}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['#131A1D', '#131A1D', 'rgba(19, 26, 29, 0.72)', 'transparent']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              locations={[0, 0.45, 0.68, 1]}
              style={styles.tourCardOverlay}
            >
              <View style={styles.tourGoldLine} />
              <Text style={styles.tourTitle} numberOfLines={2}>
                {activeTour.title}
              </Text>
              <Text style={styles.tourMeta}>
                {tourProgress.percent}%  •  Còn {tourProgress.remaining} điểm
              </Text>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${tourProgress.percent}%` },
                  ]}
                />
              </View>

              <View style={styles.continueRow}>
                <Text style={styles.continueText}>Tiếp tục</Text>
                <Feather name="chevron-right" size={16} color={COLORS.goldPrimary} />
              </View>
            </LinearGradient>
          </Pressable>
        )}

        {/* Sub-Tabs: Yêu thích (X) | Đã xem (Y) */}
        <View style={styles.subTabsRow}>
          <Pressable
            onPress={() => setSubTab('bookmarked')}
            style={[
              styles.subTabBtn,
              subTab === 'bookmarked' && styles.subTabBtnActive,
            ]}
          >
            <Text
              style={[
                styles.subTabText,
                subTab === 'bookmarked' && styles.subTabTextActive,
              ]}
            >
              Yêu thích ({bookmarkedList.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setSubTab('visited')}
            style={[
              styles.subTabBtn,
              subTab === 'visited' && styles.subTabBtnActive,
            ]}
          >
            <Text
              style={[
                styles.subTabText,
                subTab === 'visited' && styles.subTabTextActive,
              ]}
            >
              Đã xem ({visitedList.length})
            </Text>
          </Pressable>
        </View>

        {/* Exhibit Cards List */}
        {displayedList.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons
              name={subTab === 'bookmarked' ? 'heart-outline' : 'eye-off-outline'}
              size={34}
              color={COLORS.textMuted}
              style={{ marginBottom: 10 }}
            />
            <Text style={styles.emptyTitle}>
              {subTab === 'bookmarked'
                ? 'Chưa có hiện vật yêu thích'
                : 'Chưa đánh dấu hiện vật nào'}
            </Text>
            <Text style={styles.emptySub}>
              {subTab === 'bookmarked'
                ? 'Chạm vào biểu tượng trái tim ở danh mục hoặc trang chi tiết để lưu lại.'
                : 'Mở hiện vật và bấm "Đánh dấu đã xem" để theo dõi tiến độ tham quan.'}
            </Text>
            <Pressable
              onPress={onOpenCatalog}
              style={({ pressed }) => [
                styles.emptyBtn,
                pressed && { backgroundColor: COLORS.goldPressed },
              ]}
            >
              <Text style={styles.emptyBtnText}>Khám phá danh mục</Text>
            </Pressable>
          </View>
        ) : (
          displayedList.map((item) => {
            const imgSrc = EXHIBIT_IMAGES[item.imageKey];
            const shortRoom =
              ROOM_METADATA[item.room]?.shortTitle.replace(/^Phòng\s+/i, '') ??
              item.room;
            const isOutOfActiveTour =
              hasExplicitActiveTour &&
              tourStopCodeSet.size > 0 &&
              !tourStopCodeSet.has(item.code);

            // MÀN 50: Compact horizontal cards for "Đã xem" tab with "Ngoài tuyến" badge
            if (subTab === 'visited') {
              return (
                <Pressable
                  key={item.code}
                  onPress={() => onOpenExhibit(item.code)}
                  style={({ pressed }) => [
                    styles.visitedCard,
                    pressed && { opacity: 0.9 },
                  ]}
                >
                  {imgSrc && (
                    <Image
                      source={imgSrc}
                      style={styles.visitedThumb}
                      resizeMode="cover"
                    />
                  )}
                  <View style={styles.visitedTextCol}>
                    <Text style={styles.visitedTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.savedSub}>
                      {item.code}  •  {shortRoom}
                    </Text>
                    {isOutOfActiveTour && (
                      <View style={styles.outOfTourPill}>
                        <Text style={styles.outOfTourPillText}>Ngoài tuyến</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.visitedIconsCol}>
                    <View style={styles.visitedCheckBadge}>
                      <Feather name="check" size={14} color="#FFFFFF" />
                    </View>
                    <Pressable
                      onPress={() => handleToggleHeart(item.code)}
                      hitSlop={10}
                    >
                      <Ionicons
                        name={item.isBookmarked ? 'heart' : 'heart-outline'}
                        size={22}
                        color={
                          item.isBookmarked
                            ? COLORS.goldPrimary
                            : COLORS.textSecondary
                        }
                      />
                    </Pressable>
                  </View>
                </Pressable>
              );
            }

            return (
              <Pressable
                key={item.code}
                onPress={() => onOpenExhibit(item.code)}
                style={({ pressed }) => [
                  styles.savedCard,
                  pressed && { opacity: 0.9 },
                ]}
              >
                {imgSrc && (
                  <Image
                    source={imgSrc}
                    style={styles.savedImg}
                    resizeMode="cover"
                  />
                )}
                <View style={styles.savedFooter}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.savedTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.savedSub}>
                      {item.code}  •  {shortRoom}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => handleToggleHeart(item.code)}
                    hitSlop={10}
                  >
                    <Ionicons
                      name={item.isBookmarked ? 'heart' : 'heart-outline'}
                      size={24}
                      color={
                        item.isBookmarked
                          ? COLORS.goldPrimary
                          : COLORS.textSecondary
                      }
                    />
                  </Pressable>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <BottomTabBar activeTab="saved" onSelectTab={onSelectTab} />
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
    paddingBottom: 8,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 24,
  },
  pageTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 29,
    color: COLORS.textPrimary,
  },
  goldBar: {
    width: 34,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginTop: 6,
    marginBottom: 16,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#123337',
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 18,
    marginBottom: 14,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontFamily: FONTS.serifBold,
    fontSize: 25,
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  statLabel: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    color: '#B8CFD1',
  },
  statDivider: {
    width: 1,
    height: 54,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  tourCard: {
    minHeight: 162,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: '#131A1D',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 18,
  },
  tourBgImg: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '54%',
    height: '100%',
  },
  tourCardOverlay: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  tourGoldLine: {
    width: 28,
    height: 2,
    backgroundColor: COLORS.goldPrimary,
    marginBottom: 6,
  },
  tourTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 20,
    lineHeight: 26,
    color: COLORS.textPrimary,
    maxWidth: '66%',
    marginBottom: 6,
  },
  tourMeta: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  progressTrack: {
    width: '60%',
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.goldPrimary,
  },
  continueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  continueText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.goldPrimary,
  },
  subTabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    marginBottom: 16,
    gap: 22,
  },
  subTabBtn: {
    paddingBottom: 10,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  subTabBtnActive: {
    borderBottomColor: COLORS.goldPrimary,
  },
  subTabText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textMuted,
  },
  subTabTextActive: {
    fontFamily: FONTS.sansBold,
    color: COLORS.goldPrimary,
  },
  emptyBox: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 18,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  emptySub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyBtn: {
    paddingHorizontal: 20,
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 14,
    color: COLORS.textOnGold,
  },
  savedCard: {
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 14,
  },
  savedImg: {
    width: '100%',
    height: 150,
    backgroundColor: '#161D1F',
  },
  savedFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  savedTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 17,
    color: COLORS.textPrimary,
    marginBottom: 3,
  },
  savedSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  visitedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 10,
    gap: 12,
    marginBottom: 12,
  },
  visitedThumb: {
    width: 92,
    height: 76,
    borderRadius: RADII.md,
    backgroundColor: '#161D1F',
  },
  visitedTextCol: {
    flex: 1,
  },
  visitedTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.textPrimary,
    marginBottom: 3,
  },
  outOfTourPill: {
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.goldPrimary,
  },
  outOfTourPillText: {
    fontFamily: FONTS.sansBold,
    fontSize: 11.5,
    color: COLORS.textOnGold,
  },
  visitedIconsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 4,
  },
  visitedCheckBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2B7A78',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
