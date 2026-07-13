import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  useGetDashboardSummary,
  useGetMyResident,
  useListBills,
  useListVisitors,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';

const isWeb = Platform.OS === 'web';

export default function HomeScreen() {
  const colors = useColors();
  const { data: me } = useGetMyResident();
  const {
    data: summary,
    isLoading: summaryLoading,
    refetch: refetchSummary,
    isRefetching,
  } = useGetDashboardSummary();
  const { data: visitors } = useListVisitors(
    me ? { residentId: me.id } : undefined,
  );
  const { data: bills } = useListBills(me ? { residentId: me.id } : undefined);

  const pendingBills = bills?.filter((b) => b.status !== 'paid') ?? [];
  const activeVisitors =
    visitors?.filter((v) => v.status === 'pending' || v.status === 'approved') ?? [];

  const firstName = me?.name?.split(' ')[0] ?? '';

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: isWeb ? 118 : 32 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetchSummary} />
        }
      >
        <ScreenHeader
          title={firstName ? `Hi, ${firstName}` : 'Welcome'}
          subtitle={me?.flatLabel ? `Unit ${me.flatLabel}` : undefined}
        />

        {summaryLoading ? (
          <ActivityIndicator style={{ marginTop: 24 }} color={colors.primary} />
        ) : (
          <>
            <View style={styles.statsRow}>
              <StatCard
                icon="user-check"
                label="Visitors today"
                value={String(summary?.visitorsToday ?? 0)}
              />
              <StatCard
                icon="calendar"
                label="Bookings"
                value={String(summary?.upcomingBookings ?? 0)}
              />
            </View>

            <Section title="Your visitors" onPressAll={() => router.push('/visitors')}>
              {activeVisitors.length === 0 ? (
                <EmptyRow text="No pending or approved visitors" />
              ) : (
                activeVisitors.slice(0, 3).map((v) => (
                  <Row key={v.id}>
                    <View style={{ flex: 1 }}>
                      <RowTitle>{v.name}</RowTitle>
                      <RowSubtitle>{v.purpose.replace('_', ' ')}</RowSubtitle>
                    </View>
                    <StatusBadge
                      label={v.status.replace('_', ' ')}
                      tone={v.status === 'approved' ? 'success' : 'warning'}
                    />
                  </Row>
                ))
              )}
            </Section>

            <Section title="Maintenance bills" onPressAll={() => router.push('/bills')}>
              {pendingBills.length === 0 ? (
                <EmptyRow text="You're all caught up" />
              ) : (
                pendingBills.slice(0, 3).map((b) => (
                  <Row key={b.id}>
                    <View style={{ flex: 1 }}>
                      <RowTitle>{b.period}</RowTitle>
                      <RowSubtitle>{`\u20B9${b.amount.toLocaleString('en-IN')}`}</RowSubtitle>
                    </View>
                    <StatusBadge
                      label={b.status}
                      tone={b.status === 'overdue' ? 'danger' : 'warning'}
                    />
                  </Row>
                ))
              )}
            </Section>

            <Section title="Notices" onPressAll={() => router.push('/notices')}>
              {!summary?.pinnedNotices || summary.pinnedNotices.length === 0 ? (
                <EmptyRow text="No pinned notices" />
              ) : (
                summary.pinnedNotices.slice(0, 3).map((n) => (
                  <Row key={n.id}>
                    <View style={{ flex: 1 }}>
                      <RowTitle>{n.title}</RowTitle>
                      <RowSubtitle numberOfLines={1}>{n.body}</RowSubtitle>
                    </View>
                  </Row>
                ))
              )}
            </Section>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
      ]}
    >
      <View
        style={[
          styles.statIcon,
          { backgroundColor: colors.accent, borderRadius: colors.radius },
        ]}
      >
        <Feather name={icon} size={16} color={colors.accentForeground} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function Section({
  title,
  onPressAll,
  children,
}: {
  title: string;
  onPressAll: () => void;
  children: React.ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
        <Pressable onPress={onPressAll} hitSlop={8}>
          <Text style={[styles.sectionLink, { color: colors.primary }]}>See all</Text>
        </Pressable>
      </View>
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>{children}</View>
  );
}

function RowTitle({ children }: { children: React.ReactNode }) {
  const colors = useColors();
  return <Text style={[styles.rowTitle, { color: colors.foreground }]}>{children}</Text>;
}

function RowSubtitle({
  children,
  numberOfLines,
}: {
  children: React.ReactNode;
  numberOfLines?: number;
}) {
  const colors = useColors();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[styles.rowSubtitle, { color: colors.mutedForeground }]}
    >
      {children}
    </Text>
  );
}

function EmptyRow({ text }: { text: string }) {
  const colors = useColors();
  return (
    <View style={styles.emptyRow}>
      <Text style={{ color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  statIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  sectionLink: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  sectionCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  rowTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  rowSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  emptyRow: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
});
