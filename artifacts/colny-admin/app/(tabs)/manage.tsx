import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';

const ITEMS: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  description: string;
  href: '/flats' | '/residents' | '/notices' | '/amenities';
}[] = [
  { icon: 'home', label: 'Flats & units', description: 'Manage towers, units, occupancy', href: '/flats' },
  { icon: 'users', label: 'Residents', description: 'Owner and tenant directory', href: '/residents' },
  { icon: 'bell', label: 'Notices', description: 'Post and pin community announcements', href: '/notices' },
  { icon: 'calendar', label: 'Amenities', description: 'Shared spaces and bookings', href: '/amenities' },
];

export default function ManageScreen() {
  const colors = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Manage" subtitle="Community data and settings" />
      <View style={styles.list}>
        {ITEMS.map((item) => (
          <Pressable
            key={item.href}
            onPress={() => router.push(item.href)}
            style={[
              styles.row,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <View
              style={[styles.iconWrap, { backgroundColor: colors.accent, borderRadius: colors.radius }]}
            >
              <Feather name={item.icon} size={18} color={colors.accentForeground} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.foreground }]}>{item.label}</Text>
              <Text style={[styles.description, { color: colors.mutedForeground }]}>{item.description}</Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 20,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    padding: 14,
  },
  iconWrap: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  description: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
});
