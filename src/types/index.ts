export interface Recipe {
  id: number;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  pricePerServing: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  cuisines: string[];
  dishTypes: string[];
  diets: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
  ingredients: Ingredient[];
  steps: Step[];
  source?: 'spoonacular' | 'creator';
  creatorId?: string;
  cachedAt?: string;
}

export interface Ingredient {
  id: number;
  name: string;
  amount: number;
  unit: string;
  aisle?: string;
  image?: string;
}

export interface Step {
  number: number;
  step: string;
  length?: { number: number; unit: string };
}

export interface SavedMeal {
  id: string;
  userId: string;
  recipeId: number;
  recipe: Recipe;
  servingsOverride: number;
  isSuperliked: boolean;
  isCooked: boolean;
  cookedDate?: string;
  savedAt: string;
}

export interface GroceryItem {
  id: string;
  userId: string;
  name: string;
  qty: number;
  unit: string;
  aisle: string;
  aisleNum: number;
  recipeIds: number[];
  mealCount: number;
  isChecked: boolean;
  haveIt: boolean;
  estimatedPrice?: number;
  expiryDate?: string;
}

export interface NutritionLog {
  id: string;
  userId: string;
  date: string;
  recipeId?: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  label?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  username: string;
  avatarUrl?: string;
  fitnessGoal: 'cutting' | 'maintenance' | 'lean_bulk' | 'bulking';
  dietRestrictions: string[];
  cuisinePrefs: string[];
  bodyStats?: {
    weight: number;
    height: number;
    age: number;
    sex: 'male' | 'female';
    activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  };
  streak: number;
  savings: number;
  xp: number;
  level: number;
  isPremium: boolean;
  premiumExpires?: string;
  householdId?: string;
  lastCookedDate?: string;
  swipesToday: number;
}

export interface SwipeEvent {
  recipeId: number;
  direction: 'left' | 'right' | 'up';
  category: string;
  cuisine: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  dayOfWeek: number;
}

export type TabName = 'discover' | 'meals' | 'grocery' | 'nutrition' | 'creators' | 'profile';
