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
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import { getThemesSummary, type ThemeSummary } from '../db';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface ThemesListScreenProps {
  onBack: () => void;
  onSelectTheme: (theme: string | null) => void;
}

function resolveThemeArtwork(theme: ThemeSummary): ImageSourcePropType {
  switch (theme.theme) {
    case 'Khảo cổ học':
      return BRAND_ASSETS.roomDongSon;
    case 'Lịch sử & Triều đại':
      return BRAND_ASSETS.roomTrieuDai;
    case 'Nghệ thuật truyền thống':
      return BRAND_ASSETS.roomThuCong;
    default:
      return EXHIBIT_IMAGES[theme.coverImageKey] ?? BRAND_ASSETS.roomDongSon;
  }
}

export function ThemesListScreen({
  onBack,
  onSelectTheme,
}: ThemesListScreenProps) {
  const insets = useSafeAreaInsets();
  const [themes, setThemes] = useState<ThemeSummary[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    getThemesSummary()
      .then((res) => {
        if (mounted) setThemes(res);
      })
      .catch((err) => console.warn('[Themes] Query error:', err));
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
      <SubHeader title="Chủ đề" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Bạn muốn khám phá gì?</Text>

        {themes.map((t) => (
          <Pressable
            key={t.theme}
            onPress={() => onSelectTheme(t.theme)}
            style={({ pressed }) => [styles.themeCard, pressed && { opacity: 0.88 }]}
          >
            <Image
              source={resolveThemeArtwork(t)}
              style={styles.themeImg}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['#0F1618', '#0F1618', 'rgba(15, 22, 24, 0.72)', 'rgba(15, 22, 24, 0.14)']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              locations={[0, 0.36, 0.6, 1]}
              style={styles.themeGradient}
            >
              <View style={styles.themeTextCol}>
                <View style={styles.titleRow}>
                  <Text style={styles.themeTitle}>{t.theme}</Text>
                  <Feather
                    name="chevron-right"
                    size={20}
                    color={COLORS.textPrimary}
                    style={{ marginLeft: 4 }}
                  />
                </View>
                <View style={styles.goldLine} />
                <Text style={styles.themeCount}>{t.exhibitCount} hiện vật</Text>
              </View>
            </LinearGradient>
          </Pressable>
        ))}

        {/* Footer Link: Xem tất cả hiện vật > -> Opens Catalog (Màn 22) */}
        <Pressable
          onPress={() => onSelectTheme(null)}
          style={({ pressed }) => [styles.allLink, pressed && { opacity: 0.65 }]}
        >
          <Text style={styles.allLinkText}>Xem tất cả hiện vật</Text>
          <Feather name="chevron-right" size={18} color={COLORS.textPrimary} />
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
    paddingTop: 10,
  },
  heading: {
    fontFamily: FONTS.serifBold,
    fontSize: 29,
    lineHeight: 37,
    color: COLORS.textPrimary,
    marginBottom: 18,
  },
  themeCard: {
    height: 158,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: '#0F1618',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 14,
  },
  themeImg: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: '66%',
    height: '100%',
  },
  themeGradient: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  themeTextCol: {
    maxWidth: '64%',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themeTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 22,
    lineHeight: 28,
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  goldLine: {
    width: 30,
    height: 2,
    borderRadius: 2,
    backgroundColor: COLORS.goldPrimary,
    marginTop: 8,
    marginBottom: 8,
  },
  themeCount: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  allLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 10,
  },
  allLinkText: {
    fontFamily: FONTS.serifBold,
    fontSize: 18,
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
