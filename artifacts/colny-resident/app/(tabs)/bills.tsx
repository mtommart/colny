import React from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import {
  getGetDashboardSummaryQueryKey,
  getListBillsQueryKey,
  MaintenanceBill,
  useGetMyResident,
  useListBills,
  useUpdateBill,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';

const isWeb = Platform.OS === 'web';

const STATUS_TONE: Record<MaintenanceBill['status'], 'success' | 'warning' | 'danger'> = {
  paid: 'success',
  pending: 'warning',
  overdue: 'danger',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function BillsScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: me } = useGetMyResident();
  const { data: bills, refetch, isRefetching } = useListBills(
    me ? { residentId: me.id } : undefined,
  );
  const updateBill = useUpdateBill();

  const sorted = [...(bills ?? [])].sort(
    (a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime(),
  );

  const handlePay = (bill: MaintenanceBill) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateBill.mutate(
      { id: bill.id, data: { status: 'paid' } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        },
        onError: () => {
          Alert.alert('Payment failed', 'Please try again in a moment.');
        },
      },
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Bills" subtitle="Your maintenance payments" />
      <FlatList
        data={sorted}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: isWeb ? 118 : 32,
          gap: 10,
        }}
        scrollEnabled={sorted.length > 0}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={
          <EmptyState icon="file-text" title="No bills yet" description="Your maintenance bills will show up here." />
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.period, { color: colors.foreground }]}>{item.period}</Text>
                <Text style={[styles.due, { color: colors.mutedForeground }]}>
                  Due {formatDate(item.dueDate)}
                </Text>
              </View>
              <StatusBadge label={item.status} tone={STATUS_TONE[item.status]} />
            </View>
            <View style={[styles.amountRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.amount, { color: colors.foreground }]}>
                {`\u20B9${(item.amount + item.lateFee).toLocaleString('en-IN')}`}
              </Text>
              {item.lateFee > 0 && (
                <Text style={[styles.lateFee, { color: colors.destructive }]}>
                  {`+ \u20B9${item.lateFee.toLocaleString('en-IN')} late fee`}
                </Text>
              )}
              {item.status !== 'paid' ? (
                <Pressable
                  onPress={() => handlePay(item)}
                  disabled={updateBill.isPending}
                  style={[styles.payButton, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
                >
                  {updateBill.isPending ? (
                    <ActivityIndicator size="small" color={colors.primaryForeground} />
                  ) : (
                    <>
                      <Feather name="check" size={14} color={colors.primaryForeground} />
                      <Text style={[styles.payText, { color: colors.primaryForeground }]}>Pay now</Text>
                    </>
                  )}
                </Pressable>
              ) : null}
            </View>
          </View>
        )}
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
  period: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  due: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  amountRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  amount: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  lateFee: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  payButton: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  payText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
});
