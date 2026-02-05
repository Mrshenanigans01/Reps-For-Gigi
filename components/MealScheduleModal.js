import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { scheduleMeal } from '../utils/storage';

const MEAL_TYPES = [
  { id: 'breakfast', label: 'Breakfast', icon: '🌅' },
  { id: 'lunch', label: 'Lunch', icon: '☀️' },
  { id: 'dinner', label: 'Dinner', icon: '🌙' },
  { id: 'snack', label: 'Snack', icon: '🍿' }
];

const MealScheduleModal = ({ visible, onClose, recipe, onScheduled }) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedMealType, setSelectedMealType] = useState('');

  const handleSchedule = async () => {
    if (!selectedDate) {
      Alert.alert('Error', 'Please select a date');
      return;
    }
    if (!selectedMealType) {
      Alert.alert('Error', 'Please select a meal type');
      return;
    }

    try {
      await scheduleMeal({
        date: selectedDate,
        mealType: selectedMealType,
        recipeId: recipe.id,
        recipeName: recipe.name
      });
      Alert.alert('Success', recipe.name + ' scheduled for ' + selectedMealType + ' on ' + selectedDate);
      setSelectedDate('');
      setSelectedMealType('');
      onScheduled && onScheduled();
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule meal');
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Schedule Meal</Text>
          <Text style={styles.recipeName}>{recipe?.name}</Text>
          
          <Calendar
            onDayPress={(day) => setSelectedDate(day.dateString)}
            markedDates={{
              [selectedDate]: { selected: true, selectedColor: '#4CAF50' }
            }}
            minDate={today}
            theme={{
              todayTextColor: '#4CAF50',
              selectedDayBackgroundColor: '#4CAF50',
              arrowColor: '#4CAF50',
            }}
          />

          <Text style={styles.sectionTitle}>Select Meal Type</Text>
          <View style={styles.mealTypesContainer}>
            {MEAL_TYPES.map((meal) => (
              <TouchableOpacity
                key={meal.id}
                style={[
                  styles.mealTypeButton,
                  selectedMealType === meal.id && styles.mealTypeSelected
                ]}
                onPress={() => setSelectedMealType(meal.id)}
              >
                <Text style={styles.mealTypeIcon}>{meal.icon}</Text>
                <Text style={[
                  styles.mealTypeLabel,
                  selectedMealType === meal.id && styles.mealTypeLabelSelected
                ]}>{meal.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.scheduleButton} onPress={handleSchedule}>
              <Text style={styles.scheduleButtonText}>Schedule</Text>
            </TouchableOpacity>
          </View>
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
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
    color: '#333',
  },
  mealTypesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  mealTypeButton: {
    flex: 1,
    alignItems: 'center',
    padding: 10,
    marginHorizontal: 5,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
  },
  mealTypeSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#e8f5e9',
  },
  mealTypeIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  mealTypeLabel: {
    fontSize: 12,
    color: '#666',
  },
  mealTypeLabelSelected: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  buttonContainer: {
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
  scheduleButton: {
    flex: 1,
    padding: 15,
    marginLeft: 10,
    borderRadius: 10,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
  },
  scheduleButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MealScheduleModal;
