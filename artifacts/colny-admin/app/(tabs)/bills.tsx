import React, { useState } from 'react';
import { FlatList, Platform, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import {
  getGetDashboardSummaryQueryKey,
  getListBillsQueryKey,
  MaintenanceBill,
  useListBills,
  useUpdateBill,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ActionSheet } from '@/components/ActionSheet';

const isWeb = Platform.OS === 'web';

const STATUS_TONE: Record<MaintenanceBill['status'], 'success' | 'warning' | 'danger'> = {
  paid: 'success',
  pending: 'warning',
  overdue: 'danger',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminBillsScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: bills, refetch, isRefetching } = useListBills();
  const updateBill = useUpdateBill();
  const [active, setActive] = useState<MaintenanceBill | null>(null);

  const sorted = [...(bills ?? [])].sort(
    (a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime(),
  );

  const handleStatus = (bill: MaintenanceBill, status: MaintenanceBill['status']) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateBill.mutate(
      { id: bill.id, data: { status } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        },
      },
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader
        title="Bills"
        subtitle="Maintenance billing across the community"
        right={
          <Pressable
            onPress={() => router.push('/new-bill')}
            style={[styles.addButton, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          >
            <Feather name="plus" size={20} color={colors.primaryForeground} />
          </Pressable>
        }
      />
      <FlatList
        data={sorted}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: isWeb ? 118 : 32, gap: 10 }}
        scrollEnabled={sorted.length > 0}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <EmptyState icon="file-text" title="No bills" description="Create a maintenance bill to get started." />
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
                <Text style={[styles.period, { color: colors.foreground }]}>{item.period}</Text>
                <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                  {item.residentName} \u00b7 {item.flatLabel}
                </Text>
                <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                  Due {formatDate(item.dueDate)}
                </Text>
              </View>
              <StatusBadge label={item.status} tone={STATUS_TONE[item.status]} />
            </View>
            <Text style={[styles.amount, { color: colors.foreground, borderTopColor: colors.border }]}>
              {`\u20B9${(item.amount + item.lateFee).toLocaleString('en-IN')}`}
            </Text>
          </Pressable>
        )}
      />
      <ActionSheet
        visible={!!active}
        title={active ? `${active.period} \u00b7 ${active.residentName}` : ''}
        options={
          active
            ? (['pending', 'paid', 'overdue'] as const)
                .filter((s) => s !== active.status)
                .map((s) => ({ label: `Mark as ${s}`, onPress: () => handleStatus(active, s) }))
            : []
        }
        onClose={() => setActive(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderWidth: 1,
    padding: 16,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  period: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  meta: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  amount: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
});
