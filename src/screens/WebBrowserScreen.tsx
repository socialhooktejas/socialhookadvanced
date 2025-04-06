import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Switch,
  Dimensions,
  Platform,
  Animated,
  ScrollView,
  FlatList,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import WebView from 'react-native-webview';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import axios from 'axios';
import Clipboard from '@react-native-clipboard/clipboard';
import Toast from 'react-native-toast-message';

const { width } = Dimensions.get('window');

// LLM Models data
const AI_MODELS = [
  { id: 'llama3', name: 'LLaMA 3', icon: 'language', color: '#4285F4', apiEndpoint: 'https://api.openai.com/v1/chat/completions', model: 'meta-llama/Llama-3-8b-chat' },
  { id: 'mistral', name: 'Mistral AI', icon: 'auto-awesome', color: '#14B8A6', apiEndpoint: 'https://api.mistral.ai/v1/chat/completions', model: 'mistral-large-latest' },
  { id: 'phi3', name: 'Phi-3', icon: 'psychology', color: '#7F56D9', apiEndpoint: 'https://api.openai.com/v1/chat/completions', model: 'microsoft/phi-3' },
  { id: 'gemma', name: 'Gemma', icon: 'diamond', color: '#F43F5E', apiEndpoint: 'https://api.openai.com/v1/chat/completions', model: 'google/gemma-2b' },
  { id: 'falcon', name: 'Falcon', icon: 'flight', color: '#FF9800', apiEndpoint: 'https://api.openai.com/v1/chat/completions', model: 'tiiuae/falcon-40b' },
];

// Search sources
const SEARCH_SOURCES = [
  { id: 'web', name: 'Web', icon: 'public' },
  { id: 'reddit', name: 'Reddit', icon: 'forum' },
  { id: 'forums', name: 'Forums', icon: 'people' },
  { id: 'images', name: 'Images', icon: 'image' },
  { id: 'news', name: 'News', icon: 'article' },
  { id: 'videos', name: 'Videos', icon: 'video-library' },
  { id: 'academic', name: 'Academic', icon: 'school' },
];

// Add utility function for shading colors
function shadeColor(color: string, percent: number) {
  let R = parseInt(color.substring(1, 3), 16);
  let G = parseInt(color.substring(3, 5), 16);
  let B = parseInt(color.substring(5, 7), 16);

  R = Math.floor(R * (100 + percent) / 100);
  G = Math.floor(G * (100 + percent) / 100);
  B = Math.floor(B * (100 + percent) / 100);

  R = (R < 255) ? R : 255;
  G = (G < 255) ? G : 255;
  B = (B < 255) ? B : 255;

  R = (R > 0) ? R : 0;
  G = (G > 0) ? G : 0;
  B = (B > 0) ? B : 0;

  const RR = ((R.toString(16).length === 1) ? '0' + R.toString(16) : R.toString(16));
  const GG = ((G.toString(16).length === 1) ? '0' + G.toString(16) : G.toString(16));
  const BB = ((B.toString(16).length === 1) ? '0' + B.toString(16) : B.toString(16));

  return '#' + RR + GG + BB;
}

const WebBrowserScreen = () => {
  const navigation = useNavigation();
  const webViewRef = useRef(null);
  const [url, setUrl] = useState('https://www.google.com');
  const [inputUrl, setInputUrl] = useState('https://www.google.com');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [isSecureMode, setIsSecureMode] = useState(false);
  const [isPrivateMode, setIsPrivateMode] = useState(false);
  const [currentTab, setCurrentTab] = useState('browser');
  
  // AI Chat state
  const [showAiChat, setShowAiChat] = useState(false);
  const [aiChatInput, setAiChatInput] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [aiChatHistory, setAiChatHistory] = useState([
    {
      id: '0',
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant. What would you like to know?',
      model: AI_MODELS[0].name
    }
  ]);
  const [selectedAiModel, setSelectedAiModel] = useState(AI_MODELS[0]);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [selectedSearchSources, setSelectedSearchSources] = useState(['web']);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  
  const [downloadHistory, setDownloadHistory] = useState([
    { id: '1', name: 'Document.pdf', progress: 100, size: '2.3 MB', date: '2023-04-05' },
    { id: '2', name: 'Image.jpg', progress: 100, size: '1.5 MB', date: '2023-04-04' },
    { id: '3', name: 'Archive.zip', progress: 65, size: '15.8 MB', date: '2023-04-03' },
  ]);
  
  const progressAnim = useRef(new Animated.Value(0)).current;
  
  const [searchMode, setSearchMode] = useState('web'); // 'web', 'torrent', 'ai'
  const searchModeRef = useRef(null);
  
  // Add API key state (in real app, this would be securely stored)
  const [apiKey, setApiKey] = useState('sk-xxxx'); // placeholder API key
  const [apiStatus, setApiStatus] = useState(''); // for showing API status messages
  
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [progress]);
  
  const handleUrlSubmit = () => {
    let formattedUrl = inputUrl;
    if (!inputUrl.startsWith('http://') && !inputUrl.startsWith('https://')) {
      formattedUrl = 'https://' + inputUrl;
    }
    setUrl(formattedUrl);
    setInputUrl(formattedUrl);
  };
  
  const handleBackPress = () => {
    if (canGoBack && webViewRef.current) {
      webViewRef.current.goBack();
    } else {
      navigation.goBack();
    }
  };
  
  const handleForwardPress = () => {
    if (canGoForward && webViewRef.current) {
      webViewRef.current.goForward();
    }
  };
  
  const handleReloadPress = () => {
    if (webViewRef.current) {
      webViewRef.current.reload();
    }
  };
  
  const renderBrowserTab = () => (
    <>
      <View style={styles.webViewContainer}>
        <WebView
          ref={webViewRef}
          source={{ uri: url }}
          style={styles.webView}
          incognito={isPrivateMode}
          onLoadStart={() => {
            setIsLoading(true);
            setProgress(0.1);
          }}
          onLoadProgress={({ nativeEvent }) => {
            setProgress(nativeEvent.progress);
          }}
          onLoadEnd={() => {
            setIsLoading(false);
            setProgress(1);
          }}
          onNavigationStateChange={(navState) => {
            setCanGoBack(navState.canGoBack);
            setCanGoForward(navState.canGoForward);
            setUrl(navState.url);
            setInputUrl(navState.url);
          }}
        />
        
        {progress < 1 && (
          <Animated.View 
            style={[
              styles.progressBar, 
              { width: progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              })}
            ]} 
          />
        )}
      </View>
    </>
  );
  
  const renderDownloadsTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Downloads</Text>
      
      {downloadHistory.map(item => (
        <View key={item.id} style={styles.downloadItem}>
          <View style={styles.downloadIconContainer}>
            <MaterialIcons 
              name={item.name.endsWith('.pdf') ? 'picture-as-pdf' : 
                   item.name.endsWith('.jpg') ? 'image' : 'archive'} 
              size={28} 
              color="#fff"
            />
          </View>
          
          <View style={styles.downloadInfo}>
            <Text style={styles.downloadName}>{item.name}</Text>
            <Text style={styles.downloadMeta}>{item.size} • {item.date}</Text>
            
            {item.progress < 100 ? (
              <View style={styles.downloadProgressContainer}>
                <View style={[styles.downloadProgress, { width: `${item.progress}%` }]} />
                <Text style={styles.downloadProgressText}>{item.progress}%</Text>
              </View>
            ) : (
              <Text style={styles.downloadComplete}>Completed</Text>
            )}
          </View>
          
          <TouchableOpacity style={styles.downloadAction}>
            <MaterialIcons name="more-vert" size={24} color="#aaa" />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
  
  const renderSecurityTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Privacy & Security</Text>
      
      <View style={styles.securityCard}>
        <View style={styles.securityHeader}>
          <View style={[styles.securityIndicator, { backgroundColor: isSecureMode ? '#4CAF50' : '#FF9800' }]}>
            <MaterialIcons name={isSecureMode ? 'security' : 'security'} size={22} color="#fff" />
          </View>
          <Text style={styles.securityTitle}>Secure Browsing</Text>
          <Switch
            value={isSecureMode}
            onValueChange={setIsSecureMode}
            trackColor={{ false: '#555', true: '#4A00E0' }}
            thumbColor={isSecureMode ? '#8E2DE2' : '#f4f3f4'}
          />
        </View>
        
        {/* Add API Key configuration */}
        {renderApiKeyConfig()}
        
        <Text style={styles.securityDescription}>
          {isSecureMode 
            ? 'Secure browsing is active. Your connection is protected.'
            : 'Enable secure browsing to protect your connection.'}
        </Text>
      </View>
      
      <View style={styles.securityOption}>
        <View style={styles.securityOptionInfo}>
          <MaterialIcons name="delete" size={24} color="#aaa" />
          <Text style={styles.securityOptionText}>Clear browsing data</Text>
        </View>
        <MaterialIcons name="chevron-right" size={24} color="#aaa" />
      </View>
      
      <View style={styles.securityOption}>
        <View style={styles.securityOptionInfo}>
          <MaterialIcons name="fingerprint" size={24} color="#aaa" />
          <Text style={styles.securityOptionText}>App lock</Text>
        </View>
        <MaterialIcons name="chevron-right" size={24} color="#aaa" />
      </View>
      
      <View style={styles.securityOption}>
        <View style={styles.securityOptionInfo}>
          <MaterialIcons name="shield" size={24} color="#aaa" />
          <Text style={styles.securityOptionText}>Content filters</Text>
        </View>
        <MaterialIcons name="chevron-right" size={24} color="#aaa" />
      </View>
    </View>
  );
  
  const renderFilesTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>File Manager</Text>
      
      <View style={styles.storageInfo}>
        <Text style={styles.storageTitle}>Storage usage</Text>
        <View style={styles.storageBar}>
          <View style={styles.storageUsed} />
        </View>
        <Text style={styles.storageText}>3.2 GB used of 16 GB</Text>
      </View>
      
      <View style={styles.fileCategories}>
        <TouchableOpacity style={styles.fileCategory}>
          <View style={[styles.fileCategoryIcon, { backgroundColor: '#4A00E0' }]}>
            <MaterialIcons name="image" size={24} color="#fff" />
          </View>
          <Text style={styles.fileCategoryName}>Images</Text>
          <Text style={styles.fileCategoryCount}>128 files</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.fileCategory}>
          <View style={[styles.fileCategoryIcon, { backgroundColor: '#E91E63' }]}>
            <MaterialIcons name="movie" size={24} color="#fff" />
          </View>
          <Text style={styles.fileCategoryName}>Videos</Text>
          <Text style={styles.fileCategoryCount}>42 files</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.fileCategory}>
          <View style={[styles.fileCategoryIcon, { backgroundColor: '#FF9800' }]}>
            <MaterialIcons name="folder" size={24} color="#fff" />
          </View>
          <Text style={styles.fileCategoryName}>Documents</Text>
          <Text style={styles.fileCategoryCount}>86 files</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.fileCategory}>
          <View style={[styles.fileCategoryIcon, { backgroundColor: '#4CAF50' }]}>
            <MaterialIcons name="archive" size={24} color="#fff" />
          </View>
          <Text style={styles.fileCategoryName}>Archives</Text>
          <Text style={styles.fileCategoryCount}>13 files</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.recentFiles}>
        <View style={styles.recentFilesHeader}>
          <Text style={styles.recentFilesTitle}>Recent Files</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.fileList}>
          <View style={styles.fileItem}>
            <View style={[styles.fileIcon, { backgroundColor: '#4A00E0' }]}>
              <MaterialIcons name="picture-as-pdf" size={24} color="#fff" />
            </View>
            <View style={styles.fileInfo}>
              <Text style={styles.fileName}>Document.pdf</Text>
              <Text style={styles.fileDetails}>2.3 MB • 3 days ago</Text>
            </View>
            <TouchableOpacity style={styles.fileAction}>
              <MaterialIcons name="more-vert" size={22} color="#aaa" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.fileItem}>
            <View style={[styles.fileIcon, { backgroundColor: '#E91E63' }]}>
              <MaterialIcons name="image" size={24} color="#fff" />
            </View>
            <View style={styles.fileInfo}>
              <Text style={styles.fileName}>Image.jpg</Text>
              <Text style={styles.fileDetails}>1.5 MB • 4 days ago</Text>
            </View>
            <TouchableOpacity style={styles.fileAction}>
              <MaterialIcons name="more-vert" size={22} color="#aaa" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
  
  // Handle different search mode submissions
  const handleSearchSubmit = () => {
    if (!inputUrl.trim()) return;
    
    switch (searchMode) {
      case 'web':
        handleUrlSubmit();
        break;
      case 'torrent':
        // Handle torrent search (placeholder)
        const torrentUrl = `https://thepiratebay.org/search.php?q=${encodeURIComponent(inputUrl)}`;
        setUrl(torrentUrl);
        break;
      case 'ai':
        setAiChatInput(inputUrl);
        setShowAiChat(true);
        handleSendAiChat();
        break;
    }
  };
  
  // Modified to accept message parameter for direct search bar use
  const handleSendAiChat = () => {
    if (!aiChatInput.trim() || isAiTyping) return;

    // Add user message to chat
    const userMessage = { role: 'user', content: aiChatInput.trim() };
    setAiChatHistory(prev => [...prev, userMessage]);
    
    // Clear input
    setAiChatInput('');
    
    // Set typing state
    setIsAiTyping(true);
    
    // Simulate AI response after a delay
    setTimeout(() => {
      const aiResponse = { 
        role: 'assistant', 
        content: `This is a simulated response from ${selectedAiModel.name}. In a real implementation, this would connect to an AI API. Your query was: "${userMessage.content}"` 
      };
      setAiChatHistory(prev => [...prev, aiResponse]);
      setIsAiTyping(false);
    }, 2000);
  };
  
  // Toggle selected search source
  const toggleSearchSource = (sourceId) => {
    setSelectedSearchSources(prev => {
      if (prev.includes(sourceId)) {
        // Don't remove if it's the last selected source
        if (prev.length === 1) return prev;
        return prev.filter(id => id !== sourceId);
      } else {
        return [...prev, sourceId];
      }
    });
  };
  
  // Render AI chat interface
  const renderAiChat = () => {
    if (!showAiChat) return null;
  
  return (
      <View style={styles.aiChatContainer}>
        {/* Search sources selector */}
        <View style={styles.searchSourcesContainer}>
          <Text style={styles.searchSourcesTitle}>Search sources</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.searchSourcesScrollContent}
          >
            {SEARCH_SOURCES.map(source => (
              <TouchableOpacity
                key={source.id}
                style={[
                  styles.searchSourceButton,
                  selectedSearchSources.includes(source.id) && styles.searchSourceButtonActive
                ]}
                onPress={() => {
                  setSelectedSearchSources(prev => {
                    if (prev.includes(source.id)) {
                      // Don't remove if it's the last one
                      if (prev.length === 1) return prev;
                      return prev.filter(id => id !== source.id);
                    }
                    return [...prev, source.id];
                  });
                }}
              >
                <MaterialIcons
                  name={source.icon}
                  size={16}
                  color={selectedSearchSources.includes(source.id) ? '#fff' : isDarkMode ? '#aaa' : '#666'}
                />
                <Text
                  style={[
                    styles.searchSourceText,
                    selectedSearchSources.includes(source.id) && styles.searchSourceTextActive
                  ]}
                >
                  {source.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Chat history */}
        <ScrollView
          style={styles.aiChatHistory}
          contentContainerStyle={styles.aiChatHistoryContent}
          ref={chatScrollRef}
          onContentSizeChange={() => {
            chatScrollRef.current?.scrollToEnd({ animated: true });
          }}
        >
          {aiChatHistory.map((message, index) => (
            <View
              key={index}
              style={[
                styles.aiChatMessage,
                message.role === 'user' ? styles.userMessage : styles.assistantMessage
              ]}
            >
              {message.role === 'assistant' && (
                <View style={styles.aiModelBadge}>
                  <Text style={styles.aiModelBadgeText}>{selectedAiModel.name}</Text>
                </View>
              )}
              <Text
                style={[
                  styles.aiChatMessageText,
                  message.role === 'user' ? styles.userMessageText : styles.assistantMessageText
                ]}
              >
                {message.content}
              </Text>

              {message.role === 'assistant' && (
                <View style={styles.aiMessageActions}>
                  <TouchableOpacity style={styles.aiMessageAction} onPress={() => {
                    Clipboard.setString(message.content);
                    Toast.show({
                      type: 'success',
                      text1: 'Copied to clipboard',
                      visibilityTime: 2000,
                    });
                  }}>
                    <MaterialIcons name="content-copy" size={16} color={isDarkMode ? "#aaa" : "#666"} />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}

          {isAiTyping && (
            <View style={styles.aiTypingIndicator}>
              <Text style={styles.aiTypingText}>{selectedAiModel.name} is thinking</Text>
              <View style={styles.typingDots}>
                <View style={[styles.typingDot, { marginRight: 4 }]} />
                <View style={[styles.typingDot, { marginRight: 4 }]} />
                <View style={styles.typingDot} />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input area */}
        <View style={styles.aiChatInputContainer}>
          <TextInput
            style={styles.aiChatInput}
            placeholder="Ask anything..."
            placeholderTextColor={isDarkMode ? "#777" : "#aaa"}
            value={aiChatInput}
            onChangeText={setAiChatInput}
            multiline
            maxLength={1000}
          />

          {/* Model selector button */}
          <TouchableOpacity
            style={{ marginHorizontal: 8 }}
            onPress={() => setShowModelSelector(true)}
          >
      <LinearGradient
              colors={[selectedAiModel.color, shadeColor(selectedAiModel.color, -20)]}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <MaterialIcons name="psychology" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>

          {/* Send button */}
          <TouchableOpacity 
            style={[
              styles.aiChatSendButton,
              !aiChatInput.trim() && styles.aiChatSendButtonDisabled,
            ]}
            disabled={!aiChatInput.trim() || isAiTyping}
            onPress={handleSendAiChat}
          >
            <LinearGradient
              colors={aiChatInput.trim() && !isAiTyping ? ['#4A00E0', '#8E2DE2'] : [isDarkMode ? '#333' : '#ddd', isDarkMode ? '#222' : '#ccc']}
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 20,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <MaterialIcons
                name="send"
                size={20}
                color={aiChatInput.trim() && !isAiTyping ? '#fff' : isDarkMode ? '#555' : '#999'}
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
          
  // Update header row to include search mode selector
  const renderSearchBar = () => (
          <View style={styles.searchBarContainer}>
      {/* ENHANCED AND EXTREMELY VISIBLE MODE SELECTOR */}
      <View 
        style={styles.searchModeSelector}
        ref={searchModeRef}
      >
        <TouchableOpacity 
          style={[styles.searchModeButton, searchMode === 'web' && styles.searchModeButtonActive]}
          onPress={() => setSearchMode('web')}
        >
          <MaterialIcons 
            name="public" 
            size={24} 
            color={searchMode === 'web' ? "#FFFFFF" : "#999"} 
          />
          <Text style={[styles.searchModeText, searchMode === 'web' && styles.searchModeTextActive]}>
            Web
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.searchModeButton, searchMode === 'torrent' && styles.searchModeButtonActive]}
          onPress={() => setSearchMode('torrent')}
        >
          <MaterialIcons 
            name="download" 
            size={24} 
            color={searchMode === 'torrent' ? "#FFFFFF" : "#999"} 
          />
          <Text style={[styles.searchModeText, searchMode === 'torrent' && styles.searchModeTextActive]}>
            Torrent
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.searchModeButton, 
            searchMode === 'ai' && styles.searchModeButtonActive,
            styles.aiSearchButton,
            { backgroundColor: searchMode === 'ai' ? '#4A00E0' : '#f0f0ff' }
          ]}
          onPress={() => {
            setSearchMode('ai');
            setShowAiChat(true);
          }}
        >
          <MaterialIcons 
            name="psychology" 
            size={28} 
            color={searchMode === 'ai' ? "#FFFFFF" : "#4A00E0"} 
          />
          <Text style={[
            styles.searchModeText, 
            { fontSize: 16, fontWeight: 'bold', color: searchMode === 'ai' ? "#FFFFFF" : "#4A00E0" }
          ]}>
            AI Chat
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={[styles.searchBar, 
        searchMode === 'ai' ? styles.searchBarAI : 
        searchMode === 'torrent' ? styles.searchBarTorrent : 
        styles.searchBarWeb
      ]}>
        <View style={[
          styles.searchModeIndicator,
          searchMode === 'ai' && { backgroundColor: selectedAiModel.color }
        ]}>
          {searchMode === 'web' ? (
                <MaterialIcons 
                  name={isSecureMode ? "https" : "http"} 
              size={20} 
                  color={isSecureMode ? "#4CAF50" : "#FF9800"} 
                />
          ) : searchMode === 'torrent' ? (
            <MaterialIcons name="download" size={20} color="#FF9800" />
          ) : (
            <MaterialIcons name={selectedAiModel.icon} size={20} color="#FFFFFF" />
          )}
        </View>
              
              <TextInput
                style={styles.searchInput}
                value={inputUrl}
                onChangeText={setInputUrl}
          onSubmitEditing={handleSearchSubmit}
                autoCapitalize="none"
          autoCorrect={searchMode === 'ai'}
          keyboardType={searchMode === 'web' ? "url" : "default"}
          returnKeyType={searchMode === 'ai' ? "send" : "go"}
                selectTextOnFocus
                placeholderTextColor="#999"
          placeholder={
            searchMode === 'web' 
              ? "Enter URL or search term" 
              : searchMode === 'torrent'
                ? "Search for torrents..."
                : `Ask ${selectedAiModel.name} anything...`
          }
        />
        
        {inputUrl.length > 0 && (
          <TouchableOpacity 
            style={styles.clearInputButton}
            onPress={() => setInputUrl('')}
          >
            <MaterialIcons name="clear" size={20} color="#aaa" />
          </TouchableOpacity>
        )}
        
        {searchMode === 'ai' && (
          <TouchableOpacity 
            style={styles.modelSelectorButton}
            onPress={() => setShowModelSelector(true)}
          >
            <Text style={styles.modelNameText}>{selectedAiModel.name}</Text>
            <MaterialIcons name="arrow-drop-down" size={20} color="#aaa" />
          </TouchableOpacity>
        )}
        
        <TouchableOpacity 
          style={[
            styles.searchSubmitButton,
            searchMode === 'ai' && { transform: [{ scale: 1.1 }] } // Make AI button slightly larger
          ]}
          onPress={handleSearchSubmit}
        >
          <LinearGradient
            colors={
              searchMode === 'ai' 
                ? [selectedAiModel.color, '#4A00E0'] 
                : searchMode === 'torrent' 
                  ? ['#FF9800', '#FF5722'] 
                  : ['#4285F4', '#4A00E0']
            }
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.searchButtonGradient}
          >
            <MaterialIcons 
              name={
                searchMode === 'ai' 
                  ? "send" 
                  : searchMode === 'torrent' 
                    ? "search" 
                    : "arrow-forward"
              } 
              size={20} 
              color="#FFFFFF" 
            />
          </LinearGradient>
              </TouchableOpacity>
            </View>
      
      {apiStatus ? (
        <Text style={styles.apiStatusText}>{apiStatus}</Text>
      ) : null}
          </View>
  );
        
  // Update the tabBarTop to include AI Chat button
  const renderTabBarTop = () => (
        <View style={styles.tabBarTop}>
          <TouchableOpacity 
            style={styles.navButton}
            onPress={handleBackPress}
            disabled={!canGoBack}
          >
            <MaterialIcons name="arrow-back" size={22} color={canGoBack ? "#fff" : "#555"} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.navButton}
            onPress={handleForwardPress}
            disabled={!canGoForward}
          >
            <MaterialIcons name="arrow-forward" size={22} color={canGoForward ? "#fff" : "#555"} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.navButton}
            onPress={handleReloadPress}
          >
            <MaterialIcons name={isLoading ? "close" : "refresh"} size={22} color="#fff" />
          </TouchableOpacity>
      
      {/* AI Chat Button */}
      <TouchableOpacity 
        style={[styles.navButton, styles.aiChatButton]}
        onPress={() => setShowAiChat(true)}
      >
        <MaterialIcons name="psychology" size={22} color="#4A00E0" />
          </TouchableOpacity>
          
          <View style={styles.navSpacer} />
          
          <View style={styles.securityToggle}>
            <Text style={styles.securityToggleLabel}>Private Mode</Text>
            <Switch
              value={isPrivateMode}
              onValueChange={setIsPrivateMode}
              trackColor={{ false: '#444', true: '#4A00E0' }}
              thumbColor={isPrivateMode ? '#8E2DE2' : '#f4f3f4'}
            />
          </View>
        </View>
  );

  // Add AI Chat tab to the bottom tab bar
  const renderBottomTabBar = () => null; // Replace the entire function with a dummy that returns null
  
  // Add API key configuration dialog in settings
  const renderApiKeyConfig = () => (
    <View style={styles.apiKeyContainer}>
      <Text style={styles.apiKeyTitle}>AI Chat API Configuration</Text>
      
      <View style={styles.apiKeyInputContainer}>
        <Text style={styles.apiKeyLabel}>API Key:</Text>
        <TextInput
          style={styles.apiKeyInput}
          value={apiKey}
          onChangeText={setApiKey}
          placeholder="Enter your API key..."
          placeholderTextColor="#999"
          secureTextEntry
        />
      </View>
      
      <Text style={styles.apiKeyHelpText}>
        You need to provide an API key for OpenAI or Mistral AI to use the AI Chat feature.
        For LLaMA 3, Phi-3, Gemma, and Falcon, we use the OpenAI API format.
      </Text>
    </View>
  );
  
  // Add model selector UI
  const renderModelSelector = () => (
    showModelSelector && (
      <View style={styles.modelSelectorOverlay}>
        <View style={styles.modelSelectorContainer}>
          <View style={styles.modelSelectorHeader}>
            <Text style={styles.modelSelectorTitle}>Select AI Model</Text>
            <TouchableOpacity 
              style={styles.modelSelectorCloseButton} 
              onPress={() => setShowModelSelector(false)}
            >
              <MaterialIcons name="close" size={24} color={isDarkMode ? "#ccc" : "#777"} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modelSelectorList}>
            {AI_MODELS.map(model => (
              <TouchableOpacity
                key={model.id}
                style={[
                  styles.modelOption,
                  selectedAiModel.id === model.id && styles.modelOptionSelected
                ]}
                onPress={() => {
                  setSelectedAiModel(model);
                  setShowModelSelector(false);
                }}
              >
      <LinearGradient
                  colors={[model.color, '#4A00E0']}
        start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={styles.modelIconContainer}
                >
                  <MaterialIcons name={model.icon} size={24} color="#fff" />
                </LinearGradient>
                
                <View style={styles.modelInfoContainer}>
                  <Text style={styles.modelName}>{model.name}</Text>
                  <Text style={styles.modelDescription}>
                    {model.id === 'llama3' ? 'Meta\'s open source LLM' :
                     model.id === 'mistral' ? 'Powerful multilingual model' :
                     model.id === 'phi3' ? 'Microsoft\'s efficient model' :
                     model.id === 'gemma' ? 'Google\'s lightweight model' :
                     'Fast and responsive AI'}
                  </Text>
                </View>
                
                {selectedAiModel.id === model.id && (
                  <View style={styles.modelCheckmark}>
                    <MaterialIcons name="check-circle" size={24} color={model.color} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    )
  );

  // Add a scroll ref for chat
  const chatScrollRef = useRef(null);

  return (
    <SafeAreaView style={[styles.container, { paddingBottom: 0 }]}>
      <StatusBar barStyle="light-content" backgroundColor="#1E1E1E" />
      
      {/* Header Bar with Super Visible Mode Selector */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
        <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        
          {/* Big 3-way Mode Selector */}
          <View style={styles.modeButtonsContainer}>
        <TouchableOpacity 
              style={[
                styles.modeButton, 
                searchMode === 'web' && styles.activeModeButton
              ]}
              onPress={() => setSearchMode('web')}
            >
              <MaterialIcons name="public" size={24} color={searchMode === 'web' ? "#fff" : "#999"} />
              <Text style={[styles.modeText, searchMode === 'web' && styles.activeModeText]}>Web</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
              style={[
                styles.modeButton, 
                searchMode === 'torrent' && styles.activeModeButton
              ]}
              onPress={() => setSearchMode('torrent')}
            >
              <MaterialIcons name="download" size={24} color={searchMode === 'torrent' ? "#fff" : "#999"} />
              <Text style={[styles.modeText, searchMode === 'torrent' && styles.activeModeText]}>Torrent</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
              style={[
                styles.modeButton, 
                searchMode === 'ai' && styles.activeModeButton,
                { backgroundColor: searchMode === 'ai' ? '#4A00E0' : '#f0f0ff' }
              ]}
              onPress={() => {
                setSearchMode('ai');
                setShowAiChat(true);
              }}
            >
              <MaterialIcons name="psychology" size={28} color={searchMode === 'ai' ? "#fff" : "#4A00E0"} />
              <Text style={[
                styles.modeText, 
                { color: searchMode === 'ai' ? "#fff" : "#4A00E0", fontWeight: 'bold' }
              ]}>AI Chat</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Search Bar */}
        <View style={[
          styles.searchBar,
          searchMode === 'ai' ? styles.searchBarAI : 
          searchMode === 'torrent' ? styles.searchBarTorrent : styles.searchBarWeb
        ]}>
          <View style={styles.searchBarInner}>
          <MaterialIcons 
              name={searchMode === 'ai' ? "psychology" : searchMode === 'torrent' ? "download" : "search"}
              size={22} 
              color={searchMode === 'ai' ? "#4A00E0" : searchMode === 'torrent' ? "#FF9800" : "#999"}
            />
            
            <TextInput
              style={styles.searchInput}
              value={inputUrl}
              onChangeText={setInputUrl}
              onSubmitEditing={handleSearchSubmit}
              autoCapitalize="none"
              keyboardType={searchMode === 'web' ? "url" : "default"}
              returnKeyType={searchMode === 'ai' ? "send" : "go"}
              selectTextOnFocus
              placeholder={
                searchMode === 'web' 
                  ? "Search or enter website name" 
                  : searchMode === 'torrent'
                    ? "Search for torrents..."
                    : `Ask ${selectedAiModel.name} anything...`
              }
              placeholderTextColor="#999"
            />
            
            {inputUrl.length > 0 && (
              <TouchableOpacity onPress={() => setInputUrl('')}>
                <MaterialIcons name="clear" size={22} color="#aaa" />
        </TouchableOpacity>
            )}
            
            <TouchableOpacity onPress={handleSearchSubmit}>
              <LinearGradient
                colors={
                  searchMode === 'ai' 
                    ? [selectedAiModel.color, '#4A00E0'] 
                    : searchMode === 'torrent' 
                      ? ['#FF9800', '#FF5722'] 
                      : ['#4285F4', '#4A00E0']
                }
                style={styles.searchButton}
              >
                <MaterialIcons 
                  name={searchMode === 'ai' ? "send" : "arrow-forward"} 
                  size={20} 
                  color="#fff" 
                />
      </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Optional browser navigation buttons only for web mode */}
        {searchMode === 'web' && (
          <View style={styles.browserControls}>
            <TouchableOpacity 
              style={[styles.browserButton, !canGoBack && styles.disabledButton]}
              onPress={handleBackPress}
              disabled={!canGoBack}
            >
              <MaterialIcons name="arrow-back" size={22} color={canGoBack ? "#fff" : "#555"} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.browserButton, !canGoForward && styles.disabledButton]}
              onPress={handleForwardPress}
              disabled={!canGoForward}
            >
              <MaterialIcons name="arrow-forward" size={22} color={canGoForward ? "#fff" : "#555"} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.browserButton}
              onPress={handleReloadPress}
            >
              <MaterialIcons name={isLoading ? "close" : "refresh"} size={22} color="#fff" />
            </TouchableOpacity>
            
            <View style={{ flex: 1 }} />
            
            <TouchableOpacity style={styles.browserButton}>
              <MaterialIcons name="more-vert" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      </View>
      
      {/* Main Content - Only show the appropriate content based on mode */}
      <View style={styles.content}>
        {searchMode === 'web' && renderBrowserTab()}
        {searchMode === 'torrent' && renderBrowserTab()}
        {searchMode === 'ai' && renderAiChat()}
      </View>
      
      {/* Model selector modal */}
      {renderModelSelector()}
      
      <Toast />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  searchBarContainer: {
    flex: 1,
  },
  searchModeSelector: {
    flexDirection: 'row',
    backgroundColor: isDarkMode ? '#1A1A1A' : '#f0f0f0',
    marginBottom: 12,
    borderRadius: 30,
    padding: 4,
    marginHorizontal: 0,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 1,
    borderColor: isDarkMode ? '#333' : '#ddd',
  },
  searchModeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 25,
    flex: 1,
    marginHorizontal: 2,
  },
  searchModeButtonActive: {
    backgroundColor: isDarkMode ? '#4A00E0' : '#8E2DE2',
  },
  searchModeText: {
    fontSize: 14,
    marginLeft: 8,
    color: isDarkMode ? '#aaa' : '#666',
  },
  searchModeTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  searchBar: {
    marginHorizontal: 16,
    borderRadius: 24,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: isDarkMode ? '#444' : '#ddd',
    overflow: 'hidden',
  },
  searchBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 4,
    backgroundColor: isDarkMode ? '#2A2A2A' : '#fff',
  },
  searchBarWeb: {
    borderColor: '#4285F4',
  },
  searchBarTorrent: {
    borderColor: '#FF9800',
  },
  searchBarAI: {
    borderColor: '#4A00E0',
    borderWidth: 2,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 15,
    color: isDarkMode ? '#fff' : '#333',
    marginHorizontal: 8,
  },
  searchButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  browserControls: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: isDarkMode ? '#333' : '#eee',
  },
  browserButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
    backgroundColor: '#121212',
  },
  webViewContainer: {
    flex: 1,
    position: 'relative',
  },
  webView: {
    flex: 1,
    backgroundColor: '#fff',
  },
  progressBar: {
    height: 3,
    backgroundColor: '#4A00E0',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  tabBar: {
    display: 'none', // COMPLETELY HIDE the tab bar regardless of any conditions
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  tabTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  downloadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  downloadIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  downloadInfo: {
    flex: 1,
  },
  downloadName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  downloadMeta: {
    color: '#aaa',
    fontSize: 12,
    marginBottom: 6,
  },
  downloadProgressContainer: {
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    overflow: 'hidden',
    width: '100%',
    position: 'relative',
  },
  downloadProgress: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 4,
    backgroundColor: '#4A00E0',
    borderRadius: 2,
  },
  downloadProgressText: {
    color: '#aaa',
    fontSize: 10,
    position: 'absolute',
    right: -24,
    top: -3,
    width: 30,
  },
  downloadComplete: {
    color: '#4CAF50',
    fontSize: 12,
  },
  downloadAction: {
    padding: 8,
  },
  
  // AI Chat Styles
  aiChatContainer: {
    flex: 1,
    backgroundColor: isDarkMode ? '#121212' : '#f9f9f9',
  },
  aiChatHeader: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  aiChatHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  aiChatBackButton: {
    padding: 8,
  },
  aiChatTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  aiChatHeaderButton: {
    padding: 8,
  },
  selectedModelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  selectedModelText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginHorizontal: 6,
  },
  searchSourcesContainer: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: isDarkMode ? '#333' : '#eee',
  },
  searchSourcesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: isDarkMode ? '#ccc' : '#666',
    marginBottom: 8,
  },
  searchSourcesScrollContent: {
    paddingRight: 16,
  },
  searchSourceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginRight: 8,
    backgroundColor: isDarkMode ? '#333' : '#f0f0f0',
  },
  searchSourceButtonActive: {
    backgroundColor: '#4A00E0',
  },
  searchSourceText: {
    fontSize: 12,
    marginLeft: 4,
    color: isDarkMode ? '#aaa' : '#777',
  },
  searchSourceTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  aiChatHistory: {
    flex: 1,
  },
  aiChatHistoryContent: {
    padding: 16,
    paddingBottom: 24,
  },
  aiChatMessage: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    maxWidth: '85%',
  },
  userMessage: {
    backgroundColor: isDarkMode ? '#333' : '#e3f2fd',
    marginLeft: 'auto',
    borderTopRightRadius: 4,
  },
  assistantMessage: {
    backgroundColor: isDarkMode ? '#212121' : '#fff',
    marginRight: 'auto',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: isDarkMode ? '#333' : '#e0e0e0',
  },
  aiChatMessageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userMessageText: {
    color: isDarkMode ? '#fff' : '#333',
  },
  assistantMessageText: {
    color: isDarkMode ? '#fff' : '#333',
  },
  aiModelBadge: {
    position: 'absolute',
    top: -10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: selectedAiModel.color,
  },
  aiModelBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  aiMessageActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  aiMessageAction: {
    padding: 4,
    marginLeft: 8,
  },
  aiTypingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    maxWidth: '50%',
    marginRight: 'auto',
    backgroundColor: isDarkMode ? '#212121' : '#f0f0f0',
  },
  aiTypingText: {
    fontSize: 14,
    color: isDarkMode ? '#aaa' : '#777',
    marginRight: 8,
  },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: selectedAiModel.color,
    opacity: 0.7,
  },
  aiChatInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: isDarkMode ? '#333' : '#eee',
    backgroundColor: isDarkMode ? '#1A1A1A' : '#fff',
  },
  aiChatInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: isDarkMode ? '#444' : '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    color: isDarkMode ? '#fff' : '#333',
    backgroundColor: isDarkMode ? '#333' : '#f9f9f9',
  },
  aiChatSendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiChatSendButtonDisabled: {
    opacity: 0.5,
  },
  modelSelectorOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modelSelectorContainer: {
    width: '80%',
    maxHeight: '60%',
    backgroundColor: isDarkMode ? '#2A2A2A' : '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modelSelectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: isDarkMode ? '#444' : '#eee',
  },
  modelSelectorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDarkMode ? '#fff' : '#333',
  },
  modelSelectorCloseButton: {
    padding: 4,
  },
  modelSelectorList: {
    padding: 8,
  },
  modelOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginVertical: 4,
  },
  modelOptionSelected: {
    backgroundColor: isDarkMode ? 'rgba(74, 0, 224, 0.2)' : 'rgba(142, 45, 226, 0.1)',
  },
  modelIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modelInfoContainer: {
    flex: 1,
  },
  modelName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: isDarkMode ? '#fff' : '#333',
    marginBottom: 2,
  },
  modelDescription: {
    fontSize: 12,
    color: isDarkMode ? '#aaa' : '#777',
  },
  modelCheckmark: {
    marginLeft: 8,
  },
  searchResultsContainer: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 12,
    padding: 16,
    margin: 12,
  },
  searchResultsTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  searchResultItem: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 8,
  },
  resultSourceIndicator: {
    width: 4,
  },
  searchResultContent: {
    padding: 12,
    flex: 1,
  },
  searchResultTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  searchResultSnippet: {
    color: '#ccc',
    fontSize: 13,
    marginBottom: 6,
  },
  searchResultUrl: {
    color: '#4A00E0',
    fontSize: 12,
  },
  securityCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  securityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  securityTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  securityDescription: {
    color: '#ccc',
    fontSize: 14,
    lineHeight: 20,
  },
  securityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  securityOptionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  securityOptionText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 16,
  },
  storageInfo: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  storageTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  storageBar: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  storageUsed: {
    width: '20%',
    height: 8,
    backgroundColor: '#4A00E0',
    borderRadius: 4,
  },
  storageText: {
    color: '#ccc',
    fontSize: 14,
  },
  fileCategories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  fileCategory: {
    width: '48%',
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
  },
  fileCategoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  fileCategoryName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  fileCategoryCount: {
    color: '#ccc',
    fontSize: 14,
  },
  recentFiles: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 16,
  },
  recentFilesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  recentFilesTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  viewAllText: {
    color: '#4A00E0',
    fontSize: 14,
  },
  fileList: {},
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  fileDetails: {
    color: '#aaa',
    fontSize: 12,
  },
  fileAction: {
    padding: 8,
  },
  tabBarTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  navButton: {
    padding: 8,
    borderRadius: 4,
  },
  aiChatButton: {
    backgroundColor: 'rgba(74, 0, 224, 0.15)',
    marginLeft: 8,
  },
  navSpacer: {
    flex: 1,
  },
  securityToggle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  securityToggleLabel: {
    color: '#ccc',
    fontSize: 12,
    marginRight: 8,
  },
  apiKeyContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: isDarkMode ? '#2A2A2A' : '#f9f9f9',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: isDarkMode ? '#444' : '#e0e0e0',
  },
  apiKeyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: isDarkMode ? '#fff' : '#333',
    marginBottom: 16,
  },
  apiKeyInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  apiKeyLabel: {
    fontSize: 16,
    color: isDarkMode ? '#ccc' : '#666',
    width: 80,
  },
  apiKeyInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: isDarkMode ? '#444' : '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    color: isDarkMode ? '#fff' : '#333',
    backgroundColor: isDarkMode ? '#333' : '#fff',
  },
  apiKeyHelpText: {
    fontSize: 14,
    color: isDarkMode ? '#aaa' : '#777',
    lineHeight: 20,
  },
  apiStatusText: {
    marginTop: 4,
    fontSize: 12,
    color: '#E91E63',
    textAlign: 'center',
  },
  // New styles for AI button
  aiSearchButton: {
    borderWidth: 0,
    paddingVertical: 10,
    elevation: searchMode !== 'ai' ? 2 : 0,
    shadowColor: '#4A00E0',
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  aiSearchText: {
    color: '#4A00E0',
    fontWeight: '500',
  },
  // New styles for the 3-way mode selector
  modeButtonsContainer: {
    flexDirection: 'row',
    backgroundColor: isDarkMode ? '#1A1A1A' : '#f0f0f0',
    borderRadius: 25,
    padding: 4,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginHorizontal: 4
  },
  activeModeButton: {
    backgroundColor: '#4A00E0',
  },
  modeText: {
    fontSize: 14,
    marginLeft: 6,
    color: isDarkMode ? '#aaa' : '#666',
  },
  activeModeText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  searchBar: {
    marginHorizontal: 16,
    borderRadius: 24,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: isDarkMode ? '#444' : '#ddd',
    overflow: 'hidden',
  },
  searchBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 4,
    backgroundColor: isDarkMode ? '#2A2A2A' : '#fff',
  },
  searchModeIndicator: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: isDarkMode ? '#444' : '#f0f0f0',
    marginRight: 8,
  },
  searchSubmitButton: {
    borderRadius: 20,
    overflow: 'hidden',
    margin: 4,
  },
  searchButtonGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default WebBrowserScreen; 