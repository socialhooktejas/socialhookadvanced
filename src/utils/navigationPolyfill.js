/**
 * React Navigation Polyfill
 * 
 * This file provides polyfills for React Navigation functions that might be missing
 * or have changed between versions.
 */

// Ensure the global object exists
const g = typeof global !== 'undefined' ? global : (typeof window !== 'undefined' ? window : {});

// Polyfill for createStackNavigator
if (!g.createStackNavigator) {
  try {
    const stack = require('@react-navigation/stack');
    g.createStackNavigator = stack.createStackNavigator;
    console.log('Polyfilled createStackNavigator');
  } catch (e) {
    console.error('Failed to polyfill createStackNavigator:', e);
    // Provide a fallback implementation
    g.createStackNavigator = () => ({
      Navigator: () => null,
      Screen: () => null,
    });
  }
}

// Polyfill for createBottomTabNavigator
if (!g.createBottomTabNavigator) {
  try {
    const bottomTabs = require('@react-navigation/bottom-tabs');
    g.createBottomTabNavigator = bottomTabs.createBottomTabNavigator;
    console.log('Polyfilled createBottomTabNavigator');
  } catch (e) {
    console.error('Failed to polyfill createBottomTabNavigator:', e);
    // Provide a fallback implementation
    g.createBottomTabNavigator = () => ({
      Navigator: () => null,
      Screen: () => null,
    });
  }
}

// Polyfill for createMaterialTopTabNavigator
if (!g.createMaterialTopTabNavigator) {
  try {
    const materialTopTabs = require('@react-navigation/material-top-tabs');
    g.createMaterialTopTabNavigator = materialTopTabs.createMaterialTopTabNavigator;
    console.log('Polyfilled createMaterialTopTabNavigator');
  } catch (e) {
    console.error('Failed to polyfill createMaterialTopTabNavigator:', e);
    // Provide a fallback implementation
    g.createMaterialTopTabNavigator = () => ({
      Navigator: () => null,
      Screen: () => null,
    });
  }
}

// Export the polyfilled functions
export const createStackNavigator = g.createStackNavigator;
export const createBottomTabNavigator = g.createBottomTabNavigator;
export const createMaterialTopTabNavigator = g.createMaterialTopTabNavigator; 