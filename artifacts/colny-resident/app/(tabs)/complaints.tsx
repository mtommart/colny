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
import { Complaint, useGetMyResident, useListComplaints } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';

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

export default function ComplaintsScreen() {
  const colors = useColors();
  const { data: me } = useGetMyResident();
  const { data: complaints, refetch, isRefetching } = useListComplaints(
    me ? { residentId: me.id } : undefined,
  );

  const sorted = [...(complaints ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader
        title="Complaints"
        subtitle="Report issues in your community"
        right={
          <Pressable
            onPress={() => router.push('/new-complaint')}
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
            icon="message-square"
            title="No complaints filed"
            description="Report a maintenance or security issue and track its progress."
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
                <Text style={[styles.title, { color: colors.foreground }]}>{item.title}</Text>
                <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                  {item.category}
                </Text>
              </View>
              <StatusBadge label={item.status.replace('_', ' ')} tone={STATUS_TONE[item.status]} />
            </View>
            {item.description ? (
              <Text
                numberOfLines={2}
                style={[styles.description, { color: colors.mutedForeground }]}
              >
                {item.description}
              </Text>
            ) : null}
            <View style={[styles.footer, { borderTopColor: colors.border }]}>
              <StatusBadge label={`${item.priority} priority`} tone={PRIORITY_TONE[item.priority]} />
            </View>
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
    textTransform: 'capitalize',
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
  },
});
