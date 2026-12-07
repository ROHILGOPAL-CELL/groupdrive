import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Award, CheckCircle2 } from 'lucide-react-native';
import { daysUntil, formatINR } from '@groupdrive/shared';
import { useMobileGroupDrive } from '../../../src/lib/store-provider';
import { PrimaryButton } from '../../../src/components/BuyerUi';
import { Colors } from '../../../src/theme';

export default function OffersComparisonScreen() {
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

  const offers = store.getRankedQuotationsForGroup(group.id);
  const currentSelection = store.getBuyerSelection(group.id, user.id);

  const handleSelect = (quotationId: string) => {
    setError(null);
    try {
      store.selectOffer(group.id, quotationId, user.id);
      router.push(`/group/${group.id}/connect`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to select offer');
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>{group.title}</Text>
        <Text style={styles.bannerSub}>
          Side-by-side dealer quotations ranked by final on-road price.
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {offers.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Waiting for Dealer Quotations</Text>
          <Text style={styles.emptySub}>
            Authorised {group.car.brand} dealerships in {group.city} have been
            notified. Offers will appear here shortly.
          </Text>
        </View>
      ) : (
        offers.map((offer) => {
          const isSelected = currentSelection?.quotation_id === offer.id;
          return (
            <View
              key={offer.id}
              style={[
                styles.card,
                offer.is_best_offer && styles.bestCard,
              ]}
            >
              {offer.is_best_offer ? (
                <View style={styles.bestBadge}>
                  <Award size={14} color={Colors.white} />
                  <Text style={styles.bestBadgeText}>
                    BEST OFFER • SAVE {formatINR(offer.discount_amount)}
                  </Text>
                </View>
              ) : null}

              <Text style={styles.dealerName}>{offer.dealer.dealership_name}</Text>
              <Text style={styles.dealerMeta}>
                Valid for {daysUntil(offer.valid_until)} days •{' '}
                {offer.dealer.city}
              </Text>

              <View style={styles.breakdown}>
                <Row
                  label="Ex-Showroom Price"
                  value={formatINR(offer.ex_showroom_price)}
                />
                <Row
                  label="Insurance"
                  value={formatINR(offer.insurance_amount)}
                />
                <Row
                  label="Registration / Road Tax"
                  value={formatINR(offer.registration_amount)}
                />
                <Row
                  label="GroupDrive Discount"
                  value={`− ${formatINR(offer.discount_amount)}`}
                  highlightGreen
                />
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Final On-Road Price</Text>
                  <Text
                    style={[
                      styles.totalValue,
                      offer.is_best_offer && { color: Colors.savingsDark },
                    ]}
                  >
                    {formatINR(offer.on_road_price)}
                  </Text>
                </View>
              </View>

              {offer.notes ? (
                <Text style={styles.notes}>Includes: {offer.notes}</Text>
              ) : null}

              {offer.savings_vs_highest > 0 ? (
                <Text style={styles.extraSavings}>
                  Save {formatINR(offer.savings_vs_highest)} vs highest quote
                </Text>
              ) : null}

              <View style={{ marginTop: 14 }}>
                {isSelected ? (
                  <View style={styles.selectedPill}>
                    <CheckCircle2 size={16} color={Colors.savingsDark} />
                    <Text style={styles.selectedPillText}>
                      Selected — View Dealership Details
                    </Text>
                  </View>
                ) : null}

                <PrimaryButton
                  title={
                    isSelected
                      ? 'View Connection Code'
                      : 'Select Offer & Connect Dealer'
                  }
                  variant={offer.is_best_offer ? 'green' : 'blue'}
                  onPress={() =>
                    isSelected
                      ? router.push(`/group/${group.id}/connect`)
                      : handleSelect(offer.id)
                  }
                />
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

function Row({
  label,
  value,
  highlightGreen = false,
}: {
  label: string;
  value: string;
  highlightGreen?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text
        style={[
          styles.rowValue,
          highlightGreen && { color: Colors.savings, fontWeight: '800' },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, gap: 14 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  banner: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 16,
  },
  bannerTitle: { fontSize: 16, fontWeight: '800', color: Colors.white },
  bannerSub: { fontSize: 12, color: '#DBEAFE', marginTop: 4 },
  error: {
    backgroundColor: Colors.dangerLight,
    color: Colors.danger,
    padding: 12,
    borderRadius: 12,
    fontSize: 13,
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: Colors.text },
  emptySub: { fontSize: 13, color: Colors.textMuted, marginTop: 6 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bestCard: {
    borderColor: Colors.savings,
    borderWidth: 2,
    backgroundColor: '#FAFFFD',
  },
  bestBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.savings,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 10,
  },
  bestBadgeText: { fontSize: 11, fontWeight: '800', color: Colors.white },
  dealerName: { fontSize: 17, fontWeight: '800', color: Colors.text },
  dealerMeta: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  breakdown: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
    gap: 8,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowLabel: { fontSize: 13, color: Colors.textMuted },
  rowValue: { fontSize: 13, fontWeight: '600', color: Colors.text },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 10,
    marginTop: 4,
  },
  totalLabel: { fontSize: 14, fontWeight: '800', color: Colors.text },
  totalValue: { fontSize: 18, fontWeight: '800', color: Colors.primary },
  notes: {
    marginTop: 10,
    fontSize: 12,
    color: Colors.textMuted,
    backgroundColor: Colors.bg,
    padding: 10,
    borderRadius: 10,
  },
  extraSavings: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.savingsDark,
  },
  selectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  selectedPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.savingsDark,
  },
});
