import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  ComplaintInput,
  getListComplaintsQueryKey,
  useCreateComplaint,
  useGetMyResident,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';

const CATEGORIES: ComplaintInput['category'][] = [
  'plumbing',
  'electrical',
  'security',
  'housekeeping',
  'noise',
  'parking',
  'other',
];

const PRIORITIES: ComplaintInput['priority'][] = ['low', 'medium', 'high'];

export default function NewComplaintScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: me } = useGetMyResident();
  const createComplaint = useCreateComplaint();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ComplaintInput['category']>('other');
  const [priority, setPriority] = useState<ComplaintInput['priority']>('medium');

  const canSubmit = title.trim().length > 0 && !!me;

  const handleSubmit = () => {
    if (!me) return;
    createComplaint.mutate(
      {
        data: {
          title: title.trim(),
          description: description.trim(),
          category,
          priority,
          residentId: me.id,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListComplaintsQueryKey() });
          router.back();
        },
        onError: () => Alert.alert('Could not file complaint', 'Please try again.'),
      },
    );
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, gap: 20 }}
      bottomOffset={40}
    >
      <Field label="Title" colors={colors}>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Leaking pipe in bathroom"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Description" colors={colors}>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Add any helpful details"
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={4}
          style={[
            styles.input,
            styles.textArea,
            { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius },
          ]}
        />
      </Field>

      <Field label="Category" colors={colors}>
        <View style={styles.chipRow}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[
                styles.chip,
                {
                  borderRadius: colors.radius,
                  borderColor: category === c ? colors.primary : colors.border,
                  backgroundColor: category === c ? colors.accent : colors.card,
                },
              ]}
            >
              <Text
                style={{
                  color: category === c ? colors.accentForeground : colors.foreground,
                  fontFamily: 'Inter_500Medium',
                  fontSize: 13,
                  textTransform: 'capitalize',
                }}
              >
                {c}
              </Text>
            </Pressable>
          ))}
        </View>
      </Field>

      <Field label="Priority" colors={colors}>
        <View style={styles.chipRow}>
          {PRIORITIES.map((p) => (
            <Pressable
              key={p}
              onPress={() => setPriority(p)}
              style={[
                styles.chip,
                {
                  borderRadius: colors.radius,
                  borderColor: priority === p ? colors.primary : colors.border,
                  backgroundColor: priority === p ? colors.accent : colors.card,
                },
              ]}
            >
              <Text
                style={{
                  color: priority === p ? colors.accentForeground : colors.foreground,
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
        disabled={!canSubmit || createComplaint.isPending}
        style={[
          styles.submit,
          {
            backgroundColor: colors.primary,
            borderRadius: colors.radius,
            opacity: !canSubmit || createComplaint.isPending ? 0.6 : 1,
          },
        ]}
      >
        {createComplaint.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>File complaint</Text>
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
    minHeight: 100,
    textAlignVertical: 'top',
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
