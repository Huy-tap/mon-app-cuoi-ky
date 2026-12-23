import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '../theme/tokens';

export type BottomTabKey = 'tours' | 'catalog' | 'scanner' | 'saved';

interface BottomTabBarProps {
  activeTab: BottomTabKey;
  onSelectTab: (tab: BottomTabKey) => void;
}

const TABS: { key: BottomTabKey; label: string }[] = [
  { key: 'tours', label: 'Tuyến' },
  { key: 'catalog', label: 'Danh mục' },
  { key: 'scanner', label: 'Quét mã' },
  { key: 'saved', label: 'Đã lưu' },
];

export function BottomTabBar({ activeTab, onSelectTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  const renderIcon = (key: BottomTabKey, isActive: boolean) => {
    const color = isActive ? COLORS.goldPrimary : '#939D9F';
    switch (key) {
      case 'tours':
        return <MaterialCommunityIcons name="map-marker-path" size={23} color={color} />;
      case 'catalog':
        return <Ionicons name="grid-outline" size={21} color={color} />;
      case 'scanner':
        return <MaterialCommunityIcons name="qrcode-scan" size={21} color={color} />;
      case 'saved':
        return <Feather name="heart" size={21} color={color} />;
    }
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelectTab(tab.key)}
            style={({ pressed }) => [
              styles.tabItem,
              isActive && styles.tabItemActive,
              pressed && { opacity: 0.78 },
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            {renderIcon(tab.key, isActive)}
            <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0F1517',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.07)',
    paddingTop: 8,
    paddingHorizontal: 14,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 14,
    gap: 3,
  },
  tabItemActive: {
    backgroundColor: '#1B3F41',
  },
  tabLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    color: '#939D9F',
  },
  tabLabelActive: {
    fontFamily: FONTS.sansSemiBold,
    color: COLORS.goldPrimary,
  },
});
