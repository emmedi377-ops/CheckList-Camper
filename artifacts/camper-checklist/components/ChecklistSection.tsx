import * as Haptics from 'expo-haptics';
import { ShoppingCart, Trash2 } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import Animated, {
  FadeInDown,
  FadeOutLeft,
} from 'react-native-reanimated';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useChecklist } from '@/context/ChecklistContext';
import type { ChecklistItem } from '@/context/ChecklistContext';

function ItemRow({ item }: { item: ChecklistItem }) {
  const colors = useColors();
  const { toggleItem, removeItem } = useChecklist();

  return (
    <Animated.View
      entering={FadeInDown.duration(200).springify()}
      exiting={FadeOutLeft.duration(200)}
      style={[
        styles.itemRow,
        {
          backgroundColor: item.checked ? colors.checkedBg : colors.card,
          borderColor: item.checked ? 'transparent' : colors.border,
        },
      ]}
    >
      <Pressable
        onPress={() => toggleItem(item.id)}
        style={({ pressed }) => [styles.checkbox, { opacity: pressed ? 0.7 : 1 }]}
        hitSlop={8}
      >
        <View
          style={[
            styles.checkboxInner,
            {
              backgroundColor: item.checked ? colors.primary : 'transparent',
              borderColor: item.checked ? colors.primary : colors.border,
            },
          ]}
        >
          {item.checked && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </View>
      </Pressable>

      <Pressable onPress={() => toggleItem(item.id)} style={styles.itemTextWrap}>
        <Text
          style={[
            styles.itemText,
            {
              color: item.checked ? colors.mutedForeground : colors.foreground,
              textDecorationLine: item.checked ? 'line-through' : 'none',
              fontFamily: item.checked ? 'Inter_400Regular' : 'Inter_500Medium',
            },
          ]}
          numberOfLines={2}
        >
          {item.text}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => removeItem(item.id)}
        hitSlop={12}
        style={({ pressed }) => [styles.deleteBtn, { opacity: pressed ? 0.5 : 1 }]}
      >
        <Trash2 size={16} color={colors.mutedForeground} strokeWidth={1.8} />
      </Pressable>
    </Animated.View>
  );
}

export default function ChecklistSection() {
  const colors = useColors();
  const { items, addItem } = useChecklist();
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);

  const handleAdd = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    addItem(trimmed);
    setText('');
    inputRef.current?.focus();
  };

  const checkedItems = items.filter((i) => i.checked);
  const uncheckedItems = items.filter((i) => !i.checked);
  const displayItems = [...uncheckedItems, ...checkedItems];

  return (
    <View style={styles.wrapper}>
      <View style={styles.sectionHeader}>
        <ShoppingCart size={20} color={colors.primary} strokeWidth={1.8} />
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Lista Oggetti
        </Text>
        {items.length > 0 && (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.badgeText, { color: colors.primaryForeground }]}>
              {items.length}
            </Text>
          </View>
        )}
      </View>

      <View
        style={[
          styles.addRow,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={setText}
          placeholder="Aggiungi un oggetto..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.input, { color: colors.foreground }]}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
          blurOnSubmit={false}
        />
        <Pressable
          onPress={handleAdd}
          style={({ pressed }) => [
            styles.addBtn,
            {
              backgroundColor:
                text.trim().length > 0 ? colors.primary : colors.muted,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
          disabled={text.trim().length === 0}
        >
          <Text
            style={[
              styles.addBtnText,
              {
                color:
                  text.trim().length > 0
                    ? colors.primaryForeground
                    : colors.mutedForeground,
              },
            ]}
          >
            +
          </Text>
        </Pressable>
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyState}>
          <ShoppingCart size={40} color={colors.border} strokeWidth={1.2} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Nessun oggetto
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
            Aggiungi gli oggetti che vuoi portare in campeggio
          </Text>
        </View>
      ) : (
        <FlatList
          data={displayItems}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => <ItemRow item={item} />}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    flex: 1,
  },
  badge: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  addRow: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  addBtn: {
    width: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontSize: 24,
    fontFamily: 'Inter_400Regular',
    lineHeight: 28,
  },
  list: {
    paddingTop: 0,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    lineHeight: 16,
  },
  itemTextWrap: {
    flex: 1,
  },
  itemText: {
    fontSize: 15,
    lineHeight: 21,
  },
  deleteBtn: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
});
