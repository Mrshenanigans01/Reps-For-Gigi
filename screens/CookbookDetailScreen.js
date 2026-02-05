import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getCookbookById, getSavedRecipes, removeRecipeFromCookbook } from '../utils/storage';

const CookbookDetailScreen = ({ route, navigation }) => {
  const { cookbookId, cookbookName } = route.params;
  const [cookbook, setCookbook] = useState(null);
  const [recipes, setRecipes] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadCookbookData();
    }, [cookbookId])
  );

  const loadCookbookData = async () => {
    const book = await getCookbookById(cookbookId);
    setCookbook(book);

    if (book && book.recipeIds.length > 0) {
      const allRecipes = await getSavedRecipes();
      const cookbookRecipes = allRecipes.filter(r => book.recipeIds.includes(r.id));
      setRecipes(cookbookRecipes);
    } else {
      setRecipes([]);
    }
  };

  const handleRemoveRecipe = (recipe) => {
    Alert.alert(
      'Remove Recipe',
      `Remove "${recipe.name}" from this cookbook?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await removeRecipeFromCookbook(cookbookId, recipe.id);
            loadCookbookData();
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{cookbookName}</Text>
      </View>

      <ScrollView style={styles.recipesList}>
        {recipes.length === 0 ? (
          <Text style={styles.emptyText}>
            No recipes in this cookbook yet. Add recipes from the Home screen!
          </Text>
        ) : (
          recipes.map((recipe) => (
            <View key={recipe.id} style={styles.recipeCard}>
              <Text style={styles.recipeName}>{recipe.name}</Text>
              {recipe.description ? (
                <Text style={styles.recipeDescription} numberOfLines={2}>
                  {recipe.description}
                </Text>
              ) : null}

              <View style={styles.recipeDetails}>
                {recipe.servings && (
                  <Text style={styles.detailText}>Serves: {recipe.servings}</Text>
                )}
                {recipe.totalTime && (
                  <Text style={styles.detailText}>Time: {recipe.totalTime}</Text>
                )}
              </View>

              <View style={styles.ingredientsPreview}>
                <Text style={styles.previewTitle}>Ingredients:</Text>
                {recipe.ingredients.slice(0, 3).map((ing, idx) => (
                  <Text key={idx} style={styles.ingredientText}>• {ing}</Text>
                ))}
                {recipe.ingredients.length > 3 && (
                  <Text style={styles.moreText}>
                    +{recipe.ingredients.length - 3} more...
                  </Text>
                )}
              </View>

              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemoveRecipe(recipe)}
              >
                <Text style={styles.removeButtonText}>Remove from Cookbook</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  backButton: {
    marginBottom: 10,
  },
  backText: {
    fontSize: 18,
    color: '#2196F3',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  recipesList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 50,
    fontSize: 16,
    paddingHorizontal: 20,
  },
  recipeCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  recipeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  recipeDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  recipeDetails: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  detailText: {
    fontSize: 12,
    color: '#999',
    marginRight: 15,
  },
  ingredientsPreview: {
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  ingredientText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  moreText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 3,
  },
  removeButton: {
    backgroundColor: '#ffebee',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#f44336',
    fontSize: 14,
  },
});

export default CookbookDetailScreen;
