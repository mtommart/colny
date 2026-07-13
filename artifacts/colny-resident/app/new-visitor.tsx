import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  getListVisitorsQueryKey,
  useCreateVisitor,
  useGetMyResident,
  VisitorInput,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';

const PURPOSES: VisitorInput['purpose'][] = [
  'guest',
  'delivery',
  'cab',
  'maid',
  'driver',
  'service',
  'other',
];

export default function NewVisitorScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: me } = useGetMyResident();
  const createVisitor = useCreateVisitor();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [purpose, setPurpose] = useState<VisitorInput['purpose']>('guest');

  const canSubmit = name.trim().length > 0 && phone.trim().length > 0 && !!me;

  const handleSubmit = () => {
    if (!me) return;
    createVisitor.mutate(
      {
        data: {
          name: name.trim(),
          phone: phone.trim(),
          purpose,
          residentId: me.id,
          ...(vehicleNumber.trim() ? { vehicleNumber: vehicleNumber.trim() } : {}),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListVisitorsQueryKey() });
          router.back();
        },
        onError: () => Alert.alert('Could not add visitor', 'Please try again.'),
      },
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, gap: 20 }}
      bottomOffset={40}
    >
      <Field label="Name" colors={colors}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Visitor's name"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Phone" colors={colors}>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          placeholder="10-digit phone number"
          placeholderTextColor={colors.mutedForeground}
          keyboardType="phone-pad"
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Vehicle number (optional)" colors={colors}>
        <TextInput
          value={vehicleNumber}
          onChangeText={setVehicleNumber}
          placeholder="e.g. MH12AB1234"
          placeholderTextColor={colors.mutedForeground}
          autoCapitalize="characters"
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Purpose" colors={colors}>
        <View style={styles.chipRow}>
          {PURPOSES.map((p) => (
            <Pressable
              key={p}
              onPress={() => setPurpose(p)}
              style={[
                styles.chip,
                {
                  borderRadius: colors.radius,
                  borderColor: purpose === p ? colors.primary : colors.border,
                  backgroundColor: purpose === p ? colors.accent : colors.card,
                },
              ]}
            >
              <Text
                style={{
                  color: purpose === p ? colors.accentForeground : colors.foreground,
                  fontFamily: 'Inter_500Medium',
                  fontSize: 13,
                  textTransform: 'capitalize',
                }}
              >
                {p}
              </Text>
            </Pressable>
          ))}
        </View>
      </Field>

      <Pressable
        onPress={handleSubmit}
        disabled={!canSubmit || createVisitor.isPending}
        style={[
          styles.submit,
          {
            backgroundColor: colors.primary,
            borderRadius: colors.radius,
            opacity: !canSubmit || createVisitor.isPending ? 0.6 : 1,
          },
        ]}
      >
        {createVisitor.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>Send invite</Text>
        )}
      </Pressable>
    </KeyboardAwareScrollViewCompat>
  );
}

function Field({
  label,
  colors,
  children,
}: {
  label: string;
  colors: ReturnType<typeof useColors>;
  children: React.ReactNode;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: colors.foreground, fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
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
