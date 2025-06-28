/**
 * Global Navigation Fix
 * 
 * This file patches the global scope to ensure that all React Navigation
 * functions are available globally, which helps fix reference errors.
 */

// Import the required modules
import * as ReactNavigation from '@react-navigation/native';
import * as Stack from '@react-navigation/stack';
import * as BottomTabs from '@react-navigation/bottom-tabs';
import * as MaterialTopTabs from '@react-navigation/material-top-tabs';

// Define the functions that need to be patched
const functionsToPatch = {
  // Stack navigator
  createStackNavigator: Stack.createStackNavigator,
  
  // Tab navigators
  createBottomTabNavigator: BottomTabs.createBottomTabNavigator,
  createMaterialTopTabNavigator: MaterialTopTabs.createMaterialTopTabNavigator,
  
  // Core navigation
  NavigationContainer: ReactNavigation.NavigationContainer,
  useNavigation: ReactNavigation.useNavigation,
  useRoute: ReactNavigation.useRoute,
  useFocusEffect: ReactNavigation.useFocusEffect,
  useIsFocused: ReactNavigation.useIsFocused,
  
  // Actions
  StackActions: ReactNavigation.StackActions,
  TabActions: ReactNavigation.TabActions,
  CommonActions: ReactNavigation.CommonActions,
  DrawerActions: ReactNavigation.DrawerActions,
};

// Apply the patches to the global scope
Object.entries(functionsToPatch).forEach(([name, fn]) => {
  if (typeof global !== 'undefined') {
    // For React Native
    if (!global[name]) {
      global[name] = fn;
      console.log(`[GlobalNavigationFix] Patched global.${name}`);
    }
  } else if (typeof window !== 'undefined') {
    // For web
    if (!window[name]) {
      window[name] = fn;
      console.log(`[GlobalNavigationFix] Patched window.${name}`);
    }
  }
});

// For compatibility with react-navigation v5
if (typeof global !== 'undefined') {
  global.createAppContainer = (Component) => Component;
  global.createSwitchNavigator = Stack.createStackNavigator;
}

// Export everything for direct imports
export default functionsToPatch; 