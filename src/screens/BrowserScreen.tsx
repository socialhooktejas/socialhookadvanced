import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Animated,
  Keyboard,
  Platform,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Dimensions,
  Share,
  ScrollView,
  BackHandler,
  Alert,
  TouchableWithoutFeedback,
  ToastAndroid,
  Modal,
  Switch,
} from 'react-native';
import { WebView } from 'react-native-webview';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Clipboard } from '../utils/nativeModules';

const { width } = Dimensions.get('window');

// Sample data for most visited sites
const MOST_VISITED = [
  {
    id: '1',
    title: 'Google',
    url: 'https://www.google.com',
    icon: 'https://www.google.com/favicon.ico',
    color: '#4285F4',
  },
  {
    id: '2',
    title: 'YouTube',
    url: 'https://www.youtube.com',
    icon: 'https://www.youtube.com/favicon.ico',
    color: '#FF0000',
  },
  {
    id: '3',
    title: 'Facebook',
    url: 'https://www.facebook.com',
    icon: 'https://www.facebook.com/favicon.ico',
    color: '#1877F2',
  },
  {
    id: '4',
    title: 'Twitter',
    url: 'https://twitter.com',
    icon: 'https://twitter.com/favicon.ico',
    color: '#1DA1F2',
  },
  {
    id: '5',
    title: 'Instagram',
    url: 'https://www.instagram.com',
    icon: 'https://www.instagram.com/favicon.ico',
    color: '#E1306C',
  },
  {
    id: '6',
    title: 'Wikipedia',
    url: 'https://www.wikipedia.org',
    icon: 'https://www.wikipedia.org/favicon.ico',
    color: '#000000',
  },
  {
    id: '7',
    title: 'Amazon',
    url: 'https://www.amazon.com',
    icon: 'https://www.amazon.com/favicon.ico',
    color: '#FF9900',
  },
  {
    id: '8',
    title: 'Reddit',
    url: 'https://www.reddit.com',
    icon: 'https://www.reddit.com/favicon.ico',
    color: '#FF4500',
  },
];

// Sample search suggestions
const SEARCH_SUGGESTIONS = [
  'social media apps',
  'social hook login',
  'social networking platforms',
  'social hook download',
  'social media trends 2025',
  'social hook vs instagram',
  'social hook creator earnings',
];

// Browser utility tools
const BROWSER_TOOLS = [
  {
    id: 'vpn',
    title: 'VPN',
    icon: 'vpn',
    color: '#4285F4',
  },
  {
    id: 'security',
    title: 'Security',
    icon: 'shield-check',
    color: '#34A853',
  },
  {
    id: 'download',
    title: 'Video DL',
    icon: 'download',
    color: '#EA4335',
  },
  {
    id: 'torrent',
    title: 'WebTorrent',
    icon: 'magnet',
    color: '#FBBC05',
  },
  {
    id: 'adblock',
    title: 'Ad Block',
    icon: 'block-helper',
    color: '#FF5722',
  },
  {
    id: 'translate',
    title: 'Translate',
    icon: 'translate',
    color: '#1877F2',
  },
  {
    id: 'proxy',
    title: 'Proxy',
    icon: 'connection',
    color: '#9C27B0',
  },
  {
    id: 'points',
    title: 'Points',
    icon: 'star-circle-outline',
    color: '#FFC107',
  },
];

// Search engines
const SEARCH_ENGINES = [
  {
    id: 'google',
    name: 'Google',
    url: 'https://www.google.com/search?q=',
    icon: 'google',
    color: '#4285F4'
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    url: 'https://duckduckgo.com/?q=',
    icon: 'duck',
    color: '#DE5833'
  },
  {
    id: 'bing',
    name: 'Bing',
    url: 'https://www.bing.com/search?q=',
    icon: 'microsoft',
    color: '#00809D'
  },
  {
    id: 'yahoo',
    name: 'Yahoo',
    url: 'https://search.yahoo.com/search?p=',
    icon: 'yahoo',
    color: '#5F01D1'
  },
  {
    id: 'yandex',
    name: 'Yandex',
    url: 'https://yandex.com/search/?text=',
    icon: 'alpha-y',
    color: '#FC3F1D'
  },
  {
    id: 'brave',
    name: 'Brave',
    url: 'https://search.brave.com/search?q=',
    icon: 'shield',
    color: '#FB542B'
  },
  {
    id: 'qwant',
    name: 'Qwant',
    url: 'https://www.qwant.com/?q=',
    icon: 'alpha-q-box',
    color: '#5C97FF'
  },
  {
    id: 'ecosia',
    name: 'Ecosia',
    url: 'https://www.ecosia.org/search?q=',
    icon: 'tree',
    color: '#4EB17A'
  },
  {
    id: 'startpage',
    name: 'Startpage',
    url: 'https://www.startpage.com/do/search?q=',
    icon: 'incognito',
    color: '#6573FF'
  },
  {
    id: 'baidu',
    name: 'Baidu',
    url: 'https://www.baidu.com/s?wd=',
    icon: 'paw',
    color: '#2932E1'
  },
  {
    id: 'torrentgalaxy',
    name: 'TorrentGalaxy',
    url: 'https://torrentgalaxy.to/torrents.php?search=',
    icon: 'download-network',
    color: '#FF5722',
    formatUrl: (query) => `https://torrentgalaxy.to/torrents.php?search=${encodeURIComponent(query)}`
  },
  {
    id: 'piratebay',
    name: 'The Pirate Bay',
    url: 'https://thepiratebay.org/search.php?q=',
    icon: 'pirate',
    color: '#866936',
    formatUrl: (query) => `https://thepiratebay.org/search.php?q=${encodeURIComponent(query)}`
  },
  {
    id: '1337x',
    name: '1337x',
    url: 'https://1337x.to/search/',
    icon: 'numeric-9-plus-box',
    color: '#E21E32',
    formatUrl: (query) => `https://1337x.to/search/${encodeURIComponent(query)}/1/`
  },
  {
    id: 'searx',
    name: 'SearX',
    url: 'https://searx.be/search?q=',
    icon: 'magnify-expand',
    color: '#45A9B0'
  },
  {
    id: 'mojeek',
    name: 'Mojeek',
    url: 'https://www.mojeek.com/search?q=',
    icon: 'eye-off',
    color: '#580033'
  },
  {
    id: 'archive',
    name: 'Internet Archive',
    url: 'https://archive.org/search?query=',
    icon: 'archive',
    color: '#2A4B7C',
    formatUrl: (query) => `https://archive.org/search?query=${encodeURIComponent(query)}`
  },
  {
    id: 'fdroid',
    name: 'F-Droid',
    url: 'https://search.f-droid.org/?q=',
    icon: 'android',
    color: '#1976D2'
  },
  {
    id: 'apkmirror',
    name: 'APKMirror',
    url: 'https://www.apkmirror.com/?s=',
    icon: 'android',
    color: '#31AF91'
  },
  {
    id: 'tor',
    name: 'Tor (Onion)',
    url: 'https://www.torproject.org/',
    icon: 'security-network',
    color: '#7D4698',
    formatUrl: (query) => `https://www.torproject.org/`
  },
  {
    id: 'github',
    name: 'GitHub',
    url: 'https://github.com/search?q=',
    icon: 'github',
    color: '#24292E'
  },
  {
    id: 'stackoverflow',
    name: 'Stack Overflow',
    url: 'https://stackoverflow.com/search?q=',
    icon: 'stack-overflow',
    color: '#F48024'
  }
];

// Search categories
const SEARCH_CATEGORIES = [
  { id: 'all', name: 'All' },
  { id: 'comics', name: 'Comics' },
  { id: 'anime', name: 'Anime' },
  { id: 'movies', name: 'Movies' },
  { id: 'music', name: 'Music' },
  { id: 'software', name: 'Software' },
  { id: 'games', name: 'Games' },
  { id: 'ebooks', name: 'E-Books' },
  { id: 'crypto', name: 'Crypto' },
  { id: 'darkweb', name: 'Dark Web' },
];

// Torrent search engines imported from WebTorrentScreen
const TORRENT_ENGINES = [
  {
    id: 'torrentgalaxy',
    name: 'TorrentGalaxy',
    url: 'https://torrentgalaxy.to/torrents.php?search=',
    icon: 'download-network',
    color: '#FF5722',
    formatUrl: (query) => `https://torrentgalaxy.to/torrents.php?search=${encodeURIComponent(query)}`
  },
  {
    id: 'piratebay',
    name: 'The Pirate Bay',
    url: 'https://thepiratebay.org/search.php?q=',
    icon: 'pirate',
    color: '#866936',
    formatUrl: (query) => `https://thepiratebay.org/search.php?q=${encodeURIComponent(query)}`
  },
  {
    id: '1337x',
    name: '1337x',
    url: 'https://1337x.to/search/',
    icon: 'numeric-9-plus-box',
    color: '#E21E32',
    formatUrl: (query) => `https://1337x.to/search/${encodeURIComponent(query)}/1/`
  },
  {
    id: 'nyaa',
    name: 'Nyaa',
    url: 'https://nyaa.si/?f=0&c=0_0&q=',
    icon: 'cat',
    color: '#1D63ED',
    formatUrl: (query) => `https://nyaa.si/?f=0&c=0_0&q=${encodeURIComponent(query)}`
  },
  {
    id: 'rarbg',
    name: 'RARBG',
    url: 'https://rarbg.to/search/?search=',
    icon: 'grid',
    color: '#0040AE',
    formatUrl: (query) => `https://rarbg.to/search/?search=${encodeURIComponent(query)}`
  }
];

// Replace the existing AI_MODELS array with a more comprehensive one
const AI_MODELS = [
  { 
    id: 'llama3', 
    name: 'Llama 3', 
    icon: 'brain', 
    color: '#4285F4',
    description: 'Open source LLM from Meta',
    hasApp: true,
    features: ['chat', 'search', 'translation'],
    maxContext: '8K tokens'
  },
  { 
    id: 'mistral', 
    name: 'Mistral AI', 
    icon: 'wind', 
    color: '#1DA1F2',
    description: 'High performance open source LLM',
    hasApp: true,
    features: ['chat', 'search', 'code'],
    maxContext: '8K tokens'
  },
  { 
    id: 'gemma', 
    name: 'Gemma', 
    icon: 'diamond', 
    color: '#E1306C',
    description: 'Google\'s lightweight open model',
    hasApp: true,
    features: ['chat', 'search'],
    maxContext: '4K tokens'
  },
  { 
    id: 'phi3', 
    name: 'Phi-3', 
    icon: 'atom', 
    color: '#9C27B0',
    description: 'Microsoft\'s efficient LLM',
    hasApp: false,
    features: ['chat', 'code'],
    maxContext: '4K tokens'
  },
  { 
    id: 'vicuna', 
    name: 'Vicuna', 
    icon: 'dolphin',
    color: '#FF9800',
    description: 'Fine-tuned from Llama 2',
    hasApp: false,
    features: ['chat'],
    maxContext: '4K tokens'
  },
  { 
    id: 'falcon', 
    name: 'Falcon', 
    icon: 'bird', 
    color: '#4CAF50',
    description: 'TII\'s powerful open source model',
    hasApp: false,
    features: ['chat', 'search'],
    maxContext: '2K tokens'
  },
  { 
    id: 'orca', 
    name: 'Orca 2', 
    icon: 'dolphin', 
    color: '#00BCD4',
    description: 'Microsoft\'s instruction-following model',
    hasApp: false,
    features: ['chat', 'reasoning'],
    maxContext: '4K tokens'
  },
  { 
    id: 'yi', 
    name: 'Yi', 
    icon: 'alpha-y', 
    color: '#607D8B',
    description: '01.AI\'s large language model',
    hasApp: false,
    features: ['chat', 'search', 'reasoning'],
    maxContext: '4K tokens'
  },
  { 
    id: 'stablelm', 
    name: 'StableLM', 
    icon: 'horse-variant', 
    color: '#FF5722',
    description: 'Stability AI\'s open source model',
    hasApp: false,
    features: ['chat'],
    maxContext: '4K tokens'
  },
  { 
    id: 'mpt', 
    name: 'MPT', 
    icon: 'lightning-bolt', 
    color: '#8BC34A',
    description: 'MosaicML\'s powerful transformer',
    hasApp: false,
    features: ['chat', 'code'],
    maxContext: '8K tokens'
  },
  { 
    id: 'pythia', 
    name: 'Pythia', 
    icon: 'snake', 
    color: '#FFC107',
    description: 'EleutherAI\'s suite of language models',
    hasApp: false,
    features: ['chat'],
    maxContext: '2K tokens'
  },
  { 
    id: 'openchat', 
    name: 'OpenChat', 
    icon: 'message-text', 
    color: '#03A9F4',
    description: 'Open source conversational AI model',
    hasApp: true,
    features: ['chat', 'search', 'reasoning'],
    maxContext: '8K tokens'
  }
];

// Downloadable file types for smart download button
const DOWNLOADABLE_FILE_TYPES = [
  // Video files
  {ext: '.mp4', type: 'video', icon: 'video-file', color: '#FF5722'},
  {ext: '.mkv', type: 'video', icon: 'video-file', color: '#FF5722'},
  {ext: '.avi', type: 'video', icon: 'video-file', color: '#FF5722'},
  {ext: '.mov', type: 'video', icon: 'video-file', color: '#FF5722'},
  {ext: '.webm', type: 'video', icon: 'video-file', color: '#FF5722'},
  // Audio files
  {ext: '.mp3', type: 'audio', icon: 'audio-file', color: '#9C27B0'},
  {ext: '.flac', type: 'audio', icon: 'audio-file', color: '#9C27B0'},
  {ext: '.wav', type: 'audio', icon: 'audio-file', color: '#9C27B0'},
  {ext: '.ogg', type: 'audio', icon: 'audio-file', color: '#9C27B0'},
  // Document files
  {ext: '.pdf', type: 'document', icon: 'file-pdf-box', color: '#F44336'},
  {ext: '.doc', type: 'document', icon: 'file-word-box', color: '#2196F3'},
  {ext: '.docx', type: 'document', icon: 'file-word-box', color: '#2196F3'},
  {ext: '.xls', type: 'document', icon: 'file-excel-box', color: '#4CAF50'},
  {ext: '.xlsx', type: 'document', icon: 'file-excel-box', color: '#4CAF50'},
  {ext: '.ppt', type: 'document', icon: 'file-powerpoint-box', color: '#FF9800'},
  {ext: '.pptx', type: 'document', icon: 'file-powerpoint-box', color: '#FF9800'},
  // Archive files
  {ext: '.zip', type: 'archive', icon: 'zip-box', color: '#607D8B'},
  {ext: '.rar', type: 'archive', icon: 'zip-box', color: '#607D8B'},
  {ext: '.7z', type: 'archive', icon: 'zip-box', color: '#607D8B'},
  {ext: '.tar', type: 'archive', icon: 'zip-box', color: '#607D8B'},
  {ext: '.gz', type: 'archive', icon: 'zip-box', color: '#607D8B'},
  // Image files
  {ext: '.jpg', type: 'image', icon: 'file-image', color: '#03A9F4'},
  {ext: '.jpeg', type: 'image', icon: 'file-image', color: '#03A9F4'},
  {ext: '.png', type: 'image', icon: 'file-image', color: '#03A9F4'},
  {ext: '.gif', type: 'image', icon: 'file-image', color: '#03A9F4'},
  {ext: '.webp', type: 'image', icon: 'file-image', color: '#03A9F4'},
  // Android APK files
  {ext: '.apk', type: 'application', icon: 'android', color: '#8BC34A'},
];

// Add RSS feed data constant after the MOST_VISITED data
const RSS_NEWS_FEED = [
  {
    id: 'news1',
    title: 'Global Tech Summit Announces Revolutionary AI Products',
    source: 'TechCrunch',
    time: '2 hours ago',
    imageUrl: 'https://picsum.photos/id/1/200/200'
  },
  {
    id: 'news2',
    title: 'Latest Smartphone Breaks All Battery Life Records',
    source: 'The Verge',
    time: '4 hours ago',
    imageUrl: 'https://picsum.photos/id/2/200/200'
  },
  {
    id: 'news3',
    title: 'Digital Privacy Laws Set to Change Next Month',
    source: 'Wired',
    time: '5 hours ago',
    imageUrl: 'https://picsum.photos/id/3/200/200'
  },
  {
    id: 'news4',
    title: 'Breakthrough in Quantum Computing Announced',
    source: 'Science Daily',
    time: '8 hours ago',
    imageUrl: 'https://picsum.photos/id/4/200/200'
  },
  {
    id: 'news5',
    title: 'New Social Media Platform Gains 10 Million Users in One Week',
    source: 'Social Media Today',
    time: '12 hours ago',
    imageUrl: 'https://picsum.photos/id/5/200/200'
  }
];

// Add the fetchRssNews function after the existing constant definitions
const fetchRssNews = async () => {
  try {
    // In a real implementation, this would use a free RSS feed API
    // For now, we'll return our sample data
    return RSS_NEWS_FEED;
  } catch (error) {
    console.error('Error fetching RSS news:', error);
    return RSS_NEWS_FEED; // Fallback to sample data
  }
};

const BrowserScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const webViewRef = useRef<any>(null);
  const searchInputRef = useRef<TextInput>(null);
  
  // States
  const [url, setUrl] = useState<string>('');
  const [currentUrl, setCurrentUrl] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [canGoBack, setCanGoBack] = useState<boolean>(false);
  const [canGoForward, setCanGoForward] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [selectedSearchEngine, setSelectedSearchEngine] = useState(SEARCH_ENGINES[0]);
  const [selectedCategory, setSelectedCategory] = useState(SEARCH_CATEGORIES[0].id);
  const [isSearchMode, setIsSearchMode] = useState<boolean>(true);
  const [showSearchEngines, setShowSearchEngines] = useState<boolean>(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState<boolean>(false);
  const [isTorrentMode, setIsTorrentMode] = useState<boolean>(false);
  const [selectedTorrentEngine, setSelectedTorrentEngine] = useState(TORRENT_ENGINES[0]);
  const [showAiChat, setShowAiChat] = useState(false);
  const [searchMode, setSearchMode] = useState<'web' | 'torrent' | 'ai' | 'scraper'>('web');
  const [selectedAiModel, setSelectedAiModel] = useState(AI_MODELS[0]);
  const [isDesktopMode, setIsDesktopMode] = useState<boolean>(false);
  const [aiMessages, setAiMessages] = useState<Array<{
    role: 'user' | 'assistant' | 'system',
    content: string, 
    model?: string,
    timestamp?: number
  }>>([
    { 
      role: 'system', 
      content: 'You are a helpful assistant powered by open source AI. Answer questions accurately and concisely.'
    },
    { 
      role: 'assistant', 
      content: 'Hello! I\'m your AI assistant powered by open source models. How can I help you today?',
      model: AI_MODELS[0].name,
      timestamp: Date.now()
    }
  ]);
  const [aiInputText, setAiInputText] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const aiChatScrollRef = useRef<ScrollView>(null);
  
  // Animations
  const searchBarWidth = useRef(new Animated.Value(Dimensions.get('window').width - 120)).current;
  const headerOpacity = useRef(new Animated.Value(1)).current;
  const progressAnimation = useRef(new Animated.Value(0)).current;
  const searchBarScaleAnimation = useRef(new Animated.Value(1)).current;
  
  // Add new AI-related state
  const [aiSearchMode, setAiSearchMode] = useState<'web' | 'image' | 'academic' | 'combined'>('combined');
  const [aiThinking, setAiThinking] = useState<{status: string, progress: number} | null>(null);
  const [aiFeatures, setAiFeatures] = useState<{
    webSearch: boolean,
    imageGen: boolean,
    codeInterp: boolean,
    dataAnalysis: boolean,
    translation: boolean
  }>({
    webSearch: true,
    imageGen: false,
    codeInterp: false,
    dataAnalysis: false,
    translation: false
  });
  
  // Add new state variables for smart download button
  const [isDownloadable, setIsDownloadable] = useState<boolean>(false);
  const [smartDownloadEnabled, setSmartDownloadEnabled] = useState<boolean>(true);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadFileName, setDownloadFileName] = useState<string>('');
  
  // Add file information state
  const [fileInfo, setFileInfo] = useState<{
    name: string,
    extension: string,
    size?: string,
    type: string,
    icon: string,
    color: string
  } | null>(null);
  
  // Add RSS news state to BrowserScreen component's state variables
  const [rssNews, setRssNews] = useState<typeof RSS_NEWS_FEED>([]);
  const [isLoadingNews, setIsLoadingNews] = useState<boolean>(true);
  
  // Handle URL from route params (for navigation from other screens)
  useEffect(() => {
    if (route.params && (route.params as any).url) {
      const incomingUrl = (route.params as any).url;
      console.log('Received URL from params:', incomingUrl);
      
      setUrl(incomingUrl);
      setCurrentUrl(incomingUrl);
      setIsSearchMode(false);
      
      // Clear the params to avoid reloading on focus
      navigation.setParams({ url: undefined });
    }
  }, [route.params]);
  
  // Get domain from URL
  const getDomainFromUrl = (url: string): string => {
    try {
      // Extract domain from URL
      let domain = url;
      
      // Remove protocol
      if (domain.includes('://')) {
        domain = domain.split('://')[1];
      }
      
      // Remove path, query params, and other parts after domain
      if (domain.includes('/')) {
        domain = domain.split('/')[0];
      }
      
      // Clean up www. prefix if present
      if (domain.startsWith('www.')) {
        domain = domain.substring(4);
      }
      
      return domain;
    } catch (error) {
      // Return original URL if any error occurs
      console.log('Error parsing domain:', error);
      return url;
    }
  };
  
  // Handle back navigation
  const handleBackNavigation = () => {
    if (isSearchMode) {
      navigation.goBack();
      return true;
    } else if (webViewRef.current?.canGoBack) {
      webViewRef.current?.goBack();
      return true;
    } else {
      setIsSearchMode(true);
      setSearchQuery('');
      setCurrentUrl('');
      return true;
    }
  };
  
  // Add back button handler
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackNavigation
    );

    return () => backHandler.remove();
  }, [isSearchMode]);
  
  // Handle back button press in header
  const handleBack = () => {
    handleBackNavigation();
  };
  
  // Handle forward navigation
  const handleForward = () => {
    if (webViewRef.current && !isSearchMode) {
      webViewRef.current.goForward();
    }
  };
  
  // Handle refresh
  const handleRefresh = () => {
    if (webViewRef.current && !isSearchMode) {
      webViewRef.current.reload();
    }
  };
  
  // Handle URL submit
  const handleUrlSubmit = () => {
    // Handle empty query
    if (!searchQuery.trim()) {
      return;
    }
    
    // If we're in scraper mode, navigate to ScraperScreen with the search query
    if (searchMode === 'scraper') {
      navigation.navigate('ScraperScreen', { 
        searchQuery: searchQuery.trim()
      });
      return;
    }
    
    // Handle other modes as before
    if (isTorrentMode) {
      navigation.navigate('WebTorrentScreen', { 
        searchQuery: searchQuery.trim(),
        searchEngine: selectedTorrentEngine.id
      });
      return;
    }
    
    // Process the URL for regular web search
    let processedUrl = searchQuery.trim();
    
    // Convert to https:// if it's a direct URL
    if (!processedUrl.startsWith('http') && !processedUrl.startsWith('file') && 
        (processedUrl.includes('.com') || processedUrl.includes('.org') || 
         processedUrl.includes('.net') || processedUrl.includes('.io') || 
         processedUrl.includes('.gov') || processedUrl.includes('.edu') || 
         processedUrl.includes('.co'))) {
      processedUrl = 'https://' + processedUrl;
    } 
    // Treat as a search using the selected search engine and category
    else if (processedUrl.includes(' ') || !processedUrl.includes('.')) {
      // Check if search engine has custom URL formatter
      if (selectedSearchEngine.formatUrl) {
        processedUrl = selectedSearchEngine.formatUrl(processedUrl);
      } else {
        // Add category parameter based on selected category
        let categoryParam = '';
        
        // If torrent category is selected, redirect to WebTorrent screen
        if (selectedCategory === 'torrents') {
          navigation.navigate('WebTorrentScreen', { 
            searchQuery: searchQuery.trim(),
            searchEngine: 'all'
          });
          return;
        }
        
        // Handle different categories
        switch(selectedCategory) {
          case 'images':
            categoryParam = selectedSearchEngine.id === 'google' ? '&tbm=isch' : 
                           selectedSearchEngine.id === 'bing' ? '&scope=images' : 
                           selectedSearchEngine.id === 'duckduckgo' ? '&ia=images' : '';
            break;
          // Other cases here...
        }
        
        processedUrl = `${selectedSearchEngine.url}${encodeURIComponent(processedUrl)}${categoryParam}`;
      }
    }
    
    setUrl(processedUrl);
    setIsSearchMode(false);
    setIsFocused(false);
    Keyboard.dismiss();
  };
  
  // Handle site item press
  const handleSitePress = (site: typeof MOST_VISITED[0]) => {
    setUrl(site.url);
    setCurrentUrl(site.url);
    setIsSearchMode(false);
  };
  
  // Handle search input focus
  const handleSearchFocus = () => {
    setIsFocused(true);
    if (!isSearchMode) {
      setSearchQuery(currentUrl);
    }
    
    // Animate search bar to full width
    Animated.timing(searchBarWidth, {
      toValue: width - 32,
      duration: 200,
      useNativeDriver: false,
    }).start();
    
    // Hide header elements
    Animated.timing(headerOpacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };
  
  // Handle search input blur
  const handleSearchBlur = () => {
    if (!searchQuery.trim()) {
      setIsFocused(false);
    }
    
    // If not in search mode and no text, revert to showing URL
    if (!isSearchMode && !isFocused) {
      setSearchQuery('');
    }
    
    // Animate search bar back to original width if not in search mode
    if (!isSearchMode && !isFocused) {
      Animated.timing(searchBarWidth, {
        toValue: width - 120,
        duration: 200,
        useNativeDriver: false,
      }).start();
      
      // Show header elements
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  };
  
  // Handle search query change
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    
    // Filter suggestions based on input
    if (text.trim()) {
      const filtered = SEARCH_SUGGESTIONS.filter(suggestion => 
        suggestion.toLowerCase().includes(text.toLowerCase())
      );
      setSearchSuggestions(filtered);
    } else {
      setSearchSuggestions([]);
    }
  };
  
  // Get file extension from URL
  const getFileExtension = (url: string): string => {
    try {
      // Remove query parameters and hash
      const cleanUrl = url.split(/[?#]/)[0];
      // Get the filename
      const fileName = cleanUrl.split('/').pop() || '';
      // Extract extension
      const extension = fileName.includes('.') 
        ? '.' + fileName.split('.').pop()?.toLowerCase() 
        : '';
      return extension;
    } catch (error) {
      return '';
    }
  };
  
  // Check if URL contains known download parameters
  const hasDownloadParams = (url: string): boolean => {
    const lowerUrl = url.toLowerCase();
    return lowerUrl.includes('download=') || 
           lowerUrl.includes('dl=1') || 
           lowerUrl.includes('attachment') ||
           lowerUrl.includes('getfile');
  };
  
  // Check if content disposition header suggests a download
  const isContentDispositionDownload = (headers: any): boolean => {
    if (!headers || !headers['content-disposition']) return false;
    const contentDisposition = headers['content-disposition'].toLowerCase();
    return contentDisposition.includes('attachment') || 
           contentDisposition.includes('filename=');
  };
  
  // Get file size in human-readable format
  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return 'Unknown size';
    
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Byte';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i)) + ' ' + sizes[i];
  };
  
  // Check if the current URL is a downloadable file
  const checkIfDownloadable = (url: string, headers?: any): boolean => {
    if (!smartDownloadEnabled || !url) return false;
    
    // Get the file extension
    const extension = getFileExtension(url);
    
    // Check if it's a known file type
    const fileType = DOWNLOADABLE_FILE_TYPES.find(type => type.ext === extension);
    
    // Check for download indicators in URL
    const hasDownloadIndicators = url.toLowerCase().includes('download') || 
                                  url.toLowerCase().includes('file') || 
                                  hasDownloadParams(url);
                                  
    // Check content disposition header
    const isAttachment = headers ? isContentDispositionDownload(headers) : false;
    
    // If it's a known file type or has download indicators
    if (fileType || hasDownloadIndicators || isAttachment) {
      // Create file info object
      const fileName = url.split('/').pop()?.split('?')[0] || 'download';
      
      setFileInfo({
        name: fileName,
        extension: extension,
        type: fileType?.type || 'file',
        icon: fileType?.icon || 'file-download',
        color: fileType?.color || '#4A00E0',
        size: undefined // Size would be determined after HEAD request
      });
      
      return true;
    }
    
    return false;
  };
  
  // Handle WebView navigation state change
  const handleNavigationStateChange = (navState: any) => {
    setCurrentUrl(navState.url);
    setTitle(navState.title);
    setCanGoBack(navState.canGoBack);
    setCanGoForward(navState.canGoForward);
    
    // Check if the URL is a downloadable file
    const isFileDownloadable = checkIfDownloadable(navState.url, navState.headers);
    setIsDownloadable(isFileDownloadable);
    
    if (isFileDownloadable && fileInfo) {
      setDownloadFileName(fileInfo.name);
      
      // In a real implementation, you might make a HEAD request to get file size
      // This is just a placeholder to demonstrate the concept
      if (!fileInfo.size && navState.headers && navState.headers['content-length']) {
        const size = parseInt(navState.headers['content-length'], 10);
        setFileInfo({
          ...fileInfo,
          size: formatFileSize(size)
        });
      }
    }
  };
  
  // Handle WebView loading progress
  const handleLoadProgress = ({ nativeEvent }: any) => {
    const { progress } = nativeEvent;
    setProgress(progress);
    
    Animated.timing(progressAnimation, {
      toValue: progress,
      duration: 100,
      useNativeDriver: false,
    }).start();
    
    if (progress === 1) {
      setTimeout(() => {
        setIsLoading(false);
      }, 300);
    } else {
      setIsLoading(true);
    }
  };
  
  // Handle share button press
  const handleShare = async () => {
    if (currentUrl) {
      try {
        await Share.share({
          message: `Check out this link: ${currentUrl}`,
          url: currentUrl,
        });
      } catch (error) {
        console.error('Error sharing url:', error);
      }
    }
  };
  
  // Handle copy URL
  const handleCopyUrl = () => {
    if (currentUrl) {
      Clipboard.setString(currentUrl);
      // Could show a toast here
    }
    setShowOptionsMenu(false);
  };
  
  // Handle incognito mode
  const handleOpenIncognito = () => {
    // Implementation for incognito mode
    setShowOptionsMenu(false);
    ToastAndroid.show('Opening incognito tab', ToastAndroid.SHORT);
  };
  
  // Handle open new tab
  const handleNewTab = () => {
    setIsSearchMode(true);
    setSearchQuery('');
    setCurrentUrl('');
    setShowOptionsMenu(false);
    ToastAndroid.show('New tab opened', ToastAndroid.SHORT);
  };
  
  // Handle desktop mode
  const handleDesktopMode = () => {
    // Toggle desktop mode
    setIsDesktopMode(!isDesktopMode);
    setShowOptionsMenu(false);
    ToastAndroid.show(`Desktop mode ${isDesktopMode ? 'disabled' : 'enabled'}`, ToastAndroid.SHORT);
  };
  
  // Handle downloads
  const handleDownloads = () => {
    // Navigate to download manager
    setShowOptionsMenu(false);
    // @ts-ignore - Navigation type definition issue
    navigation.navigate('VideoDownloaderScreen');
  };
  
  // Handle bookmarks
  const handleBookmarks = () => {
    // Implementation for bookmarks
    setShowOptionsMenu(false);
    ToastAndroid.show('Bookmarks feature coming soon', ToastAndroid.SHORT);
  };
  
  // Handle history
  const handleHistory = () => {
    // Implementation for history
    setShowOptionsMenu(false);
    ToastAndroid.show('Browsing history feature coming soon', ToastAndroid.SHORT);
  };
  
  // Handle settings
  const handleSettings = () => {
    // Navigate to settings screen
    setShowOptionsMenu(false);
    // @ts-ignore - Navigation type definition issue
    navigation.navigate('SettingsScreen');
  };
  
  // Handle find in page
  const handleFindInPage = () => {
    // Implementation for find in page
    setShowOptionsMenu(false);
  };
  
  // Handle search engine selection
  const handleSearchEngineSelect = (engine: any) => {
    if (isTorrentMode) {
      setSelectedTorrentEngine(engine);
    } else {
      setSelectedSearchEngine(engine);
    }
    setShowSearchEngines(false);
  };
  
  // Replace the search icon press handler to include AI mode toggle
  const handleSearchModeToggle = () => {
    if (isLoading && !isSearchMode) {
      webViewRef.current?.stopLoading();
      setIsLoading(false);
      return;
    }
    
    // Cycle through modes: web -> torrent -> ai -> scraper -> web
    if (searchMode === 'web') {
      // Currently in web mode, switch to torrent
      setIsTorrentMode(true);
      setShowAiChat(false);
      setSearchMode('torrent');
    } else if (searchMode === 'torrent') {
      // Currently in torrent mode, switch to AI
      setIsTorrentMode(false);
      setShowAiChat(true);
      setSearchMode('ai');
    } else if (searchMode === 'ai') {
      // Currently in AI mode, switch to scraper
      setIsTorrentMode(false);
      setShowAiChat(false);
      setSearchMode('scraper');
    } else {
      // Currently in scraper mode, switch back to web
      setIsTorrentMode(false);
      setShowAiChat(false);
      setSearchMode('web');
    }
    
    setIsSearchMode(true);
    if (!isFocused && !searchQuery) {
      setSearchQuery('');
    }
  };
  
  // Add function to toggle AI features
  const toggleAiFeature = (feature: keyof typeof aiFeatures) => {
    setAiFeatures(prev => ({
      ...prev,
      [feature]: !prev[feature]
    }));
  };
  
  // Update the AI chat submission to be more robust
  const handleAiChatSubmit = (query: string) => {
    if (!aiInputText.trim()) return;
    
    // Add user message
    const userMessage = { 
      role: 'user' as const, 
      content: aiInputText,
      timestamp: Date.now()
    };
    setAiMessages(prev => [...prev, userMessage]);
    setAiInputText('');
    
    // Simulate AI thinking with progress
    setIsAiTyping(true);
    setAiThinking({ status: 'Processing query...', progress: 0 });
    
    // Scroll to bottom
    setTimeout(() => {
      aiChatScrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
    
    // Show simulated thinking progress
    let progress = 0;
    const progressInterval = setInterval(() => {
      progress += 0.1;
      if (progress <= 0.9) {
        setAiThinking(prev => prev ? { ...prev, progress } : null);
      } else {
        clearInterval(progressInterval);
        
        // Simulate checking if web search is needed
        if (aiFeatures.webSearch && needsWebSearch(userMessage.content)) {
          setAiThinking({ status: 'Searching the web for information...', progress: 0.9 });
          
          // Simulate web search completion after a delay
          setTimeout(() => {
            setAiThinking({ status: 'Generating response...', progress: 0.95 });
            setTimeout(generateAiResponse, 500);
          }, 1000);
        } else {
          setAiThinking({ status: 'Generating response...', progress: 0.95 });
          setTimeout(generateAiResponse, 500);
        }
      }
    }, 100);
    
    // Function to determine if web search might be needed
    const needsWebSearch = (query: string) => {
      const searchTerms = [
        'what is', 'who is', 'how to', 'when did', 'where is',
        'latest', 'news', 'current', 'recent', 'today',
        'weather', 'stock', 'price', 'event'
      ];
      
      return searchTerms.some(term => query.toLowerCase().includes(term));
    };
    
    // Generate AI response
    const generateAiResponse = () => {
      // Create a thoughtful response based on the user's input
      let aiResponse = '';
      const userInput = userMessage.content.toLowerCase();
      
      // Handle different query types with more advanced responses
      if (userInput.includes('hello') || userInput.includes('hi')) {
        aiResponse = `Hello! How can I assist you today?`;
      } else if (userInput.includes('how are you')) {
        aiResponse = `I'm functioning well, thank you for asking! How can I help you?`;
      } else if (userInput.includes('help')) {
        aiResponse = `I'd be happy to help. I can assist with information, answer questions, help with problem-solving, or just chat. What specifically do you need help with?`;
      } else if (userInput.includes('weather')) {
        aiResponse = `I notice you're asking about weather. While I don't have access to real-time weather data, I can help you formulate a search query or navigate to a weather service. Would you like me to search for weather information for your area?`;
      } else if (userInput.includes('search')) {
        aiResponse = `You can search the web by switching to web mode using the icon on the left of the search bar. Alternatively, I can perform a search for you if you enable the web search feature. Would you like me to do that?`;
      } else if (userInput.includes('torrent')) {
        aiResponse = `You can search for torrents by switching to torrent mode using the icon on the left of the search bar. Remember to always respect copyright laws and only download content you have the right to access.`;
      } else if (userInput.includes('thank')) {
        aiResponse = `You're very welcome! Let me know if there's anything else I can help with.`;
      } else if (userInput.includes('code') || userInput.includes('program')) {
        aiResponse = `I see you're asking about code. I can help explain programming concepts, debug issues, or suggest code snippets. Could you provide more details about what you're working on?`;
      } else if (userInput.includes('translate')) {
        aiResponse = `I can help with translations between many languages. Please specify the text you want to translate and the target language.`;
      } else if (userInput.includes('image') || userInput.includes('picture')) {
        aiResponse = `I notice you're asking about images. While I can't generate images directly in this interface, I can help you find images or explain concepts related to image processing. Would you like me to search for images related to your query?`;
      } else if (aiFeatures.webSearch && needsWebSearch(userInput)) {
        aiResponse = `Based on my search, I found some information about "${userMessage.content}". [This would display actual search results in a real implementation]. Would you like me to elaborate on any particular aspect?`;
      } else {
        aiResponse = `That's an interesting point about "${userMessage.content}". I can provide more information on this topic if you'd like. Is there a specific aspect you're curious about?`;
      }
      
      // Add AI response to chat
      const aiResponseMsg = { 
        role: 'assistant' as const, 
        content: aiResponse,
        model: selectedAiModel.name,
        timestamp: Date.now()
      };
      setAiMessages(prev => [...prev, aiResponseMsg]);
      setIsAiTyping(false);
      setAiThinking(null);
      
      // Scroll to bottom
      setTimeout(() => {
        aiChatScrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    };
  };
  
  // Add function to handle direct AI search
  const handleAiSearch = (query: string) => {
    // Set search mode and query
    setIsSearchMode(true);
    setShowAiChat(true);
    setSearchMode('ai');
    
    // Create system message for search context
    const systemMessage = {
      role: 'system' as const,
      content: `User is searching for information about: "${query}". Please provide a helpful, accurate, and concise response.`,
      timestamp: Date.now()
    };
    
    // Create user message
    const userMessage = {
      role: 'user' as const,
      content: `Search for: ${query}`,
      timestamp: Date.now()
    };
    
    // Set messages
    setAiMessages([
      { role: 'system', content: 'You are a helpful assistant powered by open source AI. Answer questions accurately and concisely.' },
      systemMessage,
      userMessage
    ]);
    
    // Simulate response
    setIsAiTyping(true);
    setAiThinking({ status: 'Searching for information...', progress: 0.2 });
    
    // Handle search simulation
    setTimeout(() => {
      setAiThinking({ status: 'Analyzing results...', progress: 0.6 });
      
      setTimeout(() => {
        setAiThinking({ status: 'Generating response...', progress: 0.9 });
        
        setTimeout(() => {
          // Generate AI response to search
          const aiResponse = {
            role: 'assistant' as const,
            content: `Here's what I found about "${query}":\n\nThis would contain actual search results in a real implementation. I can provide more specific information if you refine your search query.\n\nIs there a particular aspect of "${query}" you're interested in?`,
            model: selectedAiModel.name,
            timestamp: Date.now()
          };
          
          setAiMessages(prev => [...prev, aiResponse]);
          setIsAiTyping(false);
          setAiThinking(null);
          
          // Scroll to bottom
          setTimeout(() => {
            aiChatScrollRef.current?.scrollToEnd({ animated: true });
          }, 100);
        }, 500);
      }, 800);
    }, 1000);
  };
  
  // Add function to format timestamp
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  // Add the missing render functions
  // Render category item
  const renderCategoryItem = ({ item }: { item: typeof SEARCH_CATEGORIES[0] }) => {
    const isSelected = selectedCategory === item.id;
    
    return (
      <TouchableOpacity 
        style={[styles.categoryItem, isSelected && styles.categoryItemSelected]}
        onPress={() => setSelectedCategory(item.id)}
      >
        <MaterialCommunityIcons 
          name={getCategoryIcon(item.id)}
          size={16} 
          color={isSelected ? '#4A00E0' : '#5F6368'} 
          style={styles.categoryIcon}
        />
        <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };
  
  // Helper function to get category icons
  const getCategoryIcon = (id: string): string => {
    switch(id) {
      case 'all': return 'earth';
      case 'comics': return 'book-open-page-variant';
      case 'anime': return 'animation';
      case 'movies': return 'movie';
      case 'music': return 'music';
      case 'software': return 'apps';
      case 'games': return 'gamepad-variant';
      case 'ebooks': return 'book';
      case 'crypto': return 'bitcoin';
      case 'darkweb': return 'web';
      default: return 'earth';
    }
  };
  
  // Render suggestion item
  const renderSuggestionItem = ({ item }: { item: string }) => {
    return (
      <TouchableOpacity 
        style={styles.suggestionItem}
        onPress={() => {
          setSearchQuery(item);
          handleUrlSubmit();
        }}
      >
        <MaterialIcons name="search" size={20} color="#5F6368" style={styles.suggestionIcon} />
        <Text style={styles.suggestionText}>{item}</Text>
      </TouchableOpacity>
    );
  };
  
  // Render site item
  const renderSiteItem = ({ item }: { item: typeof MOST_VISITED[0] }) => {
    return (
      <TouchableOpacity 
        style={styles.siteItem}
        onPress={() => handleSitePress(item)}
      >
        <View style={[styles.siteIconContainer, { backgroundColor: item.color + '15' }]}>
          {item.icon ? (
            <Image 
              source={{ uri: item.icon }} 
              style={styles.siteIcon}
              onError={() => {}} // Handle error silently
            />
          ) : (
            <MaterialIcons name="public" size={24} color={item.color} />
          )}
        </View>
        <Text style={styles.siteTitle} numberOfLines={1}>{item.title}</Text>
      </TouchableOpacity>
    );
  };
  
  // Render browser tool item
  const renderBrowserToolItem = ({ item }: { item: typeof BROWSER_TOOLS[0] }) => {
    return (
      <TouchableOpacity 
        style={styles.toolItem}
        onPress={() => handleToolPress(item)}
      >
        <View style={[styles.toolIconContainer, { 
          backgroundColor: item.color + '15', 
          borderColor: item.color,  
          borderWidth: 2,
          shadowColor: item.color
        }]}>
          <MaterialCommunityIcons 
            name={item.icon} 
            size={26} 
            color={item.color}
          />
        </View>
        <Text style={styles.toolTitle} numberOfLines={1}>{item.title}</Text>
      </TouchableOpacity>
    );
  };
  
  // Handle tool press
  const handleToolPress = (tool: typeof BROWSER_TOOLS[0]) => {
    switch(tool.id) {
      case 'vpn':
        // @ts-ignore - Navigation type definition issue
        navigation.navigate('VpnScreen');
        break;
      case 'security':
        // @ts-ignore - Navigation type definition issue
        navigation.navigate('SecuritySuiteScreen');
        break;
      case 'download':
        // @ts-ignore - Navigation type definition issue
        navigation.navigate('VideoDownloaderScreen');
        break;
      case 'torrent':
        // @ts-ignore - Navigation type definition issue
        navigation.navigate('WebTorrentScreen');
        break;
      case 'points':
        // @ts-ignore - Navigation type definition issue
        navigation.navigate('PointsScreen');
        break;
      case 'adblock':
        // Implementation for ad block
        ToastAndroid.show('Ad blocking settings', ToastAndroid.SHORT);
        break;
      case 'translate':
        // Implementation for translate
        ToastAndroid.show('Translate feature activated', ToastAndroid.SHORT);
        break;
      case 'proxy':
        // @ts-ignore - Navigation type definition issue
        navigation.navigate('VpnScreen', { initialTab: 'proxy' });
        break;
      default:
        break;
    }
  };
  
  // Handle download button press
  const handleDownload = async () => {
    if (!currentUrl) return;
    
    try {
      setIsDownloading(true);
      setDownloadProgress(0);
      
      // Show a toast message indicating download has started
      ToastAndroid.show(`Downloading ${downloadFileName}...`, ToastAndroid.SHORT);
      
      // In a real implementation, you would use a proper download manager
      // This is a placeholder for the actual download logic
      
      // Simulate download progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += 0.1;
        setDownloadProgress(Math.min(progress, 1));
        
        if (progress >= 1) {
          clearInterval(interval);
          setIsDownloading(false);
          ToastAndroid.show(`Downloaded ${downloadFileName} to Downloads folder`, ToastAndroid.LONG);
        }
      }, 300);
      
    } catch (error) {
      console.error('Download error:', error);
      setIsDownloading(false);
      ToastAndroid.show('Download failed', ToastAndroid.SHORT);
    }
  };
  
  // Toggle smart download feature
  const toggleSmartDownload = () => {
    setSmartDownloadEnabled(prev => !prev);
    ToastAndroid.show(
      `Smart download ${!smartDownloadEnabled ? 'enabled' : 'disabled'}`,
      ToastAndroid.SHORT
    );
    
    // Update visibility based on current URL and new setting
    if (!smartDownloadEnabled) {
      setIsDownloadable(checkIfDownloadable(currentUrl));
    } else {
      setIsDownloadable(false);
    }
  };
  
  // Add to options menu items
  const renderOptionsMenu = () => {
    return (
      <Modal
        transparent={true}
        visible={showOptionsMenu}
        animationType="fade"
        onRequestClose={() => setShowOptionsMenu(false)}
      >
        <TouchableOpacity 
          style={styles.optionsMenuOverlay}
          activeOpacity={1}
          onPress={() => setShowOptionsMenu(false)}
        >
          <View style={styles.optionsMenuContainer}>
            <TouchableOpacity 
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                handleNewTab();
              }}
            >
              <MaterialIcons name="add" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>New tab</Text>
        </TouchableOpacity>
        
            <TouchableOpacity
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                handleOpenIncognito();
              }}
            >
              <MaterialIcons name="incognito" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>New incognito tab</Text>
            </TouchableOpacity>
            
            <View style={styles.optionsMenuDivider} />
            
            <TouchableOpacity 
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                handleBookmarks();
              }}
            >
              <MaterialIcons name="bookmarks" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>Bookmarks</Text>
            </TouchableOpacity>
        
        <TouchableOpacity 
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                handleDownloads();
              }}
            >
              <MaterialIcons name="file-download" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>Downloads</Text>
        </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                handleHistory();
              }}
            >
              <MaterialIcons name="history" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>History</Text>
            </TouchableOpacity>
            
            <View style={styles.optionsMenuDivider} />
            
            <TouchableOpacity 
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                handleDesktopMode();
              }}
            >
              <MaterialIcons name="computer" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>Desktop site</Text>
              <View style={{flex: 1}} />
              <Switch 
                value={false} // Replace with actual state
                onValueChange={handleDesktopMode}
                thumbColor="#4A00E0"
                trackColor={{ false: '#E1E3E5', true: '#D1C4E9' }}
              />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                toggleSmartDownload();
              }}
            >
              <MaterialIcons name="file-download" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>Smart Download</Text>
              <View style={{flex: 1}} />
              <Switch 
                value={smartDownloadEnabled}
                onValueChange={toggleSmartDownload}
                thumbColor="#4A00E0"
                trackColor={{ false: '#E1E3E5', true: '#D1C4E9' }}
              />
            </TouchableOpacity>
            
            <View style={styles.optionsMenuDivider} />
            
            <TouchableOpacity 
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                handleFindInPage();
              }}
            >
              <MaterialIcons name="search" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>Find in page</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                handleShare();
              }}
            >
              <MaterialIcons name="share" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>Share...</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.optionsMenuItem}
              onPress={() => {
                setShowOptionsMenu(false);
                handleSettings();
              }}
            >
              <MaterialIcons name="settings" size={24} color="#202124" />
              <Text style={styles.optionsMenuItemText}>Settings</Text>
            </TouchableOpacity>
          </View>
            </TouchableOpacity>
      </Modal>
    );
  };
  
  // Render smart download button
  const renderSmartDownloadButton = () => {
    if (!isDownloadable || !smartDownloadEnabled || isSearchMode || !fileInfo) return null;
    
    return (
      <TouchableOpacity 
        style={[
          styles.smartDownloadButton,
          isDownloading && styles.smartDownloadButtonDisabled
        ]}
        onPress={handleDownload}
        disabled={isDownloading}
      >
        <LinearGradient
          colors={[fileInfo.color, shadeColor(fileInfo.color, -20)]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={styles.smartDownloadButtonGradient}
        >
          {isDownloading ? (
            <View style={styles.downloadingContainer}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.smartDownloadButtonText}>
                {Math.round(downloadProgress * 100)}%
              </Text>
        </View>
          ) : (
            <>
              <MaterialCommunityIcons name={fileInfo.icon} size={24} color="#FFFFFF" />
              <View style={styles.downloadButtonTextContainer}>
                <Text style={styles.smartDownloadButtonText}>
                  {fileInfo.name.length > 20 
                    ? fileInfo.name.substring(0, 17) + '...' 
                    : fileInfo.name}
            </Text>
                {fileInfo.size && (
                  <Text style={styles.downloadSizeText}>{fileInfo.size}</Text>
                )}
          </View>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  };
  
  // Helper function to darken or lighten a color
  const shadeColor = (color: string, percent: number): string => {
    let R = parseInt(color.substring(1, 3), 16);
    let G = parseInt(color.substring(3, 5), 16);
    let B = parseInt(color.substring(5, 7), 16);

    R = Math.round(R * (100 + percent) / 100);
    G = Math.round(G * (100 + percent) / 100);
    B = Math.round(B * (100 + percent) / 100);

    R = (R < 255) ? R : 255;
    G = (G < 255) ? G : 255;
    B = (B < 255) ? B : 255;

    const RR = ((R.toString(16).length === 1) ? "0" + R.toString(16) : R.toString(16));
    const GG = ((G.toString(16).length === 1) ? "0" + G.toString(16) : G.toString(16));
    const BB = ((B.toString(16).length === 1) ? "0" + B.toString(16) : B.toString(16));

    return "#" + RR + GG + BB;
  };
  
  // Update search bar to include AI search integration
  const renderSearchBar = () => {
    return (
      <View style={styles.searchContainer}>
                    <TouchableOpacity 
          style={styles.searchModeToggle}
          onPress={handleSearchModeToggle}
        >
          {searchMode === 'web' ? (
            <MaterialIcons name="search" size={20} color="#4A00E0" />
          ) : searchMode === 'torrent' ? (
            <MaterialCommunityIcons name="magnet" size={20} color="#FF5722" />
          ) : searchMode === 'scraper' ? (
            <MaterialCommunityIcons name="database-search" size={20} color="#FF5722" />
          ) : (
            <MaterialIcons name="psychology" size={20} color="#4A00E0" />
          )}
          <MaterialIcons name="arrow-drop-down" size={18} color="#5F6368" />
        </TouchableOpacity>
        
        <Animated.View style={[styles.searchBar, { width: searchBarWidth }]}>
          <View style={[
            searchMode === 'web' ? null : 
            searchMode === 'torrent' ? styles.torrentModeIndicator : 
            searchMode === 'scraper' ? styles.scraperModeIndicator : 
            styles.aiModeIndicator
          ]} />
          
          <TextInput
            ref={searchInputRef}
            style={styles.searchInput}
            value={searchMode === 'ai' ? aiInputText : (isFocused ? searchQuery : '')}
            onChangeText={searchMode === 'ai' ? setAiInputText : handleSearchChange}
            onFocus={handleSearchFocus}
            onBlur={handleSearchBlur}
            placeholder={
              searchMode === 'web' ? "Search or enter URL" : 
              searchMode === 'torrent' ? "Search for torrents..." : 
              searchMode === 'scraper' ? "Search dark web content..." :
              `Ask ${selectedAiModel.name}...`
            }
            placeholderTextColor="#9AA0A6"
            autoCapitalize="none"
            returnKeyType={searchMode === 'ai' ? "send" : "go"}
            onSubmitEditing={searchMode === 'ai' ? () => handleAiChatSubmit(aiInputText) : handleUrlSubmit}
          />
          
          {!searchMode === 'ai' && searchQuery && isFocused && (
                <TouchableOpacity 
              style={styles.aiSearchButton}
              onPress={() => handleAiSearch(searchQuery)}
                >
              <MaterialIcons name="psychology" size={20} color="#4A00E0" />
                </TouchableOpacity>
            )}
      
          {(searchMode === 'ai' ? aiInputText.length > 0 : searchQuery.length > 0) && (
        <TouchableOpacity 
              style={styles.clearButton}
          onPress={() => {
                if (searchMode === 'ai') {
                  setAiInputText('');
                } else {
                  setSearchQuery('');
                }
                searchInputRef.current?.focus();
              }}
            >
              <MaterialIcons name="clear" size={20} color="#9AA0A6" />
        </TouchableOpacity>
          )}
        
          {searchMode === 'ai' && (
        <TouchableOpacity 
              style={[
                styles.sendButton,
                aiInputText.length === 0 && styles.sendButtonDisabled
              ]}
              onPress={() => handleAiChatSubmit(aiInputText)}
              disabled={aiInputText.length === 0}
            >
              <MaterialIcons name="send" size={20} color={aiInputText.length > 0 ? selectedAiModel.color : "#9AA0A6"} />
        </TouchableOpacity>
          )}
        </Animated.View>
        
        <TouchableOpacity 
          style={styles.searchEngineButton}
          onPress={() => {
            if (searchMode === 'ai') {
              // Show AI model selector
              setShowSearchEngines(true);
            } else if (searchMode === 'scraper') {
              // Show scraper category selector
              Alert.alert(
                'Select Category',
                'Choose a category for your search:',
                SEARCH_CATEGORIES.map(category => ({
                  text: category.name,
                  onPress: () => setSelectedCategory(category.id)
                }))
              );
            } else {
              setShowSearchEngines(true);
            }
          }}
        >
          {searchMode === 'web' ? (
          <MaterialCommunityIcons 
              name={selectedSearchEngine.icon} 
              size={20} 
              color={selectedSearchEngine.color} 
            />
          ) : searchMode === 'torrent' ? (
            <MaterialCommunityIcons 
              name={selectedTorrentEngine.icon} 
              size={20} 
              color={selectedTorrentEngine.color} 
            />
          ) : searchMode === 'scraper' ? (
            <MaterialCommunityIcons 
              name="database-search" 
              size={20} 
              color="#FF5722" 
            />
          ) : (
            <MaterialCommunityIcons 
              name={selectedAiModel.icon} 
              size={20} 
              color={selectedAiModel.color} 
            />
          )}
        </TouchableOpacity>
      </View>
  );
};

  // ... existing StyleSheet code ...
  
  // Update StyleSheet to include scraper styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    height: 56,
    backgroundColor: '#FFF',
    borderBottomWidth: 0,
    marginBottom: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  headerTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    marginRight: 8,
  },
  logoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A00E0',
  },
  logoImage: {
    height: 24,
    width: 120,
  },
  headerRightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabCounter: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F3F4',
    borderRadius: 14,
    marginRight: 8,
  },
  tabCountText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#5F6368',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFF',
    zIndex: 1,
  },
    searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFF',
    zIndex: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EAED',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    height: 44,
    backgroundColor: '#F1F3F4',
    borderRadius: 22,
    paddingHorizontal: 12,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E1E3E5',
  },
    searchModeSelector: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 40,
      backgroundColor: '#F1F3F4',
      borderRadius: 20,
      marginRight: 8,
      paddingHorizontal: 4,
      borderWidth: 1,
      borderColor: '#E1E3E5',
    },
    searchModeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 16,
      marginHorizontal: 2,
    },
    searchModeButtonActive: {
      backgroundColor: '#4A00E0',
    },
    searchModeText: {
      fontSize: 12,
      color: '#5F6368',
      marginLeft: 4,
    },
    searchModeTextActive: {
      color: '#FFFFFF',
      fontWeight: '500',
    },
    searchBarWeb: {
      backgroundColor: '#F1F3F4',
      borderColor: '#4A00E0',
    },
    searchBarTorrent: {
      backgroundColor: '#FFF9F5',
      borderColor: '#FF5722',
    },
    searchBarAI: {
      backgroundColor: '#F0F0FF',
      borderColor: '#4A00E0',
    },
    searchBarScraper: {
      backgroundColor: '#FFF5F0',
      borderColor: '#FF5722',
    },
    searchModeIndicator: {
      position: 'absolute',
      height: '100%',
      width: 3,
      left: 42, // Position immediately to the right of the left icon
      backgroundColor: '#2196F3',
  },
  searchIcon: {
    marginRight: 8,
    padding: 4,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#202124',
    paddingVertical: 8,
  },
  searchEngineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  searchEngineSelector: {
    position: 'absolute',
    top: 64,
      right: 16,
    backgroundColor: '#FFF',
      borderRadius: 8,
      elevation: 5,
    shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    zIndex: 1000,
      width: 280,
      maxHeight: 450,
      overflow: 'hidden',
  },
  searchEngineSelectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E1E3E5',
  },
  searchEngineSelectorTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#202124',
  },
    searchEngineList: {
      maxHeight: 400,
    },
    searchEngineItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
    },
    selectedSearchEngineItem: {
      backgroundColor: '#F5F5F5',
    },
    searchEngineItemSeparator: {
      height: 1,
      backgroundColor: '#E1E3E5',
      marginHorizontal: 16,
  },
  searchEngineIcon: {
      width: 40,
      height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
    searchEngineInfo: {
      flex: 1,
      marginRight: 8,
  },
  searchEngineName: {
    fontSize: 14,
      fontWeight: '500',
    color: '#202124',
    },
    searchEngineDescription: {
      fontSize: 12,
      color: '#5F6368',
      marginTop: 2,
    },
    optionsMenuOverlay: {
    flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
      justifyContent: 'flex-start',
      alignItems: 'flex-end',
    },
    optionsMenuContainer: {
      width: 300,
      backgroundColor: '#FFF',
      borderRadius: 8,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      marginTop: 56,
      marginRight: 8,
      overflow: 'hidden',
    },
    optionsMenuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    optionsMenuItemText: {
      marginLeft: 16,
      fontSize: 16,
      color: '#202124',
    },
    optionsMenuDivider: {
      height: 1,
      backgroundColor: '#E1E3E5',
      marginVertical: 4,
  },
  refreshButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navigationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  progressBar: {
    height: 3,
    backgroundColor: '#4A00E0',
    marginBottom: 8,
    width: '100%',
  },
  searchContent: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  suggestionsList: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
  },
  suggestionIcon: {
    marginRight: 16,
  },
  suggestionText: {
    fontSize: 16,
    color: '#202124',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#5F6368',
    marginLeft: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  sitesList: {
    backgroundColor: '#FFF',
  },
  sitesListContent: {
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  siteItem: {
    width: (width - 32) / 4,
    alignItems: 'center',
    padding: 8,
  },
  siteIconContainer: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 28,
    marginBottom: 8,
  },
  siteIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  siteTitle: {
    fontSize: 12,
    color: '#202124',
    textAlign: 'center',
  },
  webView: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFF',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#202124',
    marginTop: 16,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#5F6368',
    textAlign: 'center',
    marginBottom: 24,
  },
  reloadButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#4A00E0',
    borderRadius: 4,
  },
  reloadButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFF',
  },
  bottomBar: {
      display: 'none',
      height: 0,
  },
  bottomBarButton: {
      display: 'none',
  },
  brandingContainer: {
    marginTop: 32,
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  brandingGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 12,
    width: '100%',
  },
  brandingText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  brandingTagline: {
    fontSize: 16,
    color: '#5F6368',
  },
  searchTitleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: '#FFF',
  },
  searchTitleText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A00E0',
  },
  headerSearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 8,
  },
  headerSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    backgroundColor: '#F1F3F4',
    borderRadius: 22,
    paddingHorizontal: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: '#E8EAED',
    flex: 1,
  },
  searchLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4A00E0',
    marginRight: 4,
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  scrollContent: {
    flexGrow: 1,
  },
  categoriesContainer: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
    paddingVertical: 0,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    zIndex: 10,
  },
  categoriesList: {
    paddingVertical: 8,
  },
  categoriesContent: {
    paddingHorizontal: 4,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginHorizontal: 5,
    borderRadius: 18,
    backgroundColor: '#F1F3F4',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  categoryItemSelected: {
    backgroundColor: '#E8E0FF',
    borderWidth: 1,
    borderColor: '#4A00E0',
  },
  categoryIcon: {
    marginRight: 4,
  },
  categoryText: {
    fontSize: 13,
    color: '#5F6368',
  },
  categoryTextSelected: {
    color: '#4A00E0',
    fontWeight: '500',
  },
  emptySearchContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFF',
  },
  emptySearchText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#5F6368',
    marginBottom: 16,
  },
  emptySearchSubText: {
    fontSize: 14,
    color: '#5F6368',
    textAlign: 'center',
  },
  searchButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#4A00E0',
    borderRadius: 4,
  },
  searchButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFF',
  },
  toolItem: {
    width: (width - 32) / 4,
    alignItems: 'center',
    padding: 8,
    marginBottom: 4,
  },
  toolIconContainer: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
    marginBottom: 8,
    elevation: 0,
    shadowOpacity: 0,
    overflow: 'hidden',
  },
  toolIcon: {
  },
  toolTitle: {
    fontSize: 12,
    color: '#202124',
    textAlign: 'center',
    fontWeight: '500',
  },
  toolsList: {
    backgroundColor: '#FFF',
  },
  toolsListContent: {
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
    aiModeIndicator: {
      position: 'absolute',
      height: '100%',
      width: 3,
      right: 42, // Position to the left of the right icon
      backgroundColor: '#4A00E0',
    },
    activeBottomBarButton: {
      backgroundColor: 'rgba(255, 87, 34, 0.1)',
    },
    searchModeToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      height: 40,
      width: 40,
    },
    searchInput: {
      flex: 1,
      height: '100%',
      fontSize: 16,
      color: '#202124',
      padding: 0,
      fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    },
    scraperModeIndicator: {
      position: 'absolute',
      height: '100%',
      width: 3,
      right: 42, // Position to the left of the right icon
      backgroundColor: '#FF9800',
    },
    clearButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    aiSearchButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sendButton: {
      width: 40,
      height: 40,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sendButtonDisabled: {
      opacity: 0.5,
    },
    aiChatContainer: {
      flex: 1,
      backgroundColor: '#F8F9FA',
    },
    aiChatMessagesContainer: {
      flex: 1,
    },
    aiChatMessagesContent: {
      padding: 16,
      paddingBottom: 16,
    },
    messageBubbleContainer: {
      flexDirection: 'row',
      marginBottom: 16,
      maxWidth: '85%',
    },
    userMessageContainer: {
      alignSelf: 'flex-end',
      flexDirection: 'row-reverse',
    },
    assistantMessageContainer: {
      alignSelf: 'flex-start',
    },
    avatarContainer: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: '#4A00E0',
      justifyContent: 'center',
      alignItems: 'center',
      marginHorizontal: 8,
    },
    userAvatarContainer: {
      backgroundColor: '#1A73E8',
    },
    messageBubble: {
      padding: 12,
      borderRadius: 16,
      maxWidth: '80%',
    },
    userMessageBubble: {
      backgroundColor: '#1A73E8',
      borderBottomRightRadius: 4,
    },
    assistantMessageBubble: {
      backgroundColor: '#F1F3F4',
      borderBottomLeftRadius: 4,
    },
    messageText: {
      fontSize: 15,
      lineHeight: 20,
    },
    userMessageText: {
      color: '#FFFFFF',
    },
    assistantMessageText: {
      color: '#202124',
    },
    modelTag: {
      color: '#9AA0A6',
      fontSize: 12,
      marginTop: 6,
      alignSelf: 'flex-end',
    },
    typingContainer: {
      marginLeft: 40,
      marginBottom: 16,
    },
    typingBubble: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      backgroundColor: '#F1F3F4',
      borderRadius: 16,
      width: 64,
      justifyContent: 'center',
    },
    typingDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#9AA0A6',
      opacity: 0.7,
    },
    aiChatInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 8,
      borderTopWidth: 1,
      borderTopColor: '#E1E3E5',
      backgroundColor: '#FFFFFF',
    },
    aiChatInput: {
      flex: 1,
      minHeight: 40,
      maxHeight: 100,
    borderWidth: 1,
      borderColor: '#E1E3E5',
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 8,
      marginRight: 8,
      backgroundColor: '#F1F3F4',
      color: '#202124',
    },
    aiChatSendButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#4A00E0',
      justifyContent: 'center',
      alignItems: 'center',
    },
    aiChatSendButtonDisabled: {
      backgroundColor: '#9AA0A6',
    },
    aiSearchButton: {
      padding: 8,
      marginRight: 4,
    },
    modelFilterContainer: {
      flexDirection: 'row',
      padding: 8,
      flexWrap: 'wrap',
    },
    modelFilterChip: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      marginRight: 8,
      marginBottom: 8,
      backgroundColor: '#F1F3F4',
    },
    searchEngineNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    appBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#E8F5E9',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 10,
      marginLeft: 8,
    },
    appBadgeText: {
      fontSize: 10,
      color: '#4CAF50',
      marginLeft: 2,
    },
    modelFeatureContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 4,
    },
    featureTag: {
      backgroundColor: '#F1F3F4',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      marginRight: 4,
      marginBottom: 4,
    },
    featureTagText: {
      fontSize: 10,
      color: '#5F6368',
    },
    aiCapabilitiesToolbar: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: '#E1E3E5',
      backgroundColor: '#FFFFFF',
      padding: 8,
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    aiCapabilitiesContainer: {
      paddingRight: 8,
    },
    aiCapabilityChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      marginRight: 8,
      backgroundColor: '#F1F3F4',
    },
    aiCapabilityChipActive: {
      backgroundColor: '#4A00E0',
    },
    aiCapabilityText: {
      fontSize: 12,
      color: '#5F6368',
      marginLeft: 4,
    },
    aiCapabilityTextActive: {
      color: '#FFFFFF',
    },
    aiModelBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: '#F8F9FA',
      borderWidth: 1,
      borderColor: '#E1E3E5',
    },
    aiModelBadgeText: {
      fontSize: 12,
      marginLeft: 4,
      fontWeight: '500',
    },
    messageFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 6,
    },
    timestampText: {
      fontSize: 10,
      color: '#9AA0A6',
    },
    aiThinkingContainer: {
      marginLeft: 40,
      marginRight: 40,
      marginBottom: 16,
    },
    aiThinkingContent: {
      backgroundColor: '#F8F9FA',
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: '#E1E3E5',
    },
    progressBar: {
      height: 4,
      backgroundColor: '#F1F3F4',
      borderRadius: 2,
      marginBottom: 8,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 2,
    },
    aiThinkingText: {
      fontSize: 12,
      color: '#5F6368',
    },
    aiAttachButton: {
      padding: 8,
      marginRight: 8,
    },
    // Add new styles for smart download button
    smartDownloadButton: {
      position: 'absolute',
      bottom: 80,
      right: 16,
      borderRadius: 24,
      elevation: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      zIndex: 10,
      maxWidth: 240,
    },
    smartDownloadButtonDisabled: {
      opacity: 0.8,
    },
    smartDownloadButtonGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 24,
    },
    smartDownloadButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '500',
      marginLeft: 8,
    },
    downloadButtonTextContainer: {
      flexDirection: 'column',
      marginLeft: 8,
    },
    downloadSizeText: {
      color: 'rgba(255, 255, 255, 0.8)',
      fontSize: 11,
      marginTop: 2,
    },
    downloadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    optionDescription: {
      fontSize: 12,
      color: '#5F6368',
      marginTop: 2,
    },
    headerContent: {
      width: '100%',
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 8,
    },
    searchModeTabs: {
      flexDirection: 'row',
      marginBottom: 12,
      justifyContent: 'space-between',
    },
    searchModeTab: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 20,
    },
    activeSearchModeTab: {
      backgroundColor: 'rgba(0, 0, 0, 0.05)',
    },
    searchModeText: {
      marginLeft: 4,
      fontSize: 14,
      color: '#5F6368',
    },
    activeSearchModeText: {
      color: '#202124',
      fontWeight: '500',
  },
  torrentModeIndicator: {
    position: 'absolute',
    height: '100%',
    width: 3,
    right: 42,
    backgroundColor: '#FF5722',
  },
  aiModeIndicator: {
    position: 'absolute',
    height: '100%',
    width: 3,
    right: 42,
    backgroundColor: '#4A00E0',
  },
  scraperModeIndicator: {
    position: 'absolute',
    height: '100%',
    width: 3,
    right: 42,
    backgroundColor: '#FF9800',
  },
  newsList: {
    backgroundColor: '#FFF',
  },
  newsListContent: {
    paddingVertical: 8,
  },
  newsItemVertical: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E1E3E5',
  },
  newsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  newsContentVertical: {
    flex: 1,
    paddingRight: 12,
  },
  newsImageVertical: {
    width: 70,
    height: 70,
    borderRadius: 6,
    backgroundColor: '#F1F3F4',
  },
  newsLoadingContainer: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newsLoadingText: {
    fontSize: 14,
    color: '#5F6368',
    marginTop: 8,
  },
  newsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#202124',
    lineHeight: 20,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  newsSource: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4A00E0',
  },
  newsTime: {
    fontSize: 12,
    color: '#5F6368',
  },
  searchContent: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  mainScrollView: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  mainScrollViewContent: {
    paddingTop: 16,
    paddingBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#202124',
    marginLeft: 16,
    marginBottom: 12,
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  sitesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  newsCards: {
    paddingHorizontal: 0,
  },
  bottomSpacing: {
    height: 40,
  },
  searchBarText: {
    flex: 1,
    fontSize: 14,
    color: '#5F6368',
    marginLeft: 8,
  },
});
  
  // Add useEffect hook to fetch RSS news when the screen loads
  useEffect(() => {
    const loadRssNews = async () => {
      setIsLoadingNews(true);
      const news = await fetchRssNews();
      setRssNews(news);
      setIsLoadingNews(false);
    };

    loadRssNews();
    
    // Set up a refresh interval (every 30 minutes)
    const refreshInterval = setInterval(loadRssNews, 30 * 60 * 1000);
    
    return () => clearInterval(refreshInterval);
  }, []);
  
  // Add the renderNewsItem function definition after other render functions
  // For example, add it after the renderBrowserToolItem function
  const renderNewsItem = ({ item }: { item: typeof RSS_NEWS_FEED[0] }) => {
    return (
      <TouchableOpacity 
        style={styles.newsItemVertical}
        onPress={() => {
          setUrl(`https://news.google.com/search?q=${encodeURIComponent(item.title)}`);
          setCurrentUrl(`https://news.google.com/search?q=${encodeURIComponent(item.title)}`);
          setIsSearchMode(false);
        }}
      >
        <View style={styles.newsRow}>
          <View style={styles.newsContentVertical}>
            <Text style={styles.newsTitle} numberOfLines={2}>{item.title}</Text>
            <View style={styles.newsFooter}>
              <Text style={styles.newsSource}>{item.source}</Text>
              <Text style={styles.newsTime}>{item.time}</Text>
            </View>
          </View>
          <Image 
            source={{ uri: item.imageUrl }} 
            style={styles.newsImageVertical}
            resizeMode="cover"
          />
        </View>
      </TouchableOpacity>
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#FFF" barStyle="dark-content" />
      
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.headerButton} 
          onPress={handleBack}
        >
          <MaterialIcons name="arrow-back" size={24} color="#5F6368" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          {isSearchMode ? (
            <Animated.View style={[styles.headerSearchBar, {flex: 1}]}>
              <TouchableOpacity 
                style={styles.searchModeToggle}
                onPress={handleSearchModeToggle}
              >
                {showAiChat ? (
                  <MaterialIcons name="psychology" size={22} color="#4A00E0" />
                ) : isTorrentMode ? (
                  <MaterialCommunityIcons name="magnet" size={22} color="#FF5722" />
                ) : searchMode === 'scraper' ? (
                  <MaterialCommunityIcons name="database-search" size={22} color="#FF5722" />
                ) : (
                  <MaterialIcons name="search" size={22} color="#4A00E0" />
                )}
              </TouchableOpacity>
              
              <TextInput
                ref={searchInputRef}
                style={styles.searchInput}
                value={showAiChat ? aiInputText : (isFocused ? searchQuery : (isSearchMode ? `${isTorrentMode ? 'Torrent Search' : searchMode === 'scraper' ? 'Dark Web Search' : 'Web Search'}` : (title || currentUrl)))}
                onChangeText={showAiChat ? setAiInputText : handleSearchChange}
                onFocus={handleSearchFocus}
                onBlur={handleSearchBlur}
                placeholder={showAiChat ? `Ask ${selectedAiModel.name}...` : searchMode === 'scraper' ? "Search dark web content..." : "Search or enter web address"}
                placeholderTextColor="#9AA0A6"
                autoCapitalize="none"
                autoCorrect={showAiChat}
                returnKeyType={showAiChat ? "send" : "go"}
                onSubmitEditing={showAiChat ? () => handleAiChatSubmit(aiInputText) : handleUrlSubmit}
              />
              
              {!showAiChat && searchQuery && isFocused && (
                <TouchableOpacity
                  style={styles.aiSearchButton}
                  onPress={() => handleAiSearch(searchQuery)}
                >
                  <MaterialIcons name="psychology" size={22} color="#4A00E0" />
                </TouchableOpacity>
              )}
              
              <TouchableOpacity
                style={styles.searchEngineButton}
                onPress={() => setShowSearchEngines(true)}
              >
                {showAiChat ? (
                  <MaterialCommunityIcons 
                    name={selectedAiModel.icon} 
                    size={22} 
                    color={selectedAiModel.color} 
                  />
                ) : isTorrentMode ? (
                  <MaterialCommunityIcons 
                    name={selectedTorrentEngine.icon} 
                    size={22} 
                    color={selectedTorrentEngine.color} 
                  />
                ) : searchMode === 'scraper' ? (
                  <MaterialCommunityIcons 
                    name="database-search" 
                    size={22} 
                    color="#FF5722" 
                  />
                ) : (
                  <MaterialCommunityIcons 
                    name={selectedSearchEngine.icon} 
                    size={22} 
                    color={selectedSearchEngine.color} 
                  />
                )}
              </TouchableOpacity>
              
              {isTorrentMode && <View style={styles.torrentModeIndicator} />}
              {showAiChat && <View style={styles.aiModeIndicator} />}
              {searchMode === 'scraper' && <View style={styles.scraperModeIndicator} />}
            </Animated.View>
          ) : (
            <TouchableOpacity 
              style={styles.headerSearchBar}
              onPress={() => {
                setIsSearchMode(true);
                setTimeout(() => searchInputRef.current?.focus(), 100);
              }}
            >
              <MaterialIcons name="search" size={22} color="#5F6368" />
              <Text style={styles.searchBarText} numberOfLines={1}>
                {currentUrl ? getDomainFromUrl(currentUrl) : 'Search or type URL'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.headerRightButtons}>
          {!isSearchMode && (
            <TouchableOpacity 
              style={styles.refreshButton}
              onPress={handleRefresh}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#4A00E0" />
              ) : (
                <MaterialIcons name="refresh" size={24} color="#5F6368" />
              )}
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setShowOptionsMenu(!showOptionsMenu)}
          >
            <MaterialIcons name="more-vert" size={24} color="#5F6368" />
          </TouchableOpacity>
        </View>
      </View>
      
      {showSearchEngines && (
        <View style={styles.searchEngineSelector}>
          <View style={styles.searchEngineSelectorHeader}>
            <Text style={styles.searchEngineSelectorTitle}>
              {showAiChat ? 'Select AI Model' : (isTorrentMode ? 'Select Torrent Engine' : searchMode === 'scraper' ? 'Select Dark Web Category' : 'Select Search Engine')}
            </Text>
            <TouchableOpacity onPress={() => setShowSearchEngines(false)}>
              <MaterialIcons name="close" size={20} color="#5F6368" />
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={showAiChat ? AI_MODELS : (isTorrentMode ? TORRENT_ENGINES : searchMode === 'scraper' ? SEARCH_CATEGORIES : SEARCH_ENGINES)}
            renderItem={({ item }) => {
              const isSelected = showAiChat 
                ? selectedAiModel.id === item.id
                : (isTorrentMode 
                  ? selectedTorrentEngine.id === item.id
                  : searchMode === 'scraper'
                    ? selectedCategory === item.id
                    : selectedSearchEngine.id === item.id);
                
              return (
                <TouchableOpacity 
                  style={[styles.searchEngineItem, isSelected && styles.selectedSearchEngineItem]}
                  onPress={() => {
                    if (showAiChat) {
                      setSelectedAiModel(item);
                    } else if (isTorrentMode) {
                      setSelectedTorrentEngine(item);
                    } else if (searchMode === 'scraper') {
                      setSelectedCategory(item.id);
                    } else {
                      setSelectedSearchEngine(item);
                    }
                    setShowSearchEngines(false);
                  }}
                >
                  <View style={[styles.searchEngineIcon, { backgroundColor: `${item.color}15` }]}>
                    <MaterialCommunityIcons 
                      name={item.icon} 
                      size={24} 
                      color={item.color} 
                    />
                  </View>
                  <View style={styles.searchEngineInfo}>
                    <Text style={styles.searchEngineName}>{item.name}</Text>
                    {item.description && <Text style={styles.searchEngineDescription}>{item.description}</Text>}
                  </View>
                  {isSelected && (
                    <MaterialIcons name="check" size={18} color={item.color} />
                  )}
                </TouchableOpacity>
              );
            }}
            keyExtractor={item => item.id}
            style={styles.searchEngineList}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={true}
            ItemSeparatorComponent={() => <View style={styles.searchEngineItemSeparator} />}
          />
        </View>
      )}
      
      {isLoading && !isSearchMode && (
        <Animated.View 
          style={[
            styles.progressBar,
            { width: progressAnimation.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }
          ]}
        />
      )}
      
      {isSearchMode && !showAiChat && searchMode === 'web' && (
        <View style={styles.categoriesContainer}>
          <FlatList
            data={SEARCH_CATEGORIES}
            renderItem={renderCategoryItem}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesList}
            contentContainerStyle={styles.categoriesContent}
          />
        </View>
      )}
      
      {isSearchMode && !showAiChat && searchMode === 'scraper' && (
        <View style={styles.categoriesContainer}>
          <FlatList
            data={SEARCH_CATEGORIES}
            renderItem={renderCategoryItem}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesList}
            contentContainerStyle={styles.categoriesContent}
          />
        </View>
      )}
      
      <View style={{flex: 1}}>
        {isSearchMode && !showAiChat ? (
          <View style={styles.searchContent}>
            {isFocused && searchQuery ? (
              <>
                {searchSuggestions.length > 0 ? (
                  <FlatList
                    data={searchSuggestions}
                    renderItem={renderSuggestionItem}
                    keyExtractor={(item, index) => `suggestion-${index}`}
                    style={styles.suggestionsList}
                    keyboardShouldPersistTaps="handled"
                  />
                ) : (
                  <View style={styles.emptySearchContainer}>
                    <MaterialIcons name="search" size={48} color="#E1E3E5" />
                    <Text style={styles.emptySearchText}>Type to search</Text>
                    <Text style={styles.emptySearchSubText}>
                      {`Using ${selectedSearchEngine.name} with ${selectedCategory} category`}
                    </Text>
                    <TouchableOpacity 
                      style={styles.searchButton}
                      onPress={handleUrlSubmit}
                    >
                      <Text style={styles.searchButtonText}>Search Now</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            ) : (
              <ScrollView 
                style={styles.mainScrollView}
                contentContainerStyle={styles.mainScrollViewContent}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Browser Tools</Text>
                  <View style={styles.toolsGrid}>
                    {BROWSER_TOOLS.map(item => (
                      <TouchableOpacity 
                        key={item.id}
                        style={styles.toolItem}
                        onPress={() => handleToolPress(item)}
                      >
                        <View style={[styles.toolIconContainer, { 
                          backgroundColor: item.color + '15', 
                          borderColor: item.color,  
                          borderWidth: 2,
                          shadowColor: item.color
                        }]}>
                          <MaterialCommunityIcons 
                            name={item.icon} 
                            size={26} 
                            color={item.color}
                          />
                        </View>
                        <Text style={styles.toolTitle} numberOfLines={1}>{item.title}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Most Visited</Text>
                  <View style={styles.sitesGrid}>
                    {MOST_VISITED.map(item => (
                      <TouchableOpacity 
                        key={item.id}
                        style={styles.siteItem}
                        onPress={() => handleSitePress(item)}
                      >
                        <View style={[styles.siteIconContainer, { backgroundColor: item.color + '15' }]}>
                          {item.icon ? (
                            <Image 
                              source={{ uri: item.icon }} 
                              style={styles.siteIcon}
                              onError={() => {}} // Handle error silently
                            />
                          ) : (
                            <MaterialIcons name="public" size={24} color={item.color} />
                          )}
                        </View>
                        <Text style={styles.siteTitle} numberOfLines={1}>{item.title}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Today's News</Text>
                  {isLoadingNews ? (
                    <View style={styles.newsLoadingContainer}>
                      <ActivityIndicator size="small" color="#4A00E0" />
                      <Text style={styles.newsLoadingText}>Loading latest news...</Text>
                    </View>
                  ) : (
                    <View style={styles.newsCards}>
                      {rssNews.map(item => (
                        <TouchableOpacity 
                          key={item.id}
                          style={styles.newsItemVertical}
                          onPress={() => {
                            setUrl(`https://news.google.com/search?q=${encodeURIComponent(item.title)}`);
                            setCurrentUrl(`https://news.google.com/search?q=${encodeURIComponent(item.title)}`);
                            setIsSearchMode(false);
                          }}
                        >
                          <View style={styles.newsRow}>
                            <View style={styles.newsContentVertical}>
                              <Text style={styles.newsTitle} numberOfLines={2}>{item.title}</Text>
                              <View style={styles.newsFooter}>
                                <Text style={styles.newsSource}>{item.source}</Text>
                                <Text style={styles.newsTime}>{item.time}</Text>
                              </View>
                            </View>
                            <Image 
                              source={{ uri: item.imageUrl }} 
                              style={styles.newsImageVertical}
                              resizeMode="cover"
                            />
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
                
                <View style={styles.bottomSpacing} />
              </ScrollView>
            )}
          </View>
        ) : showAiChat ? (
          <View style={styles.aiChatContainer}>
            <View style={styles.aiCapabilitiesToolbar}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.aiCapabilitiesContainer}>
                <TouchableOpacity 
                  style={[styles.aiCapabilityChip, aiFeatures.webSearch ? styles.aiCapabilityChipActive : {}]}
                  onPress={() => toggleAiFeature('webSearch')}
                >
                  <MaterialIcons 
                    name="search" 
                    size={16} 
                    color={aiFeatures.webSearch ? '#fff' : '#5F6368'} 
                  />
                  <Text style={[
                    styles.aiCapabilityText, 
                    aiFeatures.webSearch ? styles.aiCapabilityTextActive : {}
                  ]}>Web Search</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.aiCapabilityChip, aiFeatures.imageGen ? styles.aiCapabilityChipActive : {}]}
                  onPress={() => toggleAiFeature('imageGen')}
                >
                  <MaterialIcons 
                    name="image" 
                    size={16} 
                    color={aiFeatures.imageGen ? '#fff' : '#5F6368'} 
                  />
                  <Text style={[
                    styles.aiCapabilityText, 
                    aiFeatures.imageGen ? styles.aiCapabilityTextActive : {}
                  ]}>Images</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.aiCapabilityChip, aiFeatures.codeInterp ? styles.aiCapabilityChipActive : {}]}
                  onPress={() => toggleAiFeature('codeInterp')}
                >
                  <MaterialIcons 
                    name="code" 
                    size={16} 
                    color={aiFeatures.codeInterp ? '#fff' : '#5F6368'} 
                  />
                  <Text style={[
                    styles.aiCapabilityText, 
                    aiFeatures.codeInterp ? styles.aiCapabilityTextActive : {}
                  ]}>Code</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.aiCapabilityChip, aiFeatures.dataAnalysis ? styles.aiCapabilityChipActive : {}]}
                  onPress={() => toggleAiFeature('dataAnalysis')}
                >
                  <MaterialIcons 
                    name="bar-chart" 
                    size={16} 
                    color={aiFeatures.dataAnalysis ? '#fff' : '#5F6368'} 
                  />
                  <Text style={[
                    styles.aiCapabilityText, 
                    aiFeatures.dataAnalysis ? styles.aiCapabilityTextActive : {}
                  ]}>Analysis</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.aiCapabilityChip, aiFeatures.translation ? styles.aiCapabilityChipActive : {}]}
                  onPress={() => toggleAiFeature('translation')}
                >
                  <MaterialIcons 
                    name="translate" 
                    size={16} 
                    color={aiFeatures.translation ? '#fff' : '#5F6368'} 
                  />
                  <Text style={[
                    styles.aiCapabilityText, 
                    aiFeatures.translation ? styles.aiCapabilityTextActive : {}
                  ]}>Translate</Text>
                </TouchableOpacity>
              </ScrollView>
              
              <View style={styles.aiModelBadge}>
                <MaterialCommunityIcons 
                  name={selectedAiModel.icon} 
                  size={14} 
                  color={selectedAiModel.color} 
                />
                <Text style={[styles.aiModelBadgeText, {color: selectedAiModel.color}]}>
                  {selectedAiModel.name}
                </Text>
              </View>
            </View>
            
            <ScrollView 
              style={styles.aiChatMessagesContainer}
              contentContainerStyle={styles.aiChatMessagesContent}
              ref={aiChatScrollRef}
            >
              {aiMessages.map((message, index) => {
                if (message.role === 'system') return null;
                
                return (
                  <View 
                    key={index} 
                    style={[
                      styles.messageBubbleContainer,
                      message.role === 'user' ? styles.userMessageContainer : styles.assistantMessageContainer
                    ]}
                  >
                    {message.role === 'assistant' && (
                      <View style={[styles.avatarContainer, {backgroundColor: selectedAiModel.color}]}>
                        <MaterialCommunityIcons name={selectedAiModel.icon} size={18} color="#fff" />
                      </View>
                    )}
                    
                    <View 
                      style={[
                        styles.messageBubble,
                        message.role === 'user' ? styles.userMessageBubble : styles.assistantMessageBubble
                      ]}
                    >
                      <Text 
                        style={[
                          styles.messageText,
                          message.role === 'user' ? styles.userMessageText : styles.assistantMessageText
                        ]}
                      >
                        {message.content}
                      </Text>
                      
                      <View style={styles.messageFooter}>
                        {message.role === 'assistant' && message.model && (
                          <Text style={styles.modelTag}>{message.model}</Text>
                        )}
                        {message.timestamp && (
                          <Text style={styles.timestampText}>
                            {formatTimestamp(message.timestamp)}
                          </Text>
                        )}
                      </View>
                    </View>
                    
                    {message.role === 'user' && (
                      <View style={[styles.avatarContainer, styles.userAvatarContainer]}>
                        <MaterialIcons name="person" size={18} color="#fff" />
                      </View>
                    )}
                  </View>
                );
              })}
              
              {isAiTyping && (
                <View style={styles.aiThinkingContainer}>
                  {aiThinking ? (
                    <View style={styles.aiThinkingContent}>
                      <View style={styles.progressBar}>
                        <View 
                          style={[
                            styles.progressFill, 
                            { width: `${aiThinking.progress * 100}%`, backgroundColor: selectedAiModel.color }
                          ]} 
                        />
                      </View>
                      <Text style={styles.aiThinkingText}>{aiThinking.status}</Text>
                    </View>
                  ) : (
                    <View style={styles.typingBubble}>
                      <View style={[styles.typingDot, { backgroundColor: selectedAiModel.color, opacity: 0.4 }]} />
                      <View style={[styles.typingDot, { backgroundColor: selectedAiModel.color, opacity: 0.7, marginLeft: 4 }]} />
                      <View style={[styles.typingDot, { backgroundColor: selectedAiModel.color, opacity: 1, marginLeft: 4 }]} />
                    </View>
                  )}
                </View>
              )}
            </ScrollView>
            
            <View style={styles.aiChatInputContainer}>
              <TextInput
                style={styles.aiChatInput}
                value={aiInputText}
                onChangeText={setAiInputText}
                placeholder={`Ask ${selectedAiModel.name}...`}
                placeholderTextColor="#999"
                returnKeyType="send"
                multiline
                onSubmitEditing={handleAiChatSubmit}
              />
              
              <TouchableOpacity style={styles.aiAttachButton}>
                <MaterialIcons name="attach-file" size={20} color="#5F6368" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.aiChatSendButton, 
                  !aiInputText.trim() ? styles.aiChatSendButtonDisabled : { backgroundColor: selectedAiModel.color }
                ]}
                onPress={handleAiChatSubmit}
                disabled={!aiInputText.trim() || isAiTyping}
              >
                <MaterialIcons name="send" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <WebView
            ref={webViewRef}
            source={{ uri: url }}
            style={styles.webView}
            onNavigationStateChange={handleNavigationStateChange}
            onLoadProgress={handleLoadProgress}
            startInLoadingState={true}
            renderLoading={() => (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4A00E0" />
              </View>
            )}
            renderError={(errorDomain, errorCode, errorDesc) => (
              <View style={styles.errorContainer}>
                <MaterialCommunityIcons name="web-off" size={60} color="#5F6368" />
                <Text style={styles.errorTitle}>Webpage not available</Text>
                <Text style={styles.errorMessage}>{errorDesc}</Text>
                <TouchableOpacity 
                  style={styles.reloadButton}
                  onPress={handleRefresh}
                >
                  <Text style={styles.reloadButtonText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )}
      </View>
      
      {/* Smart Download Button */}
      {renderSmartDownloadButton()}
      
      {/* Options Menu */}
      {showOptionsMenu && renderOptionsMenu()}
    </SafeAreaView>
  );
};

export default BrowserScreen; 
