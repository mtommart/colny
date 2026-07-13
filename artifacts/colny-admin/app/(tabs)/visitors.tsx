import React, { useState } from 'react';
import { FlatList, Platform, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import {
  getListVisitorsQueryKey,
  useListVisitors,
  useUpdateVisitor,
  Visitor,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ActionSheet, ActionSheetOption } from '@/components/ActionSheet';

const isWeb = Platform.OS === 'web';

const STATUS_TONE: Record<Visitor['status'], 'neutral' | 'success' | 'warning' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  denied: 'danger',
  checked_in: 'success',
  checked_out: 'neutral',
};

function formatTime(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function nextActions(v: Visitor, onUpdate: (status: Visitor['status']) => void): ActionSheetOption[] {
  switch (v.status) {
    case 'pending':
      return [
        { label: 'Approve', onPress: () => onUpdate('approved') },
        { label: 'Deny', onPress: () => onUpdate('denied'), destructive: true },
      ];
    case 'approved':
      return [{ label: 'Check in', onPress: () => onUpdate('checked_in') }];
    case 'checked_in':
      return [{ label: 'Check out', onPress: () => onUpdate('checked_out') }];
    default:
      return [];
  }
}

export default function AdminVisitorsScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: visitors, refetch, isRefetching } = useListVisitors();
  const updateVisitor = useUpdateVisitor();
  const [active, setActive] = useState<Visitor | null>(null);

  const sorted = [...(visitors ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const handleUpdate = (v: Visitor, status: Visitor['status']) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateVisitor.mutate(
      { id: v.id, data: { status } },
      {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListVisitorsQueryKey() }),
      },
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Visitors" subtitle="Gate approvals across the community" />
      <FlatList
        data={sorted}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: isWeb ? 118 : 32, gap: 10 }}
        scrollEnabled={sorted.length > 0}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <EmptyState icon="user-check" title="No visitors" description="Visitor requests will appear here." />
        }
        renderItem={({ item }) => {
          const actions = nextActions(item, (status) => handleUpdate(item, status));
          return (
            <Pressable
              onPress={() => actions.length > 0 && setActive(item)}
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: colors.foreground }]}>{item.name}</Text>
                  <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                    {item.residentName} \u00b7 {item.flatLabel}
                  </Text>
                  <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                    {item.purpose.replace('_', ' ')}
                    {item.vehicleNumber ? ` \u00b7 ${item.vehicleNumber}` : ''}
                  </Text>
                </View>
                <StatusBadge label={item.status.replace('_', ' ')} tone={STATUS_TONE[item.status]} />
              </View>
              {(item.expectedAt || item.checkedInAt) && (
                <View style={[styles.timeRow, { borderTopColor: colors.border }]}>
                  <Feather name="clock" size={13} color={colors.mutedForeground} />
                  <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
                    {item.checkedInAt
                      ? `Checked in ${formatTime(item.checkedInAt)}`
                      : `Expected ${formatTime(item.expectedAt)}`}
                  </Text>
                </View>
              )}
              {actions.length > 0 && (
                <Text style={[styles.tapHint, { color: colors.primary }]}>Tap for actions</Text>
              )}
            </Pressable>
          );
        }}
      />
      <ActionSheet
        visible={!!active}
        title={active ? active.name : ''}
        options={active ? nextActions(active, (status) => handleUpdate(active, status)) : []}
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
  name: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  meta: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  timeText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  tapHint: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 8,
  },
});
