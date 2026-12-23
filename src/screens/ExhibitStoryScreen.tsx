import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import { hasReal3dModel } from '../data/exhibitModels3d';
import {
  formatDurationMMSS,
  getExhibitByCode,
  ROOM_METADATA,
  type ExhibitWithState,
} from '../db';
import { SubHeader } from '../components/SubHeader';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface ExhibitStoryScreenProps {
  exhibitCode: string;
  onBack: () => void;
  onOpenAudioPlayer: (exhibitCode: string) => void;
  onOpen3DViewer: (exhibitCode: string) => void;
}

function getCloserLookNote(exhibit: ExhibitWithState): string {
  switch (exhibit.code) {
    case 'EX-001':
      return 'Hãy tìm ngôi sao 14 cánh ở tâm mặt trống, đàn chim Lạc bay ngược chiều kim đồng hồ và những đường xoắn như dây thừng trên 4 quai trống.';
    case 'EX-002':
      return 'Quan sát phần nắp thạp với 4 cặp tượng tròn thể hiện tín ngưỡng phồn thực và băng khắc đoàn thuyền chiến chạy quanh thân.';
    case 'EX-013':
      return 'Nhìn kỹ lớp men trắng ngà đặc trưng gốm Chu Đậu cùng nét vẽ màu lam cô-ban khắc họa đôi thiên nga bơi giữa hồ sen.';
    case 'EX-023':
      return 'Chú ý khối vàng đúc nguyên khối và đường nét chạm rồng năm móng uy nghi trên núm ấn triều vua Minh Mạng.';
    case 'EX-029':
      return 'Quan sát thần thái điềm đạm, ánh mắt sáng và đường nét điêu khắc chân thực được nghệ sĩ Nguyễn Thị Kim nặn trực tiếp năm 1946.';
    default:
      return `Quan sát chất liệu, tỷ lệ tạo hình và những chi tiết hoa văn đặc trưng thời kỳ ${exhibit.theme.toLowerCase()} trên hiện vật ${exhibit.code}.`;
  }
}

export function ExhibitStoryScreen({
  exhibitCode,
  onBack,
  onOpenAudioPlayer,
  onOpen3DViewer,
}: ExhibitStoryScreenProps) {
  const insets = useSafeAreaInsets();
  const [exhibit, setExhibit] = useState<ExhibitWithState | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    getExhibitByCode(exhibitCode)
      .then((ex) => {
        if (mounted) setExhibit(ex);
      })
      .catch(() => {});
    return () => {
      mounted = false;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [exhibitCode]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400);
  };

  if (!exhibit) {
    return (
      <View style={styles.root}>
        <SubHeader title="Câu chuyện hiện vật" onBack={onBack} />
      </View>
    );
  }

  const imgSrc = EXHIBIT_IMAGES[exhibit.imageKey];
  const shortRoom = (
    ROOM_METADATA[exhibit.room]?.shortTitle ?? exhibit.room
  ).toUpperCase();

  return (
    <View style={styles.root}>
      <SubHeader title="Câu chuyện hiện vật" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Uncropped Museum Exhibit Showcase Photo */}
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
        </View>

        <View style={styles.body}>
          <Text style={styles.overline}>
            {exhibit.code}  •  {shortRoom}
          </Text>

          <Text style={styles.title}>{exhibit.title}</Text>

          <Text style={styles.storyParagraph}>{exhibit.description}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionHeading}>Nhìn kỹ hơn</Text>
          <Text style={styles.storyParagraph}>{getCloserLookNote(exhibit)}</Text>

          {/* Gold CTA Card: Khám phá 3D (for 12 3D exhibits) or Nghe thuyết minh */}
          <Pressable
            onPress={() => {
              if (exhibit.has3dModel && hasReal3dModel(exhibit.code)) {
                onOpen3DViewer(exhibit.code);
              } else {
                onOpenAudioPlayer(exhibit.code);
              }
            }}
            style={({ pressed }) => [
              styles.ctaCard,
              pressed && { backgroundColor: COLORS.goldPressed },
            ]}
          >
            <MaterialCommunityIcons
              name={
                exhibit.has3dModel && hasReal3dModel(exhibit.code)
                  ? 'cube-outline'
                  : 'headphones'
              }
              size={28}
              color={COLORS.textOnGold}
            />
            <View>
              <Text style={styles.ctaTitle}>
                {exhibit.has3dModel && hasReal3dModel(exhibit.code)
                  ? 'Khám phá 3D'
                  : 'Nghe thuyết minh'}
              </Text>
              <Text style={styles.ctaSub}>
                Nghe thuyết minh  •  {formatDurationMMSS(exhibit.audioDurationSec)}
              </Text>
            </View>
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
    paddingBottom: 24,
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
    height: 92,
  },
  body: {
    paddingHorizontal: SPACING.xxl,
    paddingTop: 4,
  },
  overline: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12.5,
    letterSpacing: 1.8,
    color: COLORS.goldPrimary,
    marginBottom: 8,
  },
  title: {
    fontFamily: FONTS.serifBold,
    fontSize: 31,
    lineHeight: 39,
    color: COLORS.textPrimary,
    marginBottom: 14,
  },
  storyParagraph: {
    fontFamily: FONTS.sansRegular,
    fontSize: 15.5,
    lineHeight: 25,
    color: COLORS.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 22,
  },
  sectionHeading: {
    fontFamily: FONTS.serifBold,
    fontSize: 23,
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  ctaCard: {
    marginTop: 26,
    height: 68,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  ctaTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textOnGold,
  },
  ctaSub: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12.5,
    color: 'rgba(17, 20, 21, 0.78)',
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
