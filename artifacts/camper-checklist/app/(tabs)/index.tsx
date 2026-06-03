import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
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
});
