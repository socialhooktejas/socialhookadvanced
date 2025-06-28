/**
 * Navigation Fix
 * 
 * This file provides direct exports of navigation functions to fix reference errors
 */

import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';

// Export directly to global scope
global.createStackNavigator = createStackNavigator;
global.createBottomTabNavigator = createBottomTabNavigator;
global.createMaterialTopTabNavigator = createMaterialTopTabNavigator;

export {
  createStackNavigator,
  createBottomTabNavigator,
  createMaterialTopTabNavigator
}; 