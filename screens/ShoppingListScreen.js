import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
  Linking
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

const SHOPPING_LIST_KEY = 'shoppingList';

const ShoppingListScreen = () => {
  const [shoppingList, setShoppingList] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadShoppingList();
    }, [])
  );

  const loadShoppingList = async () => {
    try {
      const list = await AsyncStorage.getItem(SHOPPING_LIST_KEY);
      setShoppingList(list ? JSON.parse(list) : []);
    } catch (error) {
      console.error('Error loading shopping list:', error);
    }
  };

  const toggleItem = async (itemId) => {
    const updatedList = shoppingList.map(item => 
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    setShoppingList(updatedList);
    await AsyncStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(updatedList));
  };

  const deleteItem = async (itemId) => {
    const updatedList = shoppingList.filter(item => item.id !== itemId);
    setShoppingList(updatedList);
    await AsyncStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(updatedList));
  };

  const clearChecked = async () => {
    const updatedList = shoppingList.filter(item => !item.checked);
    setShoppingList(updatedList);
    await AsyncStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(updatedList));
  };

  const clearAll = async () => {
    Alert.alert(
      'Clear All',
      'Remove all items from shopping list?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setShoppingList([]);
            await AsyncStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify([]));
          }
        }
      ]
    );
  };

  const shareList = async () => {
    const uncheckedItems = shoppingList
      .filter(item => !item.checked)
      .map(item => item.ingredient)
      .join('\n• ');
    
    if (!uncheckedItems) {
      Alert.alert('Empty List', 'No items to share');
      return;
    }

    try {
      await Share.share({
        message: 'Shopping List:\n\n• ' + uncheckedItems,
        title: 'Shopping List'
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share list');
    }
  };

  const orderFromWholeFoods = () => {
    const items = shoppingList
      .filter(item => !item.checked)
      .map(item => item.ingredient)
      .join(', ')
      .substring(0, 100);
    
    Alert.alert(
      'Order Groceries',
      'Where would you like to order?',
      [
        {
          text: 'Whole Foods',
          onPress: () => {
            Linking.openURL('wholefoods://').catch(() => {
              Linking.openURL('https://www.wholefoodsmarket.com/');
            });
          }
        },
        {
          text: 'Amazon Fresh',
          onPress: () => {
            Linking.openURL('https://www.amazon.com/alm/storefront?almBrandId=QW1hem9uIEZyZXNo');
          }
        },
        {
          text: 'Instacart',
          onPress: () => {
            Linking.openURL('https://www.instacart.com/');
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const groupedItems = shoppingList.reduce((acc, item) => {
    const recipe = item.recipeName || 'Other';
    if (!acc[recipe]) {
      acc[recipe] = [];
    }
    acc[recipe].push(item);
    return acc;
  }, {});

  const checkedCount = shoppingList.filter(item => item.checked).length;
  const totalCount = shoppingList.length;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shopping List</Text>
      
      {shoppingList.length > 0 && (
        <View style={styles.statsBar}>
          <Text style={styles.statsText}>
            {checkedCount}/{totalCount} items checked
          </Text>
          <View style={styles.actionButtons}>
            {checkedCount > 0 && (
              <TouchableOpacity style={styles.clearButton} onPress={clearChecked}>
                <Text style={styles.clearButtonText}>Clear Checked</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      <ScrollView style={styles.listContainer}>
        {shoppingList.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🛒</Text>
            <Text style={styles.emptyText}>Your shopping list is empty</Text>
            <Text style={styles.emptySubtext}>
              Add ingredients from your saved recipes!
            </Text>
          </View>
        ) : (
          Object.entries(groupedItems).map(([recipeName, items]) => (
            <View key={recipeName} style={styles.recipeGroup}>
              <Text style={styles.recipeHeader}>{recipeName}</Text>
              {items.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.itemRow, item.checked && styles.itemChecked]}
                  onPress={() => toggleItem(item.id)}
                  onLongPress={() => deleteItem(item.id)}
                >
                  <View style={[styles.checkbox, item.checked && styles.checkboxChecked]}>
                    {item.checked && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={[styles.itemText, item.checked && styles.itemTextChecked]}>
                    {item.ingredient}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}
      </ScrollView>

      {shoppingList.length > 0 && (
        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.shareButton} onPress={shareList}>
            <Text style={styles.shareButtonText}>📤 Share List</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.orderButton} onPress={orderFromWholeFoods}>
            <Text style={styles.orderButtonText}>🛒 Order Now</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
    color: '#333',
    paddingHorizontal: 20,
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  statsText: {
    fontSize: 14,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  clearButton: {
    backgroundColor: '#ffebee',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  clearButtonText: {
    color: '#f44336',
    fontSize: 12,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  recipeGroup: {
    marginBottom: 20,
  },
  recipeHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 6,
  },
  itemChecked: {
    backgroundColor: '#f9f9f9',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    marginRight: 12,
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
  itemText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  itemTextChecked: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  bottomActions: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  shareButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 10,
  },
  shareButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: 'bold',
  },
  orderButton: {
    flex: 1,
    backgroundColor: '#00674b',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginLeft: 10,
  },
  orderButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ShoppingListScreen;
