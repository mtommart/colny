import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetDashboardSummaryQueryKey,
  getListNoticesQueryKey,
  NoticeInput,
  useCreateNotice,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';

const CATEGORIES: NoticeInput['category'][] = ['general', 'maintenance', 'event', 'emergency', 'festival'];

export default function NewNoticeScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const createNotice = useCreateNotice();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<NoticeInput['category']>('general');
  const [pinned, setPinned] = useState(false);

  const canSubmit = title.trim().length > 0 && body.trim().length > 0;

  const handleSubmit = () => {
    createNotice.mutate(
      { data: { title: title.trim(), body: body.trim(), category, pinned } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNoticesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          router.back();
        },
        onError: () => Alert.alert('Could not post notice', 'Please try again.'),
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
          placeholder="e.g. Annual water tank cleaning"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground, borderColor: colors.border, borderRadius: colors.radius }]}
        />
      </Field>

      <Field label="Body" colors={colors}>
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Details for residents"
          multiline
          numberOfLines={4}
          placeholderTextColor={colors.mutedForeground}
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

      <View style={styles.switchRow}>
        <Text style={{ color: colors.foreground, fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>
          Pin to top
        </Text>
        <Switch
          value={pinned}
          onValueChange={setPinned}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>

      <Pressable
        onPress={handleSubmit}
        disabled={!canSubmit || createNotice.isPending}
        style={[
          styles.submit,
          { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: !canSubmit || createNotice.isPending ? 0.6 : 1 },
        ]}
      >
        {createNotice.isPending ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <Text style={[styles.submitText, { color: colors.primaryForeground }]}>Post notice</Text>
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
