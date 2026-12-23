import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, G } from 'react-native-svg';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import {
  computeTourProgress,
  getActiveTourId,
  getAllTours,
  getFeaturedExhibits,
  getFeaturedTour,
  getTourStopsWithExhibits,
  setActiveTourId,
  type TourProgress,
  type TourStopExhibit,
  type TourWithMeta,
} from '../db';
import { type Exhibit } from '../types/museum';
import { useAudioState } from '../services/audioManager';
import { DauVietLogo } from '../components/DauVietLogo';
import { OfflineBadge } from '../components/OfflineBadge';
import { BottomTabBar, type BottomTabKey } from '../components/BottomTabBar';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface HomeScreenProps {
  onOpenAboutMuseum: () => void;
  onReplayIntro: () => void;
  onOpenToursList: () => void;
  onOpenTourDetail: (tour: TourWithMeta) => void;
  onOpenTourCompletion: (tour: TourWithMeta) => void;
  onOpenMap: () => void;
  onOpenActiveTourMap: (tour: TourWithMeta, focusExhibitCode?: string) => void;
  onOpenSearchCatalog: () => void;
  onOpenScanner: () => void;
  onOpenExhibit: (code: string) => void;
  onSelectTab: (tab: BottomTabKey) => void;
}

export function HomeScreen({
  onOpenAboutMuseum,
  onReplayIntro,
  onOpenToursList,
  onOpenTourDetail,
  onOpenTourCompletion,
  onOpenMap,
  onOpenActiveTourMap,
  onOpenSearchCatalog,
  onOpenScanner,
  onOpenExhibit,
  onSelectTab,
}: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();

  const [featuredTour, setFeaturedTour] = useState<TourWithMeta | null>(null);
  const [featuredExhibits, setFeaturedExhibits] = useState<Exhibit[]>([]);
  const [activeTour, setActiveTour] = useState<TourWithMeta | null>(null);
  const [activeProgress, setActiveProgress] = useState<TourProgress | null>(null);
  const [nextStop, setNextStop] = useState<TourStopExhibit | null>(null);
  const [cancelModalOpen, setCancelModalOpen] = useState<boolean>(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  };

  const handleConfirmCancelTour = async () => {
    await setActiveTourId(null);
    setActiveTour(null);
    setActiveProgress(null);
    setNextStop(null);
    setCancelModalOpen(false);
    showToast('Đã hủy chọn tuyến — quay về Trang chủ mặc định');
  };

  useEffect(() => {
    let mounted = true;
    async function load() {
      const [tour, exhibits, activeTourId, allTours] = await Promise.all([
        getFeaturedTour(),
        getFeaturedExhibits(),
        getActiveTourId(),
        getAllTours(),
      ]);
      if (!mounted) return;
      setFeaturedTour(tour);
      setFeaturedExhibits(exhibits);

      if (activeTourId) {
        const found = allTours.find((t) => t.id === activeTourId) ?? null;
        if (found) {
          const stops = await getTourStopsWithExhibits(found.id);
          if (!mounted) return;
          setActiveTour(found);
          setActiveProgress(computeTourProgress(stops));
          setNextStop(stops.find((s) => !s.isVisited) ?? stops[0] ?? null);
        } else {
          setActiveTour(null);
          setActiveProgress(null);
          setNextStop(null);
        }
      } else {
        setActiveTour(null);
        setActiveProgress(null);
        setNextStop(null);
      }
    }
    load().catch((err) => console.warn('[Home] SQLite query error:', err));

    return () => {
      mounted = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const displayTourTitle = 'Dấu ấn\nVăn minh\nSông Hồng';
  const tourMetaText = featuredTour
    ? `${featuredTour.stopCount} điểm dừng  •  ${featuredTour.estimatedMinutes} phút`
    : '6 điểm dừng  •  40 phút';

  const extraBottomPad = audio.exhibit ? 96 : 24;

  return (
    <View style={styles.root}>
      {/* Fixed Top Brand Header */}
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <Pressable onLongPress={onReplayIntro} hitSlop={8}>
          <DauVietLogo size={42} showWordmark />
        </Pressable>
        <OfflineBadge />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: extraBottomPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* MÀN 47: Active Tour Mode Home Layout when user has started a tour */}
        {activeTour && activeProgress ? (
          <>
            {/* Compact Atmospheric Museum Hero */}
            <Pressable
              onPress={onOpenAboutMuseum}
              style={({ pressed }) => [
                styles.activeHeroCard,
                pressed && { opacity: 0.92 },
              ]}
            >
              <ImageBackground
                source={BRAND_ASSETS.heroMuseumWelcome}
                style={styles.heroCardBg}
                imageStyle={styles.heroCardImg}
                resizeMode="cover"
              >
                <LinearGradient
                  colors={[
                    'rgba(11, 15, 16, 0.05)',
                    'rgba(11, 15, 16, 0.42)',
                    'rgba(11, 15, 16, 0.9)',
                  ]}
                  locations={[0, 0.5, 1]}
                  style={styles.heroCardOverlay}
                >
                  <View style={styles.heroCardBottomRow}>
                    <View style={styles.heroCardTextCol}>
                      <Text style={styles.activeHeroTitle}>
                        Bảo tàng Lịch sử{'\n'}Quốc gia Việt Nam
                      </Text>
                    </View>
                    <Feather
                      name="chevron-right"
                      size={22}
                      color={COLORS.goldPrimary}
                    />
                  </View>
                </LinearGradient>
              </ImageBackground>
            </Pressable>

            {/* Deep Teal Active Tour Card (Exact match to Screen 47) */}
            <View style={styles.activeTourCard}>
              {/* Subtle Dong Son Drum Pattern Watermark in Top-Right */}
              <View style={styles.drumWatermark} pointerEvents="none">
                <Svg width={170} height={170} viewBox="0 0 170 170">
                  <G stroke="rgba(165, 224, 220, 0.14)" fill="none" strokeWidth={1.3}>
                    <Circle cx={135} cy={35} r={115} />
                    <Circle cx={135} cy={35} r={96} strokeDasharray="5 5" />
                    <Circle cx={135} cy={35} r={78} />
                    <Circle cx={135} cy={35} r={58} strokeDasharray="3 4" />
                    <Circle cx={135} cy={35} r={38} />
                  </G>
                </Svg>
              </View>

              <View style={styles.activeTourTopRow}>
                <Text style={styles.activeTourOverline}>TUYẾN ĐANG ĐI</Text>
                <Pressable
                  onPress={() => setCancelModalOpen(true)}
                  hitSlop={10}
                  style={({ pressed }) => [
                    styles.cancelPillBtn,
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Feather name="x" size={13} color="#CDE0E1" />
                  <Text style={styles.cancelPillText}>Hủy tuyến</Text>
                </Pressable>
              </View>
              <Text style={styles.activeTourTitle}>{activeTour.title}</Text>

              {/* Progress Numbers + Gold Bar */}
              <View style={styles.progressHeaderRow}>
                <Text style={styles.progressText}>
                  Đã xem {activeProgress.completed}/{activeProgress.total}  •  Còn{' '}
                  {activeProgress.remaining} điểm
                </Text>
                <Text style={styles.progressPct}>{activeProgress.percent}%</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${activeProgress.percent}%` },
                  ]}
                />
              </View>

              {/* Next Stop Preview Row */}
              {nextStop && (
                <Pressable
                  onPress={() => onOpenExhibit(nextStop.code)}
                  style={({ pressed }) => [
                    styles.nextStopRow,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  {EXHIBIT_IMAGES[nextStop.imageKey] && (
                    <Image
                      source={EXHIBIT_IMAGES[nextStop.imageKey]}
                      style={styles.nextStopThumb}
                      resizeMode="cover"
                    />
                  )}
                  <View style={styles.nextStopDivider} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.nextStopLabel}>
                      {activeProgress.remaining === 0
                        ? 'Đã hoàn thành tất cả điểm'
                        : 'Điểm tiếp theo'}
                    </Text>
                    <Text style={styles.nextStopTitle} numberOfLines={2}>
                      {nextStop.title}
                    </Text>
                  </View>
                </Pressable>
              )}

              {/* Primary Gold CTA: Tiếp tục tham quan → (or Xem hoàn thành tuyến → if 100%) */}
              <Pressable
                onPress={() => {
                  if (activeProgress.percent === 100) {
                    onOpenTourCompletion(activeTour);
                  } else if (nextStop) {
                    onOpenExhibit(nextStop.code);
                  } else {
                    onOpenActiveTourMap(activeTour);
                  }
                }}
                style={({ pressed }) => [
                  styles.continueTourBtn,
                  pressed && { backgroundColor: COLORS.goldPressed },
                ]}
              >
                <Text style={styles.continueTourBtnText}>
                  {activeProgress.percent === 100
                    ? 'Xem hoàn thành tuyến'
                    : 'Tiếp tục tham quan'}
                </Text>
                <Feather
                  name="arrow-right"
                  size={20}
                  color={COLORS.textOnGold}
                />
              </Pressable>

              {/* Secondary Dual Buttons: Chi tiết tuyến | Bản đồ */}
              <View style={styles.activeSecondaryRow}>
                <Pressable
                  onPress={() => onOpenTourDetail(activeTour)}
                  style={({ pressed }) => [
                    styles.activeSecondaryBtn,
                    pressed && { opacity: 0.82 },
                  ]}
                >
                  <Feather name="layers" size={18} color={COLORS.textPrimary} />
                  <Text style={styles.activeSecondaryText}>Chi tiết tuyến</Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    onOpenActiveTourMap(activeTour, nextStop?.code)
                  }
                  style={({ pressed }) => [
                    styles.activeSecondaryBtn,
                    pressed && { opacity: 0.82 },
                  ]}
                >
                  <Feather name="map" size={18} color={COLORS.textPrimary} />
                  <Text style={styles.activeSecondaryText}>Bản đồ</Text>
                </Pressable>
              </View>

              {/* Link: Xem tất cả các tuyến > */}
              <Pressable
                onPress={onOpenToursList}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.allToursLink,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text style={styles.allToursLinkText}>
                  Xem tất cả các tuyến
                </Text>
                <Feather name="chevron-right" size={16} color="#B8D4D6" />
              </Pressable>
            </View>

            {/* Quick Search + QR Shortcut below Active Tour Card */}
            <View style={styles.quickRow}>
              <Pressable
                onPress={onOpenScanner}
                style={({ pressed }) => [
                  styles.quickBtnGold,
                  pressed && { backgroundColor: COLORS.goldPressed },
                ]}
              >
                <MaterialCommunityIcons
                  name="qrcode-scan"
                  size={21}
                  color={COLORS.textOnGold}
                />
                <Text style={styles.quickBtnGoldText}>Quét mã QR</Text>
              </Pressable>

              <Pressable
                onPress={onOpenSearchCatalog}
                style={({ pressed }) => [
                  styles.quickBtnTeal,
                  pressed && { backgroundColor: COLORS.tealHighlight },
                ]}
              >
                <Feather name="search" size={19} color={COLORS.textPrimary} />
                <Text style={styles.quickBtnTealText}>Tìm hiện vật</Text>
              </Pressable>
            </View>
          </>
        ) : (
          /* Default Screen 05 Home Layout when NO active tour is selected */
          <>
            <Pressable
              onPress={onOpenSearchCatalog}
              style={({ pressed }) => [
                styles.searchBar,
                pressed && { opacity: 0.85 },
              ]}
              accessibilityRole="search"
            >
              <Feather name="search" size={18} color={COLORS.textMuted} />
              <Text style={styles.searchPlaceholder}>
                Tìm hiện vật, phòng trưng bày
              </Text>
            </Pressable>

            <Pressable
              onPress={onOpenAboutMuseum}
              style={({ pressed }) => [
                styles.heroCard,
                pressed && { opacity: 0.92 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Mở giới thiệu Bảo tàng Lịch sử Quốc gia Việt Nam"
            >
              <ImageBackground
                source={BRAND_ASSETS.heroMuseumWelcome}
                style={styles.heroCardBg}
                imageStyle={styles.heroCardImg}
                resizeMode="cover"
              >
                <LinearGradient
                  colors={[
                    'rgba(11, 15, 16, 0.05)',
                    'rgba(11, 15, 16, 0.45)',
                    'rgba(11, 15, 16, 0.92)',
                  ]}
                  locations={[0, 0.52, 1]}
                  style={styles.heroCardOverlay}
                >
                  <View style={styles.heroCardBottomRow}>
                    <View style={styles.heroCardTextCol}>
                      <Text style={styles.heroCardTitle}>
                        Bảo tàng Lịch sử{'\n'}Quốc gia Việt Nam
                      </Text>
                      <View style={styles.heroCardAddressRow}>
                        <Ionicons
                          name="location-outline"
                          size={15}
                          color={COLORS.goldPrimary}
                          style={{ marginRight: 5 }}
                        />
                        <Text style={styles.heroCardAddress}>
                          1 Tràng Tiền, Hà Nội
                        </Text>
                      </View>
                    </View>
                    <Feather
                      name="chevron-right"
                      size={22}
                      color={COLORS.goldPrimary}
                    />
                  </View>
                </LinearGradient>
              </ImageBackground>
            </Pressable>

            <View style={styles.quickRow}>
              <Pressable
                onPress={onOpenScanner}
                style={({ pressed }) => [
                  styles.quickBtnGold,
                  pressed && { backgroundColor: COLORS.goldPressed },
                ]}
              >
                <MaterialCommunityIcons
                  name="qrcode-scan"
                  size={22}
                  color={COLORS.textOnGold}
                />
                <Text style={styles.quickBtnGoldText}>Quét mã QR</Text>
              </Pressable>

              <Pressable
                onPress={onOpenMap}
                style={({ pressed }) => [
                  styles.quickBtnTeal,
                  pressed && { backgroundColor: COLORS.tealHighlight },
                ]}
              >
                <Feather name="map" size={21} color={COLORS.textPrimary} />
                <Text style={styles.quickBtnTealText}>Bản đồ</Text>
              </Pressable>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Tuyến tham quan</Text>
              <Pressable
                onPress={onOpenToursList}
                hitSlop={10}
                style={styles.seeAllBtn}
              >
                <Text style={styles.seeAllText}>Xem tất cả</Text>
                <Feather
                  name="chevron-right"
                  size={16}
                  color={COLORS.goldPrimary}
                />
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                if (featuredTour) {
                  onOpenTourDetail(featuredTour);
                } else {
                  onOpenToursList();
                }
              }}
              style={({ pressed }) => [
                styles.tourCard,
                pressed && { opacity: 0.9 },
              ]}
            >
              <Image
                source={BRAND_ASSETS.tourBannerDongSon}
                style={styles.tourBannerImg}
                resizeMode="cover"
              />
              <LinearGradient
                colors={[
                  '#12272A',
                  '#132B2E',
                  'rgba(19, 43, 46, 0.72)',
                  'transparent',
                ]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                locations={[0, 0.36, 0.56, 0.88]}
                style={styles.tourCardGradient}
              >
                <Text style={styles.tourTitle}>{displayTourTitle}</Text>
                <Text style={styles.tourMeta}>{tourMetaText}</Text>
              </LinearGradient>
            </Pressable>
          </>
        )}

        {/* Section: Hiện vật nổi bật */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Hiện vật nổi bật</Text>
        </View>

        <View style={styles.exhibitGrid}>
          {featuredExhibits.slice(0, 4).map((item) => {
            const imgSrc = EXHIBIT_IMAGES[item.imageKey];
            return (
              <Pressable
                key={item.code}
                onPress={() => onOpenExhibit(item.code)}
                style={({ pressed }) => [
                  styles.exhibitCard,
                  pressed && { opacity: 0.88 },
                ]}
              >
                {imgSrc && (
                  <Image
                    source={imgSrc}
                    style={styles.exhibitImg}
                    resizeMode="cover"
                  />
                )}
                <LinearGradient
                  colors={[
                    'transparent',
                    'rgba(11, 15, 16, 0.25)',
                    'rgba(11, 15, 16, 0.9)',
                  ]}
                  locations={[0.35, 0.68, 1]}
                  style={styles.exhibitOverlay}
                >
                  <Text style={styles.exhibitCode}>{item.code}</Text>
                  <Text style={styles.exhibitTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                </LinearGradient>

                {item.has3dModel && (
                  <View style={styles.badge3d}>
                    <MaterialCommunityIcons
                      name="cube-outline"
                      size={13}
                      color={COLORS.textPrimary}
                    />
                    <Text style={styles.badge3dText}>3D</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* MÀN 48: Quick Cancel Active Tour Confirmation Modal right from Home */}
      <Modal
        visible={cancelModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCancelModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setCancelModalOpen(false)}
          />
          <View
            style={[
              styles.cancelSheet,
              { paddingBottom: Math.max(insets.bottom, 18) + 12 },
            ]}
          >
            <View style={styles.sheetHandle} />
            <Feather
              name="alert-triangle"
              size={34}
              color={COLORS.goldPrimary}
              style={{ marginBottom: 14 }}
            />
            <Text style={styles.cancelTitle}>Hủy chọn tuyến?</Text>
            <Text style={styles.cancelSub}>
              Các hiện vật đã xem và mục yêu thích vẫn được giữ lại.
            </Text>
            <Pressable
              onPress={() => setCancelModalOpen(false)}
              style={({ pressed }) => [
                styles.keepTourBtn,
                pressed && { backgroundColor: COLORS.tealHighlight },
              ]}
            >
              <Text style={styles.keepTourText}>Giữ tuyến</Text>
            </Pressable>
            <Pressable
              onPress={handleConfirmCancelTour}
              style={({ pressed }) => [
                styles.confirmCancelBtn,
                pressed && { opacity: 0.78 },
              ]}
            >
              <Text style={styles.confirmCancelText}>Hủy chọn</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {toastMsg && (
        <View
          style={[styles.toastPill, { top: insets.top + 66 }]}
          pointerEvents="none"
        >
          <View style={styles.toastDot} />
          <Text style={styles.toastText}>{toastMsg}</Text>
        </View>
      )}

      <BottomTabBar activeTab="tours" onSelectTab={onSelectTab} />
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
    paddingBottom: 12,
    backgroundColor: COLORS.bgPrimary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  searchPlaceholder: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  heroCard: {
    height: 224,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  activeHeroCard: {
    height: 184,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  heroCardBg: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  heroCardImg: {
    borderRadius: RADII.xl,
  },
  heroCardOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
  },
  heroCardBottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
  },
  heroCardTextCol: {
    flex: 1,
  },
  heroCardTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 23,
    lineHeight: 30,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  activeHeroTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 22,
    lineHeight: 28,
    color: COLORS.textPrimary,
  },
  heroCardAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroCardAddress: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.goldPrimary,
  },

  /* Screen 47 Active Tour Card */
  activeTourCard: {
    backgroundColor: '#133D40',
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 18,
    marginBottom: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  drumWatermark: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  activeTourTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  activeTourOverline: {
    fontFamily: FONTS.sansBold,
    fontSize: 12,
    letterSpacing: 1.5,
    color: COLORS.goldPrimary,
  },
  cancelPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(11, 15, 16, 0.42)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  cancelPillText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11.5,
    color: '#D4E4E5',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  cancelSheet: {
    backgroundColor: '#161C20',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: SPACING.xl,
    paddingTop: 12,
    alignItems: 'center',
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    marginBottom: 20,
  },
  cancelTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 27,
    color: COLORS.textPrimary,
    marginBottom: 10,
    textAlign: 'center',
  },
  cancelSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 14,
  },
  keepTourBtn: {
    width: '100%',
    height: 54,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.tealSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  keepTourText: {
    fontFamily: FONTS.sansBold,
    fontSize: 17,
    color: COLORS.textPrimary,
  },
  confirmCancelBtn: {
    width: '100%',
    height: 54,
    borderRadius: RADII.lg,
    backgroundColor: '#252B31',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCancelText: {
    fontFamily: FONTS.sansBold,
    fontSize: 17,
    color: '#E57A67',
  },
  activeTourTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 27,
    lineHeight: 34,
    color: COLORS.textPrimary,
    marginBottom: 14,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: '#CDE0E1',
  },
  progressPct: {
    fontFamily: FONTS.sansBold,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: COLORS.goldPrimary,
  },
  nextStopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  nextStopThumb: {
    width: 82,
    height: 62,
    borderRadius: RADII.md,
    backgroundColor: '#0E2426',
  },
  nextStopDivider: {
    width: 1,
    height: 46,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  nextStopLabel: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    color: '#B5CFD1',
    marginBottom: 3,
  },
  nextStopTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 18,
    lineHeight: 23,
    color: COLORS.textPrimary,
  },
  continueTourBtn: {
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 10,
  },
  continueTourBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 16.5,
    color: COLORS.textOnGold,
  },
  activeSecondaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  activeSecondaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADII.md,
    backgroundColor: 'rgba(13, 21, 24, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  activeSecondaryText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  allToursLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  allToursLinkText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: '#C7DBDC',
  },

  quickRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 22,
  },
  quickBtnGold: {
    flex: 1,
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  quickBtnGoldText: {
    fontFamily: FONTS.sansBold,
    fontSize: 15,
    color: COLORS.textOnGold,
  },
  quickBtnTeal: {
    flex: 1,
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.tealSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  quickBtnTealText: {
    fontFamily: FONTS.sansBold,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 21,
    color: COLORS.textPrimary,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: COLORS.goldPrimary,
  },
  tourCard: {
    height: 136,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: '#12272A',
    marginBottom: 22,
    borderWidth: 1,
    borderColor: 'rgba(221, 168, 83, 0.22)',
  },
  tourBannerImg: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '62%',
    height: '100%',
  },
  tourCardGradient: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  tourTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 20,
    lineHeight: 25,
    color: COLORS.textPrimary,
  },
  tourMeta: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
    color: '#B8C9CB',
  },
  exhibitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  exhibitCard: {
    width: '48%',
    height: 156,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  exhibitImg: {
    width: '100%',
    height: '100%',
  },
  exhibitOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    justifyContent: 'flex-end',
    padding: 10,
  },
  exhibitCode: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    color: COLORS.goldPrimary,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  exhibitTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.textPrimary,
  },
  badge3d: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(11, 15, 16, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badge3dText: {
    fontFamily: FONTS.sansBold,
    fontSize: 10.5,
    color: COLORS.textPrimary,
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
