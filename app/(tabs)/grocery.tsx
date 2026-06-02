import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Colors } from '../../src/constants/colors';
import { useForkdStore } from '../../src/store';
import { GroceryItem } from '../../src/types';

const STORE_MULTIPLIERS = [
  { name: 'Kroger', multiplier: 1.0, isReal: true },
  { name: 'Aldi', multiplier: 0.75, isReal: false },
  { name: 'Walmart', multiplier: 0.88, isReal: false },
  { name: 'Whole Foods', multiplier: 1.4, isReal: false },
];

const BASE_PRICES: Record<string, number> = {
  'chicken breast': 4.5,
  'salmon fillet': 8.5,
  'ground pork': 3.8,
  'eggs': 0.4,
  'greek yogurt': 2.5,
  'butter': 0.8,
  'olive oil': 0.6,
  'avocado': 1.2,
  'broccoli': 1.8,
  'garlic': 0.3,
  'lemon': 0.5,
  'brown rice': 0.4,
  'rolled oats': 0.3,
  'rice noodles': 1.0,
};

function estimatePrice(name: string): number {
  for (const [key, price] of Object.entries(BASE_PRICES)) {
    if (name.toLowerCase().includes(key)) return price;
  }
  return 2.0;
}

export default function GroceryScreen() {
  const { groceryItems, toggleGroceryCheck, toggleHaveIt } = useForkdStore();
  const [selectedStore, setSelectedStore] = useState(0);

  const store = STORE_MULTIPLIERS[selectedStore];

  const sections = useMemo(() => {
    const grouped: Record<string, GroceryItem[]> = {};
    const sorted = [...groceryItems].sort((a, b) => a.aisleNum - b.aisleNum);

    for (const item of sorted) {
      const key = `${item.aisle} (Aisle ${item.aisleNum})`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(item);
    }

    return Object.entries(grouped).map(([title, data]) => ({ title, data }));
  }, [groceryItems]);

  const totalCost = useMemo(() => {
    return groceryItems
      .filter((i) => !i.haveIt && !i.isChecked)
      .reduce((sum, item) => sum + estimatePrice(item.name) * item.qty * store.multiplier, 0);
  }, [groceryItems, store]);

  const checkedCount = groceryItems.filter((i) => i.isChecked).length;
  const totalCount = groceryItems.length;

  const renderItem = ({ item }: { item: GroceryItem }) => (
    <View style={[styles.item, (item.isChecked || item.haveIt) && styles.itemDimmed]}>
      <TouchableOpacity
        style={[styles.checkbox, item.isChecked && styles.checkboxChecked]}
        onPress={() => toggleGroceryCheck(item.id)}
      >
        {item.isChecked && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>

      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, item.isChecked && styles.itemNameStruck]}>
          {item.name}
        </Text>
        <Text style={styles.itemQty}>
          {item.qty} {item.unit}
          {item.mealCount > 1 && <Text style={styles.mealCount}> · {item.mealCount} meals</Text>}
        </Text>
      </View>

      <View style={styles.itemRight}>
        <Text style={styles.itemPrice}>
          ~${(estimatePrice(item.name) * item.qty * store.multiplier).toFixed(2)}
        </Text>
        <TouchableOpacity
          style={[styles.haveItBtn, item.haveIt && styles.haveItBtnActive]}
          onPress={() => toggleHaveIt(item.id)}
        >
          <Text style={[styles.haveItText, item.haveIt && styles.haveItTextActive]}>
            {item.haveIt ? '✓ Have It' : 'Have It'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Grocery List</Text>
        <Text style={styles.progress}>
          {checkedCount}/{totalCount} items
        </Text>
      </View>

      <View style={styles.storeSelector}>
        {STORE_MULTIPLIERS.map((s, i) => (
          <TouchableOpacity
            key={s.name}
            onPress={() => setSelectedStore(i)}
            style={[styles.storeBtn, selectedStore === i && styles.storeBtnActive]}
          >
            <Text style={[styles.storeName, selectedStore === i && styles.storeNameActive]}>
              {s.name}
            </Text>
            {!s.isReal && <Text style={styles.estimated}>est.</Text>}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.budgetBar}>
        <View style={styles.budgetLeft}>
          <Text style={styles.budgetLabel}>Estimated Total</Text>
          <Text style={styles.budgetAmount}>${totalCost.toFixed(2)}</Text>
        </View>
        <TouchableOpacity style={styles.orderBtn}>
          <Text style={styles.orderBtnText}>Order via Instacart</Text>
        </TouchableOpacity>
      </View>

      {groceryItems.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>Cart is empty</Text>
          <Text style={styles.emptyText}>Save meals on the Discover tab and your grocery list will auto-build!</Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionCount}>{section.data.length} items</Text>
            </View>
          )}
          contentContainerStyle={styles.list}
          stickySectionHeadersEnabled
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: '800',
  },
  progress: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  storeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 6,
    marginBottom: 12,
  },
  storeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  storeBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  storeName: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  storeNameActive: {
    color: '#fff',
  },
  estimated: {
    color: Colors.textMuted,
    fontSize: 9,
  },
  budgetBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  budgetLeft: {},
  budgetLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  budgetAmount: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  orderBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  orderBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  list: {
    paddingBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionTitle: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionCount: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  itemDimmed: {
    opacity: 0.4,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  checkmark: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  itemNameStruck: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  itemQty: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  mealCount: {
    color: Colors.textMuted,
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  itemPrice: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  haveItBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  haveItBtnActive: {
    backgroundColor: 'rgba(76,175,80,0.15)',
    borderColor: Colors.accent,
  },
  haveItText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  haveItTextActive: {
    color: Colors.accent,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyEmoji: { fontSize: 60 },
  emptyTitle: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '700',
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 15,
    textAlign: 'center',
  },
});
