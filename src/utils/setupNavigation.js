/**
 * Navigation Setup
 * 
 * This file sets up the navigation system and ensures all required components
 * are available globally to prevent reference errors.
 */

import * as React from 'react';
import * as ReactNavigation from '@react-navigation/native';
import * as Stack from '@react-navigation/stack';
import * as BottomTabs from '@react-navigation/bottom-tabs';
import * as MaterialTopTabs from '@react-navigation/material-top-tabs';

// Make all navigation components available globally
if (typeof global !== 'undefined') {
  // Core navigation
  global.NavigationContainer = ReactNavigation.NavigationContainer;
  global.useNavigation = ReactNavigation.useNavigation;
  global.useRoute = ReactNavigation.useRoute;
  global.useFocusEffect = ReactNavigation.useFocusEffect;
  global.useIsFocused = ReactNavigation.useIsFocused;
  
  // Stack navigator
  global.createStackNavigator = Stack.createStackNavigator;
  global.StackActions = ReactNavigation.StackActions;
  
  // Tab navigators
  global.createBottomTabNavigator = BottomTabs.createBottomTabNavigator;
  global.createMaterialTopTabNavigator = MaterialTopTabs.createMaterialTopTabNavigator;
  global.TabActions = ReactNavigation.TabActions;
  
  // Other actions
  global.CommonActions = ReactNavigation.CommonActions;
  global.DrawerActions = ReactNavigation.DrawerActions;
}

// For compatibility with react-navigation v5
global.createAppContainer = (Component) => Component;
global.createSwitchNavigator = Stack.createStackNavigator;

// Export everything for module imports
export {
  // From @react-navigation/native
  ReactNavigation as Navigation,
  
  // Stack navigator
  Stack,
  
  // Tab navigators
  BottomTabs,
  MaterialTopTabs,
}; 