import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Polygon } from 'react-native-svg';
import { COLORS, FONTS } from '../theme/tokens';

interface DauVietLogoProps {
  size?: number;
  showWordmark?: boolean;
}

// 14-point Dong Son bronze drum sun emblem inspired by Ngoc Lu drum
function buildStarPoints(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number
): string {
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI * i) / points - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    coords.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return coords.join(' ');
}

export function DauVietLogo({ size = 44, showWordmark = true }: DauVietLogoProps) {
  const starPoints = buildStarPoints(50, 50, 26, 9.5, 14);
  const dotAngles = Array.from({ length: 24 }, (_, i) => (i * 360) / 24);
  const rayAngles = Array.from({ length: 14 }, (_, i) => (i * 360) / 14);

  return (
    <View style={styles.row}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {/* Dark circular medallion backing */}
        <Circle cx="50" cy="50" r="47" fill="rgba(12, 16, 18, 0.85)" />
        {/* Outer double gold borders */}
        <Circle cx="50" cy="50" r="46" stroke={COLORS.goldPrimary} strokeWidth="2.4" fill="none" />
        <Circle
          cx="50"
          cy="50"
          r="41.5"
          stroke={COLORS.goldPrimary}
          strokeWidth="1.2"
          strokeOpacity="0.85"
          fill="none"
        />
        {/* Decorative outer heritage motif dots */}
        <G>
          {dotAngles.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x = 50 + 36.2 * Math.cos(rad);
            const y = 50 + 36.2 * Math.sin(rad);
            return (
              <Circle
                key={deg}
                cx={x}
                cy={y}
                r="1.45"
                fill={COLORS.goldSoft}
                fillOpacity="0.9"
              />
            );
          })}
        </G>
        {/* Inner framing circle */}
        <Circle
          cx="50"
          cy="50"
          r="30.5"
          stroke={COLORS.goldPrimary}
          strokeWidth="1.4"
          fill="none"
        />
        {/* Subtle radial ticks between rays */}
        <G>
          {rayAngles.map((deg) => {
            const rad = ((deg + 360 / 28) * Math.PI) / 180;
            const x1 = 50 + 23.5 * Math.cos(rad);
            const y1 = 50 + 23.5 * Math.sin(rad);
            const x2 = 50 + 28.5 * Math.cos(rad);
            const y2 = 50 + 28.5 * Math.sin(rad);
            return (
              <Line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={COLORS.goldPrimary}
                strokeWidth="1"
                strokeOpacity="0.65"
              />
            );
          })}
        </G>
        {/* 14-point Dong Son Sun */}
        <Polygon points={starPoints} fill={COLORS.goldPrimary} />
        <Circle cx="50" cy="50" r="5.2" fill="#F6D58E" />
      </Svg>

      {showWordmark && <Text style={styles.wordmark}>Dấu Việt</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  wordmark: {
    fontFamily: FONTS.serifBold,
    fontSize: 25,
    color: COLORS.textPrimary,
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0, 0, 0, 0.55)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
});
