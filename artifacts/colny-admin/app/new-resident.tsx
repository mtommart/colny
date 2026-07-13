import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  getListResidentsQueryKey,
  ResidentInput,
  useCreateResident,
  useListFlats,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';

const ROLES: ResidentInput['role'][] = ['owner', 'tenant'];

export default function NewResidentScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const createResident = useCreateResident();
  const { data: flats } = useListFlats();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<ResidentInput['role']>('owner');
  const [flatId, setFlatId] = useState<number | null>(null);

  const vacantFirst = [...(flats ?? [])].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'vacant' ? -1 : 1;
    return a.unitNumber.localeCompare(b.unitNumber);
  });

  const canSubmit = name.trim().length > 0 && email.trim().length > 0 && phone.trim().length > 0 && !!flatId;

  const handleSubmit = () => {
    if (!flatId) return;
    createResident.mutate(
      {
        data: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          role,
          flatId,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListResidentsQueryKey() });
          router.back();
        },
        onError: () => Alert.alert('Could not add resident', 'Please try again.'),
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
          placeholder="Resident's full name"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Email" colors={colors}>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Phone" colors={colors}>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          placeholder="10-digit phone number"
          keyboardType="phone-pad"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Role" colors={colors}>
        <View style={styles.chipRow}>
          {ROLES.map((r) => (
            <Pressable
              key={r}
              onPress={() => setRole(r)}
              style={[
                styles.chip,
                {
                  borderRadius: colors.radius,
                  borderColor: role === r ? colors.primary : colors.border,
                  backgroundColor: role === r ? colors.accent : colors.card,
                },
              ]}
            >
              <Text
                style={{
                  color: role === r ? colors.accentForeground : colors.foreground,
                  fontFamily: 'Inter_500Medium',
                  fontSize: 13,
                  textTransform: 'capitalize',
                }}
              >
                {r}
              </Text>
            </Pressable>
          ))}
        </View>
      </Field>

      <Field label="Flat" colors={colors}>
        {vacantFirst.length === 0 ? (
          <Text style={{ color: colors.mutedForeground, fontFamily: 'Inter_400Regular', fontSize: 13 }}>
            No flats available. Add a flat first.
          </Text>
        ) : (
          <View style={styles.chipRow}>
            {vacantFirst.map((flat) => (
              <Pressable
                key={flat.id}
                onPress={() => setFlatId(flat.id)}
                style={[
                  styles.chip,
                  {
                    borderRadius: colors.radius,
                    borderColor: flatId === flat.id ? colors.primary : colors.border,
                    backgroundColor: flatId === flat.id ? colors.accent : colors.card,
                  },
                ]}
              >
                <Text
                  style={{
                    color: flatId === flat.id ? colors.accentForeground : colors.foreground,
                    fontFamily: 'Inter_500Medium',
                    fontSize: 13,
                  }}
                >
                  {flat.tower}-{flat.unitNumber}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </Field>

      <Pressable
        onPress={handleSubmit}
        disabled={!canSubmit || createResident.isPending}
        style={[
          styles.submit,
          { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: !canSubmit || createResident.isPending ? 0.6 : 1 },
        ]}
      >
        {createResident.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>Add resident</Text>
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
