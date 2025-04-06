/**
 * Search Engine Configuration
 * 
 * This module defines the available search engines and their properties.
 * It provides utilities for managing search engine preferences.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage key for persisting search engine preference
const STORAGE_KEY = 'browser_search_engine';

// Define search engines
export const SEARCH_ENGINES = {
  GOOGLE: {
    id: 'google',
    name: 'Google',
    searchUrl: 'https://www.google.com/search?q=',
    suggestionsUrl: 'https://suggestqueries.google.com/complete/search?client=firefox&q=',
    iconName: 'google',
    color: '#4285F4',
    isDefault: true
  },
  DUCKDUCKGO: {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    searchUrl: 'https://duckduckgo.com/?q=',
    suggestionsUrl: 'https://duckduckgo.com/ac/?q=',
    iconName: 'duck',
    color: '#DE5833',
    isDefault: false
  },
  BING: {
    id: 'bing',
    name: 'Bing',
    searchUrl: 'https://www.bing.com/search?q=',
    suggestionsUrl: 'https://www.bing.com/osjson.aspx?query=',
    iconName: 'microsoft',
    color: '#00809D',
    isDefault: false
  },
  YAHOO: {
    id: 'yahoo',
    name: 'Yahoo',
    searchUrl: 'https://search.yahoo.com/search?p=',
    suggestionsUrl: 'https://search.yahoo.com/sugg/ff?output=fxjson&appid=ffss&command=',
    iconName: 'yahoo',
    color: '#6001D2',
    isDefault: false
  },
  SOCIALHOOK: {
    id: 'socialhook',
    name: 'SocialHook',
    searchUrl: 'https://search.socialhook.app/?q=',  // Update with your actual search URL
    suggestionsUrl: 'https://search.socialhook.app/suggest?q=',  // Update with your actual suggestions URL
    iconName: 'search',
    color: '#FF5722',
    isDefault: false
  },
  ECOSIA: {
    id: 'ecosia',
    name: 'Ecosia',
    searchUrl: 'https://www.ecosia.org/search?q=',
    suggestionsUrl: 'https://ac.ecosia.org/?q=',
    iconName: 'leaf',
    color: '#4EB443',
    isDefault: false
  },
  STARTPAGE: {
    id: 'startpage',
    name: 'Startpage',
    searchUrl: 'https://www.startpage.com/do/search?q=',
    suggestionsUrl: null, // Startpage doesn't have an open suggestions API
    iconName: 'shield',
    color: '#6573FF',
    isDefault: false
  },
  QWANT: {
    id: 'qwant',
    name: 'Qwant',
    searchUrl: 'https://www.qwant.com/?q=',
    suggestionsUrl: null, // Qwant doesn't have an open suggestions API
    iconName: 'compass',
    color: '#5C97FF',
    isDefault: false
  }
};

// Get search engines as an array
export const getSearchEnginesArray = () => {
  return Object.values(SEARCH_ENGINES);
};

// Get default search engine
export const getDefaultSearchEngine = () => {
  const engines = Object.values(SEARCH_ENGINES);
  return engines.find(engine => engine.isDefault) || SEARCH_ENGINES.GOOGLE;
};

/**
 * Save the preferred search engine to AsyncStorage
 * @param {string} engineId The ID of the search engine
 * @returns {Promise<void>}
 */
export const saveSearchEngine = async (engineId) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, engineId);
  } catch (e) {
    console.error('Error saving search engine preference:', e);
  }
};

/**
 * Load the preferred search engine from AsyncStorage
 * @returns {Promise<Object>} The search engine object
 */
export const loadSearchEngine = async () => {
  try {
    const engineId = await AsyncStorage.getItem(STORAGE_KEY);
    if (engineId && SEARCH_ENGINES[engineId.toUpperCase()]) {
      return SEARCH_ENGINES[engineId.toUpperCase()];
    }
    return getDefaultSearchEngine();
  } catch (e) {
    console.error('Error loading search engine preference:', e);
    return getDefaultSearchEngine();
  }
};

/**
 * Format a URL based on the search engine and query
 * @param {Object} searchEngine The search engine object
 * @param {string} query The search query
 * @returns {string} The formatted search URL
 */
export const formatSearchUrl = (searchEngine, query) => {
  return `${searchEngine.searchUrl}${encodeURIComponent(query)}`;
};

/**
 * Check if a URL is a search URL
 * @param {string} url The URL to check
 * @returns {boolean} Whether the URL is a search URL
 */
export const isSearchUrl = (url) => {
  return Object.values(SEARCH_ENGINES).some(engine => 
    url.startsWith(engine.searchUrl) || 
    (url.includes(engine.searchUrl.split('/')[2]) && url.includes('?q='))
  );
};

export default {
  SEARCH_ENGINES,
  getSearchEnginesArray,
  getDefaultSearchEngine,
  saveSearchEngine,
  loadSearchEngine,
  formatSearchUrl,
  isSearchUrl
}; 