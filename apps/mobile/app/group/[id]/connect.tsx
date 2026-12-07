import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle2, MapPin, Phone, Ticket } from 'lucide-react-native';
import { formatINR } from '@groupdrive/shared';
import { useMobileGroupDrive } from '../../../src/lib/store-provider';
import { PrimaryButton } from '../../../src/components/BuyerUi';
import { Colors } from '../../../src/theme';

export default function DealershipConnectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { store } = useMobileGroupDrive();
  const user = store.getCurrentUser();
  const group = id ? store.getGroupById(id) : undefined;
  const selection = group ? store.getBuyerSelection(group.id, user.id) : undefined;

  if (!group || !selection) {
    return (
      <View style={styles.center}>
        <Text style={{ marginBottom: 12 }}>No offer selected yet.</Text>
        <PrimaryButton
          title="Browse Offers"
          onPress={() => router.replace(`/group/${id}/offers`)}
        />
      </View>
    );
  }

  const dealer = store.getDealers().find((d) => d.id === selection.dealer_id);
  const quote = store
    .getRankedQuotationsForGroup(group.id)
    .find((q) => q.id === selection.quotation_id);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <CheckCircle2 size={34} color={Colors.white} />
        <Text style={styles.heroTitle}>Dealership Connected!</Text>
        <Text style={styles.heroSub}>
          Show this GroupDrive connection code at the showroom to claim your
          locked-in group offer.
        </Text>
        <View style={styles.codeBox}>
          <Ticket size={18} color={Colors.savingsDark} />
          <Text style={styles.codeText}>{selection.connection_code}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>AUTHORISED DEALERSHIP</Text>
        <Text style={styles.dealerName}>{dealer?.dealership_name}</Text>

        <View style={styles.infoRow}>
          <MapPin size={16} color={Colors.primary} />
          <Text style={styles.infoText}>{dealer?.address}</Text>
        </View>
        <View style={styles.infoRow}>
          <Phone size={16} color={Colors.primary} />
          <Text style={styles.infoText}>{dealer?.contact_phone}</Text>
        </View>
      </View>

      {quote ? (
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>LOCKED-IN OFFER SUMMARY</Text>
          <Text style={styles.carTitle}>{group.title}</Text>
          <Text style={styles.finalPrice}>{formatINR(quote.on_road_price)}</Text>
          <Text style={styles.savingsNote}>
            Includes {formatINR(quote.discount_amount)} GroupDrive group discount
          </Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>NEXT STEPS</Text>
        <Text style={styles.steps}>
          1. Visit {dealer?.dealership_name} or call {dealer?.contact_phone}.{'\n'}
          2. Share connection code {selection.connection_code} with the GroupDrive
          fleet desk.{'\n'}
          3. Complete booking & KYC directly with the dealership; they will mark
          your sale completed in GroupDrive.
        </Text>
      </View>

      <PrimaryButton
        title="Back to My Groups"
        variant="outline"
        onPress={() => router.replace('/(tabs)/my-groups')}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, gap: 14 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  hero: {
    backgroundColor: Colors.savings,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.white,
    marginTop: 8,
  },
  heroSub: {
    fontSize: 13,
    color: '#D1FAE5',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  codeBox: {
    marginTop: 14,
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  codeText: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.savingsDark,
    letterSpacing: 1.5,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 8,
  },
  dealerName: { fontSize: 17, fontWeight: '800', color: Colors.text, marginBottom: 10 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 6,
  },
  infoText: { flex: 1, fontSize: 13, color: Colors.textMuted, lineHeight: 18 },
  carTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  finalPrice: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.savingsDark,
    marginTop: 4,
  },
  savingsNote: { fontSize: 12, color: Colors.savings, marginTop: 4 },
  steps: { fontSize: 13, color: Colors.textMuted, lineHeight: 21 },
});
