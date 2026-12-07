import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, MapPin, ShieldCheck } from 'lucide-react-native';
import {
  canLeaveGroup,
  daysUntil,
  formatINR,
} from '@groupdrive/shared';
import { useMobileGroupDrive } from '../../src/lib/store-provider';
import {
  GroupProgressBar,
  PrimaryButton,
  StatusPill,
} from '../../src/components/BuyerUi';
import { Colors } from '../../src/theme';

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { store } = useMobileGroupDrive();
  const user = store.getCurrentUser();
  const group = id ? store.getGroupById(id) : undefined;
  const [error, setError] = useState<string | null>(null);

  if (!group) {
    return (
      <View style={styles.center}>
        <Text>Group not found.</Text>
      </View>
    );
  }

  const membership = store.getUserMembership(group.id, user.id);
  const isJoined = membership?.status === 'active';
  const leaveCheck = canLeaveGroup(group, membership);
  const selection = store.getBuyerSelection(group.id, user.id);
  const deadlineIso = group.offer_deadline ?? group.join_deadline;

  const handleJoin = () => {
    setError(null);
    try {
      store.joinGroup(group.id, user.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to join group');
    }
  };

  const handleLeave = () => {
    setError(null);
    try {
      store.leaveGroup(group.id, user.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to leave group');
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.topRow}>
          <Text style={styles.brand}>
            {group.car.brand} {group.car.model}
          </Text>
          <StatusPill status={group.status} />
        </View>
        <Text style={styles.title}>{group.title}</Text>
        <Text style={styles.variant}>
          {group.variant.name} • {group.variant.fuel_type} •{' '}
          {group.variant.transmission}
        </Text>

        <View style={styles.progressBox}>
          <GroupProgressBar
            current={group.current_members}
            target={group.target_members}
          />
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <MapPin size={15} color={Colors.primary} />
            <Text style={styles.metaText}>{group.city}</Text>
          </View>
          <View style={styles.metaItem}>
            <Calendar size={15} color={Colors.primary} />
            <Text style={styles.metaText}>{daysUntil(deadlineIso)} days left</Text>
          </View>
        </View>

        <View style={styles.priceBox}>
          <Text style={styles.priceLabel}>Standard Base Ex-Showroom</Text>
          <Text style={styles.priceValue}>
            {formatINR(group.variant.base_ex_showroom)}
          </Text>
        </View>
      </View>

      {/* How GroupDrive Works */}
      <View style={styles.card}>
        <View style={styles.ruleHeader}>
          <ShieldCheck size={18} color={Colors.savings} />
          <Text style={styles.ruleTitle}>Group Rules & Protection</Text>
        </View>
        <Text style={styles.ruleText}>
          • You can leave anytime while the group is forming.{'\n'}
          • Once {group.min_members} buyers join or the deadline arrives, the Offer
          Phase opens and verified dealerships submit competing on-road quotes.{'\n'}
          • Pick the best deal and complete the purchase directly with the
          authorised showroom.
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* CTAs */}
      <View style={styles.actions}>
        {selection ? (
          <PrimaryButton
            title={`View Dealership Connection (${selection.connection_code})`}
            variant="green"
            onPress={() => router.push(`/group/${group.id}/connect`)}
          />
        ) : null}

        {group.status === 'offer_phase' ? (
          <PrimaryButton
            title={`Compare ${group.active_quotes_count} Dealer Offers`}
            variant="green"
            onPress={() => router.push(`/group/${group.id}/offers`)}
          />
        ) : null}

        {!isJoined && group.status === 'forming' ? (
          <PrimaryButton title="Join Group" onPress={handleJoin} />
        ) : null}

        {isJoined && leaveCheck.allowed ? (
          <PrimaryButton
            title="Leave Group"
            variant="danger"
            onPress={handleLeave}
          />
        ) : null}

        {isJoined && group.status === 'offer_phase' ? (
          <Text style={styles.lockedNote}>
            Offer phase is live — group membership is now locked.
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, gap: 14 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  title: { fontSize: 19, fontWeight: '800', color: Colors.text, marginTop: 4 },
  variant: { fontSize: 13, color: Colors.textMuted, marginTop: 3 },
  progressBox: { marginTop: 16 },
  metaGrid: { flexDirection: 'row', gap: 18, marginTop: 14 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13, fontWeight: '600', color: Colors.text },
  priceBox: {
    marginTop: 14,
    backgroundColor: Colors.bg,
    padding: 12,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: { fontSize: 12, color: Colors.textMuted },
  priceValue: { fontSize: 16, fontWeight: '800', color: Colors.text },
  ruleHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  ruleTitle: { fontSize: 14, fontWeight: '800', color: Colors.text },
  ruleText: { fontSize: 13, color: Colors.textMuted, lineHeight: 20 },
  error: {
    backgroundColor: Colors.dangerLight,
    color: Colors.danger,
    padding: 12,
    borderRadius: 12,
    fontSize: 13,
  },
  actions: { gap: 10 },
  lockedNote: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 4,
  },
});
