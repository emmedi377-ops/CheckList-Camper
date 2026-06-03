import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { ChecklistProvider } from '@/context/ChecklistContext';
import AppHeader from '@/components/AppHeader';
import ProgressBar from '@/components/ProgressBar';
import DeparturePlanner from '@/components/DeparturePlanner';
import ChecklistSection from '@/components/ChecklistSection';

function CamperApp() {
  const colors = useColors();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <AppHeader />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ProgressBar />
        <DeparturePlanner />
        <ChecklistSection />
        <Text style={[styles.credit, { color: colors.mutedForeground }]}>
          Coded by Emmedi
        </Text>
      </ScrollView>
    </View>
  );
}

export default function TabOneScreen() {
  return (
    <ChecklistProvider>
      <CamperApp />
    </ChecklistProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  credit: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 16,
    letterSpacing: 0.3,
  },
});
