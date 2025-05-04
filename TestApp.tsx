import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RandomVideoChat from './src/screens/RandomVideoChat';

const TestApp = () => {
  return (
    <SafeAreaProvider>
      <RandomVideoChat />
    </SafeAreaProvider>
  );
};

export default TestApp;
