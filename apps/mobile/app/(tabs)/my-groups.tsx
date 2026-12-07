import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { formatINR } from '@groupdrive/shared';
import { useMobileGroupDrive } from '../../src/lib/store-provider';
import { GroupProgressBar, StatusPill } from '../../src/components/BuyerUi';
import { Colors } from '../../src/theme';

export default function MyGroupsScreen() {
  const router = useRouter();
  const { store } = useMobileGroupDrive();
  const user = store.getCurrentUser();
  const joinedIds = new Set(store.getUserActiveGroupIds(user.id));
  const myGroups = store
    .getGroupsWithDetails()
    .filter((g) => joinedIds.has(g.id));

  return (
    <View style={styles.screen}>
      <FlatList
        data={myGroups}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Groups Joined Yet</Text>
            <Text style={styles.emptySub}>
              Browse active car models in Explore and join a group to pool
              buying power.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const selection = store.getBuyerSelection(item.id, user.id);
          return (
            <Pressable
              onPress={() =>
                router.push(
                  selection
                    ? `/group/${item.id}/connect`
                    : item.status === 'offer_phase'
                    ? `/group/${item.id}/offers`
                    : `/group/${item.id}`
                )
              }
              style={styles.card}
            >
              <View style={styles.header}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.brand}>
                    {item.car.brand} • {item.city}
                  </Text>
                  <Text style={styles.title}>{item.title}</Text>
                </View>
                <StatusPill status={item.status} />
              </View>

              <View style={{ marginTop: 12 }}>
                <GroupProgressBar
                  current={item.current_members}
                  target={item.target_members}
                />
              </View>

              <View style={styles.footer}>
                {selection ? (
                  <Text style={styles.selectedText}>
                    Connected • Code {selection.connection_code}
                  </Text>
                ) : item.status === 'offer_phase' ? (
                  <Text style={styles.offerText}>
                    {item.active_quotes_count} Offers Available — Best{' '}
                    {item.best_on_road_price
                      ? formatINR(item.best_on_road_price)
                      : ''}
                  </Text>
                ) : (
                  <Text style={styles.formingText}>
                    Waiting for {item.target_members - item.current_members} more
                    buyers
                  </Text>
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
  list: { padding: 16, gap: 14 },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: Colors.text },
  emptySub: {
    fontSize: 13,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  brand: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  title: { fontSize: 15, fontWeight: '800', color: Colors.text, marginTop: 2 },
  footer: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  selectedText: { fontSize: 12, fontWeight: '700', color: Colors.savingsDark },
  offerText: { fontSize: 12, fontWeight: '700', color: Colors.savings },
  formingText: { fontSize: 12, color: Colors.textMuted },
});
