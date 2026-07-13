import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { FlatInput, getListFlatsQueryKey, useCreateFlat } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';

const TYPES: FlatInput['type'][] = ['1bhk', '2bhk', '3bhk', '4bhk', 'penthouse'];
const STATUSES: FlatInput['status'][] = ['vacant', 'occupied'];

export default function NewFlatScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const createFlat = useCreateFlat();

  const [unitNumber, setUnitNumber] = useState('');
  const [tower, setTower] = useState('A');
  const [floor, setFloor] = useState('1');
  const [type, setType] = useState<FlatInput['type']>('2bhk');
  const [status, setStatus] = useState<FlatInput['status']>('vacant');

  const floorNumber = Number(floor);
  const canSubmit = unitNumber.trim().length > 0 && tower.trim().length > 0 && Number.isFinite(floorNumber);

  const handleSubmit = () => {
    createFlat.mutate(
      {
        data: {
          unitNumber: unitNumber.trim(),
          tower: tower.trim(),
          floor: floorNumber,
          type,
          status,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListFlatsQueryKey() });
          router.back();
        },
        onError: () => Alert.alert('Could not add flat', 'Please try again.'),
      },
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, gap: 20 }}
      bottomOffset={40}
    >
      <View style={styles.pairRow}>
        <Field label="Tower" colors={colors} style={{ flex: 1 }}>
          <TextInput
            value={tower}
            onChangeText={setTower}
            placeholder="A"
            autoCapitalize="characters"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
          />
        </Field>
        <Field label="Unit number" colors={colors} style={{ flex: 1 }}>
          <TextInput
            value={unitNumber}
            onChangeText={setUnitNumber}
            placeholder="101"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
          />
        </Field>
      </View>

      <Field label="Floor" colors={colors}>
        <TextInput
          value={floor}
          onChangeText={setFloor}
          keyboardType="number-pad"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Type" colors={colors}>
        <View style={styles.chipRow}>
          {TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              style={[
                styles.chip,
                {
                  borderRadius: colors.radius,
                  borderColor: type === t ? colors.primary : colors.border,
                  backgroundColor: type === t ? colors.accent : colors.card,
                },
              ]}
            >
              <Text
                style={{
                  color: type === t ? colors.accentForeground : colors.foreground,
                  fontFamily: 'Inter_500Medium',
                  fontSize: 13,
                  textTransform: 'uppercase',
                }}
              >
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
      </Field>

      <Field label="Status" colors={colors}>
        <View style={styles.chipRow}>
          {STATUSES.map((s) => (
            <Pressable
              key={s}
              onPress={() => setStatus(s)}
              style={[
                styles.chip,
                {
                  borderRadius: colors.radius,
                  borderColor: status === s ? colors.primary : colors.border,
                  backgroundColor: status === s ? colors.accent : colors.card,
                },
              ]}
            >
              <Text
                style={{
                  color: status === s ? colors.accentForeground : colors.foreground,
                  fontFamily: 'Inter_500Medium',
                  fontSize: 13,
                  textTransform: 'capitalize',
                }}
              >
                {s}
              </Text>
            </Pressable>
          ))}
        </View>
      </Field>

      <Pressable
        onPress={handleSubmit}
        disabled={!canSubmit || createFlat.isPending}
        style={[
          styles.submit,
          { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: !canSubmit || createFlat.isPending ? 0.6 : 1 },
        ]}
      >
        {createFlat.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>Add flat</Text>
        )}
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

function Field({
  label,
  colors,
  children,
  style,
}: {
  label: string;
  colors: ReturnType<typeof useColors>;
  children: React.ReactNode;
  style?: object;
}) {
  return (
    <View style={[{ gap: 8 }, style]}>
      <Text style={{ color: colors.foreground, fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  pairRow: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  submit: {
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: 4,
  },
  submitText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
