import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { getListAmenitiesQueryKey, useCreateAmenity } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';

export default function NewAmenityScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const createAmenity = useCreateAmenity();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [capacity, setCapacity] = useState('10');

  const capacityNumber = Number(capacity);
  const canSubmit = name.trim().length > 0 && Number.isFinite(capacityNumber) && capacityNumber > 0;

  const handleSubmit = () => {
    createAmenity.mutate(
      { data: { name: name.trim(), description: description.trim(), capacity: capacityNumber } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAmenitiesQueryKey() });
          router.back();
        },
        onError: () => Alert.alert('Could not add amenity', 'Please try again.'),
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
          placeholder="e.g. Clubhouse, Swimming Pool"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Description" colors={colors}>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="What is this space used for?"
          multiline
          numberOfLines={3}
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            styles.textArea,
            { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        />
      </Field>

      <Field label="Capacity" colors={colors}>
        <TextInput
          value={capacity}
          onChangeText={setCapacity}
          keyboardType="number-pad"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Pressable
        onPress={handleSubmit}
        disabled={!canSubmit || createAmenity.isPending}
        style={[
          styles.submit,
          { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: !canSubmit || createAmenity.isPending ? 0.6 : 1 },
        ]}
      >
        {createAmenity.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>Add amenity</Text>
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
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
