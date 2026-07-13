import React, { useState } from 'react';
import { FlatList, Platform, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import {
  Complaint,
  getListComplaintsQueryKey,
  useListComplaints,
  useUpdateComplaint,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ActionSheet } from '@/components/ActionSheet';

const isWeb = Platform.OS === 'web';

const STATUS_TONE: Record<Complaint['status'], 'neutral' | 'success' | 'warning'> = {
  open: 'warning',
  in_progress: 'neutral',
  resolved: 'success',
};

const PRIORITY_TONE: Record<Complaint['priority'], 'neutral' | 'warning' | 'danger'> = {
  low: 'neutral',
  medium: 'warning',
  high: 'danger',
};

const STATUS_LABELS: Record<Complaint['status'], string> = {
  open: 'Mark as open',
  in_progress: 'Mark in progress',
  resolved: 'Mark resolved',
};

export default function AdminComplaintsScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: complaints, refetch, isRefetching } = useListComplaints();
  const updateComplaint = useUpdateComplaint();
  const [active, setActive] = useState<Complaint | null>(null);

  const sorted = [...(complaints ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const handleStatus = (complaint: Complaint, status: Complaint['status']) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateComplaint.mutate(
      { id: complaint.id, data: { status } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListComplaintsQueryKey() }) },
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Complaints" subtitle="Track and resolve resident issues" />
      <FlatList
        data={sorted}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: isWeb ? 118 : 32, gap: 10 }}
        scrollEnabled={sorted.length > 0}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <EmptyState icon="message-square" title="No complaints" description="Resident-filed complaints will appear here." />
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
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: colors.foreground }]}>{item.title}</Text>
                <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                  {item.residentName} \u00b7 {item.flatLabel}
                </Text>
              </View>
              <StatusBadge label={item.status.replace('_', ' ')} tone={STATUS_TONE[item.status]} />
            </View>
            {item.description ? (
              <Text numberOfLines={2} style={[styles.description, { color: colors.mutedForeground }]}>
                {item.description}
              </Text>
            ) : null}
            <View style={[styles.footer, { borderTopColor: colors.border }]}>
              <StatusBadge label={item.category} tone="neutral" />
              <StatusBadge label={`${item.priority} priority`} tone={PRIORITY_TONE[item.priority]} />
            </View>
          </Pressable>
        )}
      />
      <ActionSheet
        visible={!!active}
        title={active ? active.title : ''}
        options={
          active
            ? (['open', 'in_progress', 'resolved'] as const)
                .filter((s) => s !== active.status)
                .map((s) => ({ label: STATUS_LABELS[s], onPress: () => handleStatus(active, s) }))
            : []
        }
        onClose={() => setActive(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  title: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  meta: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  description: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 10,
    lineHeight: 18,
  },
  footer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 8,
  },
});
