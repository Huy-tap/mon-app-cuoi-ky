import React, { useEffect, useState } from 'react';
import {
  ImageBackground,
  type ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_ASSETS } from '../data/brandAssets';
import { EXHIBIT_IMAGES } from '../data/exhibitImages';
import { getActiveTourId, getAllTours, type TourWithMeta } from '../db';
import { DauVietLogo } from '../components/DauVietLogo';
import { OfflineBadge } from '../components/OfflineBadge';
import { BottomTabBar, type BottomTabKey } from '../components/BottomTabBar';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface ToursListScreenProps {
  onSelectTour: (tour: TourWithMeta) => void;
  onSelectTab: (tab: BottomTabKey) => void;
}

export function resolveTourArtwork(tourId: string): ImageSourcePropType {
  switch (tourId) {
    case 'TOUR-01':
      return BRAND_ASSETS.tour01Hero;
    case 'TOUR-02':
      return BRAND_ASSETS.tour02Hero;
    case 'TOUR-03':
      return BRAND_ASSETS.roomTrieuDai;
    case 'TOUR-04':
      return EXHIBIT_IMAGES['ex_029.jpg'] ?? BRAND_ASSETS.heroMuseumWelcome;
    default:
      return BRAND_ASSETS.tour01Hero;
  }
}

export function ToursListScreen({ onSelectTour, onSelectTab }: ToursListScreenProps) {
  const insets = useSafeAreaInsets();
  const [tours, setTours] = useState<TourWithMeta[]>([]);
  const [activeTourId, setActiveTourIdState] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([getAllTours(), getActiveTourId()])
      .then(([list, activeId]) => {
        if (!mounted) return;
        setTours(list);
        setActiveTourIdState(activeId);
      })
      .catch((err) => console.warn('[ToursList] Query error:', err));
    return () => {
      mounted = false;
    };
  }, []);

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
        <Text style={styles.pageTitle}>Tuyến tham quan</Text>

        {tours.map((tour, idx) => {
          const badgeNum = `TUYẾN ${String(idx + 1).padStart(2, '0')}`;
          const isActive = activeTourId === tour.id;

          return (
            <Pressable
              key={tour.id}
              onPress={() => onSelectTour(tour)}
              style={({ pressed }) => [styles.tourCard, pressed && { opacity: 0.9 }]}
            >
              <ImageBackground
                source={resolveTourArtwork(tour.id)}
                style={styles.cardBg}
                imageStyle={styles.cardImg}
                resizeMode="cover"
              >
                <LinearGradient
                  colors={[
                    'rgba(11, 15, 16, 0.2)',
                    'rgba(11, 15, 16, 0.48)',
                    'rgba(11, 15, 16, 0.93)',
                  ]}
                  locations={[0, 0.48, 1]}
                  style={styles.cardOverlay}
                >
                  {/* Top Badges Row */}
                  <View style={styles.topBadgeRow}>
                    <View style={styles.tourBadge}>
                      <Text style={styles.tourBadgeText}>{badgeNum}</Text>
                    </View>
                    {isActive && (
                      <View style={styles.activePill}>
                        <View style={styles.activeDot} />
                        <Text style={styles.activePillText}>Đang tham quan</Text>
                      </View>
                    )}
                  </View>

                  {/* Bottom Title + Meta + Gold Circle Arrow */}
                  <View>
                    <Text style={styles.tourTitle} numberOfLines={2}>
                      {tour.title}
                    </Text>

                    <View style={styles.bottomRow}>
                      <View style={styles.metaRow}>
                        <MaterialCommunityIcons
                          name="map-marker-path"
                          size={16}
                          color={COLORS.textSecondary}
                        />
                        <Text style={styles.metaText}>{tour.stopCount} điểm dừng</Text>
                        <Text style={styles.metaDot}>•</Text>
                        <Feather name="clock" size={14} color={COLORS.textSecondary} />
                        <Text style={styles.metaText}>{tour.estimatedMinutes} phút</Text>
                      </View>

                      <View style={styles.arrowCircle}>
                        <Feather name="arrow-right" size={18} color={COLORS.goldPrimary} />
                      </View>
                    </View>
                  </View>
                </LinearGradient>
              </ImageBackground>
            </Pressable>
          );
        })}
      </ScrollView>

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
    paddingBottom: 10,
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
    fontSize: 30,
    color: COLORS.textPrimary,
    marginBottom: 16,
    marginTop: 4,
  },
  tourCard: {
    height: 256,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  cardBg: {
    flex: 1,
  },
  cardImg: {
    borderRadius: RADII.xl,
  },
  cardOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 16,
  },
  topBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tourBadge: {
    backgroundColor: 'rgba(15, 22, 24, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 9,
  },
  tourBadgeText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11.5,
    letterSpacing: 1.2,
    color: COLORS.textPrimary,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(46, 139, 99, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E7FFF3',
  },
  activePillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  tourTitle: {
    fontFamily: FONTS.serifBold,
    fontSize: 24,
    lineHeight: 31,
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  metaText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
    color: COLORS.textSecondary,
  },
  metaDot: {
    color: COLORS.textMuted,
    marginHorizontal: 2,
  },
  arrowCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: COLORS.goldPrimary,
    backgroundColor: 'rgba(11, 15, 16, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
