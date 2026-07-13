import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const TONE_MAP: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: '#EDE9DE', fg: '#523F2E' },
  success: { bg: '#E4F0E9', fg: '#2E7D4F' },
  warning: { bg: '#FCEFD9', fg: '#B5720B' },
  danger: { bg: '#FBE7E7', fg: '#C0392B' },
  info: { bg: '#FBEDE9', fg: '#D15400' },
};

export function StatusBadge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const colors = useColors();
  const t = TONE_MAP[tone];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: t.bg, borderRadius: colors.radius },
      ]}
    >
      <Text style={[styles.text, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'capitalize',
  },
});
