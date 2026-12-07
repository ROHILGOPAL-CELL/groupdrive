import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  buyerQualificationSchema,
  type PurchaseTimeline,
} from '@groupdrive/shared';
import { useMobileGroupDrive } from '../../src/lib/store-provider';
import { PrimaryButton } from '../../src/components/BuyerUi';
import { Colors } from '../../src/theme';

const TIMELINES: { value: PurchaseTimeline; label: string }[] = [
  { value: 'immediate', label: 'Immediate (0–30 days)' },
  { value: '1_3_months', label: '1–3 months' },
  { value: '3_6_months', label: '3–6 months' },
];

export default function BuyerQualificationScreen() {
  const router = useRouter();
  const { store } = useMobileGroupDrive();
  const user = store.getCurrentUser();

  const [fullName, setFullName] = useState(user.full_name || '');
  const [city, setCity] = useState(user.city || 'Bengaluru');
  const [budgetMin, setBudgetMin] = useState(
    String(user.budget_min ?? 1200000)
  );
  const [budgetMax, setBudgetMax] = useState(
    String(user.budget_max ?? 2200000)
  );
  const [timeline, setTimeline] = useState<PurchaseTimeline>(
    user.purchase_timeline ?? 'immediate'
  );
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    setError(null);
    const parsed = buyerQualificationSchema.safeParse({
      full_name: fullName,
      city,
      budget_min: Number(budgetMin),
      budget_max: Number(budgetMax),
      purchase_timeline: timeline,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check your qualification details');
      return;
    }
    store.updateBuyerQualification(user.id, parsed.data);
    router.replace('/(tabs)/explore');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Complete Buyer Qualification</Text>
        <Text style={styles.subtitle}>
          Dealerships offer deeper group discounts when they see verified buyers
          with clear budgets and timelines.
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          placeholder="Your full name"
          style={styles.input}
        />

        <Text style={styles.label}>Purchase City</Text>
        <TextInput
          value={city}
          onChangeText={setCity}
          placeholder="Bengaluru"
          style={styles.input}
        />

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Min Budget (₹)</Text>
            <TextInput
              value={budgetMin}
              onChangeText={setBudgetMin}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Max Budget (₹)</Text>
            <TextInput
              value={budgetMax}
              onChangeText={setBudgetMax}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        </View>

        <Text style={styles.label}>Purchase Timeline</Text>
        <View style={styles.timelineStack}>
          {TIMELINES.map((item) => {
            const active = timeline === item.value;
            return (
              <Pressable
                key={item.value}
                onPress={() => setTimeline(item.value)}
                style={[styles.option, active && styles.optionActive]}
              >
                <Text
                  style={[
                    styles.optionText,
                    active && styles.optionTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton title="Save & Explore Groups" onPress={handleSave} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: { fontSize: 20, fontWeight: '800', color: Colors.text },
  subtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 6,
    marginBottom: 16,
    lineHeight: 19,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    marginBottom: 14,
    backgroundColor: '#F8FAFC',
  },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  timelineStack: { gap: 8, marginBottom: 18 },
  option: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 13,
    backgroundColor: Colors.white,
  },
  optionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  optionText: { fontSize: 14, fontWeight: '600', color: Colors.text },
  optionTextActive: { color: Colors.primary },
  error: {
    color: Colors.danger,
    backgroundColor: Colors.dangerLight,
    padding: 10,
    borderRadius: 10,
    fontSize: 12,
    marginBottom: 12,
  },
});
