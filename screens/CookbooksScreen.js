import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getCookbooks, createCookbook, deleteCookbook } from '../utils/storage';

const CATEGORIES = ['Meals', 'Snacks', 'Special Occasions', 'Desserts', 'Drinks', 'Custom'];

const CATEGORY_ICONS = {
  'Meals': '🍽️',
  'Snacks': '🍿',
  'Special Occasions': '🎉',
  'Desserts': '🍰',
  'Drinks': '🥤',
  'Custom': '📖'
};

const CookbooksScreen = ({ navigation }) => {
  const [cookbooks, setCookbooks] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Custom');

  useFocusEffect(
    useCallback(() => {
      loadCookbooks();
    }, [])
  );

  const loadCookbooks = async () => {
    const books = await getCookbooks();
    setCookbooks(books);
  };

  const handleCreateCookbook = async () => {
    if (!newName.trim()) {
      Alert.alert('Error', 'Please enter a cookbook name');
      return;
    }

    try {
      await createCookbook(newName.trim(), newCategory);
      setNewName('');
      setNewCategory('Custom');
      setModalVisible(false);
      loadCookbooks();
      Alert.alert('Success', 'Cookbook created!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create cookbook');
    }
  };

  const handleDeleteCookbook = (cookbook) => {
    Alert.alert(
      'Delete Cookbook',
      `Are you sure you want to delete "${cookbook.name}"? This will not delete the recipes.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteCookbook(cookbook.id);
            loadCookbooks();
          }
        }
      ]
    );
  };

  const groupedCookbooks = cookbooks.reduce((acc, cookbook) => {
    const category = cookbook.category || 'Custom';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(cookbook);
    return acc;
  }, {});

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Cookbooks</Text>
      
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.createButtonText}>+ Create New Cookbook</Text>
      </TouchableOpacity>

      <ScrollView style={styles.cookbooksList}>
        {cookbooks.length === 0 ? (
          <Text style={styles.emptyText}>
            No cookbooks yet. Create one to organize your recipes!
          </Text>
        ) : (
          Object.entries(groupedCookbooks).map(([category, books]) => (
            <View key={category} style={styles.categorySection}>
              <Text style={styles.categoryHeader}>
                {CATEGORY_ICONS[category] || '📖'} {category}
              </Text>
              {books.map((cookbook) => (
                <TouchableOpacity
                  key={cookbook.id}
                  style={styles.cookbookItem}
                  onPress={() => navigation.navigate('CookbookDetail', { 
                    cookbookId: cookbook.id,
                    cookbookName: cookbook.name
                  })}
                  onLongPress={() => handleDeleteCookbook(cookbook)}
                >
                  <View>
                    <Text style={styles.cookbookName}>{cookbook.name}</Text>
                    <Text style={styles.recipeCount}>
                      {cookbook.recipeIds.length} recipe{cookbook.recipeIds.length !== 1 ? 's' : ''}
                    </Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Create Cookbook</Text>
            
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter cookbook name"
              value={newName}
              onChangeText={setNewName}
            />

            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.categoryButtons}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryButton,
                      newCategory === cat && styles.categorySelected
                    ]}
                    onPress={() => setNewCategory(cat)}
                  >
                    <Text style={styles.categoryIcon}>
                      {CATEGORY_ICONS[cat]}
                    </Text>
                    <Text style={[
                      styles.categoryText,
                      newCategory === cat && styles.categoryTextSelected
                    ]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleCreateCookbook}
              >
                <Text style={styles.confirmButtonText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  createButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cookbooksList: {
    flex: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 50,
    fontSize: 16,
    paddingHorizontal: 20,
  },
  categorySection: {
    marginBottom: 20,
  },
  categoryHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 10,
  },
  cookbookItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  cookbookName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  recipeCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: '#ccc',
  },
  modalOverlay: {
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
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
  },
  categoryButtons: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  categoryButton: {
    alignItems: 'center',
    padding: 10,
    marginRight: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    minWidth: 80,
  },
  categorySelected: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3',
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  categoryText: {
    fontSize: 12,
    color: '#666',
  },
  categoryTextSelected: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    padding: 15,
    marginRight: 10,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  confirmButton: {
    flex: 1,
    padding: 15,
    marginLeft: 10,
    borderRadius: 10,
    backgroundColor: '#2196F3',
    alignItems: 'center',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CookbooksScreen;
