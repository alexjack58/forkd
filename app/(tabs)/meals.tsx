import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { Colors } from '../../src/constants/colors';
import { useForkdStore } from '../../src/store';
import { RecipeDetailSheet } from '../../src/components/RecipeDetailSheet';
import { SavedMeal, Recipe } from '../../src/types';

export default function MealsScreen() {
  const { savedMeals, removeMeal, markCooked } = useForkdStore();
  const [detailRecipe, setDetailRecipe] = useState<Recipe | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [filter, setFilter] = useState<'all' | 'uncooked' | 'cooked'>('all');

  const filtered = savedMeals.filter((m) => {
    if (filter === 'uncooked') return !m.isCooked;
    if (filter === 'cooked') return m.isCooked;
    return true;
  });

  const handleRemove = (meal: SavedMeal) => {
    Alert.alert('Remove Meal', `Remove "${meal.recipe.title}" and its grocery items?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeMeal(meal.recipeId) },
    ]);
  };

  const renderMeal = ({ item: meal }: { item: SavedMeal }) => (
    <View style={styles.card}>
      <TouchableOpacity
        style={styles.cardInner}
        onPress={() => {
          setDetailRecipe(meal.recipe);
          setShowDetail(true);
        }}
      >
        <Image source={{ uri: meal.recipe.image }} style={styles.image} contentFit="cover" />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>{meal.recipe.title}</Text>
          <View style={styles.meta}>
            <Text style={styles.metaText}>⏱ {meal.recipe.readyInMinutes}m</Text>
            <Text style={styles.metaText}>💰 ${meal.recipe.pricePerServing.toFixed(2)}</Text>
            <Text style={styles.metaText}>🔥 {meal.recipe.calories} cal</Text>
          </View>
          <View style={styles.macroRow}>
            <Text style={styles.macroText}>P: {meal.recipe.protein}g</Text>
            <Text style={styles.macroText}>C: {meal.recipe.carbs}g</Text>
            <Text style={styles.macroText}>F: {meal.recipe.fat}g</Text>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.actions}>
        {!meal.isCooked ? (
          <TouchableOpacity
            style={[styles.btn, styles.cookBtn]}
            onPress={() => markCooked(meal.recipeId)}
          >
            <Text style={styles.btnText}>✓ Cooked</Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.btn, styles.cookedBadge]}>
            <Text style={[styles.btnText, { color: Colors.accent }]}>✓ Done</Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.btn, styles.removeBtn]}
          onPress={() => handleRemove(meal)}
        >
          <Text style={[styles.btnText, { color: Colors.danger }]}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Meals</Text>
        <Text style={styles.headerCount}>{savedMeals.length} saved</Text>
      </View>

      <View style={styles.filters}>
        {(['all', 'uncooked', 'cooked'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterPill, filter === f && styles.filterPillActive]}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🍽️</Text>
          <Text style={styles.emptyTitle}>No meals yet</Text>
          <Text style={styles.emptyText}>Swipe right on the Discover tab to save meals!</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(m) => m.id}
          renderItem={renderMeal}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <RecipeDetailSheet
        recipe={detailRecipe}
        visible={showDetail}
        onClose={() => setShowDetail(false)}
      />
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
  headerCount: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 12,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    color: Colors.textSecondary,
    fontWeight: '600',
    fontSize: 13,
  },
  filterTextActive: {
    color: '#fff',
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardInner: {
    flexDirection: 'row',
    padding: 12,
    gap: 12,
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: 12,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  meta: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  metaText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 10,
  },
  macroText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  btn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  cookBtn: {
    backgroundColor: 'rgba(76,175,80,0.1)',
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  cookedBadge: {
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  removeBtn: {},
  btnText: {
    color: Colors.text,
    fontWeight: '600',
    fontSize: 13,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 60,
  },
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
