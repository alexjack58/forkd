import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../src/constants/colors';
import { COOK_IT_CATEGORIES } from '../../src/constants/categories';
import { fetchRecipes } from '../../src/lib/spoonacular';
import { SwipeCard } from '../../src/components/SwipeCard';
import { ShimmerCard } from '../../src/components/ShimmerCard';
import { RecipeDetailSheet } from '../../src/components/RecipeDetailSheet';
import { useForkdStore } from '../../src/store';
import { Recipe } from '../../src/types';

const { width: SCREEN_W } = Dimensions.get('window');
const FREE_SWIPE_LIMIT = 30;

export default function DiscoverScreen() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [detailRecipe, setDetailRecipe] = useState<Recipe | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const offsetRef = useRef(0);

  const { saveMeal, savedMeals, swipesToday, incrementSwipes, user, setCategory } = useForkdStore();

  const loadRecipes = useCallback(async (category: string, reset = true) => {
    setIsLoading(true);
    if (reset) offsetRef.current = 0;
    const data = await fetchRecipes(category, offsetRef.current, 10);
    setRecipes(reset ? data : (prev) => [...prev, ...data]);
    offsetRef.current += data.length;
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadRecipes(selectedCategory, true);
    setCategory(selectedCategory);
  }, [selectedCategory]);

  const handleSwipeRight = useCallback((recipe: Recipe) => {
    if (!user?.isPremium && swipesToday >= FREE_SWIPE_LIMIT) {
      Alert.alert('Daily Limit Reached', 'Upgrade to Premium for unlimited swipes.', [
        { text: 'Maybe Later' },
        { text: 'Upgrade', style: 'default' },
      ]);
      return;
    }
    incrementSwipes();
    saveMeal(recipe);
    setRecipes((prev) => {
      const next = prev.filter((r) => r.id !== recipe.id);
      if (next.length < 4) loadRecipes(selectedCategory, false);
      return next;
    });
  }, [user, swipesToday, incrementSwipes, saveMeal, selectedCategory, loadRecipes]);

  const handleSwipeLeft = useCallback((recipe: Recipe) => {
    if (!user?.isPremium && swipesToday >= FREE_SWIPE_LIMIT) return;
    incrementSwipes();
    setRecipes((prev) => {
      const next = prev.filter((r) => r.id !== recipe.id);
      if (next.length < 4) loadRecipes(selectedCategory, false);
      return next;
    });
  }, [user, swipesToday, incrementSwipes, selectedCategory, loadRecipes]);

  const handleSwipeUp = useCallback((recipe: Recipe) => {
    setDetailRecipe(recipe);
    setShowDetail(true);
    setRecipes((prev) => {
      const next = prev.filter((r) => r.id !== recipe.id);
      if (next.length < 4) loadRecipes(selectedCategory, false);
      return next;
    });
  }, [selectedCategory, loadRecipes]);

  const isSaved = (recipeId: number) => savedMeals.some((m) => m.recipeId === recipeId);

  const visibleCards = recipes.slice(0, 3);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>FORKD</Text>
        <Text style={styles.tagline}>Swipe. Cook. Save.</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
        style={styles.categoriesScroll}
      >
        {COOK_IT_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            onPress={() => setSelectedCategory(cat.id)}
            style={[styles.categoryPill, selectedCategory === cat.id && styles.categoryPillActive]}
          >
            <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
            <Text style={[styles.categoryLabel, selectedCategory === cat.id && styles.categoryLabelActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.cardContainer}>
        {isLoading && recipes.length === 0 ? (
          <ShimmerCard />
        ) : visibleCards.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🍴</Text>
            <Text style={styles.emptyTitle}>You've seen it all!</Text>
            <Text style={styles.emptySubtitle}>Switch categories or check back later.</Text>
            <TouchableOpacity
              style={styles.refreshBtn}
              onPress={() => loadRecipes(selectedCategory, true)}
            >
              <Text style={styles.refreshBtnText}>Refresh Feed</Text>
            </TouchableOpacity>
          </View>
        ) : (
          [...visibleCards].reverse().map((recipe, idx) => (
            <SwipeCard
              key={recipe.id}
              recipe={recipe}
              onSwipeRight={handleSwipeRight}
              onSwipeLeft={handleSwipeLeft}
              onSwipeUp={handleSwipeUp}
              isTop={idx === visibleCards.length - 1}
              index={visibleCards.length - 1 - idx}
            />
          ))
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.skipBtn]}
          onPress={() => visibleCards[0] && handleSwipeLeft(visibleCards[visibleCards.length - 1])}
        >
          <Text style={styles.actionBtnText}>✕</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.recipeBtn]}
          onPress={() => {
            if (visibleCards.length > 0) {
              setDetailRecipe(visibleCards[visibleCards.length - 1]);
              setShowDetail(true);
            }
          }}
        >
          <Text style={[styles.actionBtnText, { fontSize: 20 }]}>📖</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.saveBtn]}
          onPress={() => visibleCards.length > 0 && handleSwipeRight(visibleCards[visibleCards.length - 1])}
        >
          <Text style={styles.actionBtnText}>♥</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.swipeHints}>
        <Text style={styles.swipeHint}>← Skip</Text>
        <Text style={styles.swipeHint}>↑ Recipe</Text>
        <Text style={styles.swipeHint}>Save →</Text>
      </View>

      <RecipeDetailSheet
        recipe={detailRecipe}
        visible={showDetail}
        onClose={() => setShowDetail(false)}
        onSave={(r) => {
          saveMeal(r);
          setShowDetail(false);
        }}
        isSaved={detailRecipe ? isSaved(detailRecipe.id) : false}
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
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  logo: {
    color: Colors.primary,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 2,
  },
  tagline: {
    color: Colors.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
  },
  categoriesScroll: {
    flexGrow: 0,
  },
  categories: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryEmoji: {
    fontSize: 14,
  },
  categoryLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  categoryLabelActive: {
    color: '#fff',
  },
  cardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    gap: 12,
  },
  emptyEmoji: {
    fontSize: 60,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    textAlign: 'center',
  },
  refreshBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 8,
  },
  refreshBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
    paddingVertical: 12,
  },
  actionBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  skipBtn: {
    borderColor: Colors.danger,
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  recipeBtn: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(255,107,53,0.1)',
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  saveBtn: {
    borderColor: Colors.swipeRight,
    backgroundColor: 'rgba(76,175,80,0.1)',
  },
  actionBtnText: {
    fontSize: 22,
    color: Colors.text,
  },
  swipeHints: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    paddingBottom: 4,
  },
  swipeHint: {
    color: Colors.textMuted,
    fontSize: 11,
  },
});
