import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  Polygon,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  computeTourProgress,
  getTourStopsWithExhibits,
  type TourStopExhibit,
  type TourWithMeta,
} from '../db';
import { useAudioState } from '../services/audioManager';
import { DauVietLogo } from '../components/DauVietLogo';
import { OfflineBadge } from '../components/OfflineBadge';
import { BottomTabBar, type BottomTabKey } from '../components/BottomTabBar';
import { COLORS, FONTS, RADII, SPACING } from '../theme/tokens';

interface TourCompletionScreenProps {
  tour: TourWithMeta;
  onReviewJourney: (tour: TourWithMeta) => void;
  onChooseOtherTour: () => void;
  onSelectTab: (tab: BottomTabKey) => void;
}

/**
 * Generates a 14-point Dong Son sunburst star polygon centered at (cx, cy).
 */
function buildStarPoints(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points = 14
): string {
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (Math.PI * i) / points - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    coords.push(
      `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`
    );
  }
  return coords.join(' ');
}

/**
 * Screen 56: Tour Completion Celebration ("Hoàn thành tuyến").
 * Displays the Dong Son Bronze Drum Sunburst Medallion + milestone stepper card.
 */
export function TourCompletionScreen({
  tour,
  onReviewJourney,
  onChooseOtherTour,
  onSelectTab,
}: TourCompletionScreenProps) {
  const insets = useSafeAreaInsets();
  const audio = useAudioState();
  const [stops, setStops] = useState<TourStopExhibit[]>([]);

  useEffect(() => {
    let mounted = true;
    getTourStopsWithExhibits(tour.id)
      .then((list) => {
        if (mounted) setStops(list);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [tour.id]);

  const progress = computeTourProgress(stops);
  const totalCount = stops.length || tour.stopCount || 5;
  const completedCount = stops.length > 0 ? progress.completed : totalCount;
  const remainingCount = stops.length > 0 ? progress.remaining : 0;
  const percent = stops.length > 0 ? progress.percent : 100;

  return (
    <View style={styles.root}>
      {/* Top Brand Header */}
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <DauVietLogo size={42} showWordmark />
        <OfflineBadge />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: audio.exhibit ? 104 : 26 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Ornate Dong Son Bronze Drum Sunburst Medallion */}
        <View style={styles.medallionWrap}>
          <Svg width={250} height={250} viewBox="0 0 250 250">
            <Defs>
              <RadialGradient id="drumGlow" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#E6B969" stopOpacity="0.45" />
                <Stop offset="62%" stopColor="#8A5F24" stopOpacity="0.22" />
                <Stop offset="100%" stopColor="#0B0F10" stopOpacity="0" />
              </RadialGradient>
              <RadialGradient id="drumFace" cx="44%" cy="38%" r="60%">
                <Stop offset="0%" stopColor="#6E5228" />
                <Stop offset="55%" stopColor="#3B2B14" />
                <Stop offset="100%" stopColor="#1D150B" />
              </RadialGradient>
              <RadialGradient id="starGold" cx="50%" cy="50%" r="50%">
                <Stop offset="0%" stopColor="#FFF0C4" />
                <Stop offset="55%" stopColor="#DDA853" />
                <Stop offset="100%" stopColor="#9B6E28" />
              </RadialGradient>
            </Defs>

            {/* Ambient Gold Halo */}
            <Circle cx={125} cy={125} r={122} fill="url(#drumGlow)" />

            {/* Outer Ornamental Bronze Drum Face */}
            <Circle
              cx={125}
              cy={125}
              r={102}
              fill="url(#drumFace)"
              stroke="#DDA853"
              strokeWidth={2.5}
            />
            <Circle
              cx={125}
              cy={125}
              r={93}
              fill="none"
              stroke="rgba(221, 168, 83, 0.55)"
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            <Circle
              cx={125}
              cy={125}
              r={82}
              fill="none"
              stroke="rgba(221, 168, 83, 0.65)"
              strokeWidth={1.5}
            />
            {/* Sawtooth / Geometric Dong Son Band */}
            <Circle
              cx={125}
              cy={125}
              r={68}
              fill="none"
              stroke="rgba(221, 168, 83, 0.45)"
              strokeWidth={4}
              strokeDasharray="2 7"
            />
            <Circle
              cx={125}
              cy={125}
              r={58}
              fill="none"
              stroke="#DDA853"
              strokeWidth={1.6}
            />

            {/* 14-Point Center Sunburst Star */}
            <G>
              <Polygon
                points={buildStarPoints(125, 125, 52, 16, 14)}
                fill="url(#starGold)"
                stroke="#F7DF9D"
                strokeWidth={0.8}
              />
              <Circle cx={125} cy={125} r={13} fill="#E6B969" />
            </G>
          </Svg>

          {/* Overlapping Deep Teal Completion Check Badge */}
          <View style={styles.checkSeal}>
            <Feather name="check" size={30} color="#FFFFFF" />
          </View>
        </View>

        {/* Celebration Heading */}
        <Text style={styles.heading}>Hoàn thành tuyến</Text>
        <Text style={styles.tourTitle}>{tour.title}</Text>

        {/* Milestone Checkpoints Card */}
        <View style={styles.milestoneCard}>
          <View style={styles.stepperRow}>
            <View style={styles.stepperLine} />
            {Array.from({ length: totalCount }).map((_, idx) => {
              const visited = stops[idx] ? stops[idx].isVisited : true;
              return (
                <View
                  key={idx}
                  style={[
                    styles.stepDot,
                    !visited && styles.stepDotPending,
                  ]}
                >
                  {visited ? (
                    <Feather name="check" size={14} color={COLORS.textOnGold} />
                  ) : (
                    <Text style={styles.stepDotNum}>{idx + 1}</Text>
                  )}
                </View>
              );
            })}
          </View>

          <View style={styles.statsRow}>
            <Text style={styles.statsText}>
              Đã xem {completedCount}/{totalCount}  •  Còn {remainingCount} điểm
            </Text>
            <Text style={styles.statsPct}>{percent}%</Text>
          </View>
        </View>

        {/* Gold Primary CTA: Xem lại hành trình → */}
        <Pressable
          onPress={() => onReviewJourney(tour)}
          style={({ pressed }) => [
            styles.primaryBtn,
            pressed && { backgroundColor: COLORS.goldPressed },
          ]}
        >
          <Text style={styles.primaryBtnText}>Xem lại hành trình</Text>
          <Feather name="arrow-right" size={20} color={COLORS.textOnGold} />
        </Pressable>

        {/* Deep Teal Secondary CTA: Chọn tuyến khác */}
        <Pressable
          onPress={onChooseOtherTour}
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && { backgroundColor: COLORS.tealHighlight },
          ]}
        >
          <Text style={styles.secondaryBtnText}>Chọn tuyến khác</Text>
        </Pressable>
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
    paddingBottom: 6,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
  },
  medallionWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    marginBottom: 14,
    position: 'relative',
  },
  checkSeal: {
    position: 'absolute',
    bottom: 6,
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#123A3D',
    borderWidth: 2.5,
    borderColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
  },
  heading: {
    fontFamily: FONTS.serifBold,
    fontSize: 34,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 6,
  },
  tourTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 20,
    color: COLORS.goldPrimary,
    textAlign: 'center',
    marginBottom: 20,
  },
  milestoneCard: {
    width: '100%',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 18,
    paddingVertical: 18,
    marginBottom: 18,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
    marginBottom: 14,
  },
  stepperLine: {
    position: 'absolute',
    left: 14,
    right: 14,
    height: 2.5,
    backgroundColor: COLORS.goldPrimary,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.goldPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  stepDotPending: {
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1.5,
    borderColor: COLORS.goldPrimary,
  },
  stepDotNum: {
    fontFamily: FONTS.sansBold,
    fontSize: 12,
    color: COLORS.goldPrimary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  statsPct: {
    fontFamily: FONTS.sansBold,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  primaryBtn: {
    width: '100%',
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.goldPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 12,
  },
  primaryBtnText: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textOnGold,
  },
  secondaryBtn: {
    width: '100%',
    height: 56,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.tealSurface,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: FONTS.serifBold,
    fontSize: 19,
    color: COLORS.textPrimary,
  },
});
