import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMobileGroupDrive } from '../../src/lib/store-provider';
import { Colors } from '../../src/theme';

export default function NotificationsScreen() {
  const router = useRouter();
  const { store } = useMobileGroupDrive();
  const user = store.getCurrentUser();
  const notifications = store.getNotificationsForUser(user.id);

  return (
    <View style={styles.screen}>
      {notifications.some((n) => !n.is_read) ? (
        <Pressable
          onPress={() => store.markAllNotificationsRead(user.id)}
          style={styles.markAllBtn}
        >
          <Text style={styles.markAllText}>Mark all as read</Text>
        </Pressable>
      ) : null}

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No alerts yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              store.markNotificationRead(item.id);
              if (item.metadata.group_id) {
                router.push(`/group/${item.metadata.group_id}`);
              }
            }}
            style={[styles.card, !item.is_read && styles.unreadCard]}
          >
            <View style={styles.row}>
              <Text style={styles.type}>{item.type.replace(/_/g, ' ')}</Text>
              {!item.is_read ? <View style={styles.dot} /> : null}
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  markAllBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  markAllText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  list: { padding: 16, gap: 10 },
  empty: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 14, color: Colors.textMuted },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  unreadCard: {
    borderColor: Colors.primaryBorder,
    backgroundColor: Colors.primaryLight,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  type: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    textTransform: 'uppercase',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: Colors.primary,
  },
  title: { fontSize: 14, fontWeight: '800', color: Colors.text, marginTop: 4 },
  body: { fontSize: 13, color: Colors.textMuted, marginTop: 3, lineHeight: 18 },
});
