/**
 * Search Engine Selector Component
 * 
 * This component allows users to select their preferred search engine.
 * It displays a dropdown of available search engines and handles selection.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  FlatList,
  Image,
} from 'react-native';
import { useBrowser } from '../../contexts/BrowserContext';
import { getSearchEnginesArray, saveSearchEngine } from '../../utils/searchEngines';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { WebView } from 'react-native-webview';

// SVG logos for search engines
const GOOGLE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 272 92" width="24" height="24">
  <path fill="#EA4335" d="M115.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18C71.25 34.32 81.24 25 93.5 25s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44S80.99 39.2 80.99 47.18c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"/>
  <path fill="#FBBC05" d="M163.75 47.18c0 12.77-9.99 22.18-22.25 22.18s-22.25-9.41-22.25-22.18c0-12.85 9.99-22.18 22.25-22.18s22.25 9.32 22.25 22.18zm-9.74 0c0-7.98-5.79-13.44-12.51-13.44s-12.51 5.46-12.51 13.44c0 7.9 5.79 13.44 12.51 13.44s12.51-5.55 12.51-13.44z"/>
  <path fill="#4285F4" d="M209.75 26.34v39.82c0 16.38-9.66 23.07-21.08 23.07-10.75 0-17.22-7.19-19.66-13.07l8.48-3.53c1.51 3.61 5.21 7.87 11.17 7.87 7.31 0 11.84-4.51 11.84-13v-3.19h-.34c-2.18 2.69-6.38 5.04-11.68 5.04-11.09 0-21.25-9.66-21.25-22.09 0-12.52 10.16-22.26 21.25-22.26 5.29 0 9.49 2.35 11.68 4.96h.34v-3.61h9.25zm-8.56 20.92c0-7.81-5.21-13.52-11.84-13.52-6.72 0-12.35 5.71-12.35 13.52 0 7.73 5.63 13.36 12.35 13.36 6.63 0 11.84-5.63 11.84-13.36z"/>
  <path fill="#34A853" d="M225 3v65h-9.5V3h9.5z"/>
  <path fill="#EA4335" d="M262.02 54.48l7.56 5.04c-2.44 3.61-8.32 9.83-18.48 9.83-12.6 0-22.01-9.74-22.01-22.18 0-13.19 9.49-22.18 20.92-22.18 11.51 0 17.14 9.16 18.98 14.11l1.01 2.52-29.65 12.28c2.27 4.45 5.8 6.72 10.75 6.72 4.96 0 8.4-2.44 10.92-6.14zm-23.27-7.98l19.82-8.23c-1.09-2.77-4.37-4.7-8.23-4.7-4.95 0-11.84 4.37-11.59 12.93z"/>
  <path fill="#4285F4" d="M35.29 41.41V32H67c.31 1.64.47 3.58.47 5.68 0 7.06-1.93 15.79-8.15 22.01-6.05 6.3-13.78 9.66-24.02 9.66C16.32 69.35.36 53.89.36 34.91.36 15.93 16.32.47 35.3.47c10.5 0 17.98 4.12 23.6 9.49l-6.64 6.64c-4.03-3.78-9.49-6.72-16.97-6.72-13.86 0-24.7 11.17-24.7 25.03 0 13.86 10.84 25.03 24.7 25.03 8.99 0 14.11-3.61 17.39-6.89 2.66-2.66 4.41-6.46 5.1-11.65l-22.49.01z"/>
</svg>
`;

const DUCK_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
  <path fill="#DE5833" d="M12,2c5.5,0,10,4.5,10,10s-4.5,10-10,10S2,17.5,2,12S6.5,2,12,2z M9.4,13.6H16c0.8,0,1.5,0.7,1.5,1.5v0.5 c0,0.8-0.7,1.5-1.5,1.5H9.4c-0.8,0-1.5-0.7-1.5-1.5v-0.5C7.9,14.3,8.6,13.6,9.4,13.6z M9.5,10.1c0.8,0,1.5-0.7,1.5-1.5 c0-0.8-0.7-1.5-1.5-1.5C8.7,7.1,8,7.8,8,8.6C8,9.4,8.7,10.1,9.5,10.1z M16,10.1c0.8,0,1.5-0.7,1.5-1.5c0-0.8-0.7-1.5-1.5-1.5 c-0.8,0-1.5,0.7-1.5,1.5C14.5,9.4,15.2,10.1,16,10.1z"/>
</svg>
`;

const SearchEngineSelector = ({ onSelectEngine }) => {
  const { searchEngine, setSearchEngine } = useBrowser();
  const [isOpen, setIsOpen] = useState(false);
  const [searchEngines, setSearchEngines] = useState(getSearchEnginesArray());
  
  const dropdownAnimation = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.timing(dropdownAnimation, {
      toValue: isOpen ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isOpen]);
  
  const handleToggleDropdown = () => {
    setIsOpen(!isOpen);
  };
  
  const handleSelectEngine = async (engine) => {
    setSearchEngine(engine);
    await saveSearchEngine(engine.id);
    setIsOpen(false);
    
    if (onSelectEngine) {
      onSelectEngine(engine);
    }
  };
  
  const dropdownHeight = dropdownAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.min(searchEngines.length * 50, 300)],
  });
  
  const renderIcon = (iconName, color) => {
    if (iconName === 'google') {
      return (
        <View style={styles.engineIconImage}>
          <WebView
            source={{ html: `<div style="display:flex;justify-content:center;align-items:center;height:100%">${GOOGLE_SVG}</div>` }}
            style={{ width: 20, height: 20 }}
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
          />
        </View>
      );
    }
    
    if (iconName === 'duck') {
      return (
        <View style={styles.engineIconImage}>
          <WebView
            source={{ html: `<div style="display:flex;justify-content:center;align-items:center;height:100%">${DUCK_SVG}</div>` }}
            style={{ width: 20, height: 20 }}
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
          />
        </View>
      );
    }
    
    // For other icons, use FontAwesome
    return <FontAwesome name={iconName} size={16} color={color} />;
  };
  
  const renderSearchEngine = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.engineItem,
        item.id === searchEngine.id && styles.selectedEngineItem,
      ]}
      onPress={() => handleSelectEngine(item)}
    >
      <View style={[styles.engineIconContainer, { backgroundColor: `${item.color}20` }]}>
        {renderIcon(item.iconName, item.color)}
      </View>
      <Text style={styles.engineName}>{item.name}</Text>
      {item.id === searchEngine.id && (
        <MaterialIcons name="check" size={16} color="#4CAF50" />
      )}
    </TouchableOpacity>
  );
  
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.selectorButton}
        onPress={handleToggleDropdown}
      >
        <View style={[styles.engineIconContainer, { backgroundColor: `${searchEngine.color}20` }]}>
          {renderIcon(searchEngine.iconName, searchEngine.color)}
        </View>
        <Text style={styles.selectorText}>{searchEngine.name}</Text>
        <MaterialIcons
          name={isOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
          size={18}
          color="#888"
        />
      </TouchableOpacity>
      
      <Animated.View style={[
        styles.dropdown,
        { height: dropdownHeight, opacity: dropdownAnimation }
      ]}>
        {isOpen && (
          <FlatList
            data={searchEngines}
            renderItem={renderSearchEngine}
            keyExtractor={(item) => item.id}
            bounces={false}
            showsVerticalScrollIndicator={false}
          />
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 100,
  },
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginVertical: 4,
  },
  engineIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  engineIconImage: {
    width: 16,
    height: 16,
    overflow: 'hidden',
  },
  selectorText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  dropdown: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  engineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  selectedEngineItem: {
    backgroundColor: '#F9F9F9',
  },
  engineName: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
});

export default SearchEngineSelector; 