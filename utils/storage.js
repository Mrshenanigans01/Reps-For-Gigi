import AsyncStorage from '@react-native-async-storage/async-storage';

const RECIPES_KEY = 'savedRecipes';
const MEALS_KEY = 'scheduledMeals';
const COOKBOOKS_KEY = 'cookbooks';

// Recipe Functions
export const getSavedRecipes = async () => {
  try {
    const recipes = await AsyncStorage.getItem(RECIPES_KEY);
    return recipes ? JSON.parse(recipes) : [];
  } catch (error) {
    console.error('Error loading recipes:', error);
    return [];
  }
};

export const saveRecipe = async (recipe) => {
  try {
    const recipes = await getSavedRecipes();
    const newRecipe = { ...recipe, id: recipe.id || Date.now().toString() };
    const updatedRecipes = [...recipes, newRecipe];
    await AsyncStorage.setItem(RECIPES_KEY, JSON.stringify(updatedRecipes));
    return newRecipe;
  } catch (error) {
    console.error('Error saving recipe:', error);
    throw error;
  }
};

export const deleteRecipe = async (recipeId) => {
  try {
    const recipes = await getSavedRecipes();
    const updatedRecipes = recipes.filter(r => r.id !== recipeId);
    await AsyncStorage.setItem(RECIPES_KEY, JSON.stringify(updatedRecipes));
  } catch (error) {
    console.error('Error deleting recipe:', error);
    throw error;
  }
};

export const getRecipeById = async (recipeId) => {
  const recipes = await getSavedRecipes();
  return recipes.find(r => r.id === recipeId);
};

// Scheduled Meals Functions
export const getScheduledMeals = async (date = null) => {
  try {
    const meals = await AsyncStorage.getItem(MEALS_KEY);
    const allMeals = meals ? JSON.parse(meals) : [];
    if (date) {
      return allMeals.filter(m => m.date === date);
    }
    return allMeals;
  } catch (error) {
    console.error('Error loading meals:', error);
    return [];
  }
};

export const scheduleMeal = async (meal) => {
  try {
    const meals = await getScheduledMeals();
    const newMeal = {
      ...meal,
      id: Date.now().toString()
    };
    const updatedMeals = [...meals, newMeal];
    await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(updatedMeals));
    return newMeal;
  } catch (error) {
    console.error('Error scheduling meal:', error);
    throw error;
  }
};

export const deleteMeal = async (mealId) => {
  try {
    const meals = await getScheduledMeals();
    const updatedMeals = meals.filter(m => m.id !== mealId);
    await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(updatedMeals));
  } catch (error) {
    console.error('Error deleting meal:', error);
    throw error;
  }
};

export const getMarkedDates = async () => {
  try {
    const meals = await getScheduledMeals();
    const marked = {};
    meals.forEach(meal => {
      if (!marked[meal.date]) {
        marked[meal.date] = { marked: true, dotColor: '#4CAF50' };
      }
    });
    return marked;
  } catch (error) {
    console.error('Error getting marked dates:', error);
    return {};
  }
};

// Cookbook Functions
export const getCookbooks = async () => {
  try {
    const cookbooks = await AsyncStorage.getItem(COOKBOOKS_KEY);
    return cookbooks ? JSON.parse(cookbooks) : [];
  } catch (error) {
    console.error('Error loading cookbooks:', error);
    return [];
  }
};

export const createCookbook = async (name, category = 'Custom') => {
  try {
    const cookbooks = await getCookbooks();
    const newCookbook = {
      id: Date.now().toString(),
      name,
      category,
      recipeIds: [],
      createdAt: Date.now()
    };
    const updatedCookbooks = [...cookbooks, newCookbook];
    await AsyncStorage.setItem(COOKBOOKS_KEY, JSON.stringify(updatedCookbooks));
    return newCookbook;
  } catch (error) {
    console.error('Error creating cookbook:', error);
    throw error;
  }
};

export const deleteCookbook = async (cookbookId) => {
  try {
    const cookbooks = await getCookbooks();
    const updatedCookbooks = cookbooks.filter(c => c.id !== cookbookId);
    await AsyncStorage.setItem(COOKBOOKS_KEY, JSON.stringify(updatedCookbooks));
  } catch (error) {
    console.error('Error deleting cookbook:', error);
    throw error;
  }
};

export const addRecipeToCookbook = async (cookbookId, recipeId) => {
  try {
    const cookbooks = await getCookbooks();
    const updatedCookbooks = cookbooks.map(cookbook => {
      if (cookbook.id === cookbookId) {
        if (!cookbook.recipeIds.includes(recipeId)) {
          return { ...cookbook, recipeIds: [...cookbook.recipeIds, recipeId] };
        }
      }
      return cookbook;
    });
    await AsyncStorage.setItem(COOKBOOKS_KEY, JSON.stringify(updatedCookbooks));
  } catch (error) {
    console.error('Error adding recipe to cookbook:', error);
    throw error;
  }
};

export const removeRecipeFromCookbook = async (cookbookId, recipeId) => {
  try {
    const cookbooks = await getCookbooks();
    const updatedCookbooks = cookbooks.map(cookbook => {
      if (cookbook.id === cookbookId) {
        return { ...cookbook, recipeIds: cookbook.recipeIds.filter(id => id !== recipeId) };
      }
      return cookbook;
    });
    await AsyncStorage.setItem(COOKBOOKS_KEY, JSON.stringify(updatedCookbooks));
  } catch (error) {
    console.error('Error removing recipe from cookbook:', error);
    throw error;
  }
};

export const getCookbookById = async (cookbookId) => {
  const cookbooks = await getCookbooks();
  return cookbooks.find(c => c.id === cookbookId);
};
