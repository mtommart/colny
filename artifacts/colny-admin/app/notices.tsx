import React, { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { getListNoticesQueryKey, Notice, useDeleteNotice, useListNotices } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ActionSheet } from '@/components/ActionSheet';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const CATEGORY_TONE: Record<string, 'neutral' | 'warning' | 'danger' | 'info'> = {
  general: 'neutral',
  maintenance: 'warning',
  event: 'info',
  emergency: 'danger',
  festival: 'info',
};

export default function AdminNoticesScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: notices } = useListNotices();
  const deleteNotice = useDeleteNotice();
  const [active, setActive] = useState<Notice | null>(null);

  const sorted = [...(notices ?? [])].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const handleDelete = (notice: Notice) => {
    Alert.alert('Delete notice', `Remove "${notice.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          deleteNotice.mutate(
            { id: notice.id },
            { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNoticesQueryKey() }) },
          ),
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={sorted}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 20, gap: 10 }}
        scrollEnabled={sorted.length > 0}
        ListEmptyComponent={
          <EmptyState icon="bell" title="No notices" description="Post an announcement for residents." />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setActive(item)}
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <View style={styles.cardTop}>
              <Text style={[styles.title, { color: colors.foreground }]}>{item.title}</Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {item.pinned && <Feather name="bookmark" size={14} color={colors.primary} />}
                <StatusBadge label={item.category} tone={CATEGORY_TONE[item.category] ?? 'neutral'} />
              </View>
            </View>
            <Text numberOfLines={2} style={[styles.body, { color: colors.mutedForeground }]}>
              {item.body}
            </Text>
            <Text style={[styles.date, { color: colors.mutedForeground }]}>{formatDate(item.createdAt)}</Text>
          </Pressable>
        )}
      />
      <Pressable
        onPress={() => router.push('/new-notice')}
        style={[styles.fab, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
      >
        <Feather name="plus" size={22} color={colors.primaryForeground} />
      </Pressable>
      <ActionSheet
        visible={!!active}
        title={active ? active.title : ''}
        options={active ? [{ label: 'Delete notice', destructive: true, onPress: () => handleDelete(active) }] : []}
        onClose={() => setActive(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  body: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 19,
  },
  date: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
