/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import { CallManagerProvider } from './src/services/CallManager';
import AdMobProvider from './src/services/AdMobProvider';

const App = () => {
  return (
    <AdMobProvider>
    <CallManagerProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar barStyle="light-content" />
        <AppNavigator />
      </GestureHandlerRootView>
    </CallManagerProvider>
    </AdMobProvider>
  );
};

export default App;
