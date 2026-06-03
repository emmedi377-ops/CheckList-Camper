import { Tent } from 'lucide-react-native';
import React from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useChecklist } from '@/context/ChecklistContext';

export default function AppHeader() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completionPercentage, items } = useChecklist();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (completionPercentage / 100) * circumference;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.primary,
          paddingTop: topPad + 16,
        },
      ]}
    >
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Tent size={26} color={colors.primaryForeground} strokeWidth={1.8} />
        </View>
        <View>
          <Text style={[styles.title, { color: colors.primaryForeground }]}>
            Camper Checklist
          </Text>
          <Text style={[styles.subtitle, { color: colors.secondary }]}>
            {items.length === 0
              ? 'Aggiungi i tuoi oggetti'
              : `${items.filter((i) => i.checked).length} di ${items.length} completati`}
          </Text>
        </View>
      </View>

      <View style={styles.progressCircle}>
        <View style={styles.svgContainer}>
          <View
            style={[
              styles.circleTrack,
              {
                width: radius * 2 + 8,
                height: radius * 2 + 8,
                borderRadius: radius + 4,
                borderWidth: 4,
                borderColor: 'rgba(255,255,255,0.25)',
              },
            ]}
          />
          <View
            style={[
              styles.circleProgress,
              {
                width: radius * 2 + 8,
                height: radius * 2 + 8,
                borderRadius: radius + 4,
                borderWidth: 4,
                borderColor:
                  completionPercentage === 100
                    ? '#52B788'
                    : 'rgba(255,255,255,0.9)',
                opacity: completionPercentage === 0 ? 0 : 1,
              },
            ]}
          />
        </View>
        <Text style={[styles.percentage, { color: colors.primaryForeground }]}>
          {completionPercentage}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 1,
  },
  progressCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 68,
    height: 68,
  },
  svgContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleTrack: {
    position: 'absolute',
  },
  circleProgress: {
    position: 'absolute',
  },
  percentage: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
});
