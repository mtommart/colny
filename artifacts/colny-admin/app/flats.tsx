import React, { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Flat, getListFlatsQueryKey, useDeleteFlat, useListFlats } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { ActionSheet } from '@/components/ActionSheet';

export default function FlatsScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: flats } = useListFlats();
  const deleteFlat = useDeleteFlat();
  const [active, setActive] = useState<Flat | null>(null);

  const sorted = [...(flats ?? [])].sort((a, b) => a.unitNumber.localeCompare(b.unitNumber));

  const handleDelete = (flat: Flat) => {
    Alert.alert('Delete flat', `Remove ${flat.tower}-${flat.unitNumber}? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          deleteFlat.mutate(
            { id: flat.id },
            { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListFlatsQueryKey() }) },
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
        ListEmptyComponent={<EmptyState icon="home" title="No flats yet" description="Add towers and units to get started." />}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => setActive(item)}
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.foreground }]}>
                {item.tower}-{item.unitNumber}
              </Text>
              <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                Floor {item.floor} \u00b7 {item.type.toUpperCase()}
              </Text>
            </View>
            <StatusBadge label={item.status} tone={item.status === 'occupied' ? 'success' : 'neutral'} />
          </Pressable>
        )}
      />
      <Pressable
        onPress={() => router.push('/new-flat')}
        style={[styles.fab, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
      >
        <Feather name="plus" size={22} color={colors.primaryForeground} />
      </Pressable>
      <ActionSheet
        visible={!!active}
        title={active ? `${active.tower}-${active.unitNumber}` : ''}
        options={active ? [{ label: 'Delete flat', destructive: true, onPress: () => handleDelete(active) }] : []}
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
    textTransform: 'capitalize',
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
