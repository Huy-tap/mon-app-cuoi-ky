import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  type ImageSourcePropType,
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
import { getRoomsSummary, type RoomSummary } from '../db';
import { DauVietLogo } from '../components/DauVietLogo';
import { OfflineBadge } from '../components/OfflineBadge';
import { BottomTabBar, type BottomTabKey } from '../components/BottomTabBar';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface RoomsListScreenProps {
  onSelectRoom: (roomName: string) => void;
  onOpenThemes: () => void;
  onOpenMap: () => void;
  onSelectTab: (tab: BottomTabKey) => void;
}

function resolveRoomArtwork(item: RoomSummary): ImageSourcePropType {
  switch (item.room) {
    case 'Phòng Văn hóa Đông Sơn':
      return BRAND_ASSETS.roomDongSon;
    case 'Phòng Lý – Trần – Lê – Mạc':
      return BRAND_ASSETS.roomThuCong;
    case 'Phòng Tây Sơn – Triều Nguyễn':
      return BRAND_ASSETS.roomTrieuDai;
    default:
      return EXHIBIT_IMAGES[item.coverImageKey] ?? BRAND_ASSETS.roomDongSon;
  }
}

export function RoomsListScreen({
  onSelectRoom,
  onOpenThemes,
  onOpenMap,
  onSelectTab,
}: RoomsListScreenProps) {
  const insets = useSafeAreaInsets();
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    getRoomsSummary()
      .then((res) => {
        if (mounted) setRooms(res);
      })
      .catch((err) => console.warn('[Rooms] Query error:', err));
    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400);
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
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Title + Map Button */}
        <View style={styles.titleRow}>
          <Text style={styles.pageTitle}>Phòng trưng bày</Text>
          <Pressable
            onPress={onOpenMap}
            hitSlop={10}
            style={({ pressed }) => [styles.mapIconBtn, pressed && { opacity: 0.65 }]}
            accessibilityRole="button"
            accessibilityLabel="Mở bản đồ phòng trưng bày"
          >
            <Feather name="map" size={24} color={COLORS.goldPrimary} />
          </Pressable>
        </View>

        {/* Live 5 Exhibition Room Cards from SQLite -> Opens Màn 12 */}
        {rooms.map((room) => (
          <Pressable
            key={room.room}
            onPress={() => onSelectRoom(room.room)}
            style={({ pressed }) => [styles.roomCard, pressed && { opacity: 0.88 }]}
          >
            <Image
              source={resolveRoomArtwork(room)}
              style={styles.roomImg}
              resizeMode="cover"
            />

            <LinearGradient
              colors={['#0F1618', '#0F1618', 'rgba(15, 22, 24, 0.72)', 'rgba(15, 22, 24, 0.15)']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              locations={[0, 0.34, 0.58, 1]}
              style={styles.roomGradient}
            >
              <View style={styles.roomTextCol}>
                <Text style={styles.roomTitle} numberOfLines={2}>
                  {room.shortTitle}
                </Text>
                <View style={styles.goldLine} />
                <Text style={styles.roomCount}>{room.exhibitCount} hiện vật</Text>
              </View>

              <Feather name="chevron-right" size={22} color={COLORS.textPrimary} />
            </LinearGradient>
          </Pressable>
        ))}

        {/* Deep Teal CTA: Khám phá theo chủ đề -> Opens Màn 13 */}
        <Pressable
          onPress={onOpenThemes}
          style={({ pressed }) => [
            styles.themeCta,
            pressed && { backgroundColor: COLORS.tealHighlight },
          ]}
        >
          <View style={styles.themeCtaLeft}>
            <Ionicons name="compass-outline" size={26} color={COLORS.goldPrimary} />
            <View style={styles.vDivider} />
            <Text style={styles.themeCtaText}>Khám phá theo chủ đề</Text>
          </View>
          <Feather name="chevron-right" size={20} color={COLORS.textPrimary} />
        </Pressable>
      </ScrollView>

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
    paddingBottom: 10,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 22,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    marginTop: 4,
  },
  pageTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 30,
    color: COLORS.textPrimary,
  },
  mapIconBtn: {
    width: 40,
    height: 40,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  roomCard: {
    height: 146,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: '#0F1618',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 14,
  },
  roomImg: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '66%',
    height: '100%',
  },
  roomGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  roomTextCol: {
    maxWidth: '62%',
  },
  roomTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 22,
    lineHeight: 28,
    color: COLORS.textPrimary,
  },
  goldLine: {
    width: 30,
    height: 2,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginTop: 8,
    marginBottom: 8,
  },
  roomCount: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  themeCta: {
    marginTop: 6,
    height: 60,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.tealSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  themeCtaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  vDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  themeCtaText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15.5,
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
