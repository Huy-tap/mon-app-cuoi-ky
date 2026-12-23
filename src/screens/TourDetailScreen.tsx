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
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import {
  computeTourProgress,
  getActiveTourId,
  getTourStopsWithExhibits,
  setActiveTourId,
  type TourStopExhibit,
  type TourWithMeta,
} from '../db';
import { resolveTourArtwork } from './ToursListScreen';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface TourDetailScreenProps {
  tour: TourWithMeta;
  initialMode?: 'overview' | 'stops';
  onBack: () => void;
  onOpenOtherTours: () => void;
  onOpenItinerary: (tour: TourWithMeta) => void;
  onOpenTourMap: (tour: TourWithMeta) => void;
  onOpenExhibit: (code: string) => void;
  onStartTour: (tour: TourWithMeta) => void;
}

export function TourDetailScreen({
  tour,
  initialMode = 'overview',
  onBack,
  onOpenOtherTours,
  onOpenItinerary,
  onOpenTourMap,
  onOpenExhibit,
  onStartTour,
}: TourDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'overview' | 'stops'>(initialMode);
  const [stops, setStops] = useState<TourStopExhibit[]>([]);
  const [isCurrentActiveTour, setIsCurrentActiveTour] = useState<boolean>(false);
  const [cancelModalOpen, setCancelModalOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tourNumberLabel = `TUYẾN ${tour.id.replace('TOUR-', '')}`;
  const progress = computeTourProgress(stops);

  useEffect(() => {
    let mounted = true;
    Promise.all([getTourStopsWithExhibits(tour.id), getActiveTourId()])
      .then(([stopList, activeId]) => {
        if (!mounted) return;
        setStops(stopList);
        setIsCurrentActiveTour(activeId === tour.id);
      })
      .catch((err) => console.warn('[TourDetail] Query error:', err));

    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [tour.id]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2600);
  };

  const handleStartTour = async () => {
    await setActiveTourId(tour.id);
    setIsCurrentActiveTour(true);
    onStartTour(tour);
  };

  const handleConfirmCancelTour = async () => {
    await setActiveTourId(null);
    setIsCurrentActiveTour(false);
    setCancelModalOpen(false);
    showToast('Đã hủy chọn tuyến — các mục đã xem & yêu thích vẫn được giữ nguyên.');
  };

  return (
    <View style={styles.root}>
      <SubHeader title="Chi tiết tuyến" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 22 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        <View
          style={[
            styles.heroWrap,
            mode === 'overview' ? styles.heroTall : styles.heroCompact,
          ]}
        >
          <Image
            source={resolveTourArtwork(tour.id)}
            style={styles.heroImg}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(11, 15, 16, 0.55)', COLORS.bgPrimary]}
            locations={[0.4, 0.78, 1]}
            style={styles.heroFade}
          />
        </View>

        <View style={styles.body}>
          {/* Gold Overline */}
          <Text style={styles.overline}>{tourNumberLabel}</Text>

          {/* Serif Tour Title */}
          <Text style={styles.tourTitle}>{tour.title}</Text>

          {/* Duration & Stop Count */}
          <View style={styles.metaRow}>
            <Feather name="clock" size={16} color={COLORS.goldPrimary} />
            <Text style={styles.metaText}>{tour.estimatedMinutes} phút</Text>
            <Text style={styles.metaDot}>•</Text>
            <Ionicons name="location-outline" size={17} color={COLORS.goldPrimary} />
            <Text style={styles.metaText}>{stops.length || tour.stopCount} điểm dừng</Text>
          </View>

          {/* MÀN 48: Active Tour Progress + Cancel Tour Trigger */}
          {isCurrentActiveTour && stops.length > 0 && (
            <View style={styles.activeProgressBox}>
              <View style={styles.activeProgressRow}>
                <Text style={styles.activeProgressText}>
                  Đã xem {progress.completed}/{progress.total}  •  Còn {progress.remaining} điểm
                </Text>
                <Text style={styles.activeProgressPct}>{progress.percent}%</Text>
              </View>
              <View style={styles.activeProgressTrack}>
                <View
                  style={[
                    styles.activeProgressFill,
                    { width: `${progress.percent}%` },
                  ]}
                />
              </View>
              <Pressable
                onPress={() => setCancelModalOpen(true)}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.cancelTourLinkWrap,
                  pressed && { opacity: 0.65 },
                ]}
              >
                <Text style={styles.cancelTourLink}>Hủy chọn tuyến</Text>
              </Pressable>
            </View>
          )}

          {mode === 'overview' ? (
            <>
              {/* Màn 16 Layout: Description + Action Rows */}
              <Text style={styles.description}>{tour.description}</Text>

              <Pressable
                onPress={() => onOpenItinerary(tour)}
                style={({ pressed }) => [styles.actionRow, pressed && { opacity: 0.8 }]}
              >
                <View style={styles.actionRowLeft}>
                  <Feather name="list" size={20} color={COLORS.goldPrimary} />
                  <View style={styles.vDivider} />
                  <Text style={styles.actionRowText}>
                    Xem {stops.length || tour.stopCount} điểm dừng
                  </Text>
                </View>
                <Feather name="chevron-right" size={20} color={COLORS.textPrimary} />
              </Pressable>

              <Pressable
                onPress={() => onOpenTourMap(tour)}
                style={({ pressed }) => [styles.actionRow, pressed && { opacity: 0.8 }]}
              >
                <View style={styles.actionRowLeft}>
                  <Feather name="map" size={20} color={COLORS.goldPrimary} />
                  <View style={styles.vDivider} />
                  <Text style={styles.actionRowText}>Xem bản đồ tuyến</Text>
                </View>
                <Feather name="chevron-right" size={20} color={COLORS.textPrimary} />
              </Pressable>
            </>
          ) : (
            <>
              {/* Màn 15 Layout: Gold Accent Bar + Numbered Stop Cards */}
              <View style={styles.goldLine} />

              {stops.map((stop) => {
                const thumb = EXHIBIT_IMAGES[stop.imageKey];
                return (
                  <Pressable
                    key={stop.code}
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
                    <Text style={styles.stopNumber}>{stop.stopOrder}</Text>
                    <View style={styles.stopDivider} />
                    <View style={styles.stopTextCol}>
                      <Text style={styles.stopTitle} numberOfLines={2}>
                        {stop.title}
                      </Text>
                      <Text style={styles.stopRoom} numberOfLines={1}>
                        {stop.room}
                      </Text>
                    </View>
                    <Feather
                      name="chevron-right"
                      size={19}
                      color={COLORS.textSecondary}
                      style={{ marginRight: 12 }}
                    />
                  </Pressable>
                );
              })}

              {/* Switch mode / Xem tuyến khác > */}
              <View style={styles.bottomLinksRow}>
                <Pressable
                  onPress={onOpenOtherTours}
                  style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.65 }]}
                >
                  <Text style={styles.linkTealText}>Xem tuyến khác</Text>
                  <Feather name="chevron-right" size={17} color="#7BC5C7" />
                </Pressable>

                <Pressable
                  onPress={() => setMode('overview')}
                  style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.65 }]}
                >
                  <Text style={styles.linkMutedText}>Tổng quan tuyến</Text>
                </Pressable>
              </View>
            </>
          )}

          {/* Primary Gold CTA: Bắt đầu tham quan */}
          <Pressable
            onPress={handleStartTour}
            style={({ pressed }) => [
              styles.startBtn,
              isCurrentActiveTour && styles.startBtnActive,
              pressed && { opacity: 0.88 },
            ]}
          >
            <Text style={styles.startBtnText}>
              {isCurrentActiveTour ? 'Đang tham quan tuyến này' : 'Bắt đầu tham quan'}
            </Text>
            <Feather
              name={isCurrentActiveTour ? 'check-circle' : 'arrow-right'}
              size={20}
              color={COLORS.textOnGold}
            />
          </Pressable>
        </View>
      </ScrollView>

      {/* MÀN 48: Cancel Active Tour Bottom Sheet Modal */}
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

            <View style={styles.cancelIconWrap}>
              <Feather name="alert-triangle" size={34} color={COLORS.goldPrimary} />
            </View>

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
    flexGrow: 1,
  },
  heroWrap: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  heroTall: {
    height: 265,
  },
  heroCompact: {
    height: 190,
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
    paddingHorizontal: SPACING.xl,
    paddingTop: 4,
  },
  overline: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12.5,
    letterSpacing: 2.2,
    color: COLORS.goldPrimary,
    marginBottom: 6,
  },
  tourTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 29,
    lineHeight: 37,
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  metaText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  metaDot: {
    color: COLORS.textMuted,
    marginHorizontal: 4,
  },
  description: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 22.5,
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 58,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 16,
    marginBottom: 11,
  },
  actionRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  vDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.borderSubtle,
  },
  actionRowText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  goldLine: {
    width: 34,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginBottom: 16,
  },
  stopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 74,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
    marginBottom: 10,
  },
  stopThumb: {
    width: 96,
    height: 74,
    backgroundColor: '#161D1F',
  },
  stopNumber: {
    width: 32,
    textAlign: 'center',
    fontFamily: FONTS.serifBold,
    fontSize: 18,
    color: COLORS.goldPrimary,
  },
  stopDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.borderSubtle,
  },
  stopTextCol: {
    flex: 1,
    paddingHorizontal: 12,
  },
  stopTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 14.5,
    lineHeight: 19,
    color: COLORS.textPrimary,
  },
  stopRoom: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  bottomLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 12,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  linkTealText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
    color: '#7BC5C7',
  },
  linkMutedText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: COLORS.textMuted,
  },
  startBtn: {
    marginTop: 12,
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  startBtnActive: {
    backgroundColor: '#C59A4B',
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
  activeProgressBox: {
    marginBottom: 18,
  },
  activeProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  activeProgressText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  activeProgressPct: {
    fontFamily: FONTS.sansBold,
    fontSize: 14.5,
    color: COLORS.textPrimary,
  },
  activeProgressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    overflow: 'hidden',
    marginBottom: 12,
  },
  activeProgressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: COLORS.goldPrimary,
  },
  cancelTourLinkWrap: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  cancelTourLink: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14.5,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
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
  cancelIconWrap: {
    marginBottom: 14,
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
});
