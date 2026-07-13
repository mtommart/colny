import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useListAmenities, useListBookings } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function AdminAmenitiesScreen() {
  const colors = useColors();
  const { data: amenities } = useListAmenities();
  const { data: bookings } = useListBookings();

  const upcoming = [...(bookings ?? [])]
    .filter((b) => b.status === 'confirmed')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        data={amenities ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 20, gap: 16 }}
        scrollEnabled={(amenities ?? []).length > 0}
        ListHeaderComponent={
          upcoming.length > 0 ? (
            <View style={{ marginBottom: 8, gap: 8 }}>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                UPCOMING BOOKINGS
              </Text>
              {upcoming.slice(0, 5).map((b) => (
                <View
                  key={b.id}
                  style={[
                    styles.bookingRow,
                    { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.bookingTitle, { color: colors.foreground }]}>{b.amenityName}</Text>
                    <Text style={{ color: colors.mutedForeground, fontFamily: 'Inter_400Regular', fontSize: 12 }}>
                      {b.residentName} \u00b7 {b.flatLabel}
                    </Text>
                  </View>
                  <Text style={{ color: colors.mutedForeground, fontFamily: 'Inter_500Medium', fontSize: 12 }}>
                    {formatDate(b.date)} \u00b7 {b.timeSlot}
                  </Text>
                </View>
              ))}
            </View>
          ) : null
        }
        ListEmptyComponent={
          <EmptyState icon="calendar" title="No amenities" description="Add shared spaces for residents to book." />
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
          >
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.image} />
            ) : (
              <View style={[styles.image, styles.imageFallback, { backgroundColor: colors.muted }]}>
                <Feather name="coffee" size={22} color={colors.mutedForeground} />
              </View>
            )}
            <View style={styles.cardBody}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: colors.foreground }]}>{item.name}</Text>
                <Text style={[styles.description, { color: colors.mutedForeground }]}>{item.description}</Text>
              </View>
              <StatusBadge label={`Cap. ${item.capacity}`} tone="neutral" />
            </View>
          </View>
        )}
      />
      <Pressable
        onPress={() => router.push('/new-amenity')}
        style={[styles.fab, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
      >
        <Feather name="plus" size={22} color={colors.primaryForeground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.5,
  },
  bookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    padding: 12,
  },
  bookingTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 120,
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
  },
  name: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  description: {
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
