import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import {
  Amenity,
  getGetDashboardSummaryQueryKey,
  getListBookingsQueryKey,
  useCreateBooking,
  useGetMyResident,
  useListAmenities,
  useListBookings,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState } from '@/components/EmptyState';

const isWeb = Platform.OS === 'web';

const TIME_SLOTS = [
  '08:00 AM - 09:00 AM',
  '09:00 AM - 10:00 AM',
  '10:00 AM - 11:00 AM',
  '05:00 PM - 06:00 PM',
  '06:00 PM - 07:00 PM',
  '07:00 PM - 08:00 PM',
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function todayIso() {
  return new Date().toISOString().split('T')[0]!;
}

export default function AmenitiesScreen() {
  const colors = useColors();
  const queryClient = useQueryClient();
  const { data: me } = useGetMyResident();
  const {
    data: amenities,
    refetch: refetchAmenities,
    isRefetching,
  } = useListAmenities();
  const { data: bookings } = useListBookings(me ? { residentId: me.id } : undefined);
  const createBooking = useCreateBooking();

  const [selected, setSelected] = useState<Amenity | null>(null);
  const [slot, setSlot] = useState(TIME_SLOTS[2]!);

  const upcoming = (bookings ?? []).filter((b) => b.status === 'confirmed');

  const handleBook = () => {
    if (!me || !selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createBooking.mutate(
      { data: { amenityId: selected.id, residentId: me.id, date: todayIso(), timeSlot: slot } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          setSelected(null);
        },
        onError: () => Alert.alert('Booking failed', 'Please try a different slot.'),
      },
    );
  };

  if (selected) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader
          title={selected.name}
          right={
            <Pressable onPress={() => setSelected(null)} hitSlop={8}>
              <Feather name="x" size={22} color={colors.foreground} />
            </Pressable>
          }
        />
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 16 }}>
          <Text style={{ color: colors.mutedForeground, fontFamily: 'Inter_400Regular', fontSize: 14 }}>
            {selected.description}
          </Text>
          <Text style={[styles.label, { color: colors.foreground }]}>Pick a time slot</Text>
          <View style={styles.slotGrid}>
            {TIME_SLOTS.map((s) => (
              <Pressable
                key={s}
                onPress={() => setSlot(s)}
                style={[
                  styles.slot,
                  {
                    borderRadius: colors.radius,
                    borderColor: slot === s ? colors.primary : colors.border,
                    backgroundColor: slot === s ? colors.accent : colors.card,
                  },
                ]}
              >
                <Text
                  style={{
                    color: slot === s ? colors.accentForeground : colors.foreground,
                    fontFamily: 'Inter_500Medium',
                    fontSize: 13,
                  }}
                >
                  {s}
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={handleBook}
            disabled={createBooking.isPending}
            style={[styles.bookButton, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          >
            {createBooking.isPending ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.bookButtonText, { color: colors.primaryForeground }]}>
                Confirm booking for today
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="Amenities" subtitle="Book shared community spaces" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: isWeb ? 118 : 32, gap: 16 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetchAmenities} />}
      >
        {upcoming.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              YOUR UPCOMING BOOKINGS
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {upcoming.map((b) => (
                <View
                  key={b.id}
                  style={[
                    styles.bookingChip,
                    { backgroundColor: colors.accent, borderRadius: colors.radius },
                  ]}
                >
                  <Text style={[styles.bookingChipTitle, { color: colors.accentForeground }]}>
                    {b.amenityName}
                  </Text>
                  <Text style={{ color: colors.foreground, fontFamily: 'Inter_400Regular', fontSize: 12 }}>
                    {formatDate(b.date)} \u00b7 {b.timeSlot}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {(amenities ?? []).length === 0 ? (
          <EmptyState icon="calendar" title="No amenities available" />
        ) : (
          <View style={styles.grid}>
            {amenities?.map((a) => (
              <Pressable
                key={a.id}
                onPress={() => {
                  setSlot(TIME_SLOTS[2]!);
                  setSelected(a);
                }}
                style={[
                  styles.amenityCard,
                  { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
                ]}
              >
                {a.imageUrl ? (
                  <Image source={{ uri: a.imageUrl }} style={styles.amenityImage} />
                ) : (
                  <View
                    style={[styles.amenityImage, styles.amenityImageFallback, { backgroundColor: colors.muted }]}
                  >
                    <Feather name="coffee" size={22} color={colors.mutedForeground} />
                  </View>
                )}
                <View style={{ padding: 12 }}>
                  <Text style={[styles.amenityName, { color: colors.foreground }]}>{a.name}</Text>
                  <Text style={{ color: colors.mutedForeground, fontFamily: 'Inter_400Regular', fontSize: 12 }}>
                    Capacity {a.capacity}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.5,
  },
  bookingChip: {
    padding: 12,
    minWidth: 160,
  },
  bookingChipTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  amenityCard: {
    width: '47%',
    borderWidth: 1,
    overflow: 'hidden',
  },
  amenityImage: {
    width: '100%',
    height: 90,
  },
  amenityImageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  amenityName: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  label: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slot: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bookButton: {
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: 8,
  },
  bookButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
