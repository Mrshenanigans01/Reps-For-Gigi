import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ScrollView
} from 'react-native';
import { getCookbooks, createCookbook, addRecipeToCookbook } from '../utils/storage';

const CATEGORIES = ['Meals', 'Snacks', 'Special Occasions', 'Desserts', 'Drinks', 'Custom'];

const CookbookModal = ({ visible, onClose, recipe, onAdded }) => {
  const [cookbooks, setCookbooks] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Custom');

  React.useEffect(() => {
    if (visible) {
      loadCookbooks();
    }
  }, [visible]);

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
      const newCookbook = await createCookbook(newName.trim(), newCategory);
      await addRecipeToCookbook(newCookbook.id, recipe.id);
      Alert.alert('Success', `Created "${newName}" and added recipe!`);
      setNewName('');
      setNewCategory('Custom');
      setShowCreate(false);
      onAdded && onAdded();
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to create cookbook');
    }
  };

  const handleSelectCookbook = async (cookbook) => {
    try {
      await addRecipeToCookbook(cookbook.id, recipe.id);
      Alert.alert('Success', `Added to "${cookbook.name}"!`);
      onAdded && onAdded();
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to add to cookbook');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Add to Cookbook</Text>
          <Text style={styles.recipeName}>{recipe?.name}</Text>

          {!showCreate ? (
            <>
              <ScrollView style={styles.cookbookList}>
                {cookbooks.length === 0 ? (
                  <Text style={styles.emptyText}>No cookbooks yet. Create one!</Text>
                ) : (
                  cookbooks.map((cookbook) => (
                    <TouchableOpacity
                      key={cookbook.id}
                      style={styles.cookbookItem}
                      onPress={() => handleSelectCookbook(cookbook)}
                    >
                      <View>
                        <Text style={styles.cookbookName}>{cookbook.name}</Text>
                        <Text style={styles.cookbookCategory}>{cookbook.category}</Text>
                      </View>
                      <Text style={styles.recipeCount}>
                        {cookbook.recipeIds.length} recipes
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>

              <TouchableOpacity
                style={styles.createNewButton}
                onPress={() => setShowCreate(true)}
              >
                <Text style={styles.createNewText}>+ Create New Cookbook</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.createForm}>
              <Text style={styles.formLabel}>Cookbook Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter cookbook name"
                value={newName}
                onChangeText={setNewName}
              />

              <Text style={styles.formLabel}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.categoryContainer}>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryButton,
                        newCategory === cat && styles.categorySelected
                      ]}
                      onPress={() => setNewCategory(cat)}
                    >
                      <Text style={[
                        styles.categoryText,
                        newCategory === cat && styles.categoryTextSelected
                      ]}>{cat}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.formButtons}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => setShowCreate(false)}
                >
                  <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.createButton}
                  onPress={handleCreateCookbook}
                >
                  <Text style={styles.createButtonText}>Create & Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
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
    maxHeight: '80%',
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
    marginBottom: 20,
  },
  cookbookList: {
    maxHeight: 250,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginVertical: 30,
  },
  cookbookItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#f9f9f9',
    marginBottom: 10,
  },
  cookbookName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  cookbookCategory: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  recipeCount: {
    fontSize: 12,
    color: '#999',
  },
  createNewButton: {
    padding: 15,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderStyle: 'dashed',
    alignItems: 'center',
    marginVertical: 10,
  },
  createNewText: {
    color: '#2196F3',
    fontSize: 16,
    fontWeight: 'bold',
  },
  createForm: {
    marginVertical: 10,
  },
  formLabel: {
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
  categoryContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  categoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
  },
  categorySelected: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  categoryText: {
    color: '#666',
  },
  categoryTextSelected: {
    color: 'white',
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backButton: {
    flex: 1,
    padding: 12,
    marginRight: 10,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  createButton: {
    flex: 1,
    padding: 12,
    marginLeft: 10,
    borderRadius: 10,
    backgroundColor: '#2196F3',
    alignItems: 'center',
  },
  createButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CookbookModal;
