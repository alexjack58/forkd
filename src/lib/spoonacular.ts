import { Recipe, Ingredient, Step } from '../types';
import { SPOONACULAR_PARAMS } from '../constants/categories';

const BASE_URL = 'https://api.spoonacular.com';
const API_KEY = process.env.EXPO_PUBLIC_SPOONACULAR_KEY ?? '';

function getDifficulty(minutes: number): 'Easy' | 'Medium' | 'Hard' {
  if (minutes <= 20) return 'Easy';
  if (minutes <= 45) return 'Medium';
  return 'Hard';
}

function parseNutrient(nutrients: any[], name: string): number {
  const n = nutrients?.find((n: any) => n.name === name);
  return Math.round(n?.amount ?? 0);
}

function mapSpoonacularRecipe(data: any): Recipe {
  const nutrients = data.nutrition?.nutrients ?? [];
  return {
    id: data.id,
    title: data.title,
    image: data.image ?? '',
    readyInMinutes: data.readyInMinutes ?? 30,
    servings: data.servings ?? 2,
    pricePerServing: Math.round((data.pricePerServing ?? 300) / 100 * 100) / 100,
    calories: parseNutrient(nutrients, 'Calories') || data.nutrition?.calories || 0,
    protein: parseNutrient(nutrients, 'Protein'),
    carbs: parseNutrient(nutrients, 'Carbohydrates'),
    fat: parseNutrient(nutrients, 'Fat'),
    fiber: parseNutrient(nutrients, 'Fiber'),
    cuisines: data.cuisines ?? [],
    dishTypes: data.dishTypes ?? [],
    diets: data.diets ?? [],
    difficulty: getDifficulty(data.readyInMinutes ?? 30),
    ingredients: (data.extendedIngredients ?? []).map((ing: any): Ingredient => ({
      id: ing.id,
      name: ing.name,
      amount: ing.amount,
      unit: ing.measures?.us?.unitShort ?? ing.unit,
      aisle: ing.aisle,
      image: ing.image ? `https://img.spoonacular.com/ingredients_100x100/${ing.image}` : undefined,
    })),
    steps: (data.analyzedInstructions?.[0]?.steps ?? []).map((s: any): Step => ({
      number: s.number,
      step: s.step,
      length: s.length,
    })),
    source: 'spoonacular',
    cachedAt: new Date().toISOString(),
  };
}

export async function fetchRecipes(category: string, offset = 0, number = 15): Promise<Recipe[]> {
  if (!API_KEY) return getMockRecipes();

  const params = new URLSearchParams({
    apiKey: API_KEY,
    number: String(number),
    offset: String(offset),
    addRecipeNutrition: 'true',
    addRecipeInformation: 'true',
    fillIngredients: 'true',
    instructionsRequired: 'true',
    ...SPOONACULAR_PARAMS[category] ?? {},
  });

  try {
    const res = await fetch(`${BASE_URL}/recipes/complexSearch?${params}`);
    if (!res.ok) throw new Error(`Spoonacular error: ${res.status}`);
    const data = await res.json();
    return (data.results ?? []).map(mapSpoonacularRecipe);
  } catch (err) {
    console.warn('Spoonacular fetch failed, using mock data:', err);
    return getMockRecipes();
  }
}

export async function fetchRecipeById(id: number): Promise<Recipe | null> {
  if (!API_KEY) return getMockRecipes()[0];

  const params = new URLSearchParams({
    apiKey: API_KEY,
    includeNutrition: 'true',
  });

  try {
    const res = await fetch(`${BASE_URL}/recipes/${id}/information?${params}`);
    if (!res.ok) return null;
    const data = await res.json();
    return mapSpoonacularRecipe(data);
  } catch {
    return null;
  }
}

export function getMockRecipes(): Recipe[] {
  return [
    {
      id: 1,
      title: 'High Protein Chicken Bowl',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800',
      readyInMinutes: 25,
      servings: 2,
      pricePerServing: 4.50,
      calories: 520,
      protein: 48,
      carbs: 42,
      fat: 18,
      fiber: 6,
      cuisines: ['American'],
      dishTypes: ['main course'],
      diets: ['gluten free'],
      difficulty: 'Easy',
      ingredients: [
        { id: 1, name: 'chicken breast', amount: 1, unit: 'lb', aisle: 'Meat/Seafood' },
        { id: 2, name: 'brown rice', amount: 1, unit: 'cup', aisle: 'Grains' },
        { id: 3, name: 'broccoli', amount: 2, unit: 'cups', aisle: 'Produce' },
        { id: 4, name: 'olive oil', amount: 2, unit: 'tbsp', aisle: 'Oils/Vinegars' },
        { id: 5, name: 'garlic', amount: 3, unit: 'cloves', aisle: 'Produce' },
      ],
      steps: [
        { number: 1, step: 'Cook rice according to package directions.' },
        { number: 2, step: 'Season chicken with salt, pepper, and garlic powder.' },
        { number: 3, step: 'Heat olive oil in a pan over medium-high heat.' },
        { number: 4, step: 'Cook chicken 6-7 minutes per side until cooked through.' },
        { number: 5, step: 'Steam broccoli for 4 minutes until tender-crisp.' },
        { number: 6, step: 'Slice chicken and serve over rice with broccoli.' },
      ],
      source: 'spoonacular',
    },
    {
      id: 2,
      title: 'Avocado Toast with Eggs',
      image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800',
      readyInMinutes: 10,
      servings: 1,
      pricePerServing: 3.20,
      calories: 380,
      protein: 18,
      carbs: 32,
      fat: 22,
      fiber: 8,
      cuisines: ['American'],
      dishTypes: ['breakfast'],
      diets: ['vegetarian'],
      difficulty: 'Easy',
      ingredients: [
        { id: 1, name: 'sourdough bread', amount: 2, unit: 'slices', aisle: 'Bakery' },
        { id: 2, name: 'avocado', amount: 1, unit: 'whole', aisle: 'Produce' },
        { id: 3, name: 'eggs', amount: 2, unit: 'whole', aisle: 'Dairy' },
        { id: 4, name: 'lemon juice', amount: 1, unit: 'tbsp', aisle: 'Produce' },
        { id: 5, name: 'red pepper flakes', amount: 0.5, unit: 'tsp', aisle: 'Spices' },
      ],
      steps: [
        { number: 1, step: 'Toast bread until golden brown.' },
        { number: 2, step: 'Mash avocado with lemon juice, salt, and pepper.' },
        { number: 3, step: 'Fry eggs to desired doneness.' },
        { number: 4, step: 'Spread avocado on toast and top with eggs.' },
        { number: 5, step: 'Garnish with red pepper flakes and serve.' },
      ],
      source: 'spoonacular',
    },
    {
      id: 3,
      title: 'Keto Salmon with Asparagus',
      image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800',
      readyInMinutes: 20,
      servings: 2,
      pricePerServing: 7.80,
      calories: 440,
      protein: 42,
      carbs: 8,
      fat: 28,
      fiber: 3,
      cuisines: ['Mediterranean'],
      dishTypes: ['main course'],
      diets: ['ketogenic', 'gluten free'],
      difficulty: 'Easy',
      ingredients: [
        { id: 1, name: 'salmon fillet', amount: 1, unit: 'lb', aisle: 'Meat/Seafood' },
        { id: 2, name: 'asparagus', amount: 1, unit: 'bunch', aisle: 'Produce' },
        { id: 3, name: 'butter', amount: 2, unit: 'tbsp', aisle: 'Dairy' },
        { id: 4, name: 'lemon', amount: 1, unit: 'whole', aisle: 'Produce' },
        { id: 5, name: 'garlic', amount: 2, unit: 'cloves', aisle: 'Produce' },
      ],
      steps: [
        { number: 1, step: 'Preheat oven to 400°F.' },
        { number: 2, step: 'Place salmon and asparagus on a baking sheet.' },
        { number: 3, step: 'Top with butter, garlic, and lemon slices.' },
        { number: 4, step: 'Bake for 12-15 minutes until salmon flakes easily.' },
        { number: 5, step: 'Season with salt and pepper and serve.' },
      ],
      source: 'spoonacular',
    },
    {
      id: 4,
      title: 'Protein Overnight Oats',
      image: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800',
      readyInMinutes: 5,
      servings: 1,
      pricePerServing: 2.10,
      calories: 420,
      protein: 32,
      carbs: 52,
      fat: 10,
      fiber: 7,
      cuisines: ['American'],
      dishTypes: ['breakfast'],
      diets: ['vegetarian'],
      difficulty: 'Easy',
      ingredients: [
        { id: 1, name: 'rolled oats', amount: 0.5, unit: 'cup', aisle: 'Grains' },
        { id: 2, name: 'greek yogurt', amount: 0.5, unit: 'cup', aisle: 'Dairy' },
        { id: 3, name: 'protein powder', amount: 1, unit: 'scoop', aisle: 'Health Foods' },
        { id: 4, name: 'almond milk', amount: 0.5, unit: 'cup', aisle: 'Dairy' },
        { id: 5, name: 'berries', amount: 0.5, unit: 'cup', aisle: 'Produce' },
        { id: 6, name: 'chia seeds', amount: 1, unit: 'tbsp', aisle: 'Health Foods' },
      ],
      steps: [
        { number: 1, step: 'Mix oats, protein powder, and chia seeds in a jar.' },
        { number: 2, step: 'Add greek yogurt and almond milk, stir to combine.' },
        { number: 3, step: 'Cover and refrigerate overnight (at least 4 hours).' },
        { number: 4, step: 'Top with fresh berries before serving.' },
      ],
      source: 'spoonacular',
    },
    {
      id: 5,
      title: 'Spicy Thai Basil Noodles',
      image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800',
      readyInMinutes: 15,
      servings: 2,
      pricePerServing: 3.90,
      calories: 480,
      protein: 22,
      carbs: 68,
      fat: 14,
      fiber: 4,
      cuisines: ['Asian', 'Thai'],
      dishTypes: ['main course'],
      diets: [],
      difficulty: 'Easy',
      ingredients: [
        { id: 1, name: 'rice noodles', amount: 8, unit: 'oz', aisle: 'Pasta/Rice' },
        { id: 2, name: 'ground pork', amount: 0.5, unit: 'lb', aisle: 'Meat/Seafood' },
        { id: 3, name: 'thai basil', amount: 1, unit: 'cup', aisle: 'Produce' },
        { id: 4, name: 'oyster sauce', amount: 2, unit: 'tbsp', aisle: 'International' },
        { id: 5, name: 'fish sauce', amount: 1, unit: 'tbsp', aisle: 'International' },
        { id: 6, name: 'red chili', amount: 2, unit: 'whole', aisle: 'Produce' },
      ],
      steps: [
        { number: 1, step: 'Cook noodles according to package instructions.' },
        { number: 2, step: 'Brown pork in a wok over high heat.' },
        { number: 3, step: 'Add chilies and stir-fry for 1 minute.' },
        { number: 4, step: 'Add sauces and noodles, toss to combine.' },
        { number: 5, step: 'Remove from heat and fold in fresh basil.' },
      ],
      source: 'spoonacular',
    },
  ];
}
