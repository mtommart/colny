import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

export type ActionSheetOption = {
  label: string;
  onPress: () => void;
  destructive?: boolean;
};

/**
 * A simple bottom action sheet for choosing between a small set of options
 * (e.g. changing a status). Renders as a Modal so it works consistently on
 * iOS, Android, and web.
 */
export function ActionSheet({
  visible,
  title,
  options,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: ActionSheetOption[];
  onClose: () => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              borderRadius: colors.radius,
              paddingBottom: insets.bottom + 12,
            },
          ]}
        >
          <Text style={[styles.title, { color: colors.mutedForeground }]}>{title}</Text>
          {options.map((opt, i) => (
            <Pressable
              key={i}
              onPress={() => {
                opt.onPress();
                onClose();
              }}
              style={[styles.option, { borderTopColor: colors.border }]}
            >
              <Text
                style={{
                  color: opt.destructive ? colors.destructive : colors.foreground,
                  fontFamily: 'Inter_600SemiBold',
                  fontSize: 15,
                }}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    marginHorizontal: 12,
    marginBottom: 12,
    paddingTop: 16,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  option: {
    paddingVertical: 14,
    alignItems: 'center',
    borderTopWidth: 1,
  },
});
