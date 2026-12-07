import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatGroupStatus, type GroupStatus } from '@groupdrive/shared';
import { Colors } from '../theme';

export function GroupProgressBar({
  current,
  target,
}: {
  current: number;
  target: number;
}) {
  const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
  const full = current >= target;

  return (
    <View>
      <View style={styles.progressHeader}>
        <Text style={styles.progressCount}>
          <Text style={styles.bold}>{current}</Text> / {target} buyers joined
        </Text>
        <Text
          style={[
            styles.progressPct,
            { color: full ? Colors.savingsDark : Colors.primary },
          ]}
        >
          {pct}%
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${pct}%`,
              backgroundColor: full ? Colors.savings : Colors.primary,
            },
          ]}
        />
      </View>
    </View>
  );
}

export function StatusPill({ status }: { status: GroupStatus }) {
  const palette: Record<GroupStatus, { bg: string; fg: string }> = {
    forming: { bg: Colors.primaryLight, fg: Colors.primary },
    offer_phase: { bg: Colors.savingsLight, fg: Colors.savingsDark },
    closed: { bg: '#F1F5F9', fg: '#475569' },
    cancelled: { bg: Colors.dangerLight, fg: Colors.danger },
  };
  const colors = palette[status];

  return (
    <View style={[styles.pill, { backgroundColor: colors.bg }]}>
      <Text style={[styles.pillText, { color: colors.fg }]}>
        {formatGroupStatus(status)}
      </Text>
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  variant = 'blue',
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  variant?: 'blue' | 'green' | 'outline' | 'danger';
  disabled?: boolean;
}) {
  const bg =
    variant === 'green'
      ? Colors.savings
      : variant === 'outline'
      ? Colors.white
      : variant === 'danger'
      ? Colors.dangerLight
      : Colors.primary;
  const fg =
    variant === 'outline'
      ? Colors.primary
      : variant === 'danger'
      ? Colors.danger
      : Colors.white;
  const borderColor =
    variant === 'outline'
      ? Colors.primaryBorder
      : variant === 'danger'
      ? '#FECACA'
      : 'transparent';

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor,
          borderWidth: variant === 'outline' || variant === 'danger' ? 1 : 0,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressCount: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  bold: {
    fontWeight: '700',
    color: Colors.text,
  },
  progressPct: {
    fontSize: 12,
    fontWeight: '700',
  },
  track: {
    height: 9,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  button: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
