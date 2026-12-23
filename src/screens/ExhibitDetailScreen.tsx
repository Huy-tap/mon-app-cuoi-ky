import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import { hasReal3dModel } from '../data/exhibitModels3d';
import {
  computeTourProgress,
  formatDurationMMSS,
  getActiveTourId,
  getAllTours,
  getExhibitByCode,
  getTourStopsWithExhibits,
  isExhibitInTour,
  loadAppSettings,
  ROOM_METADATA,
  toggleExhibitBookmark,
  toggleExhibitVisited,
  type ExhibitWithState,
  type TourProgress,
  type TourStopExhibit,
  type TourWithMeta,
} from '../db';
import { audioManager, useAudioState } from '../services/audioManager';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface ExhibitDetailScreenProps {
  exhibitCode: string;
  onBack: () => void;
  onOpenSavedTab: () => void;
  onOpenStory: (exhibitCode: string) => void;
  onOpenAudioPlayer: (exhibitCode: string) => void;
  onOpen3DViewer: (exhibitCode: string) => void;
  onOpenExhibit: (exhibitCode: string) => void;
  onReturnToTour: (tour: TourWithMeta) => void;
  onTourCompleted: (tour: TourWithMeta) => void;
  onOpenRoomMap: (roomName: string, exhibitCode: string) => void;
}

export function ExhibitDetailScreen({
  exhibitCode,
  onBack,
  onOpenSavedTab,
  onOpenStory,
  onOpenAudioPlayer,
  onOpen3DViewer,
  onOpenExhibit,
  onReturnToTour,
  onTourCompleted,
  onOpenRoomMap,
}: ExhibitDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();
  const [exhibit, setExhibit] = useState<ExhibitWithState | null>(null);
  const [outOfTourTitle, setOutOfTourTitle] = useState<string | null>(null);
  const [activeTour, setActiveTour] = useState<TourWithMeta | null>(null);
  const [tourProgress, setTourProgress] = useState<TourProgress | null>(null);
  const [stopOrderInTour, setStopOrderInTour] = useState<number | null>(null);
  const [nextStop, setNextStop] = useState<TourStopExhibit | null>(null);
  const [fullscreenOpen, setFullscreenOpen] = useState<boolean>(false);
  const [trackWidth, setTrackWidth] = useState<number>(180);

  // Màn 28 bottom action toast ("Đã thêm vào Yêu thích | Xem ngay >")
  const [savedBannerText, setSavedBannerText] = useState<string | null>(null);
  const bannerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshTourProgress = async (
    tourId: string | null
  ): Promise<TourProgress | null> => {
    if (!tourId) {
      setTourProgress(null);
      setNextStop(null);
      setStopOrderInTour(null);
      return null;
    }
    const stops = await getTourStopsWithExhibits(tourId);
    const prog = computeTourProgress(stops);
    setTourProgress(prog);
    const currentStop = stops.find((s) => s.code === exhibitCode) ?? null;
    setStopOrderInTour(currentStop ? currentStop.stopOrder : null);
    const nextUnvisited =
      stops.find((s) => !s.isVisited && s.code !== exhibitCode) ??
      stops.find((s) => !s.isVisited) ??
      null;
    setNextStop(nextUnvisited);
    return prog;
  };

  useEffect(() => {
    let mounted = true;
    async function load() {
      const [ex, activeTourId, allTours, prefs] = await Promise.all([
        getExhibitByCode(exhibitCode),
        getActiveTourId(),
        getAllTours(),
        loadAppSettings(),
      ]);
      if (!mounted || !ex) return;
      setExhibit(ex);

      if (prefs.autoPlayAudio && audioManager.getSnapshot().exhibit?.code !== ex.code) {
        audioManager.playExhibit(ex).catch(() => {});
      }

      if (activeTourId) {
        const foundTour = allTours.find((t) => t.id === activeTourId) ?? null;
        setActiveTour(foundTour);
        const [inTour] = await Promise.all([
          isExhibitInTour(activeTourId, ex.code),
          refreshTourProgress(activeTourId),
        ]);
        if (!mounted) return;
        if (!inTour) {
          setOutOfTourTitle(foundTour?.title ?? activeTourId);
        } else {
          setOutOfTourTitle(null);
        }
      } else {
        setActiveTour(null);
        setTourProgress(null);
        setNextStop(null);
        setOutOfTourTitle(null);
      }
    }
    load().catch((err) => console.warn('[ExhibitDetail] Load error:', err));
    return () => {
      mounted = false;
      if (bannerTimer.current) clearTimeout(bannerTimer.current);
    };
  }, [exhibitCode]);

  const showSavedBanner = (msg: string) => {
    setSavedBannerText(msg);
    if (bannerTimer.current) clearTimeout(bannerTimer.current);
    bannerTimer.current = setTimeout(() => setSavedBannerText(null), 3500);
  };

  const handleToggleBookmark = async () => {
    if (!exhibit) return;
    const next = await toggleExhibitBookmark(exhibit.code);
    setExhibit((prev) => (prev ? { ...prev, isBookmarked: next } : prev));
    if (next) {
      showSavedBanner('Đã thêm vào Yêu thích');
    } else {
      setSavedBannerText(null);
    }
  };

  const handleToggleVisited = async () => {
    if (!exhibit) return;
    const prevPercent = tourProgress?.percent ?? 0;
    const next = await toggleExhibitVisited(exhibit.code);
    setExhibit((prev) => (prev ? { ...prev, isVisited: next } : prev));
    if (activeTour) {
      const updated = await refreshTourProgress(activeTour.id);
      if (next && updated && updated.total > 0 && updated.percent === 100 && prevPercent < 100) {
        onTourCompleted(activeTour);
        return;
      }
    }
    if (next) {
      showSavedBanner(
        outOfTourTitle
          ? 'Đã đánh dấu đã xem (không tính vào tuyến đang đi)'
          : 'Đã đánh dấu đã tham quan'
      );
    }
  };

  if (!exhibit) {
    return (
      <View style={styles.root}>
        <SubHeader title={exhibitCode} onBack={onBack} />
      </View>
    );
  }

  const imgSrc = EXHIBIT_IMAGES[exhibit.imageKey];
  const shortRoom = (
    ROOM_METADATA[exhibit.room]?.shortTitle ?? exhibit.room
  ).toUpperCase();
  const isThisAudioLoaded = audio.exhibit?.code === exhibit.code;
  const isPlaying = isThisAudioLoaded && audio.isPlaying;
  const playPosSec = isThisAudioLoaded ? Math.floor(audio.currentTimeSec) : 0;
  const totalAudioSec =
    isThisAudioLoaded && audio.durationSec > 0
      ? audio.durationSec
      : exhibit.audioDurationSec;
  const progressPct =
    totalAudioSec > 0
      ? Math.min(100, (playPosSec / totalAudioSec) * 100)
      : 0;

  return (
    <View style={styles.root}>
      {/* Màn 36 Header: Back | EX-001 | Map Icon */}
      <View style={[styles.customHeader, { paddingTop: insets.top + 10 }]}>
        <Pressable
          onPress={onBack}
          hitSlop={12}
          style={({ pressed }) => [styles.headerSideBtn, pressed && { opacity: 0.6 }]}
        >
          <Feather name="chevron-left" size={26} color={COLORS.textPrimary} />
        </Pressable>

        <Text style={styles.headerCodeTitle}>{exhibit.code}</Text>

        <Pressable
          onPress={() => onOpenRoomMap(exhibit.room, exhibit.code)}
          hitSlop={12}
          style={({ pressed }) => [
            styles.headerSideBtn,
            { alignItems: 'flex-end' },
            pressed && { opacity: 0.6 },
          ]}
        >
          <Feather name="map" size={22} color={COLORS.textPrimary} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 108 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* MÀN 49: Top Out-of-tour Warning Banner with live progress + "Quay về tuyến >" */}
        {outOfTourTitle && activeTour && tourProgress && (
          <View style={styles.outOfTourTopWrap}>
            <View style={styles.outOfTourBanner}>
              <Feather
                name="alert-triangle"
                size={21}
                color={COLORS.goldPrimary}
              />
              <View style={styles.outOfTourDivider} />
              <View style={{ flex: 1 }}>
                <Text style={styles.outOfTourTitle}>Hiện vật ngoài tuyến</Text>
                <Text style={styles.outOfTourSub}>
                  Tiến độ vẫn là {tourProgress.completed}/{tourProgress.total}  •  Còn{' '}
                  {tourProgress.remaining} điểm
                </Text>
              </View>
              <Pressable
                onPress={() => onReturnToTour(activeTour)}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.returnTourBtn,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text style={styles.returnTourText}>Quay về tuyến</Text>
                <Feather name="chevron-right" size={14} color={COLORS.goldPrimary} />
              </Pressable>
            </View>
          </View>
        )}

        {/* Hero Exhibit Photograph (uncropped museum frame with soft ambient backdrop) */}
        <View style={styles.heroWrap}>
          {imgSrc && (
            <>
              <Image
                source={imgSrc}
                style={styles.heroBackdrop}
                resizeMode="cover"
                blurRadius={22}
              />
              <View style={styles.heroBackdropScrim} />
              <View style={styles.heroContainPad}>
                <Image
                  source={imgSrc}
                  style={styles.heroImg}
                  resizeMode="contain"
                />
              </View>
            </>
          )}
          <LinearGradient
            colors={['transparent', 'rgba(11, 15, 16, 0.35)', COLORS.bgPrimary]}
            locations={[0.62, 0.88, 1]}
            style={styles.heroFade}
          />
          <Pressable
            onPress={() => setFullscreenOpen(true)}
            style={({ pressed }) => [styles.expandBtn, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
            accessibilityLabel="Phóng to ảnh hiện vật"
          >
            <Feather name="maximize-2" size={18} color={COLORS.textPrimary} />
          </Pressable>

          {exhibit.has3dModel && hasReal3dModel(exhibit.code) && (
            <Pressable
              onPress={() => onOpen3DViewer(exhibit.code)}
              style={({ pressed }) => [
                styles.explore3dPill,
                pressed && { backgroundColor: COLORS.tealHighlight },
              ]}
            >
              <MaterialCommunityIcons
                name="cube-outline"
                size={18}
                color={COLORS.textPrimary}
              />
              <Text style={styles.explore3dText}>Khám phá 3D</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.body}>
          {/* Overline: ĐIỂM X/Y • ROOM (Màn 51–55) or ROOM • THEME */}
          <Text style={styles.overline}>
            {stopOrderInTour && tourProgress
              ? `ĐIỂM ${stopOrderInTour}/${tourProgress.total}  •  ${shortRoom}`
              : `${shortRoom}  •  ${exhibit.theme.toUpperCase()}`}
          </Text>

          {/* Main Serif Title */}
          <Text style={styles.title}>{exhibit.title}</Text>
          <View style={styles.goldBar} />

          {/* Real Offline Audio Narration Card (Màn 27, 28, 45) — tap to expand Màn 43–44 */}
          <View style={styles.audioCard}>
            <Pressable
              onPress={() => audioManager.togglePlayPause(exhibit)}
              style={({ pressed }) => [
                styles.playBtn,
                pressed && { backgroundColor: COLORS.goldPressed },
              ]}
              accessibilityLabel={isPlaying ? 'Tạm dừng thuyết minh' : 'Phát thuyết minh'}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={22}
                color={COLORS.textOnGold}
                style={!isPlaying ? { marginLeft: 2 } : undefined}
              />
            </Pressable>

            <View style={styles.audioRight}>
              <Pressable
                onPress={() => onOpenAudioPlayer(exhibit.code)}
                style={styles.audioHeaderRow}
              >
                <Text style={styles.audioLabel}>Thuyết minh</Text>
                <View style={styles.audioExpandPill}>
                  <Text style={styles.audioExpandText}>Mở trình phát</Text>
                  <Feather name="maximize-2" size={12} color={COLORS.goldPrimary} />
                </View>
              </Pressable>

              <View style={styles.audioTrackRow}>
                <Text style={styles.audioTime}>{formatDurationMMSS(playPosSec)}</Text>
                <Pressable
                  onLayout={(e) =>
                    setTrackWidth(Math.max(1, e.nativeEvent.layout.width))
                  }
                  onPress={(e) => {
                    const ratio = Math.max(
                      0,
                      Math.min(1, e.nativeEvent.locationX / trackWidth)
                    );
                    const target = ratio * totalAudioSec;
                    if (!isThisAudioLoaded) {
                      audioManager
                        .playExhibit(exhibit)
                        .then(() => audioManager.seekTo(target))
                        .catch(() => {});
                    } else {
                      audioManager.seekTo(target).catch(() => {});
                    }
                  }}
                  style={styles.audioTrackHit}
                >
                  <View style={styles.audioTrackBg}>
                    <View
                      style={[styles.audioTrackFill, { width: `${progressPct}%` }]}
                    />
                  </View>
                  <View
                    style={[styles.audioThumb, { left: `${progressPct}%` }]}
                  />
                </Pressable>
                <Text style={styles.audioTime}>
                  {formatDurationMMSS(Math.round(totalAudioSec))}
                </Text>
              </View>
            </View>
          </View>

          {/* Dual Independent Action Buttons: Yêu thích | Đánh dấu đã xem */}
          <View style={styles.actionRow}>
            <Pressable
              onPress={handleToggleBookmark}
              style={({ pressed }) => [
                styles.actionBtn,
                exhibit.isBookmarked && styles.actionBtnBookmarked,
                pressed && { opacity: 0.82 },
              ]}
            >
              <Ionicons
                name={exhibit.isBookmarked ? 'heart' : 'heart-outline'}
                size={20}
                color={
                  exhibit.isBookmarked ? COLORS.goldPrimary : COLORS.textPrimary
                }
              />
              <Text style={styles.actionBtnText}>
                {exhibit.isBookmarked ? 'Đã yêu thích' : 'Yêu thích'}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleToggleVisited}
              style={({ pressed }) => [
                styles.actionBtn,
                exhibit.isVisited
                  ? styles.actionBtnVisited
                  : styles.actionBtnTealOutline,
                pressed && { opacity: 0.82 },
              ]}
            >
              <Feather
                name={exhibit.isVisited ? 'check-circle' : 'circle'}
                size={19}
                color={COLORS.textPrimary}
              />
              <Text style={styles.actionBtnText}>
                {exhibit.isVisited ? 'Đã tham quan' : 'Đánh dấu đã xem'}
              </Text>
            </Pressable>
          </View>

          {/* Explicit Visit Status Line (matching Màn 28) */}
          <Text style={styles.visitStatusText}>
            {exhibit.isVisited ? '✓ Đã tham quan hiện vật này' : 'Chưa tham quan'}
          </Text>

          {/* MÀN 45: Live Active Tour Progress Card + Next Stop Gold CTA */}
          {activeTour && tourProgress && (
            <View style={styles.tourProgressWrap}>
              <View style={styles.tourProgressCard}>
                <View style={styles.tourProgressRow}>
                  <Text style={styles.tourProgressText}>
                    Đã xem {tourProgress.completed}/{tourProgress.total}  •  Còn{' '}
                    {tourProgress.remaining} điểm
                  </Text>
                  <Text style={styles.tourProgressPct}>
                    {tourProgress.percent}%
                  </Text>
                </View>
                <View style={styles.tourProgressBg}>
                  <View
                    style={[
                      styles.tourProgressFill,
                      { width: `${tourProgress.percent}%` },
                    ]}
                  />
                </View>
              </View>

              {nextStop ? (
                <Pressable
                  onPress={() => onOpenExhibit(nextStop.code)}
                  style={({ pressed }) => [
                    styles.nextStopBtn,
                    pressed && { backgroundColor: COLORS.goldPressed },
                  ]}
                >
                  <Text style={styles.nextStopBtnText}>
                    {tourProgress.remaining === 1
                      ? 'Đến điểm cuối'
                      : 'Đến điểm tiếp theo'}
                  </Text>
                  <Feather name="arrow-right" size={20} color={COLORS.textOnGold} />
                </Pressable>
              ) : (
                tourProgress.percent === 100 && (
                  <Pressable
                    onPress={() => onTourCompleted(activeTour)}
                    style={({ pressed }) => [
                      styles.nextStopBtn,
                      pressed && { backgroundColor: COLORS.goldPressed },
                    ]}
                  >
                    <Feather name="award" size={20} color={COLORS.textOnGold} />
                    <Text style={styles.nextStopBtnText}>Xem hoàn thành tuyến</Text>
                    <Feather name="arrow-right" size={20} color={COLORS.textOnGold} />
                  </Pressable>
                )
              )}
            </View>
          )}

          {/* Interactive 3D Entry Card — strictly shown ONLY for the 12 exhibits with 3D .glb */}
          {exhibit.has3dModel && hasReal3dModel(exhibit.code) && (
            <Pressable
              onPress={() => onOpen3DViewer(exhibit.code)}
              style={({ pressed }) => [
                styles.model3dBanner,
                pressed && { opacity: 0.82 },
              ]}
            >
              <MaterialCommunityIcons
                name="cube-scan"
                size={22}
                color={COLORS.goldPrimary}
              />
              <Text style={styles.model3dText}>
                Khám phá mô hình 3D xoay 360° & điểm chú thích
              </Text>
              <Feather name="chevron-right" size={18} color={COLORS.goldPrimary} />
            </Pressable>
          )}

          {/* Section: Giới thiệu + Đọc thêm ∨ (Opens Màn 37 Câu chuyện hiện vật) */}
          <Text style={styles.sectionHeading}>Giới thiệu</Text>
          <View style={styles.goldBarSmall} />
          <Text style={styles.descText} numberOfLines={3}>
            {exhibit.description}
          </Text>

          <Pressable
            onPress={() => onOpenStory(exhibit.code)}
            hitSlop={8}
            style={({ pressed }) => [styles.readMoreBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.readMoreText}>Đọc thêm</Text>
            <Feather name="chevron-down" size={17} color={COLORS.goldPrimary} />
          </Pressable>

          {/* Bottom Deep Teal Map CTA */}
          <Pressable
            onPress={() => onOpenRoomMap(exhibit.room, exhibit.code)}
            style={({ pressed }) => [
              styles.mapBtn,
              pressed && { backgroundColor: COLORS.tealHighlight },
            ]}
          >
            <Ionicons name="location-outline" size={20} color={COLORS.textPrimary} />
            <Text style={styles.mapBtnText}>Xem trên bản đồ</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Màn 28 Floating Teal Confirmation Banner ("Đã thêm vào Yêu thích | Xem ngay >") */}
      {savedBannerText && (
        <View
          style={[
            styles.savedToast,
            {
              bottom:
                Math.max(insets.bottom, 14) + (audio.exhibit ? 84 : 8),
            },
          ]}
        >
          <View style={styles.savedToastLeft}>
            <Feather name="check-circle" size={20} color={COLORS.textPrimary} />
            <Text style={styles.savedToastText} numberOfLines={1}>
              {savedBannerText}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              setSavedBannerText(null);
              onOpenSavedTab();
            }}
            hitSlop={10}
            style={styles.savedToastAction}
          >
            <Text style={styles.savedToastActionText}>Xem ngay</Text>
            <Feather name="chevron-right" size={16} color={COLORS.textPrimary} />
          </Pressable>
        </View>
      )}

      {/* Fullscreen Photo Preview Modal */}
      <Modal
        visible={fullscreenOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFullscreenOpen(false)}
      >
        <View style={styles.fullModal}>
          <Pressable
            onPress={() => setFullscreenOpen(false)}
            style={[styles.fullCloseBtn, { top: insets.top + 14 }]}
          >
            <Feather name="x" size={26} color="#FFFFFF" />
          </Pressable>
          {imgSrc && (
            <Image source={imgSrc} style={styles.fullImg} resizeMode="contain" />
          )}
          <Text style={styles.fullCaption}>
            {exhibit.code} — {exhibit.title}
          </Text>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 10,
    backgroundColor: COLORS.bgPrimary,
  },
  headerSideBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerCodeTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 20,
    color: COLORS.textPrimary,
  },
  explore3dPill: {
    position: 'absolute',
    bottom: 14,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(24, 70, 72, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  explore3dText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  readMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: -12,
    marginBottom: 22,
    paddingVertical: 4,
  },
  readMoreText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14.5,
    color: COLORS.goldPrimary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroWrap: {
    width: '100%',
    height: 300,
    position: 'relative',
    backgroundColor: '#0E1416',
    overflow: 'hidden',
  },
  heroBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.45,
    transform: [{ scale: 1.12 }],
  },
  heroBackdropScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11, 15, 16, 0.48)',
  },
  heroContainPad: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 26,
    alignItems: 'center',
    justifyContent: 'center',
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
    height: 85,
  },
  expandBtn: {
    position: 'absolute',
    top: 14,
    right: 16,
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(11, 15, 16, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: SPACING.xl,
    paddingTop: 4,
  },
  outOfTourTopWrap: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 10,
  },
  outOfTourBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#2B2113',
    borderWidth: 1,
    borderColor: 'rgba(221, 168, 83, 0.45)',
    borderRadius: RADII.lg,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  outOfTourDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(221, 168, 83, 0.25)',
  },
  outOfTourTitle: {
    fontFamily: FONTS.sansBold,
    fontSize: 13.5,
    color: COLORS.goldSoft,
    marginBottom: 2,
  },
  outOfTourSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11.5,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  returnTourBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  returnTourText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.goldPrimary,
    textDecorationLine: 'underline',
  },
  overline: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    letterSpacing: 1.6,
    color: COLORS.goldPrimary,
    marginBottom: 6,
  },
  title: {
    fontFamily: FONTS.serifBold,
    fontSize: 29,
    lineHeight: 37,
    color: COLORS.textPrimary,
  },
  goldBar: {
    width: 34,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginTop: 10,
    marginBottom: 18,
  },
  audioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 14,
    marginBottom: 14,
  },
  playBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioRight: {
    flex: 1,
  },
  audioHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  audioLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  audioExpandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(221, 168, 83, 0.14)',
  },
  audioExpandText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11.5,
    color: COLORS.goldPrimary,
  },
  tourProgressWrap: {
    marginBottom: 18,
    gap: 12,
  },
  tourProgressCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  tourProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tourProgressText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  tourProgressPct: {
    fontFamily: FONTS.sansBold,
    fontSize: 14.5,
    color: COLORS.goldPrimary,
  },
  tourProgressBg: {
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    overflow: 'hidden',
  },
  tourProgressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: COLORS.goldPrimary,
  },
  nextStopBtn: {
    height: 54,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  nextStopBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 16.5,
    color: COLORS.textOnGold,
  },
  audioTrackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  audioTime: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textSecondary,
    minWidth: 36,
  },
  audioTrackHit: {
    flex: 1,
    height: 20,
    justifyContent: 'center',
    position: 'relative',
  },
  audioTrackBg: {
    height: 3.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    overflow: 'hidden',
  },
  audioTrackFill: {
    height: '100%',
    backgroundColor: COLORS.goldPrimary,
  },
  audioThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: -6,
    backgroundColor: '#F5F0E6',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  actionBtn: {
    flex: 1,
    height: 50,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },
  actionBtnBookmarked: {
    borderColor: 'rgba(221, 168, 83, 0.5)',
    backgroundColor: 'rgba(221, 168, 83, 0.12)',
  },
  actionBtnTealOutline: {
    backgroundColor: COLORS.tealSurface,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionBtnVisited: {
    backgroundColor: COLORS.success,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  actionBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  visitStatusText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 16,
  },
  model3dBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(221, 168, 83, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(221, 168, 83, 0.35)',
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 18,
  },
  model3dText: {
    flex: 1,
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.goldSoft,
  },
  sectionHeading: {
    fontFamily: FONTS.serifBold,
    fontSize: 23,
    color: COLORS.textPrimary,
  },
  goldBarSmall: {
    width: 30,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginTop: 6,
    marginBottom: 12,
  },
  descText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.textSecondary,
    marginBottom: 22,
  },
  mapBtn: {
    height: 54,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.tealSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  mapBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 15.5,
    color: COLORS.textPrimary,
  },
  savedToast: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 54,
    borderRadius: RADII.lg,
    backgroundColor: '#19494C',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  savedToastLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  savedToastText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  savedToastAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingLeft: 10,
  },
  savedToastActionText: {
    fontFamily: FONTS.sansBold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  fullModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  fullCloseBtn: {
    position: 'absolute',
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  fullImg: {
    width: '100%',
    height: '72%',
  },
  fullCaption: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 15,
    color: COLORS.textPrimary,
    marginTop: 16,
    textAlign: 'center',
  },
});
