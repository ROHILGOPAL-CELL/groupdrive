import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  DEMO_USER_IDS,
  formatINR,
  formatTimelineLabel,
} from '@groupdrive/shared';
import { useMobileGroupDrive } from '../../src/lib/store-provider';
import { PrimaryButton } from '../../src/components/BuyerUi';
import { Colors } from '../../src/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { store, setAuthenticated } = useMobileGroupDrive();
  const user = store.getCurrentUser();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.name}>{user.full_name || 'Buyer'}</Text>
        <Text style={styles.phone}>{user.phone}</Text>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            Qualification: {user.qualification_status.toUpperCase()}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>City</Text>
          <Text style={styles.infoValue}>{user.city}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Budget Range</Text>
          <Text style={styles.infoValue}>
            {user.budget_min && user.budget_max
              ? `${formatINR(user.budget_min)} – ${formatINR(user.budget_max)}`
              : 'Not configured'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Timeline</Text>
          <Text style={styles.infoValue}>
            {formatTimelineLabel(user.purchase_timeline)}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          title="Edit Qualification Details"
          variant="outline"
          onPress={() => router.push('/(auth)/qualify')}
        />
        <PrimaryButton
          title="Switch to Priya (Second Buyer)"
          variant="outline"
          onPress={() => store.setCurrentUser(DEMO_USER_IDS.BUYER_PRIYA)}
        />
        <PrimaryButton
          title="Reset Pilot Seed Data"
          variant="outline"
          onPress={() => store.resetToSeed()}
        />
        <PrimaryButton
          title="Sign Out"
          variant="danger"
          onPress={() => {
            setAuthenticated(false);
            router.replace('/(auth)/login');
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, gap: 16 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  name: { fontSize: 20, fontWeight: '800', color: Colors.text },
  phone: { fontSize: 13, color: Colors.textMuted, marginTop: 2 },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 10,
    marginBottom: 14,
    backgroundColor: Colors.savingsLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '800', color: Colors.savingsDark },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  infoLabel: { fontSize: 13, color: Colors.textMuted },
  infoValue: { fontSize: 13, fontWeight: '700', color: Colors.text },
  actions: { gap: 10 },
});
