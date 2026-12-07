import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { DEMO_USER_IDS } from '@groupdrive/shared';
import { useMobileGroupDrive } from '../../src/lib/store-provider';
import { PrimaryButton } from '../../src/components/BuyerUi';
import { Colors } from '../../src/theme';

export default function PhoneLoginScreen() {
  const router = useRouter();
  const { store, setAuthenticated } = useMobileGroupDrive();
  const [phone, setPhone] = useState('+919876543210');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('123456');
  const [error, setError] = useState<string | null>(null);

  const handleSendOtp = () => {
    setError(null);
    if (phone.trim().length < 10) {
      setError('Enter a valid 10-digit phone number.');
      return;
    }
    setOtpSent(true);
  };

  const handleVerifyOtp = () => {
    setError(null);
    if (otp.trim() !== '123456') {
      setError('Invalid OTP. Use test OTP 123456 in pilot mode.');
      return;
    }
    const { isNewQualificationNeeded } = store.signInWithPhone(phone);
    setAuthenticated(true);
    if (isNewQualificationNeeded) {
      router.replace('/(auth)/qualify');
    } else {
      router.replace('/(tabs)/explore');
    }
  };

  const handleDemoLogin = (userId: string) => {
    store.setCurrentUser(userId);
    setAuthenticated(true);
    router.replace('/(tabs)/explore');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.badge}>GROUPDRIVE BUYER</Text>
        <Text style={styles.title}>Join 20 buyers. Unlock fleet-grade car discounts.</Text>
        <Text style={styles.subtitle}>
          Sign in with your phone number to join demand groups and compare dealer
          quotations.
        </Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.label}>Mobile Number</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+91 98765 43210"
          style={styles.input}
        />

        {otpSent ? (
          <>
            <Text style={styles.label}>6-Digit OTP (Pilot test code: 123456)</Text>
            <TextInput
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              maxLength={6}
              style={styles.input}
            />
            <PrimaryButton title="Verify & Continue" onPress={handleVerifyOtp} />
          </>
        ) : (
          <PrimaryButton title="Send OTP" onPress={handleSendOtp} />
        )}

        <View style={styles.divider}>
          <Text style={styles.dividerText}>Quick Pilot Demo Sign-In</Text>
        </View>

        <View style={styles.demoRow}>
          <Pressable
            onPress={() => handleDemoLogin(DEMO_USER_IDS.BUYER_AARAV)}
            style={styles.demoChip}
          >
            <Text style={styles.demoChipText}>Aarav (Verified Buyer)</Text>
          </Pressable>
          <Pressable
            onPress={() => handleDemoLogin(DEMO_USER_IDS.BUYER_PRIYA)}
            style={styles.demoChip}
          >
            <Text style={styles.demoChipText}>Priya (Buyer)</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryLight,
    color: Colors.primary,
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 6,
    marginBottom: 18,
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
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 14,
    backgroundColor: '#F8FAFC',
  },
  error: {
    color: Colors.danger,
    backgroundColor: Colors.dangerLight,
    padding: 10,
    borderRadius: 10,
    fontSize: 12,
    marginBottom: 12,
  },
  divider: {
    marginTop: 18,
    marginBottom: 10,
    alignItems: 'center',
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },
  demoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  demoChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    backgroundColor: Colors.primaryLight,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  demoChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
});
