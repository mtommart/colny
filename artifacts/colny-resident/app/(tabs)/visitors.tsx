import React from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useGetMyResident, useListVisitors, Visitor } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';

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

export default function VisitorsScreen() {
  const colors = useColors();
  const { data: me } = useGetMyResident();
  const { data: visitors, refetch, isRefetching } = useListVisitors(
    me ? { residentId: me.id } : undefined,
  );

  const sorted = [...(visitors ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader
        title="Visitors"
        subtitle="Track and invite your guests"
        right={
          <Pressable
            onPress={() => router.push('/new-visitor')}
            style={[styles.addButton, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          >
            <Feather name="plus" size={20} color={colors.primaryForeground} />
          </Pressable>
        }
      />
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
          <EmptyState
            icon="user-check"
            title="No visitors yet"
            description="Invite a guest, delivery, or cab to notify the gate."
          />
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
                <Text style={[styles.name, { color: colors.foreground }]}>{item.name}</Text>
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
          </View>
        )}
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
    alignItems: 'center',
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
});
