import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetDashboardSummaryQueryKey,
  getListBillsQueryKey,
  useCreateBill,
  useListResidents,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';

function defaultDueDate() {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0]!;
}

export default function NewBillScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const createBill = useCreateBill();
  const { data: residents } = useListResidents();

  const [residentId, setResidentId] = useState<number | null>(null);
  const [period, setPeriod] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(defaultDueDate());

  const amountNumber = Number(amount);
  const canSubmit =
    !!residentId && period.trim().length > 0 && Number.isFinite(amountNumber) && amountNumber > 0;

  const handleSubmit = () => {
    if (!residentId) return;
    createBill.mutate(
      { data: { residentId, period: period.trim(), amount: amountNumber, dueDate } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          router.back();
        },
        onError: () => Alert.alert('Could not create bill', 'Please try again.'),
      },
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, gap: 20 }}
      bottomOffset={40}
    >
      <Field label="Resident" colors={colors}>
        {(residents ?? []).length === 0 ? (
          <Text style={{ color: colors.mutedForeground, fontFamily: 'Inter_400Regular', fontSize: 13 }}>
            No residents yet. Add a resident first.
          </Text>
        ) : (
          <View style={styles.chipRow}>
            {residents?.map((r) => (
              <Pressable
                key={r.id}
                onPress={() => setResidentId(r.id)}
                style={[
                  styles.chip,
                  {
                    borderRadius: colors.radius,
                    borderColor: residentId === r.id ? colors.primary : colors.border,
                    backgroundColor: residentId === r.id ? colors.accent : colors.card,
                  },
                ]}
              >
                <Text
                  style={{
                    color: residentId === r.id ? colors.accentForeground : colors.foreground,
                    fontFamily: 'Inter_500Medium',
                    fontSize: 13,
                  }}
                >
                  {r.name} \u00b7 {r.flatLabel}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </Field>

      <Field label="Period" colors={colors}>
        <TextInput
          value={period}
          onChangeText={setPeriod}
          placeholder="e.g. August 2026"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <View style={styles.pairRow}>
        <Field label="Amount (\u20B9)" colors={colors} style={{ flex: 1 }}>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="number-pad"
            placeholder="4500"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
          />
        </Field>
        <Field label="Due date" colors={colors} style={{ flex: 1 }}>
          <TextInput
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
          />
        </Field>
      </View>

      <Pressable
        onPress={handleSubmit}
        disabled={!canSubmit || createBill.isPending}
        style={[
          styles.submit,
          { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: !canSubmit || createBill.isPending ? 0.6 : 1 },
        ]}
      >
        {createBill.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>Create bill</Text>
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
