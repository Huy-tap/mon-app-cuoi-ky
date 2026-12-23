import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  Circle,
  G,
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import {
  EXHIBIT_MAP_COORDS,
  FULL_MAP_ENTRANCE,
  FULL_MAP_VIEWBOX,
  MUSEUM_ROOMS_ISO,
  SINGLE_ROOM_ENTRANCE,
  SINGLE_ROOM_SLOTS,
  SINGLE_ROOM_VIEWBOX,
} from '../data/museumMap';
import {
  computeTourProgress,
  formatDurationMMSS,
  getActiveTourId,
  getAllTours,
  getExhibitsByRoom,
  getTourStopsWithExhibits,
  ROOM_METADATA,
  setActiveTourId,
  type TourStopExhibit,
  type TourWithMeta,
} from '../db';
import { type Exhibit } from '../types/museum';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

export type MapMode = 'tourPreview' | 'activeTour' | 'roomMap';

interface MuseumMapScreenProps {
  mode: MapMode;
  tour?: TourWithMeta;
  roomName?: string;
  focusExhibitCode?: string;
  onBack: () => void;
  onStartTourFromMap: (tour: TourWithMeta) => void;
  onOpenScanner: () => void;
  onOpenExhibit: (code: string) => void;
  onOpenCatalog: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Signature teardrop pin path anchored at its bottom tip (0, 0)
const TEARDROP_PATH =
  'M 0 0 C -17 -19 -26 -32 -26 -46 A 26 26 0 1 1 26 -46 C 26 -32 17 -19 0 0 Z';

export function MuseumMapScreen({
  mode: initialMode,
  tour: initialTour,
  roomName: initialRoomName,
  focusExhibitCode,
  onBack,
  onStartTourFromMap,
  onOpenScanner,
  onOpenExhibit,
  onOpenCatalog,
}: MuseumMapScreenProps) {
  const insets = useSafeAreaInsets();
  const [mapMode, setMapMode] = useState<MapMode>(initialMode);
  const [tour, setTour] = useState<TourWithMeta | null>(initialTour ?? null);
  const [stops, setStops] = useState<TourStopExhibit[]>([]);
  const [selectedStopIndex, setSelectedStopIndex] = useState<number>(0);

  const [roomName, setRoomName] = useState<string>(
    initialRoomName ?? 'Phòng Văn hóa Đông Sơn'
  );
  const [roomExhibits, setRoomExhibits] = useState<Exhibit[]>([]);
  const [selectedRoomIdx, setSelectedRoomIdx] = useState<number>(0);

  const [zoom, setZoom] = useState<number>(1);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    async function loadTourData() {
      let targetTour = initialTour ?? null;
      if (!targetTour) {
        const [allTours, activeId] = await Promise.all([
          getAllTours(),
          getActiveTourId(),
        ]);
        targetTour =
          allTours.find((t) => t.id === activeId) ?? allTours[0] ?? null;
      }
      if (!mounted || !targetTour) return;
      setTour(targetTour);
      const list = await getTourStopsWithExhibits(targetTour.id);
      if (!mounted) return;
      setStops(list);

      if (focusExhibitCode) {
        const idx = list.findIndex((s) => s.code === focusExhibitCode);
        if (idx >= 0) setSelectedStopIndex(idx);
      } else {
        const firstUnvisited = list.findIndex((s) => !s.isVisited);
        setSelectedStopIndex(firstUnvisited >= 0 ? firstUnvisited : 0);
      }
    }
    loadTourData().catch((err) => console.warn('[Map] Tour load error:', err));
    return () => {
      mounted = false;
    };
  }, [initialTour, focusExhibitCode]);

  useEffect(() => {
    let mounted = true;
    getExhibitsByRoom(roomName)
      .then((list) => {
        if (!mounted) return;
        setRoomExhibits(list);
        if (focusExhibitCode) {
          const idx = list.findIndex((e) => e.code === focusExhibitCode);
          setSelectedRoomIdx(idx >= 0 ? idx : 0);
        } else {
          setSelectedRoomIdx(0);
        }
      })
      .catch((err) => console.warn('[Map] Room load error:', err));
    return () => {
      mounted = false;
    };
  }, [roomName, focusExhibitCode]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400);
  };

  const progress = useMemo(() => computeTourProgress(stops), [stops]);
  const selectedStop = stops[selectedStopIndex] ?? null;

  // Smooth curved dashed route path from Entrance -> Stop 1 -> Stop 2 -> ...
  const routePathD = useMemo(() => {
    if (stops.length === 0) return '';
    const pts = [
      FULL_MAP_ENTRANCE,
      ...stops.map((s) => EXHIBIT_MAP_COORDS[s.code] ?? { x: 500, y: 500 }),
    ];
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const midX = (prev.x + curr.x) / 2;
      const midY = (prev.y + curr.y) / 2 - 18;
      d += ` Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${curr.x} ${curr.y}`;
    }
    return d;
  }, [stops]);

  const headerTitle =
    mapMode === 'roomMap'
      ? ROOM_METADATA[roomName]?.shortTitle ?? roomName
      : 'Bản đồ tham quan';

  const handleStartTour = async () => {
    if (!tour) return;
    await setActiveTourId(tour.id);
    setMapMode('activeTour');
    onStartTourFromMap(tour);
  };

  const zoomIn = () => setZoom((z) => Math.min(1.6, Number((z + 0.25).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));

  const renderFullIsometricMap = () => {
    const baseSize = Math.min(SCREEN_WIDTH - 12, 395);
    const canvasSize = Math.round(baseSize * zoom);

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollCenter}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollCenter}
        >
          <View style={{ width: canvasSize, height: canvasSize, position: 'relative' }}>
            {/* 3D Isometric 5-Room Architectural Illustration */}
            <Image
              source={BRAND_ASSETS.map5RoomsIso}
              style={{ width: canvasSize, height: canvasSize }}
              resizeMode="contain"
            />

            {/* Interactive SVG Overlay: 5 Room Plaques, Dashed Gold Route, Teardrop Pins, Entrance */}
            <Svg
              width={canvasSize}
              height={canvasSize}
              viewBox={`0 0 ${FULL_MAP_VIEWBOX.width} ${FULL_MAP_VIEWBOX.height}`}
              style={StyleSheet.absoluteFill}
            >
              {/* Golden Dashed Route Line */}
              {routePathD ? (
                <Path
                  d={routePathD}
                  fill="none"
                  stroke={COLORS.goldPrimary}
                  strokeWidth="7"
                  strokeDasharray="16 14"
                  strokeLinecap="round"
                  strokeOpacity="0.92"
                />
              ) : null}

              {/* Entrance Glowing Beacon + "Lối vào" Plaque */}
              <G>
                <Circle
                  cx={FULL_MAP_ENTRANCE.x}
                  cy={FULL_MAP_ENTRANCE.y}
                  r="42"
                  fill={COLORS.goldPrimary}
                  fillOpacity="0.22"
                />
                <Circle
                  cx={FULL_MAP_ENTRANCE.x}
                  cy={FULL_MAP_ENTRANCE.y}
                  r="22"
                  fill={COLORS.goldPrimary}
                  fillOpacity="0.38"
                />
                <Circle
                  cx={FULL_MAP_ENTRANCE.x}
                  cy={FULL_MAP_ENTRANCE.y}
                  r="11"
                  fill={COLORS.goldPrimary}
                />
                <Rect
                  x={FULL_MAP_ENTRANCE.x - 68}
                  y={FULL_MAP_ENTRANCE.y + 42}
                  width="136"
                  height="42"
                  rx="10"
                  fill="rgba(16, 22, 24, 0.94)"
                  stroke={COLORS.goldPrimary}
                  strokeWidth="2.5"
                />
                <SvgText
                  x={FULL_MAP_ENTRANCE.x}
                  y={FULL_MAP_ENTRANCE.y + 70}
                  fill="#F5F0E6"
                  fontSize="24"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  Lối vào
                </SvgText>
              </G>

              {/* 5 Tappable Room Name Plaques (tap any plaque to zoom into Màn 21!) */}
              {MUSEUM_ROOMS_ISO.map((r) => {
                const isActiveRoom =
                  mapMode === 'activeTour' && selectedStop?.room === r.roomName;
                return (
                  <G
                    key={r.id}
                    onPress={() => {
                      setRoomName(r.roomName);
                      setZoom(1);
                      setMapMode('roomMap');
                    }}
                  >
                    <Rect
                      x={r.x - r.width / 2}
                      y={r.y - 22}
                      width={r.width}
                      height="42"
                      rx="10"
                      fill={
                        isActiveRoom
                          ? 'rgba(29, 75, 75, 0.96)'
                          : 'rgba(15, 24, 27, 0.88)'
                      }
                      stroke={isActiveRoom ? COLORS.goldPrimary : 'rgba(221, 168, 83, 0.6)'}
                      strokeWidth={isActiveRoom ? '3' : '2'}
                    />
                    <SvgText
                      x={r.x}
                      y={r.y + 6}
                      fill="#F5F0E6"
                      fontSize="21"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {r.label}
                    </SvgText>
                  </G>
                );
              })}

              {/* Signature Teardrop Numbered Pins matching Screen 18 & 20 */}
              {stops.map((stop, idx) => {
                const pt = EXHIBIT_MAP_COORDS[stop.code] ?? { x: 500, y: 500 };
                const isSelected = idx === selectedStopIndex;
                const isGold =
                  mapMode === 'tourPreview' || isSelected;
                const fill = stop.isVisited
                  ? COLORS.success
                  : isGold
                    ? COLORS.goldPrimary
                    : 'rgba(24, 30, 33, 0.92)';
                const stroke = isSelected ? '#FFF8E8' : COLORS.goldPrimary;
                const txtFill = stop.isVisited
                  ? '#FFFFFF'
                  : isGold
                    ? '#111415'
                    : '#F5F0E6';
                const pinScale = isSelected && mapMode === 'activeTour' ? 1.2 : 1.0;

                return (
                  <G
                    key={stop.code}
                    transform={`translate(${pt.x}, ${pt.y}) scale(${pinScale})`}
                    onPress={() => {
                      setSelectedStopIndex(idx);
                      if (mapMode === 'tourPreview') setMapMode('activeTour');
                    }}
                  >
                    {isSelected && mapMode === 'activeTour' && (
                      <Circle
                        cx="0"
                        cy="-4"
                        r="34"
                        fill={COLORS.goldPrimary}
                        fillOpacity="0.3"
                      />
                    )}
                    <Path
                      d={TEARDROP_PATH}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="3.2"
                    />
                    <SvgText
                      x="0"
                      y="-36"
                      fill={txtFill}
                      fontSize="26"
                      fontWeight="800"
                      textAnchor="middle"
                    >
                      {stop.isVisited ? '✓' : String(stop.stopOrder)}
                    </SvgText>
                  </G>
                );
              })}
            </Svg>
          </View>
        </ScrollView>
      </ScrollView>
    );
  };

  const renderSingleRoomIsometricMap = () => {
    const baseW = Math.min(SCREEN_WIDTH - 10, 395);
    const baseH = Math.round(baseW * 0.75);
    const canvasW = Math.round(baseW * zoom);
    const canvasH = Math.round(baseH * zoom);
    const activeSlot = SINGLE_ROOM_SLOTS[selectedRoomIdx] ?? SINGLE_ROOM_SLOTS[0];

    const arrowPath = `M ${SINGLE_ROOM_ENTRANCE.x} ${SINGLE_ROOM_ENTRANCE.y} Q ${(SINGLE_ROOM_ENTRANCE.x + activeSlot.x) / 2 + 40} ${(SINGLE_ROOM_ENTRANCE.y + activeSlot.y) / 2} ${activeSlot.x + 12} ${activeSlot.y + 12}`;

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollCenter}
      >
        <View style={{ width: canvasW, height: canvasH, position: 'relative' }}>
          {/* 3D Isometric Single-Room Architectural Illustration */}
          <Image
            source={BRAND_ASSETS.mapSingleRoomIso}
            style={{ width: canvasW, height: canvasH }}
            resizeMode="contain"
          />

          <Svg
            width={canvasW}
            height={canvasH}
            viewBox={`0 0 ${SINGLE_ROOM_VIEWBOX.width} ${SINGLE_ROOM_VIEWBOX.height}`}
            style={StyleSheet.absoluteFill}
          >
            {/* Dashed Golden Direction Arrow from Room Entrance to Active Exhibit */}
            <Path
              d={arrowPath}
              fill="none"
              stroke={COLORS.goldPrimary}
              strokeWidth="7"
              strokeDasharray="16 14"
              strokeLinecap="round"
            />

            {/* Entrance Pulse */}
            <Circle
              cx={SINGLE_ROOM_ENTRANCE.x}
              cy={SINGLE_ROOM_ENTRANCE.y}
              r="36"
              fill={COLORS.goldPrimary}
              fillOpacity="0.24"
            />
            <Circle
              cx={SINGLE_ROOM_ENTRANCE.x}
              cy={SINGLE_ROOM_ENTRANCE.y}
              r="11"
              fill={COLORS.goldPrimary}
            />

            {/* Teardrop Pins for Exhibits in this Room */}
            {roomExhibits.slice(0, SINGLE_ROOM_SLOTS.length).map((ex, idx) => {
              const pt = SINGLE_ROOM_SLOTS[idx];
              const isSelected = idx === selectedRoomIdx;
              const fill = isSelected ? COLORS.goldPrimary : '#F3EDE2';
              const stroke = isSelected ? '#FFF8E8' : '#263033';

              return (
                <G
                  key={ex.code}
                  transform={`translate(${pt.x}, ${pt.y}) scale(${isSelected ? 1.18 : 0.96})`}
                  onPress={() => {
                    if (isSelected) {
                      onOpenExhibit(ex.code);
                    } else {
                      setSelectedRoomIdx(idx);
                    }
                  }}
                >
                  {isSelected && (
                    <Circle
                      cx="0"
                      cy="-4"
                      r="34"
                      fill={COLORS.goldPrimary}
                      fillOpacity="0.28"
                    />
                  )}
                  <Path
                    d={TEARDROP_PATH}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="3.2"
                  />
                  <SvgText
                    x="0"
                    y="-36"
                    fill="#111415"
                    fontSize="26"
                    fontWeight="800"
                    textAnchor="middle"
                  >
                    {String(idx + 1)}
                  </SvgText>
                </G>
              );
            })}
          </Svg>
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={styles.root}>
      <SubHeader title={headerTitle} onBack={onBack} />

      {/* Top Sub-bar */}
      <View style={styles.mapHeaderRow}>
        <View style={styles.subtitleCol}>
          <View style={styles.goldBar} />
          <Text style={styles.mapSubLabel}>
            {mapMode === 'roomMap'
              ? 'Sơ đồ minh họa phòng'
              : 'Sơ đồ minh họa (5 phòng • chạm tên phòng để phóng)'}
          </Text>
        </View>

        {mapMode === 'roomMap' && (
          <Pressable
            onPress={() => {
              setZoom(1);
              setMapMode('tourPreview');
            }}
            style={styles.backToFullBtn}
          >
            <Text style={styles.backToFullText}>Toàn bảo tàng</Text>
          </Pressable>
        )}
      </View>

      {/* Isometric Map Canvas + Floating Zoom +/- */}
      <View style={styles.mapStage}>
        {mapMode === 'roomMap'
          ? renderSingleRoomIsometricMap()
          : renderFullIsometricMap()}

        <View style={styles.zoomCol}>
          <Pressable
            onPress={zoomIn}
            style={({ pressed }) => [styles.zoomBtn, pressed && { opacity: 0.7 }]}
          >
            <Feather name="plus" size={20} color={COLORS.textPrimary} />
          </Pressable>
          <Pressable
            onPress={zoomOut}
            style={({ pressed }) => [styles.zoomBtn, pressed && { opacity: 0.7 }]}
          >
            <Feather name="minus" size={20} color={COLORS.textPrimary} />
          </Pressable>
        </View>
      </View>

      {/* Bottom Sheet (Màn 18 / Màn 20 / Màn 21) */}
      <View
        style={[
          styles.bottomSheet,
          { paddingBottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        <View style={styles.sheetHandle} />

        {mapMode === 'tourPreview' && tour && (
          <View>
            <Text style={styles.sheetOverline}>
              TUYẾN {tour.id.replace('TOUR-', '')}
            </Text>
            <Text style={styles.sheetTitle} numberOfLines={2}>
              {tour.title}
            </Text>
            <View style={styles.sheetMetaRow}>
              <Feather name="clock" size={15} color={COLORS.goldPrimary} />
              <Text style={styles.sheetMetaText}>{tour.estimatedMinutes} phút</Text>
              <Text style={styles.metaDot}>•</Text>
              <Ionicons name="location-outline" size={16} color={COLORS.goldPrimary} />
              <Text style={styles.sheetMetaText}>
                {stops.length || tour.stopCount} điểm dừng
              </Text>
            </View>
            <Pressable
              onPress={handleStartTour}
              style={({ pressed }) => [
                styles.goldFullBtn,
                pressed && { backgroundColor: COLORS.goldPressed },
              ]}
            >
              <Text style={styles.goldFullBtnText}>Bắt đầu tham quan</Text>
            </Pressable>
          </View>
        )}

        {mapMode === 'activeTour' && selectedStop && (
          <View>
            <View style={styles.activeTopRow}>
              <Text style={styles.activeStepTitle}>
                Điểm {selectedStop.stopOrder}/{progress.total || stops.length}  •  {' '}
                {ROOM_METADATA[selectedStop.room]?.shortTitle.replace(/^Phòng\s+/i, '') ??
                  selectedStop.room}
              </Text>
            </View>

            <View style={styles.progressRow}>
              <Text style={styles.progressPctText}>{progress.percent}%</Text>
              <View style={styles.progressTrack}>
                <View
                  style={[styles.progressFill, { width: `${progress.percent}%` }]}
                />
              </View>
            </View>

            <View style={styles.stopPreviewRow}>
              {EXHIBIT_IMAGES[selectedStop.imageKey] && (
                <Image
                  source={EXHIBIT_IMAGES[selectedStop.imageKey]}
                  style={styles.previewThumb}
                  resizeMode="cover"
                />
              )}
              <View style={styles.previewTextCol}>
                <Text style={styles.previewTitle} numberOfLines={2}>
                  {selectedStop.title}
                </Text>
                <Text style={styles.previewSub}>
                  {selectedStop.code}  •  {formatDurationMMSS(selectedStop.audioDurationSec)}
                </Text>
              </View>
            </View>

            <View style={styles.dualBtnRow}>
              <Pressable
                onPress={onOpenScanner}
                style={({ pressed }) => [
                  styles.dualGoldBtn,
                  pressed && { backgroundColor: COLORS.goldPressed },
                ]}
              >
                <MaterialCommunityIcons
                  name="qrcode-scan"
                  size={20}
                  color={COLORS.textOnGold}
                />
                <Text style={styles.dualGoldText}>Quét mã QR</Text>
              </Pressable>

              <Pressable
                onPress={() => onOpenExhibit(selectedStop.code)}
                style={({ pressed }) => [
                  styles.dualTealBtn,
                  pressed && { backgroundColor: COLORS.tealHighlight },
                ]}
              >
                <Text style={styles.dualTealText}>Xem hiện vật</Text>
                <Feather name="chevron-right" size={18} color={COLORS.textPrimary} />
              </Pressable>
            </View>
          </View>
        )}

        {mapMode === 'roomMap' && (
          <View>
            <View style={styles.roomSheetHeaderRow}>
              <View>
                <Text style={styles.roomSheetTitle}>Hiện vật trong phòng</Text>
                <Text style={styles.roomSheetSub}>
                  {roomExhibits.length} hiện vật • Chạm để định vị hoặc xem chi tiết
                </Text>
              </View>
            </View>

            <ScrollView
              style={styles.roomListScroll}
              showsVerticalScrollIndicator={false}
            >
              {roomExhibits.map((ex, idx) => {
                const isSelected = idx === selectedRoomIdx;
                return (
                  <Pressable
                    key={ex.code}
                    onPress={() => {
                      if (isSelected) {
                        onOpenExhibit(ex.code);
                      } else {
                        setSelectedRoomIdx(idx);
                      }
                    }}
                    style={({ pressed }) => [
                      styles.roomExhibitRow,
                      isSelected && styles.roomExhibitRowActive,
                      pressed && { opacity: 0.82 },
                    ]}
                  >
                    <View
                      style={[
                        styles.roomNumBadge,
                        isSelected && styles.roomNumBadgeActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.roomNumText,
                          isSelected && styles.roomNumTextActive,
                        ]}
                      >
                        {idx + 1}
                      </Text>
                    </View>
                    <View style={styles.roomRowDivider} />
                    <Text style={styles.roomExhibitTitle} numberOfLines={1}>
                      {ex.title}
                    </Text>

                    {isSelected ? (
                      <View style={styles.roomRowActions}>
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            onOpenScanner();
                          }}
                          hitSlop={8}
                          style={({ pressed }) => [
                            styles.roomIconBtn,
                            pressed && { opacity: 0.65 },
                          ]}
                          accessibilityLabel="Quét mã QR hiện vật"
                        >
                          <MaterialCommunityIcons
                            name="qrcode-scan"
                            size={19}
                            color={COLORS.textPrimary}
                          />
                        </Pressable>
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            onOpenExhibit(ex.code);
                          }}
                          hitSlop={8}
                          style={({ pressed }) => [
                            styles.roomViewBtn,
                            pressed && { opacity: 0.7 },
                          ]}
                        >
                          <Text style={styles.roomViewBtnText}>Xem</Text>
                          <Feather
                            name="chevron-right"
                            size={15}
                            color={COLORS.goldPrimary}
                          />
                        </Pressable>
                      </View>
                    ) : (
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          onOpenExhibit(ex.code);
                        }}
                        hitSlop={10}
                        style={{ paddingLeft: 6 }}
                      >
                        <Feather
                          name="chevron-right"
                          size={18}
                          color={COLORS.textMuted}
                        />
                      </Pressable>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              onPress={onOpenCatalog}
              style={({ pressed }) => [styles.openCatalogBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.openCatalogText}>Mở danh mục</Text>
              <Feather name="chevron-right" size={16} color={COLORS.goldPrimary} />
            </Pressable>
          </View>
        )}
      </View>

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
  mapHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingBottom: 4,
  },
  subtitleCol: {
    gap: 4,
  },
  goldBar: {
    width: 28,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
  },
  mapSubLabel: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    color: COLORS.textSecondary,
  },
  backToFullBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: COLORS.tealSurface,
  },
  backToFullText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11.5,
    color: COLORS.textPrimary,
  },
  mapStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  scrollCenter: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomCol: {
    position: 'absolute',
    right: 14,
    top: 8,
    gap: 8,
    zIndex: 10,
  },
  zoomBtn: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: 'rgba(19, 25, 27, 0.88)',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSheet: {
    backgroundColor: '#131A1D',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.xl,
    paddingTop: 10,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignSelf: 'center',
    marginBottom: 10,
  },
  sheetOverline: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    letterSpacing: 2,
    color: COLORS.goldPrimary,
    marginBottom: 4,
  },
  sheetTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 22,
    lineHeight: 28,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  sheetMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  sheetMetaText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  metaDot: {
    color: COLORS.textMuted,
    marginHorizontal: 2,
  },
  goldFullBtn: {
    height: 54,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldFullBtnText: {
    fontFamily: FONTS.serifBold,
    fontSize: 18,
    color: COLORS.textOnGold,
  },
  activeTopRow: {
    marginBottom: 8,
  },
  activeStepTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textPrimary,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  progressPctText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12.5,
    color: COLORS.textSecondary,
    minWidth: 32,
  },
  progressTrack: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.goldPrimary,
    borderRadius: 4,
  },
  stopPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  previewThumb: {
    width: 92,
    height: 66,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  previewTextCol: {
    flex: 1,
  },
  previewTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 17.5,
    lineHeight: 22,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  previewSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  dualBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dualGoldBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dualGoldText: {
    fontFamily: FONTS.sansBold,
    fontSize: 14.5,
    color: COLORS.textOnGold,
  },
  dualTealBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.tealSurface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dualTealText: {
    fontFamily: FONTS.sansBold,
    fontSize: 14.5,
    color: COLORS.textPrimary,
  },
  roomSheetTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 21,
    color: COLORS.textPrimary,
  },
  roomSheetSub: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.goldPrimary,
    marginBottom: 8,
  },
  roomListScroll: {
    maxHeight: 165,
    marginBottom: 8,
  },
  roomExhibitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 12,
    marginBottom: 7,
    gap: 10,
  },
  roomExhibitRowActive: {
    backgroundColor: COLORS.tealSurface,
    borderColor: 'rgba(221, 168, 83, 0.45)',
  },
  roomNumBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLORS.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomNumBadgeActive: {
    backgroundColor: COLORS.goldPrimary,
    borderColor: COLORS.goldPrimary,
  },
  roomNumText: {
    fontFamily: FONTS.sansBold,
    fontSize: 12.5,
    color: COLORS.textPrimary,
  },
  roomNumTextActive: {
    color: COLORS.textOnGold,
  },
  roomRowDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  roomExhibitTitle: {
    flex: 1,
    fontFamily: FONTS.serifSemiBold,
    fontSize: 14.5,
    color: COLORS.textPrimary,
  },
  openCatalogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
  },
  openCatalogText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.goldPrimary,
    textDecorationLine: 'underline',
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
  roomSheetHeaderRow: {
    marginBottom: 2,
  },
  roomRowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roomIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(11, 15, 16, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roomViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(221, 168, 83, 0.16)',
  },
  roomViewBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12.5,
    color: COLORS.goldPrimary,
  },
});
