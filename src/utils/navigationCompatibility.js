/**
 * Navigation Compatibility Layer
 * 
 * This file provides compatibility for any code that might be importing from 'react-navigation'
 * by re-exporting the necessary components from the @react-navigation/* packages.
 */

// Direct export for createStackNavigator to fix the reference error
import { createStackNavigator as _createStackNavigator } from '@react-navigation/stack';
export const createStackNavigator = _createStackNavigator;

// Re-export from @react-navigation/native
export {
  NavigationContainer,
  useNavigation,
  useRoute,
  useFocusEffect,
  useIsFocused,
  NavigationContext,
  NavigationRouteContext,
  CommonActions,
  StackActions,
  DrawerActions,
  TabActions,
  RouteProp,
  ParamListBase,
  Route,
  NavigationState,
  PartialState,
  InitialState,
} from '@react-navigation/native';

// Re-export from @react-navigation/stack
export {
  TransitionPresets,
  HeaderStyleInterpolators,
  CardStyleInterpolators,
  StackNavigationProp,
} from '@react-navigation/stack';

// Re-export from @react-navigation/bottom-tabs
export {
  createBottomTabNavigator,
  BottomTabNavigationProp,
} from '@react-navigation/bottom-tabs';

// Re-export from @react-navigation/material-top-tabs
export {
  createMaterialTopTabNavigator,
  MaterialTopTabNavigationProp,
} from '@react-navigation/material-top-tabs';

// Add any other exports that might be needed 

// For backward compatibility with react-navigation v5
export const createAppContainer = (Component) => Component;
export const createSwitchNavigator = createStackNavigator; 