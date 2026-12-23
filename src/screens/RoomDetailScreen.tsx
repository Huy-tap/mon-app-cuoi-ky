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
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import { getExhibitsByRoom, ROOM_METADATA } from '../db';
import { type Exhibit } from '../types/museum';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface RoomDetailScreenProps {
  roomName: string;
  onBack: () => void;
  onOpenExhibit: (code: string) => void;
  onOpenRoomMap: (roomName: string) => void;
}

function getRoomHero(roomName: string): ImageSourcePropType {
  switch (roomName) {
    case 'Phòng Văn hóa Đông Sơn':
      return BRAND_ASSETS.roomDongSonHero;
    case 'Phòng Lý – Trần – Lê – Mạc':
      return BRAND_ASSETS.roomThuCong;
    case 'Phòng Tây Sơn – Triều Nguyễn':
      return BRAND_ASSETS.roomTrieuDai;
    case 'Phòng Văn hóa Champa & Óc Eo':
      return EXHIBIT_IMAGES['ex_009.jpg'] ?? BRAND_ASSETS.roomDongSonHero;
    case 'Phòng Lịch sử Cận – Hiện đại':
      return EXHIBIT_IMAGES['ex_029.jpg'] ?? BRAND_ASSETS.roomDongSonHero;
    default:
      return BRAND_ASSETS.roomDongSonHero;
  }
}

export function RoomDetailScreen({
  roomName,
  onBack,
  onOpenExhibit,
  onOpenRoomMap,
}: RoomDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const [exhibits, setExhibits] = useState<Exhibit[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const meta = ROOM_METADATA[roomName] ?? {
    shortTitle: roomName,
    overline: 'TRƯNG BÀY',
    description: 'Khám phá các hiện vật tiêu biểu trong phòng trưng bày.',
  };

  useEffect(() => {
    let mounted = true;
    getExhibitsByRoom(roomName)
      .then((list) => {
        if (mounted) setExhibits(list);
      })
      .catch((err) => console.warn('[RoomDetail] Query error:', err));

    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [roomName]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400);
  };

  return (
    <View style={styles.root}>
      <SubHeader title="Phòng trưng bày" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Room Banner */}
        <View style={styles.heroWrap}>
          <Image
            source={getRoomHero(roomName)}
            style={styles.heroImg}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(11, 15, 16, 0.55)', COLORS.bgPrimary]}
            locations={[0.42, 0.78, 1]}
            style={styles.heroFade}
          />
        </View>

        <View style={styles.body}>
          {/* Overline + Title + Description */}
          <Text style={styles.overline}>{meta.overline}</Text>
          <Text style={styles.roomTitle}>{meta.shortTitle}</Text>
          <Text style={styles.roomDesc}>{meta.description}</Text>

          <View style={styles.goldLine} />

          {/* Count Heading */}
          <Text style={styles.countTitle}>{exhibits.length} hiện vật</Text>

          {/* Exhibit Rows */}
          {exhibits.map((ex) => {
            const thumb = EXHIBIT_IMAGES[ex.imageKey];
            return (
              <Pressable
                key={ex.code}
                onPress={() => onOpenExhibit(ex.code)}
                style={({ pressed }) => [styles.exRow, pressed && { opacity: 0.85 }]}
              >
                {thumb && (
                  <Image source={thumb} style={styles.exThumb} resizeMode="cover" />
                )}
                <View style={styles.exTextCol}>
                  {ex.has3dModel && (
                    <View style={styles.cubeRow}>
                      <MaterialCommunityIcons
                        name="cube-outline"
                        size={15}
                        color={COLORS.goldPrimary}
                      />
                      <Text style={styles.cubeTag}>3D</Text>
                    </View>
                  )}
                  <Text style={styles.exTitle} numberOfLines={2}>
                    {ex.title}
                  </Text>
                  <Text style={styles.exMeta}>
                    {ex.code}  •  {ex.visitMinutes} phút xem
                  </Text>
                </View>
                <Feather
                  name="chevron-right"
                  size={20}
                  color={COLORS.textSecondary}
                  style={{ marginRight: 14 }}
                />
              </Pressable>
            );
          })}

          {/* Deep Teal Map CTA -> Opens Màn 21 (Vị trí trong phòng) */}
          <Pressable
            onPress={() => onOpenRoomMap(roomName)}
            style={({ pressed }) => [
              styles.mapCta,
              pressed && { backgroundColor: COLORS.tealHighlight },
            ]}
          >
            <View style={styles.mapCtaLeft}>
              <Ionicons
                name="location-outline"
                size={23}
                color={COLORS.goldPrimary}
              />
              <View style={styles.vDivider} />
              <Text style={styles.mapCtaText}>Xem trên bản đồ</Text>
            </View>
            <Feather name="chevron-right" size={20} color={COLORS.textPrimary} />
          </Pressable>
        </View>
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
    flexGrow: 1,
  },
  heroWrap: {
    width: '100%',
    height: 215,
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
    height: 80,
  },
  body: {
    paddingHorizontal: SPACING.xl,
    paddingTop: 2,
  },
  overline: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    letterSpacing: 2.2,
    color: COLORS.goldPrimary,
    marginBottom: 6,
  },
  roomTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 31,
    lineHeight: 38,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  roomDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  goldLine: {
    width: 34,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginTop: 14,
    marginBottom: 14,
  },
  countTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 22,
    color: COLORS.textPrimary,
    marginBottom: 14,
  },
  exRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 78,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
    marginBottom: 11,
  },
  exThumb: {
    width: 108,
    height: 82,
    backgroundColor: '#161D1F',
  },
  exTextCol: {
    flex: 1,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  cubeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  cubeTag: {
    fontFamily: FONTS.sansBold,
    fontSize: 10.5,
    color: COLORS.goldPrimary,
  },
  exTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14.5,
    lineHeight: 19,
    color: COLORS.textPrimary,
  },
  exMeta: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  mapCta: {
    marginTop: 10,
    height: 58,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.tealSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  mapCtaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  vDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  mapCtaText: {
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
