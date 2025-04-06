/**
 * Tab Manager Component
 * 
 * This component handles the display and management of browser tabs.
 * It shows the tab bar and provides controls for creating, switching, and closing tabs.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Animated,
  Dimensions,
  Image,
} from 'react-native';
import { useBrowser } from '../../contexts/BrowserContext';
import { formatUrlForDisplay } from '../../utils/browserUtils';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../utils/theme';

const { width } = Dimensions.get('window');

const TabManager = () => {
  const {
    tabs,
    activeTabId,
    setActiveTabId,
    createTab,
    closeTab,
  } = useBrowser();
  
  const [isExpanded, setIsExpanded] = useState(false);
  const expandAnimation = useRef(new Animated.Value(0)).current;
  const tabListRef = useRef(null);
  
  useEffect(() => {
    Animated.timing(expandAnimation, {
      toValue: isExpanded ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isExpanded]);
  
  useEffect(() => {
    // Scroll to the active tab when it changes
    if (tabListRef.current && tabs.length > 0) {
      const activeTabIndex = tabs.findIndex(tab => tab.id === activeTabId);
      if (activeTabIndex >= 0) {
        tabListRef.current.scrollToIndex({
          index: activeTabIndex,
          animated: true,
          viewPosition: 0.5,
        });
      }
    }
  }, [activeTabId, tabs]);
  
  const tabBarHeight = expandAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [48, 200],
  });
  
  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };
  
  const handleTabPress = (tabId) => {
    setActiveTabId(tabId);
    if (isExpanded) {
      setIsExpanded(false);
    }
  };
  
  const handleNewTabPress = () => {
    createTab();
    if (isExpanded) {
      setIsExpanded(false);
    }
  };
  
  const handleCloseTabPress = (tabId, event) => {
    // Stop the event from propagating to the tab press handler
    event.stopPropagation();
    closeTab(tabId);
  };
  
  const renderCompactTab = ({ item }) => {
    const isActive = item.id === activeTabId;
    
    return (
      <TouchableOpacity
        style={[
          styles.compactTab,
          isActive && styles.compactTabActive,
        ]}
        onPress={() => handleTabPress(item.id)}
      >
        {item.favicon ? (
          <Image source={{ uri: item.favicon }} style={styles.tabFavicon} />
        ) : (
          <MaterialIcons name="public" size={16} color="#888" />
        )}
        
        <Text style={styles.compactTabTitle} numberOfLines={1}>
          {item.title || formatUrlForDisplay(item.url)}
        </Text>
        
        {tabs.length > 1 && (
          <TouchableOpacity
            style={styles.closeButton}
            onPress={(event) => handleCloseTabPress(item.id, event)}
            hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
          >
            <MaterialIcons name="close" size={16} color="#888" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };
  
  const renderExpandedTab = ({ item, index }) => {
    const isActive = item.id === activeTabId;
    
    return (
      <TouchableOpacity
        style={[
          styles.expandedTab,
          isActive && styles.expandedTabActive,
        ]}
        onPress={() => handleTabPress(item.id)}
      >
        <View style={styles.expandedTabHeader}>
          <View style={styles.tabInfo}>
            {item.favicon ? (
              <Image source={{ uri: item.favicon }} style={styles.tabFavicon} />
            ) : (
              <MaterialIcons name="public" size={16} color="#888" />
            )}
            
            <Text style={styles.expandedTabTitle} numberOfLines={1}>
              {item.title || formatUrlForDisplay(item.url)}
            </Text>
          </View>
          
          <TouchableOpacity
            style={styles.closeButton}
            onPress={(event) => handleCloseTabPress(item.id, event)}
            hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
          >
            <MaterialIcons name="close" size={16} color="#888" />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.expandedTabUrl} numberOfLines={1}>
          {formatUrlForDisplay(item.url)}
        </Text>
      </TouchableOpacity>
    );
  };
  
  return (
    <Animated.View style={[styles.container, { height: tabBarHeight }]}>
      {!isExpanded ? (
        <View style={styles.compactTabBar}>
          <FlatList
            ref={tabListRef}
            data={tabs}
            renderItem={renderCompactTab}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabList}
            onScrollToIndexFailed={() => {}}
          />
          
          <View style={styles.compactActions}>
            <TouchableOpacity
              style={styles.tabCountButton}
              onPress={toggleExpanded}
            >
              <Text style={styles.tabCountText}>{tabs.length}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.newTabButton}
              onPress={handleNewTabPress}
            >
              <MaterialIcons name="add" size={24} color="#444" />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.expandedTabBar}>
          <View style={styles.expandedHeader}>
            <Text style={styles.expandedTitle}>Tabs ({tabs.length})</Text>
            
            <TouchableOpacity
              style={styles.newTabButton}
              onPress={handleNewTabPress}
            >
              <MaterialIcons name="add" size={24} color="#444" />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.collapseButton}
              onPress={toggleExpanded}
            >
              <MaterialIcons name="keyboard-arrow-down" size={24} color="#444" />
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={tabs}
            renderItem={renderExpandedTab}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.expandedTabList}
          />
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    overflow: 'hidden',
  },
  compactTabBar: {
    flexDirection: 'row',
    height: 48,
    alignItems: 'center',
  },
  tabList: {
    paddingHorizontal: 8,
  },
  compactTab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginHorizontal: 4,
    maxWidth: 160,
    minWidth: 100,
  },
  compactTabActive: {
    backgroundColor: '#E0E0E0',
  },
  tabFavicon: {
    width: 16,
    height: 16,
    marginRight: 6,
  },
  compactTabTitle: {
    fontSize: 13,
    color: '#333',
    flex: 1,
  },
  closeButton: {
    padding: 2,
    marginLeft: 4,
  },
  compactActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  tabCountButton: {
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  tabCountText: {
    fontSize: 12,
    color: '#333',
    fontWeight: 'bold',
  },
  newTabButton: {
    padding: 4,
  },
  expandedTabBar: {
    flex: 1,
    padding: 8,
  },
  expandedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  expandedTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  collapseButton: {
    padding: 4,
    marginLeft: 8,
  },
  expandedTabList: {
    paddingTop: 8,
  },
  expandedTab: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  expandedTabActive: {
    backgroundColor: '#E0E0E0',
  },
  expandedTabHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  tabInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  expandedTabTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  expandedTabUrl: {
    fontSize: 12,
    color: '#666',
  },
});

export default TabManager; 