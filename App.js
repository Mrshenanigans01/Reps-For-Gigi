import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, StyleSheet } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@expo/vector-icons/MaterialIcons';

import HomeScreen from './screens/HomeScreen';
import CalendarScreen from './screens/CalendarScreen';
import CookbooksScreen from './screens/CookbooksScreen';
import CookbookDetailScreen from './screens/CookbookDetailScreen';
import ShoppingListScreen from './screens/ShoppingListScreen';
import { theme } from './theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ iconName, label, focused, color }) => (
  <View style={styles.tabIconContainer}>
    <View style={[styles.iconWrapper, focused && styles.iconWrapperFocused]}>
      <Icon 
        name={iconName} 
        size={24} 
        color={focused ? theme.colors.primary : color} 
      />
    </View>
    <Text style={[
      styles.tabLabel, 
      { color: focused ? theme.colors.primary : color }
    ]}>
      {label}
    </Text>
  </View>
);

const CookbooksStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CookbooksList" component={CookbooksScreen} />
    <Stack.Screen name="CookbookDetail" component={CookbookDetailScreen} />
  </Stack.Navigator>
);

const App = () => {
  return (
    <PaperProvider theme={{ colors: theme.colors }}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarShowLabel: false,
            tabBarActiveTintColor: theme.colors.primary,
            tabBarInactiveTintColor: theme.colors.textSecondary,
          }}
        >
          <Tab.Screen 
            name="Home" 
            component={HomeScreen}
            options={{
              tabBarIcon: ({ focused, color }) => (
                <TabIcon iconName="home" label="Home" focused={focused} color={color} />
              ),
            }}
          />
          <Tab.Screen 
            name="Calendar" 
            component={CalendarScreen}
            options={{
              tabBarIcon: ({ focused, color }) => (
                <TabIcon iconName="event" label="Calendar" focused={focused} color={color} />
              ),
            }}
          />
          <Tab.Screen 
            name="Cookbooks" 
            component={CookbooksStack}
            options={{
              tabBarIcon: ({ focused, color }) => (
                <TabIcon iconName="menu-book" label="Cookbooks" focused={focused} color={color} />
              ),
            }}
          />
          <Tab.Screen 
            name="Shopping" 
            component={ShoppingListScreen}
            options={{
              tabBarIcon: ({ focused, color }) => (
                <TabIcon iconName="shopping-cart" label="Shopping" focused={focused} color={color} />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    height: 80,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 0,
    ...theme.shadows.md,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  iconWrapperFocused: {
    backgroundColor: theme.colors.primary + '20',
  },
  tabLabel: {
    fontSize: theme.typography.caption.fontSize,
    fontWeight: '500',
  },
});

export default App;
