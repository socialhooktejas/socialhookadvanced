/**
 * Browser Context
 * 
 * This context provides state management for the browser component.
 * It handles tabs, history, bookmarks, and other browser state.
 */

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadFeatureFlags, FEATURES } from '../utils/featureFlags';
import { loadSearchEngine, getDefaultSearchEngine } from '../utils/searchEngines';
import { v4 as uuidv4 } from 'uuid';

// Storage keys
const TABS_STORAGE_KEY = 'browser_tabs';
const ACTIVE_TAB_STORAGE_KEY = 'browser_active_tab';
const HISTORY_STORAGE_KEY = 'browser_history';
const BOOKMARKS_STORAGE_KEY = 'browser_bookmarks';

// Default tab
const createDefaultTab = () => ({
  id: uuidv4(),
  url: 'about:blank',
  title: 'New Tab',
  favicon: null,
  isLoading: false,
  progress: 0,
  canGoBack: false,
  canGoForward: false,
  incognito: false,
  createdAt: Date.now()
});

// Context
const BrowserContext = createContext();

export const BrowserProvider = ({ children }) => {
  // Tabs state
  const [tabs, setTabs] = useState([createDefaultTab()]);
  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id);
  
  // Feature flags
  const [featureFlags, setFeatureFlags] = useState({});
  
  // Search engine
  const [searchEngine, setSearchEngine] = useState(getDefaultSearchEngine());
  
  // Browser history
  const [history, setHistory] = useState([]);
  
  // Bookmarks
  const [bookmarks, setBookmarks] = useState([]);
  
  // Download manager state
  const [downloads, setDownloads] = useState([]);
  
  // Security settings
  const [securitySettings, setSecuritySettings] = useState({
    adBlockEnabled: true,
    javascriptEnabled: true,
    cookiesEnabled: true,
    saveFormData: false,
    savePasswords: false,
    trackingProtection: true
  });

  // References
  const webViewRefs = useRef({});
  
  // Get active tab
  const activeTab = tabs.find(tab => tab.id === activeTabId) || tabs[0];
  
  // Load stored data on mount
  useEffect(() => {
    const loadStoredData = async () => {
      try {
        // Load tabs
        const storedTabs = await AsyncStorage.getItem(TABS_STORAGE_KEY);
        if (storedTabs) {
          setTabs(JSON.parse(storedTabs));
        }
        
        // Load active tab
        const storedActiveTabId = await AsyncStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
        if (storedActiveTabId) {
          setActiveTabId(storedActiveTabId);
        }
        
        // Load history
        const storedHistory = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
        if (storedHistory) {
          setHistory(JSON.parse(storedHistory));
        }
        
        // Load bookmarks
        const storedBookmarks = await AsyncStorage.getItem(BOOKMARKS_STORAGE_KEY);
        if (storedBookmarks) {
          setBookmarks(JSON.parse(storedBookmarks));
        }
        
        // Load feature flags
        const flags = await loadFeatureFlags();
        setFeatureFlags(flags);
        
        // Load search engine
        const engine = await loadSearchEngine();
        setSearchEngine(engine);
      } catch (error) {
        console.error('Error loading browser data:', error);
      }
    };
    
    loadStoredData();
  }, []);
  
  // Save tabs when they change
  useEffect(() => {
    const saveTabs = async () => {
      try {
        await AsyncStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(tabs));
      } catch (error) {
        console.error('Error saving tabs:', error);
      }
    };
    
    saveTabs();
  }, [tabs]);
  
  // Save active tab when it changes
  useEffect(() => {
    const saveActiveTab = async () => {
      try {
        await AsyncStorage.setItem(ACTIVE_TAB_STORAGE_KEY, activeTabId);
      } catch (error) {
        console.error('Error saving active tab:', error);
      }
    };
    
    saveActiveTab();
  }, [activeTabId]);
  
  // Tab management functions
  const createTab = useCallback((url = 'about:blank', incognito = false) => {
    const newTab = {
      ...createDefaultTab(),
      url,
      incognito
    };
    
    setTabs(prevTabs => [...prevTabs, newTab]);
    setActiveTabId(newTab.id);
    return newTab;
  }, []);
  
  const closeTab = useCallback((tabId) => {
    setTabs(prevTabs => {
      const updatedTabs = prevTabs.filter(tab => tab.id !== tabId);
      
      // If we're closing the active tab, set a new active tab
      if (tabId === activeTabId && updatedTabs.length > 0) {
        const index = prevTabs.findIndex(tab => tab.id === tabId);
        const newActiveTab = updatedTabs[Math.min(index, updatedTabs.length - 1)];
        setActiveTabId(newActiveTab.id);
      }
      
      // If we closed the last tab, create a new one
      if (updatedTabs.length === 0) {
        const newTab = createDefaultTab();
        setActiveTabId(newTab.id);
        return [newTab];
      }
      
      return updatedTabs;
    });
  }, [activeTabId]);
  
  const updateTab = useCallback((tabId, updates) => {
    setTabs(prevTabs => 
      prevTabs.map(tab => 
        tab.id === tabId ? { ...tab, ...updates } : tab
      )
    );
  }, []);
  
  const updateActiveTab = useCallback((updates) => {
    updateTab(activeTabId, updates);
  }, [activeTabId, updateTab]);
  
  // History management
  const addToHistory = useCallback((url, title) => {
    if (!activeTab.incognito) {
      const historyItem = {
        url,
        title: title || url,
        favicon: activeTab.favicon,
        timestamp: Date.now()
      };
      
      setHistory(prevHistory => {
        const newHistory = [historyItem, ...prevHistory.filter(item => item.url !== url)];
        
        // Save to storage
        AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(newHistory))
          .catch(error => console.error('Error saving history:', error));
          
        return newHistory;
      });
    }
  }, [activeTab]);
  
  const clearHistory = useCallback(() => {
    setHistory([]);
    AsyncStorage.removeItem(HISTORY_STORAGE_KEY)
      .catch(error => console.error('Error clearing history:', error));
  }, []);
  
  // Bookmark management
  const addBookmark = useCallback((url, title, favicon = null) => {
    const bookmark = {
      id: uuidv4(),
      url,
      title: title || url,
      favicon,
      createdAt: Date.now()
    };
    
    setBookmarks(prevBookmarks => {
      const newBookmarks = [bookmark, ...prevBookmarks.filter(item => item.url !== url)];
      
      // Save to storage
      AsyncStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(newBookmarks))
        .catch(error => console.error('Error saving bookmarks:', error));
        
      return newBookmarks;
    });
  }, []);
  
  const removeBookmark = useCallback((id) => {
    setBookmarks(prevBookmarks => {
      const newBookmarks = prevBookmarks.filter(bookmark => bookmark.id !== id);
      
      // Save to storage
      AsyncStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(newBookmarks))
        .catch(error => console.error('Error saving bookmarks:', error));
        
      return newBookmarks;
    });
  }, []);
  
  const isBookmarked = useCallback((url) => {
    return bookmarks.some(bookmark => bookmark.url === url);
  }, [bookmarks]);
  
  // WebView reference management
  const registerWebViewRef = useCallback((tabId, ref) => {
    webViewRefs.current[tabId] = ref;
  }, []);
  
  const getWebViewRef = useCallback((tabId = activeTabId) => {
    return webViewRefs.current[tabId];
  }, [activeTabId]);
  
  // Navigation controls
  const goBack = useCallback(() => {
    const webViewRef = getWebViewRef();
    if (webViewRef && activeTab.canGoBack) {
      webViewRef.goBack();
      return true;
    }
    return false;
  }, [activeTab.canGoBack, getWebViewRef]);
  
  const goForward = useCallback(() => {
    const webViewRef = getWebViewRef();
    if (webViewRef && activeTab.canGoForward) {
      webViewRef.goForward();
      return true;
    }
    return false;
  }, [activeTab.canGoForward, getWebViewRef]);
  
  const reload = useCallback(() => {
    const webViewRef = getWebViewRef();
    if (webViewRef) {
      webViewRef.reload();
    }
  }, [getWebViewRef]);
  
  const loadUrl = useCallback((url) => {
    updateActiveTab({ url, isLoading: true });
  }, [updateActiveTab]);
  
  // Download management
  const startDownload = useCallback((download) => {
    const newDownload = {
      id: uuidv4(),
      ...download,
      progress: 0,
      status: 'pending',
      startTime: Date.now()
    };
    
    setDownloads(prevDownloads => [...prevDownloads, newDownload]);
    return newDownload.id;
  }, []);
  
  const updateDownload = useCallback((downloadId, updates) => {
    setDownloads(prevDownloads => 
      prevDownloads.map(download => 
        download.id === downloadId ? { ...download, ...updates } : download
      )
    );
  }, []);
  
  // Context value
  const value = {
    // Tab state
    tabs,
    activeTabId,
    activeTab,
    setActiveTabId,
    
    // Tab management
    createTab,
    closeTab,
    updateTab,
    updateActiveTab,
    
    // WebView refs
    registerWebViewRef,
    getWebViewRef,
    
    // Navigation
    goBack,
    goForward,
    reload,
    loadUrl,
    
    // History
    history,
    addToHistory,
    clearHistory,
    
    // Bookmarks
    bookmarks,
    addBookmark,
    removeBookmark,
    isBookmarked,
    
    // Feature flags
    featureFlags,
    
    // Search engine
    searchEngine,
    setSearchEngine,
    
    // Downloads
    downloads,
    startDownload,
    updateDownload,
    
    // Security settings
    securitySettings,
    setSecuritySettings
  };
  
  return (
    <BrowserContext.Provider value={value}>
      {children}
    </BrowserContext.Provider>
  );
};

// Custom hook to use the browser context
export const useBrowser = () => {
  const context = useContext(BrowserContext);
  if (!context) {
    throw new Error('useBrowser must be used within a BrowserProvider');
  }
  return context;
};

export default BrowserContext; 