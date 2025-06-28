/**
 * @format
 */

// Import direct patch for createStackNavigator first
import './src/utils/patchCreateStackNavigator';

// Import navigation setup and patches
import './src/utils/globalNavigationFix';
import './src/utils/setupNavigation';
import './src/utils/navigationPolyfill';

import {AppRegistry} from 'react-native';
import App from './App';
// import {name as appName} from './app.json';

// Use the exact name that matches the native package name
AppRegistry.registerComponent('MyNewApp', () => App);
