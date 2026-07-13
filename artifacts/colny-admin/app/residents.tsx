import React, { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  getListResidentsQueryKey,
  Resident,
  useDeleteResident,
  useListResidents,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ActionSheet } from '@/components/ActionSheet';

export default function ResidentsScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: residents } = useListResidents();
  const deleteResident = useDeleteResident();
  const [active, setActive] = useState<Resident | null>(null);

  const sorted = [...(residents ?? [])].sort((a, b) => a.name.localeCompare(b.name));

  const handleDelete = (resident: Resident) => {
    Alert.alert('Remove resident', `Remove ${resident.name} from the directory?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () =>
          deleteResident.mutate(
            { id: resident.id },
            { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListResidentsQueryKey() }) },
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
          <EmptyState icon="users" title="No residents yet" description="Add owners and tenants to the directory." />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setActive(item)}
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.foreground }]}>{item.name}</Text>
              <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                {item.flatLabel} \u00b7 {item.phone}
              </Text>
            </View>
            <StatusBadge label={item.role} tone="neutral" />
          </Pressable>
        )}
      />
      <Pressable
        onPress={() => router.push('/new-resident')}
        style={[styles.fab, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
      >
        <Feather name="plus" size={22} color={colors.primaryForeground} />
      </Pressable>
      <ActionSheet
        visible={!!active}
        title={active ? active.name : ''}
        options={active ? [{ label: 'Remove resident', destructive: true, onPress: () => handleDelete(active) }] : []}
        onClose={() => setActive(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    padding: 16,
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
