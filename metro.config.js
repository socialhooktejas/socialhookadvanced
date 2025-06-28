const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  resolver: {
    extraNodeModules: {
      '@react-navigation/native': require.resolve('@react-navigation/native'),
      '@react-navigation/stack': require.resolve('@react-navigation/stack'),
      '@react-navigation/bottom-tabs': require.resolve('@react-navigation/bottom-tabs'),
      '@react-navigation/material-top-tabs': require.resolve('@react-navigation/material-top-tabs'),
      'react-navigation': require.resolve('react-navigation'),
    },
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
