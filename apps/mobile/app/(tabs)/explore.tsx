import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MapPin, Search, Timer } from 'lucide-react-native';
import { daysUntil, formatCompactINR, formatINR } from '@groupdrive/shared';
import { useMobileGroupDrive } from '../../src/lib/store-provider';
import { GroupProgressBar, StatusPill } from '../../src/components/BuyerUi';
import { Colors } from '../../src/theme';

export default function ExploreScreen() {
  const router = useRouter();
  const { store } = useMobileGroupDrive();
  const user = store.getCurrentUser();
  const [query, setQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'forming' | 'offer_phase'>('all');

  const activeGroupIds = new Set(store.getUserActiveGroupIds(user.id));
  const groups = store
    .getGroupsWithDetails()
    .filter((g) => g.status !== 'cancelled')
    .filter((g) => (filterStatus === 'all' ? true : g.status === filterStatus))
    .filter((g) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        g.car.brand.toLowerCase().includes(q) ||
        g.car.model.toLowerCase().includes(q) ||
        g.variant.name.toLowerCase().includes(q) ||
        g.title.toLowerCase().includes(q)
      );
    });

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <View style={styles.cityRow}>
          <MapPin size={14} color={Colors.primary} />
          <Text style={styles.cityText}>{user.city || 'Bengaluru'} Pilot</Text>
          <Text style={styles.welcome}>• Hi, {user.full_name || 'Buyer'}</Text>
        </View>

        <View style={styles.searchBox}>
          <Search size={16} color={Colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search Hyundai Creta, Tata Nexon..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.filterRow}>
          {(['all', 'forming', 'offer_phase'] as const).map((tab) => {
            const active = filterStatus === tab;
            const label =
              tab === 'all'
                ? 'All Groups'
                : tab === 'forming'
                ? 'Forming'
                : 'Offers Live';
            return (
              <Pressable
                key={tab}
                onPress={() => setFilterStatus(tab)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={groups}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const joined = activeGroupIds.has(item.id);
          const deadlineIso = item.offer_deadline ?? item.join_deadline;

          return (
            <Pressable
              onPress={() => router.push(`/group/${item.id}`)}
              style={styles.card}
            >
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.brand}>
                    {item.car.brand} • {item.variant.fuel_type} •{' '}
                    {item.variant.transmission}
                  </Text>
                  <Text style={styles.modelTitle}>
                    {item.car.model} — {item.variant.name}
                  </Text>
                </View>
                <StatusPill status={item.status} />
              </View>

              <View style={styles.progressWrap}>
                <GroupProgressBar
                  current={item.current_members}
                  target={item.target_members}
                />
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Timer size={13} color={Colors.textMuted} />
                  <Text style={styles.metaText}>
                    {daysUntil(deadlineIso)}d left • {item.city}
                  </Text>
                </View>
                {joined ? (
                  <Text style={styles.joinedBadge}>Joined</Text>
                ) : null}
              </View>

              <View style={styles.cardFooter}>
                <View>
                  <Text style={styles.priceLabel}>Base Ex-Showroom</Text>
                  <Text style={styles.priceValue}>
                    {formatCompactINR(item.variant.base_ex_showroom)}
                  </Text>
                </View>
                {item.best_on_road_price ? (
                  <View style={styles.bestBox}>
                    <Text style={styles.bestLabel}>Best Group On-Road</Text>
                    <Text style={styles.bestValue}>
                      {formatINR(item.best_on_road_price)}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.ctaLink}>View Group →</Text>
                )}
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  topBar: {
    backgroundColor: Colors.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 10,
  },
  cityRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  cityText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  welcome: { fontSize: 13, color: Colors.textMuted },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  searchInput: { flex: 1, fontSize: 14, color: Colors.text },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: { fontSize: 12, fontWeight: '600', color: Colors.textMuted },
  filterChipTextActive: { color: Colors.white },
  listContent: { padding: 16, gap: 14 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  brand: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  modelTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 2,
  },
  progressWrap: { marginTop: 12 },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12, color: Colors.textMuted },
  joinedBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.savingsDark,
    backgroundColor: Colors.savingsLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: { fontSize: 11, color: Colors.textMuted },
  priceValue: { fontSize: 15, fontWeight: '800', color: Colors.text },
  bestBox: { alignItems: 'flex-end' },
  bestLabel: { fontSize: 11, fontWeight: '700', color: Colors.savingsDark },
  bestValue: { fontSize: 15, fontWeight: '800', color: Colors.savings },
  ctaLink: { fontSize: 13, fontWeight: '700', color: Colors.primary },
});
