/**
 * Feature Flag System
 * 
 * This module manages feature flags for the browser component.
 * It allows enabling/disabling features based on user preferences
 * or app configuration.
 */

import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Feature flag keys
export const FEATURES = {
  SEARCH_ENGINE_MANAGER: 'browser.searchEngineManager',
  TAB_MANAGEMENT: 'browser.tabManagement',
  VPN_INTEGRATION: 'browser.vpnIntegration',
  TORRENT_SUPPORT: 'browser.torrentSupport',
  VIDEO_DOWNLOADER: 'browser.videoDownloader',
  AI_ASSISTANT: 'browser.aiAssistant',
  SECURITY_DASHBOARD: 'browser.securityDashboard',
  ADBLOCK: 'browser.adblock',
  INCOGNITO_MODE: 'browser.incognitoMode',
  DOWNLOAD_MANAGER: 'browser.downloadManager',
};

// Default feature flags
const DEFAULT_FLAGS = {
  [FEATURES.SEARCH_ENGINE_MANAGER]: true,  // Enabled by default
  [FEATURES.TAB_MANAGEMENT]: true,         // Enabled by default
  [FEATURES.VPN_INTEGRATION]: false,       // Disabled by default (requires native modules)
  [FEATURES.TORRENT_SUPPORT]: false,       // Disabled by default (requires permissions)
  [FEATURES.VIDEO_DOWNLOADER]: false,      // Disabled by default (requires storage permissions)
  [FEATURES.AI_ASSISTANT]: false,          // Disabled by default (requires significant resources)
  [FEATURES.SECURITY_DASHBOARD]: true,     // Enabled by default
  [FEATURES.ADBLOCK]: true,                // Enabled by default
  [FEATURES.INCOGNITO_MODE]: true,         // Enabled by default
  [FEATURES.DOWNLOAD_MANAGER]: true,       // Enabled by default
};

// Storage key for persisting feature flags
const STORAGE_KEY = 'browser_feature_flags';

/**
 * Load feature flags from AsyncStorage
 * @returns {Promise<Object>} The feature flags object
 */
export const loadFeatureFlags = async () => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    
    if (stored) {
      return { ...DEFAULT_FLAGS, ...JSON.parse(stored) };
    }
    
    // Initialize with defaults if no stored flags
    await saveFeatureFlags(DEFAULT_FLAGS);
    return DEFAULT_FLAGS;
  } catch (e) {
    console.error('Error loading feature flags:', e);
    return DEFAULT_FLAGS;
  }
};

/**
 * Save feature flags to AsyncStorage
 * @param {Object} flags The feature flags to save
 * @returns {Promise<void>}
 */
export const saveFeatureFlags = async (flags) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(flags));
  } catch (e) {
    console.error('Error saving feature flags:', e);
  }
};

/**
 * Update a specific feature flag
 * @param {string} feature The feature key
 * @param {boolean} enabled Whether the feature should be enabled
 * @returns {Promise<Object>} The updated feature flags
 */
export const updateFeatureFlag = async (feature, enabled) => {
  try {
    const currentFlags = await loadFeatureFlags();
    const updatedFlags = { ...currentFlags, [feature]: enabled };
    await saveFeatureFlags(updatedFlags);
    return updatedFlags;
  } catch (e) {
    console.error('Error updating feature flag:', e);
    return null;
  }
};

/**
 * Feature flag hook to use in components
 * Provides feature flag state and a function to update it
 */
export const useFeatureFlags = () => {
  const [featureFlags, setFeatureFlags] = React.useState(DEFAULT_FLAGS);
  const [loading, setLoading] = React.useState(true);
  
  React.useEffect(() => {
    loadFeatureFlags().then(flags => {
      setFeatureFlags(flags);
      setLoading(false);
    });
  }, []);
  
  const updateFlag = React.useCallback(async (feature, enabled) => {
    const updatedFlags = await updateFeatureFlag(feature, enabled);
    if (updatedFlags) {
      setFeatureFlags(updatedFlags);
    }
    return updatedFlags;
  }, []);
  
  return { featureFlags, updateFlag, loading };
};

export default {
  FEATURES,
  loadFeatureFlags,
  saveFeatureFlags,
  updateFeatureFlag,
  useFeatureFlags,
}; 