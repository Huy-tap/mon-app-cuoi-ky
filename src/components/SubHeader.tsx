import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DauVietLogo } from './DauVietLogo';
import { COLORS, FONTS, SPACING } from '../theme/tokens';

interface SubHeaderProps {
  title: string;
  onBack: () => void;
}

export function SubHeader({ title, onBack }: SubHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
      <Pressable
        onPress={onBack}
        hitSlop={12}
        style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
        accessibilityRole="button"
        accessibilityLabel="Quay lại"
      >
        <Feather name="chevron-left" size={26} color={COLORS.textPrimary} />
      </Pressable>

      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <View style={styles.rightSlot}>
        <DauVietLogo size={38} showWordmark={false} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 10,
    backgroundColor: COLORS.bgPrimary,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONTS.serifBold,
    fontSize: 20,
    color: COLORS.textPrimary,
  },
  rightSlot: {
    width: 40,
    alignItems: 'flex-end',
  },
});
