import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import {
  formatDurationMMSS,
  getAllExhibitsWithState,
  ROOM_METADATA,
  toggleExhibitBookmark,
  type ExhibitWithState,
} from '../db';
import { useAudioState } from '../services/audioManager';
import { DauVietLogo } from '../components/DauVietLogo';
import { OfflineBadge } from '../components/OfflineBadge';
import { BottomTabBar, type BottomTabKey } from '../components/BottomTabBar';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface CatalogScreenProps {
  initialRoom?: string | null;
  initialTheme?: string | null;
  autoFocusSearch?: boolean;
  onOpenExhibit: (code: string) => void;
  onOpenMap: () => void;
  onOpenRooms: () => void;
  onSelectTab: (tab: BottomTabKey) => void;
}

const ROOM_OPTIONS: { value: string | null; label: string }[] = [
  { value: null, label: 'Tất cả' },
  { value: 'Phòng Văn hóa Đông Sơn', label: 'Đông Sơn' },
  { value: 'Phòng Văn hóa Champa & Óc Eo', label: 'Champa & Óc Eo' },
  { value: 'Phòng Lý – Trần – Lê – Mạc', label: 'Lý – Trần – Lê – Mạc' },
  { value: 'Phòng Tây Sơn – Triều Nguyễn', label: 'Tây Sơn – Nguyễn' },
  { value: 'Phòng Lịch sử Cận – Hiện đại', label: 'Cận – Hiện đại' },
];

const THEME_OPTIONS: { value: string | null; label: string }[] = [
  { value: null, label: 'Tất cả' },
  { value: 'Khảo cổ học', label: 'Khảo cổ học' },
  { value: 'Lịch sử & Triều đại', label: 'Lịch sử & Triều đại' },
  { value: 'Nghệ thuật truyền thống', label: 'Nghệ thuật truyền thống' },
  { value: 'Lịch sử Cận – Hiện đại', label: 'Lịch sử Cận – Hiện đại' },
];

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function getShortRoomLabel(room: string): string {
  const found = ROOM_OPTIONS.find((r) => r.value === room);
  if (found) return found.label;
  return (
    ROOM_METADATA[room]?.shortTitle.replace(/^Phòng\s+/i, '') ??
    room.replace(/^Phòng\s+/i, '')
  );
}

const MINI_WAVE_BARS = [6, 12, 18, 10, 22, 14, 8, 16, 20, 12, 7, 15, 10, 6];

export function CatalogScreen({
  initialRoom = null,
  initialTheme = null,
  autoFocusSearch = false,
  onOpenExhibit,
  onOpenMap,
  onOpenRooms,
  onSelectTab,
}: CatalogScreenProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();
  const inputRef = useRef<React.ComponentRef<typeof TextInput> | null>(null);
  const [waveTick, setWaveTick] = useState<number>(0);

  useEffect(() => {
    if (!audio.isPlaying) return;
    const id = setInterval(() => {
      setWaveTick((t) => (t + 1) % MINI_WAVE_BARS.length);
    }, 160);
    return () => clearInterval(id);
  }, [audio.isPlaying]);

  const [allExhibits, setAllExhibits] = useState<ExhibitWithState[]>([]);
  const [query, setQuery] = useState<string>('');
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(autoFocusSearch);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(initialRoom);
  const [selectedTheme, setSelectedTheme] = useState<string | null>(initialTheme);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(
    initialRoom || initialTheme ? 'list' : 'grid'
  );

  // Filter Modal (Màn 24) temporary draft state
  const [filterModalOpen, setFilterModalOpen] = useState<boolean>(false);
  const [draftRoom, setDraftRoom] = useState<string | null>(initialRoom);
  const [draftTheme, setDraftTheme] = useState<string | null>(initialTheme);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    getAllExhibitsWithState()
      .then((list) => {
        if (mounted) setAllExhibits(list);
      })
      .catch((err) => console.warn('[Catalog] Load error:', err));

    if (autoFocusSearch) {
      setTimeout(() => inputRef.current?.focus(), 200);
    }

    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [autoFocusSearch]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400);
  };

  const hasActiveFilter = Boolean(selectedRoom || selectedTheme);
  const hasSearchText = query.trim().length > 0;
  const isFilteredOrSearched = hasActiveFilter || hasSearchText;

  // Combined search + room + theme filter (Requirement 1 of Topic 20)
  const filteredExhibits = useMemo(() => {
    const qRaw = query.trim().toLowerCase();
    const qNorm = normalizeVietnamese(query);

    return allExhibits.filter((ex) => {
      if (selectedRoom && ex.room !== selectedRoom) return false;
      if (selectedTheme && ex.theme !== selectedTheme) return false;
      if (qNorm.length > 0) {
        const titleNorm = normalizeVietnamese(ex.title);
        const codeLow = ex.code.toLowerCase();
        const roomNorm = normalizeVietnamese(ex.room);
        return (
          titleNorm.includes(qNorm) ||
          codeLow.includes(qRaw) ||
          roomNorm.includes(qNorm)
        );
      }
      return true;
    });
  }, [allExhibits, query, selectedRoom, selectedTheme]);

  const openFilterModal = () => {
    Keyboard.dismiss();
    setDraftRoom(selectedRoom);
    setDraftTheme(selectedTheme);
    setFilterModalOpen(true);
  };

  const applyFilterModal = () => {
    setSelectedRoom(draftRoom);
    setSelectedTheme(draftTheme);
    if (draftRoom || draftTheme) {
      setViewMode('list');
    }
    setFilterModalOpen(false);
  };

  const resetAllFilters = () => {
    setQuery('');
    setSelectedRoom(null);
    setSelectedTheme(null);
    setDraftRoom(null);
    setDraftTheme(null);
    setViewMode('grid');
  };

  const handleToggleBookmark = async (exhibit: ExhibitWithState) => {
    try {
      const nextBookmarked = await toggleExhibitBookmark(exhibit.code);
      setAllExhibits((prev) =>
        prev.map((item) =>
          item.code === exhibit.code
            ? { ...item, isBookmarked: nextBookmarked }
            : item
        )
      );
      showToast(
        nextBookmarked
          ? `Đã lưu yêu thích: ${exhibit.title}`
          : `Đã bỏ yêu thích: ${exhibit.title}`
      );
    } catch (err) {
      console.warn('[Catalog] Bookmark error:', err);
    }
  };

  const renderGridCard = ({ item }: { item: ExhibitWithState }) => {
    const imgSrc = EXHIBIT_IMAGES[item.imageKey];
    return (
      <Pressable
        onPress={() => onOpenExhibit(item.code)}
        style={({ pressed }) => [styles.gridCard, pressed && { opacity: 0.88 }]}
      >
        <View style={styles.gridImgWrap}>
          {imgSrc && (
            <Image source={imgSrc} style={styles.gridImg} resizeMode="cover" />
          )}

          {/* Top-right Bookmark Heart (persisted to SQLite!) */}
          <Pressable
            onPress={() => handleToggleBookmark(item)}
            hitSlop={10}
            style={styles.heartBtn}
            accessibilityRole="button"
            accessibilityLabel={
              item.isBookmarked ? 'Bỏ lưu yêu thích' : 'Lưu yêu thích'
            }
          >
            <Ionicons
              name={item.isBookmarked ? 'heart' : 'heart-outline'}
              size={19}
              color={item.isBookmarked ? COLORS.goldPrimary : COLORS.textPrimary}
            />
          </Pressable>

          {/* Bottom-left 3D Pill Badge */}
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
        </View>

        <View style={styles.gridCaption}>
          <Text style={styles.gridTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.gridSub} numberOfLines={1}>
            {item.code}  •  {getShortRoomLabel(item.room)}
          </Text>
        </View>
      </Pressable>
    );
  };

  const renderFilteredListCard = ({ item }: { item: ExhibitWithState }) => {
    const imgSrc = EXHIBIT_IMAGES[item.imageKey];

    // Compact live-search row matching Screen 23 when typing without active room/theme chips
    if (isSearchFocused && hasSearchText && !hasActiveFilter) {
      return (
        <Pressable
          onPress={() => {
            Keyboard.dismiss();
            onOpenExhibit(item.code);
          }}
          style={({ pressed }) => [styles.searchRow, pressed && { opacity: 0.82 }]}
        >
          {imgSrc && (
            <Image source={imgSrc} style={styles.searchThumb} resizeMode="cover" />
          )}
          <View style={styles.searchRowText}>
            <Text style={styles.searchRowTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.searchRowSub} numberOfLines={1}>
              {item.code}  •  {getShortRoomLabel(item.room)}
            </Text>
          </View>
          <Feather name="arrow-right" size={18} color={COLORS.textSecondary} />
        </Pressable>
      );
    }

    // Rich horizontal card matching Screen 26 & Screen 46 (Live Audio Highlight + Visited Badge)
    const isActiveAudio = audio.exhibit?.code === item.code;
    return (
      <Pressable
        onPress={() => onOpenExhibit(item.code)}
        style={({ pressed }) => [
          styles.listCard,
          isActiveAudio && styles.listCardPlaying,
          pressed && { opacity: 0.88 },
        ]}
      >
        <View style={styles.listImgWrap}>
          {imgSrc && (
            <Image source={imgSrc} style={styles.listImg} resizeMode="cover" />
          )}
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
        </View>

        <View style={styles.listBody}>
          <View style={styles.listTopRow}>
            <Text style={styles.listTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Pressable
              onPress={() => handleToggleBookmark(item)}
              hitSlop={10}
              style={{ paddingLeft: 6 }}
            >
              <Ionicons
                name={item.isBookmarked ? 'heart' : 'heart-outline'}
                size={21}
                color={item.isBookmarked ? COLORS.goldPrimary : COLORS.textPrimary}
              />
            </Pressable>
          </View>

          <Text style={styles.listMeta} numberOfLines={1}>
            {item.code}  •  {getShortRoomLabel(item.room)}
          </Text>

          {isActiveAudio ? (
            <View style={styles.playingWaveRow}>
              {MINI_WAVE_BARS.map((h, i) => {
                const dynH = audio.isPlaying
                  ? MINI_WAVE_BARS[(i + waveTick) % MINI_WAVE_BARS.length]
                  : Math.max(4, Math.round(h * 0.6));
                return (
                  <View
                    key={i}
                    style={[styles.playingWaveBar, { height: dynH }]}
                  />
                );
              })}
            </View>
          ) : item.isVisited ? (
            <View style={styles.visitedRow}>
              <Ionicons name="checkmark-circle" size={16} color="#4AB3A8" />
              <Text style={styles.visitedText}>Đã tham quan</Text>
            </View>
          ) : (
            <View style={styles.listAudioRow}>
              <Feather name="headphones" size={15} color={COLORS.goldPrimary} />
              <Text style={styles.listAudioText}>
                {formatDurationMMSS(item.audioDurationSec)}
              </Text>
            </View>
          )}
        </View>
      </Pressable>
    );
  };

  const effectiveMode: 'grid' | 'list' =
    isSearchFocused && hasSearchText && !hasActiveFilter ? 'list' : viewMode;

  return (
    <View style={styles.root}>
      {/* Top Brand Header */}
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <DauVietLogo size={42} showWordmark />
        <OfflineBadge />
      </View>

      {/* Page Title + Quick Rooms / Map Buttons */}
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.pageTitle}>Danh mục hiện vật</Text>
          <View style={styles.goldLine} />
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={onOpenRooms}
            hitSlop={8}
            style={({ pressed }) => [styles.roomsPill, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.roomsPillText}>5 Phòng</Text>
          </Pressable>
          <Pressable
            onPress={onOpenMap}
            hitSlop={10}
            style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.65 }]}
          >
            <Feather name="map" size={23} color={COLORS.textPrimary} />
          </Pressable>
        </View>
      </View>

      {/* Search Input Bar (Màn 22 / 23) */}
      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBar,
            isSearchFocused && styles.searchBarFocused,
          ]}
        >
          <Feather name="search" size={18} color={COLORS.textSecondary} />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={setQuery}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            placeholder="Tìm theo tên hiện vật"
            placeholderTextColor={COLORS.textMuted}
            returnKeyType="search"
            style={styles.searchInput}
          />
          {hasSearchText && (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={10}
              style={{ paddingHorizontal: 4 }}
            >
              <Feather name="x" size={18} color={COLORS.textSecondary} />
            </Pressable>
          )}
          <View style={styles.searchDivider} />
          <Pressable
            onPress={openFilterModal}
            hitSlop={10}
            style={styles.filterIconBtn}
            accessibilityRole="button"
            accessibilityLabel="Mở bộ lọc"
          >
            <Feather
              name="sliders"
              size={18}
              color={hasActiveFilter ? COLORS.goldPrimary : COLORS.textPrimary}
            />
          </Pressable>
        </View>
      </View>

      {/* Dual Filter Pills (Room & Theme) — Màn 22 & Màn 25/26 */}
      <View style={styles.filterPillsRow}>
        <Pressable
          onPress={openFilterModal}
          style={[
            styles.filterPill,
            selectedRoom && styles.filterPillActive,
          ]}
        >
          <Text style={styles.filterPillText} numberOfLines={1}>
            {selectedRoom ? getShortRoomLabel(selectedRoom) : 'Tất cả phòng'}
          </Text>
          {selectedRoom ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                setSelectedRoom(null);
              }}
              hitSlop={8}
            >
              <Feather name="x" size={15} color={COLORS.textPrimary} />
            </Pressable>
          ) : (
            <Feather name="chevron-down" size={16} color={COLORS.textPrimary} />
          )}
        </Pressable>

        <Pressable
          onPress={openFilterModal}
          style={[
            styles.filterPill,
            selectedTheme && styles.filterPillActive,
          ]}
        >
          <Text style={styles.filterPillText} numberOfLines={1}>
            {selectedTheme ?? 'Mọi chủ đề'}
          </Text>
          {selectedTheme ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                setSelectedTheme(null);
              }}
              hitSlop={8}
            >
              <Feather name="x" size={15} color={COLORS.textPrimary} />
            </Pressable>
          ) : (
            <Feather name="chevron-down" size={16} color={COLORS.textPrimary} />
          )}
        </Pressable>
      </View>

      {/* Count & View Mode / Reset Bar */}
      <View style={styles.metaBar}>
        <Text style={styles.countText}>
          {isFilteredOrSearched
            ? `${filteredExhibits.length}/${allExhibits.length} hiện vật`
            : `${allExhibits.length} hiện vật`}
        </Text>

        {isFilteredOrSearched ? (
          <View style={styles.metaRightGroup}>
            <Pressable onPress={resetAllFilters} hitSlop={8}>
              <Text style={styles.resetLink}>Đặt lại</Text>
            </Pressable>
            <View style={styles.viewToggleRow}>
              <Pressable
                onPress={() => setViewMode('list')}
                style={[
                  styles.viewToggleBtn,
                  effectiveMode === 'list' && styles.viewToggleBtnActive,
                ]}
              >
                <Feather
                  name="menu"
                  size={16}
                  color={
                    effectiveMode === 'list'
                      ? COLORS.goldPrimary
                      : COLORS.textSecondary
                  }
                />
              </Pressable>
              <Pressable
                onPress={() => setViewMode('grid')}
                style={[
                  styles.viewToggleBtn,
                  effectiveMode === 'grid' && styles.viewToggleBtnActive,
                ]}
              >
                <Ionicons
                  name="grid-outline"
                  size={16}
                  color={
                    effectiveMode === 'grid'
                      ? COLORS.goldPrimary
                      : COLORS.textSecondary
                  }
                />
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.viewToggleRow}>
            <Pressable
              onPress={() => setViewMode('list')}
              style={[
                styles.viewToggleBtn,
                effectiveMode === 'list' && styles.viewToggleBtnActive,
              ]}
            >
              <Feather
                name="menu"
                size={16}
                color={
                  effectiveMode === 'list'
                    ? COLORS.goldPrimary
                    : COLORS.textSecondary
                }
              />
            </Pressable>
            <Pressable
              onPress={() => setViewMode('grid')}
              style={[
                styles.viewToggleBtn,
                effectiveMode === 'grid' && styles.viewToggleBtnActive,
              ]}
            >
              <Ionicons
                name="grid-outline"
                size={16}
                color={
                  effectiveMode === 'grid'
                    ? COLORS.goldPrimary
                    : COLORS.textSecondary
                }
              />
            </Pressable>
          </View>
        )}
      </View>

      {/* Main Content: Empty State (Màn 25) vs Grid (Màn 22) vs List (Màn 23 / 26) */}
      {filteredExhibits.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.emptyWrap}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Image
            source={BRAND_ASSETS.emptySearchHero}
            style={styles.emptyImg}
            resizeMode="contain"
          />
          <Text style={styles.emptyTitle}>Không tìm thấy hiện vật</Text>
          <Text style={styles.emptySub}>
            Thử từ khóa khác hoặc xóa bộ lọc.
          </Text>

          <Pressable
            onPress={resetAllFilters}
            style={({ pressed }) => [
              styles.clearFilterBtn,
              pressed && { backgroundColor: COLORS.goldPressed },
            ]}
          >
            <Text style={styles.clearFilterText}>Xóa bộ lọc</Text>
          </Pressable>

          <Pressable
            onPress={openFilterModal}
            style={({ pressed }) => [styles.editFilterLink, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.editFilterText}>Chỉnh bộ lọc</Text>
          </Pressable>
        </ScrollView>
      ) : (
        <FlatList
          key={effectiveMode}
          data={filteredExhibits}
          keyExtractor={(item) => item.code}
          numColumns={effectiveMode === 'grid' ? 2 : 1}
          columnWrapperStyle={
            effectiveMode === 'grid' ? styles.gridRow : undefined
          }
          contentContainerStyle={[
            styles.listContent,
            audio.exhibit ? { paddingBottom: 100 } : undefined,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          renderItem={
            effectiveMode === 'grid' ? renderGridCard : renderFilteredListCard
          }
        />
      )}

      {/* MÀN 24: Filter Bottom Sheet Modal */}
      <Modal
        visible={filterModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setFilterModalOpen(false)}
          />
          <View
            style={[
              styles.filterSheet,
              { paddingBottom: Math.max(insets.bottom, 16) + 10 },
            ]}
          >
            <View style={styles.sheetHandle} />

            {/* Modal Title Row */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Bộ lọc</Text>
              <Pressable
                onPress={() => setFilterModalOpen(false)}
                hitSlop={12}
              >
                <Feather name="x" size={24} color={COLORS.textPrimary} />
              </Pressable>
            </View>

            {/* Section 1: Phòng trưng bày (5 rooms + Tất cả) */}
            <Text style={styles.modalSectionLabel}>Phòng trưng bày</Text>
            <View style={styles.chipGrid}>
              {ROOM_OPTIONS.map((opt) => {
                const active = draftRoom === opt.value;
                return (
                  <Pressable
                    key={opt.label}
                    onPress={() => setDraftRoom(opt.value)}
                    style={[styles.roomChip, active && styles.roomChipActive]}
                  >
                    <Text
                      style={[
                        styles.roomChipText,
                        active && styles.roomChipTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {active && opt.value !== null && (
                      <Feather name="check" size={14} color={COLORS.textPrimary} />
                    )}
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.modalDivider} />

            {/* Section 2: Chủ đề (4 themes + Tất cả) */}
            <Text style={styles.modalSectionLabel}>Chủ đề</Text>
            {THEME_OPTIONS.map((opt, idx) => {
              const active = draftTheme === opt.value;
              const isLast = idx === THEME_OPTIONS.length - 1;
              return (
                <Pressable
                  key={opt.label}
                  onPress={() => setDraftTheme(opt.value)}
                  style={[styles.radioRow, !isLast && styles.radioBorder]}
                >
                  <View
                    style={[styles.radioOuter, active && styles.radioOuterActive]}
                  >
                    {active && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>{opt.label}</Text>
                </Pressable>
              );
            })}

            {/* Modal Action Buttons: Đặt lại | Áp dụng */}
            <View style={styles.modalBtnRow}>
              <Pressable
                onPress={() => {
                  setDraftRoom(null);
                  setDraftTheme(null);
                }}
                style={({ pressed }) => [
                  styles.modalResetBtn,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Text style={styles.modalResetText}>Đặt lại</Text>
              </Pressable>

              <Pressable
                onPress={applyFilterModal}
                style={({ pressed }) => [
                  styles.modalApplyBtn,
                  pressed && { backgroundColor: COLORS.goldPressed },
                ]}
              >
                <Text style={styles.modalApplyText}>Áp dụng</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {toastMsg && (
        <View style={[styles.toastPill, { top: insets.top + 66 }]} pointerEvents="none">
          <View style={styles.toastDot} />
          <Text style={styles.toastText}>{toastMsg}</Text>
        </View>
      )}

      <BottomTabBar activeTab="catalog" onSelectTab={onSelectTab} />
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    marginBottom: 12,
  },
  pageTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 28,
    color: COLORS.textPrimary,
  },
  goldLine: {
    width: 30,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  roomsPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  roomsPillText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.goldPrimary,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    paddingHorizontal: SPACING.xl,
    marginBottom: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgInput,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingLeft: 14,
    paddingRight: 10,
    gap: 8,
  },
  searchBarFocused: {
    borderColor: '#3B8A8C',
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  searchDivider: {
    width: 1,
    height: 22,
    backgroundColor: COLORS.borderSubtle,
  },
  filterIconBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: SPACING.xl,
    marginBottom: 12,
  },
  filterPill: {
    flex: 1,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#183C3E',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    gap: 6,
  },
  filterPillActive: {
    backgroundColor: COLORS.tealHighlight,
    borderColor: 'rgba(221, 168, 83, 0.5)',
  },
  filterPillText: {
    flex: 1,
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    marginBottom: 10,
  },
  countText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13.5,
    color: COLORS.goldPrimary,
  },
  metaRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resetLink: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.goldPrimary,
    textDecorationLine: 'underline',
  },
  viewToggleRow: {
    flexDirection: 'row',
    gap: 6,
  },
  viewToggleBtn: {
    width: 34,
    height: 32,
    borderRadius: 9,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewToggleBtnActive: {
    borderColor: COLORS.goldPrimary,
    backgroundColor: 'rgba(221, 168, 83, 0.14)',
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 20,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  gridCard: {
    width: '48.2%',
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  gridImgWrap: {
    width: '100%',
    height: 146,
    position: 'relative',
    backgroundColor: '#161D1F',
  },
  gridImg: {
    width: '100%',
    height: '100%',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(11, 15, 16, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge3d: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(11, 15, 16, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(221, 168, 83, 0.5)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badge3dText: {
    fontFamily: FONTS.sansBold,
    fontSize: 10.5,
    color: COLORS.textPrimary,
  },
  gridCaption: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  gridTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 3,
  },
  gridSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 70,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 10,
    gap: 12,
    marginBottom: 9,
  },
  searchThumb: {
    width: 66,
    height: 52,
    borderRadius: 8,
    backgroundColor: '#161D1F',
  },
  searchRowText: {
    flex: 1,
  },
  searchRowTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  searchRowSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  listCard: {
    flexDirection: 'row',
    height: 118,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
    marginBottom: 12,
  },
  listImgWrap: {
    width: 136,
    height: '100%',
    position: 'relative',
    backgroundColor: '#161D1F',
  },
  listImg: {
    width: '100%',
    height: '100%',
  },
  listBody: {
    flex: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    justifyContent: 'space-between',
  },
  listTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  listTitle: {
    flex: 1,
    fontFamily: FONTS.serifBold,
    fontSize: 15.5,
    lineHeight: 20,
    color: COLORS.textPrimary,
  },
  listMeta: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  listAudioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  listAudioText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
    color: COLORS.textSecondary,
  },
  emptyWrap: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxl,
    paddingBottom: 24,
  },
  emptyImg: {
    width: '92%',
    height: 185,
    marginBottom: 12,
  },
  emptyTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 25,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 22,
  },
  clearFilterBtn: {
    width: '100%',
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  clearFilterText: {
    fontFamily: FONTS.sansBold,
    fontSize: 16,
    color: COLORS.textOnGold,
  },
  editFilterLink: {
    paddingVertical: 6,
  },
  editFilterText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
    color: COLORS.goldPrimary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  filterSheet: {
    backgroundColor: '#151B1F',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.xl,
    paddingTop: 10,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 26,
    color: COLORS.textPrimary,
  },
  modalSectionLabel: {
    fontFamily: FONTS.serifBold,
    fontSize: 17,
    color: COLORS.goldPrimary,
    marginBottom: 12,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  roomChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  roomChipActive: {
    backgroundColor: COLORS.tealSurface,
    borderColor: 'rgba(221, 168, 83, 0.55)',
  },
  roomChipText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  roomChipTextActive: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.sansSemiBold,
  },
  modalDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginBottom: 14,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 14,
  },
  radioBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: COLORS.goldPrimary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.goldPrimary,
  },
  radioLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  modalResetBtn: {
    flex: 1,
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalResetText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15.5,
    color: COLORS.textPrimary,
  },
  modalApplyBtn: {
    flex: 1,
    height: 52,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalApplyText: {
    fontFamily: FONTS.sansBold,
    fontSize: 16,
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
  listCardPlaying: {
    backgroundColor: '#163F42',
    borderColor: 'rgba(221, 168, 83, 0.45)',
  },
  playingWaveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    height: 24,
    marginTop: 6,
  },
  playingWaveBar: {
    width: 3,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
  },
  visitedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  visitedText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: '#63CFC4',
  },
});
