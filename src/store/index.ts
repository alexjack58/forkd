import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recipe, SavedMeal, GroceryItem, NutritionLog, UserProfile } from '../types';

interface ForkdState {
  user: UserProfile | null;
  savedMeals: SavedMeal[];
  groceryItems: GroceryItem[];
  nutritionLogs: NutritionLog[];
  swipesToday: number;
  currentCategory: string;
  isLoading: boolean;

  setUser: (user: UserProfile | null) => void;
  updateUser: (partial: Partial<UserProfile>) => void;

  saveMeal: (recipe: Recipe) => void;
  removeMeal: (recipeId: number) => void;
  markCooked: (recipeId: number) => void;

  addGroceryItems: (recipe: Recipe, servings?: number) => void;
  removeGroceryItemsForRecipe: (recipeId: number) => void;
  toggleGroceryCheck: (itemId: string) => void;
  toggleHaveIt: (itemId: string) => void;

  logNutrition: (recipe: Recipe, servings?: number) => void;

  incrementSwipes: () => void;
  setCategory: (cat: string) => void;

  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
}

const AISLE_MAP: Record<string, number> = {
  'Produce': 1,
  'Meat/Seafood': 2,
  'Dairy': 3,
  'Bakery': 4,
  'Pasta/Rice': 5,
  'Grains': 5,
  'Oils/Vinegars': 6,
  'Spices': 7,
  'Condiments': 8,
  'Canned Goods': 9,
  'Frozen': 10,
  'International': 11,
  'Health Foods': 12,
  'Beverages': 13,
  'Snacks': 14,
  'Other': 15,
};

function getAisleNum(aisle: string): number {
  for (const [key, num] of Object.entries(AISLE_MAP)) {
    if (aisle?.toLowerCase().includes(key.toLowerCase())) return num;
  }
  return 15;
}

function fuzzyMatch(a: string, b: string): boolean {
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
  return normalize(a) === normalize(b) || normalize(a).includes(normalize(b)) || normalize(b).includes(normalize(a));
}

export const useForkdStore = create<ForkdState>((set, get) => ({
  user: null,
  savedMeals: [],
  groceryItems: [],
  nutritionLogs: [],
  swipesToday: 0,
  currentCategory: 'all',
  isLoading: false,

  setUser: (user) => set({ user }),
  updateUser: (partial) => set((s) => ({ user: s.user ? { ...s.user, ...partial } : null })),

  saveMeal: (recipe) => {
    const state = get();
    const alreadySaved = state.savedMeals.some((m) => m.recipeId === recipe.id);
    if (alreadySaved) return;

    const meal: SavedMeal = {
      id: `${recipe.id}-${Date.now()}`,
      userId: state.user?.id ?? 'local',
      recipeId: recipe.id,
      recipe,
      servingsOverride: recipe.servings,
      isSuperliked: false,
      isCooked: false,
      savedAt: new Date().toISOString(),
    };

    set((s) => ({ savedMeals: [meal, ...s.savedMeals] }));
    get().addGroceryItems(recipe);
    get().saveToStorage();
  },

  removeMeal: (recipeId) => {
    set((s) => ({ savedMeals: s.savedMeals.filter((m) => m.recipeId !== recipeId) }));
    get().removeGroceryItemsForRecipe(recipeId);
    get().saveToStorage();
  },

  markCooked: (recipeId) => {
    const meal = get().savedMeals.find((m) => m.recipeId === recipeId);
    if (!meal) return;

    set((s) => ({
      savedMeals: s.savedMeals.map((m) =>
        m.recipeId === recipeId ? { ...m, isCooked: true, cookedDate: new Date().toISOString() } : m,
      ),
    }));

    get().logNutrition(meal.recipe, meal.servingsOverride);

    const today = new Date().toDateString();
    set((s) => ({
      user: s.user
        ? {
            ...s.user,
            savings: s.user.savings + 15 - meal.recipe.pricePerServing,
            streak: s.user.lastCookedDate === today ? s.user.streak : s.user.streak + 1,
            lastCookedDate: today,
            xp: s.user.xp + 50,
          }
        : null,
    }));
    get().saveToStorage();
  },

  addGroceryItems: (recipe, servings) => {
    const multiplier = (servings ?? recipe.servings) / recipe.servings;
    set((s) => {
      const items = [...s.groceryItems];
      for (const ing of recipe.ingredients) {
        const existingIdx = items.findIndex((i) => fuzzyMatch(i.name, ing.name));
        if (existingIdx >= 0) {
          items[existingIdx] = {
            ...items[existingIdx],
            qty: Math.round((items[existingIdx].qty + ing.amount * multiplier) * 10) / 10,
            recipeIds: [...new Set([...items[existingIdx].recipeIds, recipe.id])],
            mealCount: items[existingIdx].mealCount + 1,
          };
        } else {
          items.push({
            id: `${ing.id}-${recipe.id}-${Date.now()}`,
            userId: s.user?.id ?? 'local',
            name: ing.name,
            qty: Math.round(ing.amount * multiplier * 10) / 10,
            unit: ing.unit,
            aisle: ing.aisle ?? 'Other',
            aisleNum: getAisleNum(ing.aisle ?? 'Other'),
            recipeIds: [recipe.id],
            mealCount: 1,
            isChecked: false,
            haveIt: false,
            estimatedPrice: 0,
          });
        }
      }
      return { groceryItems: items };
    });
  },

  removeGroceryItemsForRecipe: (recipeId) => {
    set((s) => {
      const items = s.groceryItems
        .map((item) => {
          if (!item.recipeIds.includes(recipeId)) return item;
          const newIds = item.recipeIds.filter((id) => id !== recipeId);
          if (newIds.length === 0) return null;
          return { ...item, recipeIds: newIds, mealCount: item.mealCount - 1 };
        })
        .filter(Boolean) as GroceryItem[];
      return { groceryItems: items };
    });
  },

  toggleGroceryCheck: (itemId) => {
    set((s) => ({
      groceryItems: s.groceryItems.map((i) =>
        i.id === itemId ? { ...i, isChecked: !i.isChecked } : i,
      ),
    }));
    get().saveToStorage();
  },

  toggleHaveIt: (itemId) => {
    set((s) => ({
      groceryItems: s.groceryItems.map((i) =>
        i.id === itemId ? { ...i, haveIt: !i.haveIt } : i,
      ),
    }));
    get().saveToStorage();
  },

  logNutrition: (recipe, servings) => {
    const multiplier = (servings ?? recipe.servings) / recipe.servings;
    const log: NutritionLog = {
      id: `${recipe.id}-${Date.now()}`,
      userId: get().user?.id ?? 'local',
      date: new Date().toDateString(),
      recipeId: recipe.id,
      calories: Math.round(recipe.calories * multiplier),
      protein: Math.round(recipe.protein * multiplier),
      carbs: Math.round(recipe.carbs * multiplier),
      fat: Math.round(recipe.fat * multiplier),
      fiber: Math.round(recipe.fiber * multiplier),
      label: recipe.title,
    };
    set((s) => ({ nutritionLogs: [log, ...s.nutritionLogs] }));
    get().saveToStorage();
  },

  incrementSwipes: () => {
    set((s) => ({ swipesToday: s.swipesToday + 1 }));
  },

  setCategory: (cat) => set({ currentCategory: cat }),

  loadFromStorage: async () => {
    try {
      const [meals, grocery, nutrition] = await Promise.all([
        AsyncStorage.getItem('savedMeals'),
        AsyncStorage.getItem('groceryItems'),
        AsyncStorage.getItem('nutritionLogs'),
      ]);
      set({
        savedMeals: meals ? JSON.parse(meals) : [],
        groceryItems: grocery ? JSON.parse(grocery) : [],
        nutritionLogs: nutrition ? JSON.parse(nutrition) : [],
      });
    } catch {}
  },

  saveToStorage: async () => {
    const { savedMeals, groceryItems, nutritionLogs } = get();
    try {
      await Promise.all([
        AsyncStorage.setItem('savedMeals', JSON.stringify(savedMeals)),
        AsyncStorage.setItem('groceryItems', JSON.stringify(groceryItems)),
        AsyncStorage.setItem('nutritionLogs', JSON.stringify(nutritionLogs)),
      ]);
    } catch {}
  },
}));
