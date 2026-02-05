import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Share,
  Linking
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SHOPPING_LIST_KEY = 'shoppingList';

const ShoppingListModal = ({ visible, onClose, recipe }) => {
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);

  useEffect(() => {
    if (visible && recipe) {
      setSelectedIngredients(recipe.ingredients.map((_, idx) => idx));
      loadShoppingList();
    }
  }, [visible, recipe]);

  const loadShoppingList = async () => {
    try {
      const list = await AsyncStorage.getItem(SHOPPING_LIST_KEY);
      setShoppingList(list ? JSON.parse(list) : []);
    } catch (error) {
      console.error('Error loading shopping list:', error);
    }
  };

  const toggleIngredient = (index) => {
    setSelectedIngredients(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      }
      return [...prev, index];
    });
  };

  const addToShoppingList = async () => {
    try {
      const newItems = selectedIngredients.map(idx => ({
        id: Date.now() + '_' + idx,
        ingredient: recipe.ingredients[idx],
        recipeName: recipe.name,
        checked: false
      }));

      const updatedList = [...shoppingList, ...newItems];
      await AsyncStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(updatedList));
      setShoppingList(updatedList);
      Alert.alert('Success', `Added ${newItems.length} items to shopping list!`);
    } catch (error) {
      Alert.alert('Error', 'Failed to add items to shopping list');
    }
  };

  const shareShoppingList = async () => {
    const selectedItems = selectedIngredients
      .map(idx => recipe.ingredients[idx])
      .join('\n• ');
    
    const message = `Shopping List for ${recipe.name}:\n\n• ${selectedItems}`;

    try {
      await Share.share({
        message: message,
        title: `Shopping List - ${recipe.name}`
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share shopping list');
    }
  };

  const openWholeFoods = () => {
    const searchQuery = selectedIngredients
      .map(idx => recipe.ingredients[idx])
      .join(', ')
      .substring(0, 100);
    
    Alert.alert(
      'Whole Foods Integration',
      'This feature requires an Amazon/Whole Foods developer account for direct cart integration.\n\nWould you like to:',
      [
        {
          text: 'Open Whole Foods App',
          onPress: () => {
            Linking.openURL('wholefoods://').catch(() => {
              Linking.openURL('https://www.wholefoodsmarket.com/').catch(() => {
                Alert.alert('Error', 'Could not open Whole Foods');
              });
            });
          }
        },
        {
          text: 'Open Amazon Fresh',
          onPress: () => {
            Linking.openURL('https://www.amazon.com/alm/storefront?almBrandId=QW1hem9uIEZyZXNo').catch(() => {
              Alert.alert('Error', 'Could not open Amazon Fresh');
            });
          }
        },
        {
          text: 'Copy List & Search',
          onPress: async () => {
            const listText = selectedIngredients
              .map(idx => recipe.ingredients[idx])
              .join('\n');
            await Share.share({ message: listText });
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const openInstacart = () => {
    const searchQuery = encodeURIComponent(
      selectedIngredients.map(idx => recipe.ingredients[idx]).join(', ').substring(0, 50)
    );
    
    Linking.openURL(`https://www.instacart.com/store/search/${searchQuery}`).catch(() => {
      Alert.alert('Error', 'Could not open Instacart');
    });
  };

  if (!recipe) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Shopping List</Text>
          <Text style={styles.recipeName}>{recipe.name}</Text>

          <Text style={styles.sectionTitle}>Select Ingredients:</Text>
          <ScrollView style={styles.ingredientsList}>
            {recipe.ingredients.map((ingredient, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.ingredientItem,
                  selectedIngredients.includes(index) && styles.ingredientSelected
                ]}
                onPress={() => toggleIngredient(index)}
              >
                <View style={[
                  styles.checkbox,
                  selectedIngredients.includes(index) && styles.checkboxChecked
                ]}>
                  {selectedIngredients.includes(index) && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </View>
                <Text style={styles.ingredientText}>{ingredient}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={addToShoppingList}>
              <Text style={styles.actionIcon}>📝</Text>
              <Text style={styles.actionLabel}>Save to List</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={shareShoppingList}>
              <Text style={styles.actionIcon}>📤</Text>
              <Text style={styles.actionLabel}>Share List</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.orderTitle}>Order Groceries:</Text>
          <View style={styles.orderButtons}>
            <TouchableOpacity 
              style={[styles.orderButton, styles.wholeFoodsButton]} 
              onPress={openWholeFoods}
            >
              <Text style={styles.orderButtonText}>🥬 Whole Foods</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.orderButton, styles.instacartButton]} 
              onPress={openInstacart}
            >
              <Text style={styles.orderButtonText}>🥕 Instacart</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxHeight: '85%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: '#333',
  },
  recipeName: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  ingredientsList: {
    maxHeight: 200,
    marginBottom: 15,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    marginBottom: 5,
    backgroundColor: '#f9f9f9',
  },
  ingredientSelected: {
    backgroundColor: '#e8f5e9',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#ddd',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  ingredientText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  actionButton: {
    alignItems: 'center',
    padding: 10,
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 5,
  },
  actionLabel: {
    fontSize: 12,
    color: '#666',
  },
  orderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  orderButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  orderButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  wholeFoodsButton: {
    backgroundColor: '#00674b',
  },
  instacartButton: {
    backgroundColor: '#ff7a00',
  },
  orderButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ShoppingListModal;
