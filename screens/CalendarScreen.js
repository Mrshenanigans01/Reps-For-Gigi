import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import { getScheduledMeals, getMarkedDates, deleteMeal, getRecipeById } from '../utils/storage';

const MEAL_TYPE_ICONS = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍿'
};

const CalendarScreen = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [markedDates, setMarkedDates] = useState({});
  const [mealsForDate, setMealsForDate] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadMarkedDates();
      loadMealsForDate(selectedDate);
    }, [selectedDate])
  );

  const loadMarkedDates = async () => {
    const marked = await getMarkedDates();
    marked[selectedDate] = {
      ...marked[selectedDate],
      selected: true,
      selectedColor: '#4CAF50'
    };
    setMarkedDates(marked);
  };

  const loadMealsForDate = async (date) => {
    const meals = await getScheduledMeals(date);
    setMealsForDate(meals);
  };

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    loadMealsForDate(day.dateString);
    
    setMarkedDates(prev => {
      const newMarked = { ...prev };
      Object.keys(newMarked).forEach(key => {
        if (newMarked[key].selected) {
          newMarked[key] = { ...newMarked[key], selected: false };
        }
      });
      newMarked[day.dateString] = {
        ...newMarked[day.dateString],
        selected: true,
        selectedColor: '#4CAF50'
      };
      return newMarked;
    });
  };

  const handleDeleteMeal = async (mealId) => {
    Alert.alert(
      'Delete Meal',
      'Are you sure you want to remove this scheduled meal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteMeal(mealId);
            loadMealsForDate(selectedDate);
            loadMarkedDates();
          }
        }
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Meal Calendar</Text>
      
      <Calendar
        onDayPress={handleDayPress}
        markedDates={markedDates}
        theme={{
          todayTextColor: '#4CAF50',
          selectedDayBackgroundColor: '#4CAF50',
          arrowColor: '#4CAF50',
          dotColor: '#4CAF50',
        }}
      />

      <View style={styles.mealsContainer}>
        <Text style={styles.dateHeader}>{formatDate(selectedDate)}</Text>
        
        <ScrollView style={styles.mealsList}>
          {mealsForDate.length === 0 ? (
            <Text style={styles.emptyText}>No meals scheduled for this day</Text>
          ) : (
            mealsForDate.map((meal) => (
              <View key={meal.id} style={styles.mealItem}>
                <View style={styles.mealInfo}>
                  <Text style={styles.mealIcon}>
                    {MEAL_TYPE_ICONS[meal.mealType] || '🍽️'}
                  </Text>
                  <View>
                    <Text style={styles.mealType}>
                      {meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)}
                    </Text>
                    <Text style={styles.recipeName}>{meal.recipeName}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => handleDeleteMeal(meal.id)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteButtonText}>Remove</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>
      </View>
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
    marginBottom: 20,
    color: '#333',
  },
  mealsContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    marginTop: 20,
  },
  dateHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  mealsList: {
    flex: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 30,
    fontSize: 16,
  },
  mealItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginBottom: 10,
  },
  mealInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  mealIcon: {
    fontSize: 30,
    marginRight: 15,
  },
  mealType: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
  },
  recipeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  deleteButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 5,
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 12,
  },
});

export default CalendarScreen;
