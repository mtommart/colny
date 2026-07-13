import React from 'react';
import { ActivityIndicator, Platform, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useGetDashboardSummary } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';

const isWeb = Platform.OS === 'web';

export default function AdminHomeScreen() {
  const colors = useColors();
  const { data: summary, isLoading, refetch, isRefetching } = useGetDashboardSummary();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: isWeb ? 118 : 32 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        <ScreenHeader title="Overview" subtitle="Community snapshot for today" />

        {isLoading || !summary ? (
          <ActivityIndicator style={{ marginTop: 24 }} color={colors.primary} />
        ) : (
          <>
            <View style={styles.grid}>
              <StatCard
                icon="home"
                label="Occupancy"
                value={`${summary.occupiedFlats}/${summary.totalFlats}`}
                subtitle={`${summary.vacantFlats} vacant`}
              />
              <StatCard
                icon="users"
                label="Residents"
                value={String(summary.totalResidents)}
                subtitle="Registered profiles"
              />
              <StatCard
                icon="user-check"
                label="Visitors today"
                value={String(summary.visitorsToday)}
                subtitle="Checked in / expected"
              />
              <StatCard
                icon="alert-circle"
                label="Open complaints"
                value={String(summary.openComplaints)}
                subtitle="Requires attention"
                alert={summary.openComplaints > 0}
              />
              <StatCard
                icon="file-text"
                label="Pending bills"
                value={String(summary.pendingBills)}
                subtitle={`${summary.overdueBills} overdue`}
                alert={summary.overdueBills > 0}
              />
              <StatCard
                icon="trending-up"
                label="Collected"
                value={`\u20B9${summary.collectedThisMonth.toLocaleString('en-IN')}`}
                subtitle={`\u20B9${summary.dueThisMonth.toLocaleString('en-IN')} due`}
              />
              <StatCard
                icon="calendar"
                label="Bookings"
                value={String(summary.upcomingBookings)}
                subtitle="Next 7 days"
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Pinned notices</Text>
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
                ]}
              >
                {summary.pinnedNotices.length === 0 ? (
                  <View style={styles.emptyRow}>
                    <Text style={{ color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }}>
                      No pinned notices
                    </Text>
                  </View>
                ) : (
                  summary.pinnedNotices.map((n) => (
                    <View key={n.id} style={[styles.row, { borderBottomColor: colors.border }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.rowTitle, { color: colors.foreground }]}>{n.title}</Text>
                        <Text
                          numberOfLines={2}
                          style={[styles.rowSubtitle, { color: colors.mutedForeground }]}
                        >
                          {n.body}
                        </Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </View>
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
  subtitle,
  alert,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  subtitle: string;
  alert?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: alert ? colors.destructive : colors.border,
        },
      ]}
    >
      <View style={styles.statTop}>
        <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Feather name={icon} size={14} color={alert ? colors.destructive : colors.mutedForeground} />
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
      <Text
        style={[
          styles.statSubtitle,
          { color: alert ? colors.destructive : colors.mutedForeground },
        ]}
      >
        {subtitle}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 20,
  },
  statCard: {
    width: '47%',
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  statValue: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  statSubtitle: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 10,
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 4,
  },
  rowTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  rowSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  emptyRow: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
});
