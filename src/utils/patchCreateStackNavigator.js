/**
 * Direct Patch for createStackNavigator
 */

import { createStackNavigator as createStackNav } from '@react-navigation/stack';

// Directly export the function
export const createStackNavigator = createStackNav;

// Patch the global scope
if (typeof global !== 'undefined') {
  global.createStackNavigator = createStackNav;
  console.log('[PATCH] Successfully patched global.createStackNavigator');
} else if (typeof window !== 'undefined') {
  window.createStackNavigator = createStackNav;
  console.log('[PATCH] Successfully patched window.createStackNavigator');
}

// Export as default for direct imports
export default createStackNav; 