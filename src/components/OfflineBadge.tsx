import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, FONTS } from '../theme/tokens';

export function OfflineBadge() {
  return (
    <View style={styles.container}>
      <Feather name="cloud-off" size={16} color={COLORS.textPrimary} />
      <Text style={styles.label}>Ngoại tuyến</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(11, 18, 20, 0.34)',
  },
  label: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    color: COLORS.textPrimary,
    letterSpacing: 0.1,
  },
});
