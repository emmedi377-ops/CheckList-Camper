import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useChecklist } from '@/context/ChecklistContext';

function getProgressColor(pct: number): string {
  if (pct < 33) return '#C0392B';
  if (pct < 66) return '#E67E22';
  if (pct < 100) return '#52B788';
  return '#2D6A4F';
}

export default function ProgressBar() {
  const colors = useColors();
  const { completionPercentage, items, uncheckedCount } = useChecklist();
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(animatedWidth, {
      toValue: completionPercentage,
      useNativeDriver: false,
      tension: 50,
      friction: 8,
    }).start();
  }, [completionPercentage]);

  if (items.length === 0) return null;

  const barColor = getProgressColor(completionPercentage);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.foreground }]}>
          Avanzamento
        </Text>
        <Text style={[styles.count, { color: colors.mutedForeground }]}>
          {uncheckedCount > 0
            ? `${uncheckedCount} rimanent${uncheckedCount === 1 ? 'e' : 'i'}`
            : 'Tutto completato!'}
        </Text>
      </View>
      <View
        style={[styles.track, { backgroundColor: colors.progressTrack }]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: barColor,
              width: animatedWidth.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  count: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
