import { LinearGradient } from "expo-linear-gradient";
import Icon from "@expo/vector-icons/MaterialIcons";
import { theme } from "../theme";
import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Alert, 
  ActivityIndicator 
} from 'react-native';
import * as Linking from 'expo-linking';
import { getSavedRecipes, saveRecipe, deleteRecipe } from '../utils/storage';
import MealScheduleModal from '../components/MealScheduleModal';
import CookbookModal from '../components/CookbookModal';
import ShoppingListModal from '../components/ShoppingListModal';

const HomeScreen = ({ navigation }) => {
  const [url, setUrl] = useState('');
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [cookbookModalVisible, setCookbookModalVisible] = useState(false);
  const [shoppingModalVisible, setShoppingModalVisible] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  useEffect(() => {
    loadSavedRecipes();
    handleIncomingURL();
  }, []);

  const loadSavedRecipes = async () => {
    const recipes = await getSavedRecipes();
    setSavedRecipes(recipes);
  };

  const handleIncomingURL = () => {
    const subscription = Linking.addEventListener('url', (event) => {
      if (event.url) {
        setUrl(event.url);
        extractRecipe(event.url);
      }
    });

    Linking.getInitialURL().then((initialUrl) => {
      if (initialUrl) {
        setUrl(initialUrl);
        extractRecipe(initialUrl);
      }
    });

    return () => subscription?.remove?.();
  };

  const extractRecipe = async (inputUrl) => {
    if (!inputUrl) {
      Alert.alert('Error', 'Please enter a URL');
      return;
    }

    setLoading(true);
    
    try {
      const proxyUrl = 'https://api.allorigins.win/get?url=' + encodeURIComponent(inputUrl);
      const response = await fetch(proxyUrl);
      const data = await response.json();
      const html = data.contents;

      const extractedRecipe = parseRecipeFromHTML(html, inputUrl);
      
      if (extractedRecipe) {
        setRecipe(extractedRecipe);
      } else {
        Alert.alert('No Recipe Found', 'Could not extract recipe data from this URL.');
      }
    } catch (error) {
      console.error('Error extracting recipe:', error);
      Alert.alert('Error', 'Failed to extract recipe. Please check the URL.');
    } finally {
      setLoading(false);
    }
  };

  const parseRecipeFromHTML = (html, sourceUrl) => {
    try {
      const jsonLdRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>(.*?)<\/script>/gis;
      let match;
      
      while ((match = jsonLdRegex.exec(html)) !== null) {
        try {
          const data = JSON.parse(match[1]);
          const recipe = findRecipeInStructuredData(data);
          if (recipe) return recipe;
        } catch (e) {
          continue;
        }
      }

      return parseRecipeFromMetaTags(html, sourceUrl);
    } catch (error) {
      console.error('Error parsing recipe:', error);
      return null;
    }
  };

  const findRecipeInStructuredData = (data) => {
    if (Array.isArray(data)) {
      for (const item of data) {
        const recipe = findRecipeInStructuredData(item);
        if (recipe) return recipe;
      }
      return null;
    }

    if (data['@type'] === 'Recipe' || (Array.isArray(data['@type']) && data['@type'].includes('Recipe'))) {
      return {
        name: data.name || 'Unknown Recipe',
        description: data.description || '',
        ingredients: extractIngredients(data.recipeIngredient || []),
        instructions: extractInstructions(data.recipeInstruction || []),
        prepTime: data.prepTime || '',
        cookTime: data.cookTime || '',
        totalTime: data.totalTime || '',
        servings: data.recipeYield || '',
        image: data.image?.[0]?.url || data.image?.url || data.image || '',
        source: url
      };
    }

    for (const key in data) {
      if (typeof data[key] === 'object' && data[key] !== null) {
        const recipe = findRecipeInStructuredData(data[key]);
        if (recipe) return recipe;
      }
    }

    return null;
  };

  const extractIngredients = (ingredients) => {
    if (!Array.isArray(ingredients)) return [];
    return ingredients.map(ingredient => {
      if (typeof ingredient === 'string') return ingredient;
      if (ingredient.text) return ingredient.text;
      if (ingredient.name) return ingredient.name;
      return JSON.stringify(ingredient);
    });
  };

  const extractInstructions = (instructions) => {
    if (!Array.isArray(instructions)) return [];
    return instructions.map(instruction => {
      if (typeof instruction === 'string') return instruction;
      if (instruction.text) return instruction.text;
      if (instruction.name) return instruction.name;
      return JSON.stringify(instruction);
    });
  };

  const parseRecipeFromMetaTags = (html, sourceUrl) => {
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : 'Recipe from ' + sourceUrl;

    return {
      name: title,
      description: 'Recipe shared from social media',
      ingredients: ['Ingredients not automatically detected - check original post'],
      instructions: ['Instructions not automatically detected - check original post'],
      prepTime: '',
      cookTime: '',
      totalTime: '',
      servings: '',
      image: '',
      source: sourceUrl
    };
  };

  const handleSaveRecipe = async () => {
    if (!recipe) return;

    try {
      const newRecipe = await saveRecipe(recipe);
      setSavedRecipes([...savedRecipes, newRecipe]);
      Alert.alert('Success', 'Recipe saved!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save recipe');
    }
  };

  const handleDeleteRecipe = async (recipeId) => {
    try {
      await deleteRecipe(recipeId);
      setSavedRecipes(savedRecipes.filter(r => r.id !== recipeId));
    } catch (error) {
      Alert.alert('Error', 'Failed to delete recipe');
    }
  };

  const openScheduleModal = (recipe) => {
    setSelectedRecipe(recipe);
    setScheduleModalVisible(true);
  };

  const openCookbookModal = (recipe) => {
    setSelectedRecipe(recipe);
    setCookbookModalVisible(true);
  };

  const openShoppingModal = (recipe) => {
    setSelectedRecipe(recipe);
    setShoppingModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reps For Gigi</Text>
      <Text style={styles.subtitle}>Extract recipes from Instagram, TikTok, Facebook, Pinterest Extract recipes from Instagram, TikTok, Facebook, Pinterest Share recipes from Instagram, TikTok & Facebook Tasty Tasty</Text>
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.urlInput}
          placeholder="Paste recipe URL from YouTube, Instagram, TikTok, Facebook, Pinterest or Tasty"
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity 
          style={styles.extractButton} 
          onPress={() => extractRecipe(url)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Extract Recipe</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {recipe && (
          <View style={styles.recipeCard}>
            <Text style={styles.recipeName}>{recipe.name}</Text>
            {recipe.description ? (
              <Text style={styles.recipeDescription}>{recipe.description}</Text>
            ) : null}
            
            <View style={styles.recipeSection}>
              <Text style={styles.sectionTitle}>Ingredients:</Text>
              {recipe.ingredients.map((ingredient, index) => (
                <Text key={index} style={styles.listItem}>• {ingredient}</Text>
              ))}
            </View>

            <View style={styles.recipeSection}>
              <Text style={styles.sectionTitle}>Instructions:</Text>
              {recipe.instructions.map((instruction, index) => (
                <Text key={index} style={styles.listItem}>{index + 1}. {instruction}</Text>
              ))}
            </View>

            {(recipe.prepTime || recipe.cookTime || recipe.servings) && (
              <View style={styles.recipeSection}>
                <Text style={styles.sectionTitle}>Details:</Text>
                {recipe.prepTime && <Text style={styles.listItem}>Prep Time: {recipe.prepTime}</Text>}
                {recipe.cookTime && <Text style={styles.listItem}>Cook Time: {recipe.cookTime}</Text>}
                {recipe.servings && <Text style={styles.listItem}>Servings: {recipe.servings}</Text>}
              </View>
            )}

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveRecipe}>
              <Text style={styles.buttonText}>Save Recipe</Text>
            </TouchableOpacity>
          </View>
        )}

        {savedRecipes.length > 0 && (
          <View style={styles.savedRecipesSection}>
            <Text style={styles.sectionTitle}>Saved Recipes:</Text>
            {savedRecipes.map((savedRecipe) => (
              <View key={savedRecipe.id} style={styles.savedRecipeItem}>
                <Text style={styles.savedRecipeName}>{savedRecipe.name}</Text>
                <View style={styles.recipeActions}>
                  <TouchableOpacity 
                    onPress={() => openScheduleModal(savedRecipe)}
                    style={styles.actionButton}
                  >
                    <Text style={styles.actionText}>📅</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={() => openCookbookModal(savedRecipe)}
                    style={styles.actionButton}
                  >
                    <Text style={styles.actionText}>📚</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={() => openShoppingModal(savedRecipe)}
                    style={styles.actionButton}
                  >
                    <Text style={styles.actionText}>🛒</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={() => handleDeleteRecipe(savedRecipe.id)}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <MealScheduleModal
        visible={scheduleModalVisible}
        onClose={() => setScheduleModalVisible(false)}
        recipe={selectedRecipe}
        onScheduled={loadSavedRecipes}
      />

      <CookbookModal
        visible={cookbookModalVisible}
        onClose={() => setCookbookModalVisible(false)}
        recipe={selectedRecipe}
        onAdded={loadSavedRecipes}
      />

      <ShoppingListModal
        visible={shoppingModalVisible}
        onClose={() => setShoppingModalVisible(false)}
        recipe={selectedRecipe}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'theme.colors.background',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: 'theme.colors.text',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: 'theme.colors.textSecondary',
  },
  inputContainer: {
    marginBottom: 20,
  },
  urlInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: 'white',
    marginBottom: 10,
  },
  extractButton: {
    backgroundColor: 'theme.colors.primary',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: 'theme.colors.secondary',
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 15,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  recipeCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recipeName: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'theme.colors.text',
  },
  recipeDescription: {
    fontSize: 16,
    color: 'theme.colors.textSecondary',
    marginBottom: 15,
    lineHeight: 22,
  },
  recipeSection: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: 'theme.colors.text',
  },
  listItem: {
    fontSize: 16,
    marginBottom: 5,
    lineHeight: 22,
    color: 'theme.colors.text',
  },
  savedRecipesSection: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
  },
  savedRecipeItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  savedRecipeName: {
    fontSize: 16,
    color: 'theme.colors.text',
    marginBottom: 8,
  },
  recipeActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginRight: 10,
  },
  actionText: {
    fontSize: 20,
  },
  deleteButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 5,
    marginLeft: 'auto',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
  },
});

export default HomeScreen;
