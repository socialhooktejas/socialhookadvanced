import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Dimensions,
  StatusBar,
  ScrollView,
  Image,
  Animated,
  Platform,
  SafeAreaView,
  Modal,
  Alert,
  ActivityIndicator,
  TouchableWithoutFeedback,
  PanResponder,
  ToastAndroid,
  BackHandler,
  Clipboard
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
// @ts-ignore
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import Slider from '@react-native-community/slider';
import { BlurView } from '@react-native-community/blur';
import Video from 'react-native-video';
import Orientation from 'react-native-orientation-locker';

const { width, height } = Dimensions.get('window');

// Add declarations at the top of the file (before imports)
declare module 'react-native-vector-icons/MaterialCommunityIcons';
declare module 'react-native-vector-icons/Feather';

// Torrent search engines
const TORRENT_ENGINES = [
  {
    id: 'all',
    name: 'All Sites',
    icon: 'earth',
    color: '#4285F4'
  },
  {
    id: '1337x',
    name: '1337x',
    url: 'https://1337x.to/search/',
    icon: 'numeric-9-plus-box',
    color: '#E21E32',
    formatUrl: (query: string) => `https://1337x.to/search/${encodeURIComponent(query)}/1/`
  },
  {
    id: 'piratebay',
    name: 'The Pirate Bay',
    url: 'https://thepiratebay.org/search.php?q=',
    icon: 'pirate',
    color: '#866936',
    formatUrl: (query: string) => `https://thepiratebay.org/search.php?q=${encodeURIComponent(query)}`
  },
  {
    id: 'torrentgalaxy',
    name: 'Torrent Galaxy',
    url: 'https://torrentgalaxy.to/torrents.php?search=',
    icon: 'download-network',
    color: '#FF5722',
    formatUrl: (query: string) => `https://torrentgalaxy.to/torrents.php?search=${encodeURIComponent(query)}`
  },
  {
    id: 'nyaa',
    name: 'Nyaa',
    url: 'https://nyaa.si/?f=0&c=0_0&q=',
    icon: 'cat',
    color: '#1D63ED',
    formatUrl: (query: string) => `https://nyaa.si/?f=0&c=0_0&q=${encodeURIComponent(query)}`
  },
  {
    id: 'rarbg',
    name: 'RARBG',
    url: 'https://rarbg.to/search/?search=',
    icon: 'grid',
    color: '#0040AE',
    formatUrl: (query: string) => `https://rarbg.to/search/?search=${encodeURIComponent(query)}`
  },
  {
    id: 'zooqle',
    name: 'Zooqle',
    url: 'https://zooqle.com/search?q=',
    icon: 'elephant',
    color: '#5FAF40',
    formatUrl: (query: string) => `https://zooqle.com/search?q=${encodeURIComponent(query)}`
  },
  {
    id: 'eztv',
    name: 'EZTV',
    url: 'https://eztv.io/search/',
    icon: 'television-classic',
    color: '#2E9D39',
    formatUrl: (query: string) => `https://eztv.io/search/${encodeURIComponent(query)}`
  },
  {
    id: 'limetorrents',
    name: 'LimeTorrents',
    url: 'https://www.limetorrents.info/search/all/',
    icon: 'fruit-citrus',
    color: '#8CC73F',
    formatUrl: (query: string) => `https://www.limetorrents.info/search/all/${encodeURIComponent(query)}/`
  },
  {
    id: 'magnetdl',
    name: 'MagnetDL',
    url: 'https://www.magnetdl.com/',
    icon: 'magnet',
    color: '#FD5600',
    formatUrl: (query: string) => `https://www.magnetdl.com/${query.charAt(0).toLowerCase()}/${encodeURIComponent(query)}/`
  }
];

// Sample active downloads data
const SAMPLE_DOWNLOADS = [
  {
    id: '1',
    name: 'Big Buck Bunny 1080p',
    size: '276.1 MB',
    progress: 0.75,
    seeders: 120,
    leechers: 15,
    downloadSpeed: '2.4 MB/s',
    uploadSpeed: '0.5 MB/s',
    status: 'downloading',
    magnetUri: 'magnet:?xt=urn:btih:dd8255ecdc7ca55fb0bbf81323d87062db1f6d1c&dn=Big+Buck+Bunny&tr=udp%3A%2F%2Fexodus.desync.com%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2F',
    type: 'video',
    thumbnail: 'https://peach.blender.org/wp-content/uploads/bbb-splash.png'
  },
  {
    id: '2',
    name: 'Sintel 720p',
    size: '129.6 MB',
    progress: 1,
    seeders: 95,
    leechers: 7,
    downloadSpeed: '0 KB/s',
    uploadSpeed: '0.3 MB/s',
    status: 'completed',
    magnetUri: 'magnet:?xt=urn:btih:08ada5a7a6183aae1e09d831df6748d566095a10&dn=Sintel&tr=udp%3A%2F%2Fexodus.desync.com%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2Fsintel.torrent',
    type: 'video',
    thumbnail: 'https://durian.blender.org/wp-content/uploads/2010/05/sintel_trailer_1080.jpg'
  },
  {
    id: '3',
    name: 'Cosmos Laundromat 4K',
    size: '419.7 MB',
    progress: 0.35,
    seeders: 50,
    leechers: 25,
    downloadSpeed: '1.2 MB/s',
    uploadSpeed: '0.1 MB/s',
    status: 'downloading',
    magnetUri: 'magnet:?xt=urn:btih:c9e15763f722f23e98a29decdfae341b98d53056&dn=Cosmos+Laundromat&tr=udp%3A%2F%2Fexodus.desync.com%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2Fcosmos-laundromat.torrent',
    type: 'video',
    thumbnail: 'https://archive.blender.org/fileadmin/user_upload/laundromat-teaser.jpg'
  },
  {
    id: '4',
    name: 'Tears of Steel 720p',
    size: '195.8 MB',
    progress: 0.92,
    seeders: 75,
    leechers: 10,
    downloadSpeed: '3.1 MB/s',
    uploadSpeed: '0.2 MB/s',
    status: 'downloading',
    magnetUri: 'magnet:?xt=urn:btih:209c8226b299b308beaf2b9cd3fb49212dbd13ec&dn=Tears+of+Steel&tr=udp%3A%2F%2Fexodus.desync.com%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2Ftears-of-steel.torrent',
    type: 'video',
    thumbnail: 'https://mango.blender.org/sharing/tears-of-steel-splash-oGXrP.jpg'
  }
];

// Torrent categories
const TORRENT_CATEGORIES = [
  { id: 'all', name: 'All', icon: 'apps' },
  { id: 'movies', name: 'Movies', icon: 'movie' },
  { id: 'tvshows', name: 'TV Shows', icon: 'tv' },
  { id: 'music', name: 'Music', icon: 'music-note' },
  { id: 'anime', name: 'Anime', icon: 'video-library' },
  { id: 'games', name: 'Games', icon: 'games' },
  { id: 'software', name: 'Software', icon: 'laptop' },
  { id: 'books', name: 'Books', icon: 'book' },
  { id: 'xxx', name: 'XXX', icon: 'explicit' },
  { id: 'other', name: 'Other', icon: 'more-horiz' },
];

// WebTorrent Search Results sample data
const SAMPLE_SEARCH_RESULTS = [
  {
    id: 't1',
    name: 'Big Buck Bunny 1080p',
    size: '276.1 MB',
    seeders: 120,
    leechers: 15,
    date: '2023-08-15',
    magnetUri: 'magnet:?xt=urn:btih:dd8255ecdc7ca55fb0bbf81323d87062db1f6d1c&dn=Big+Buck+Bunny&tr=udp%3A%2F%2Fexodus.desync.com%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2F',
    type: 'video',
    source: '1337x'
  },
  {
    id: 't2',
    name: 'Sintel 720p',
    size: '129.6 MB',
    seeders: 95,
    leechers: 7,
    date: '2023-09-05',
    magnetUri: 'magnet:?xt=urn:btih:08ada5a7a6183aae1e09d831df6748d566095a10&dn=Sintel&tr=udp%3A%2F%2Fexodus.desync.com%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2Fsintel.torrent',
    type: 'video',
    source: 'RARBG'
  },
  {
    id: 't3',
    name: 'Cosmos Laundromat 4K',
    size: '419.7 MB',
    seeders: 50,
    leechers: 25,
    date: '2023-07-22',
    magnetUri: 'magnet:?xt=urn:btih:c9e15763f722f23e98a29decdfae341b98d53056&dn=Cosmos+Laundromat&tr=udp%3A%2F%2Fexodus.desync.com%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2Fcosmos-laundromat.torrent',
    type: 'video',
    source: 'The Pirate Bay'
  },
  {
    id: 't4',
    name: 'Tears of Steel 720p',
    size: '195.8 MB',
    seeders: 75,
    leechers: 10,
    date: '2023-10-01',
    magnetUri: 'magnet:?xt=urn:btih:209c8226b299b308beaf2b9cd3fb49212dbd13ec&dn=Tears+of+Steel&tr=udp%3A%2F%2Fexodus.desync.com%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2Ftears-of-steel.torrent',
    type: 'video',
    source: 'TorrentGalaxy'
  },
  {
    id: 't5',
    name: 'Elephants Dream 480p',
    size: '86.3 MB',
    seeders: 43,
    leechers: 5,
    date: '2023-06-12',
    magnetUri: 'magnet:?xt=urn:btih:90c7573133e75ff65229c3ee0a49a3a0debb0f87&dn=Elephants+Dream&tr=udp%3A%2F%2Fexodus.desync.com%3A6969&tr=udp%3A%2F%2Ftracker.coppersurfer.tk%3A6969&tr=udp%3A%2F%2Ftracker.internetwarriors.net%3A1337&tr=udp%3A%2F%2Ftracker.leechers-paradise.org%3A6969&tr=udp%3A%2F%2Ftracker.openbittorrent.com%3A80&tr=wss%3A%2F%2Ftracker.btorrent.xyz&tr=wss%3A%2F%2Ftracker.fastcast.nz&tr=wss%3A%2F%2Ftracker.openwebtorrent.com&ws=https%3A%2F%2Fwebtorrent.io%2Ftorrents%2Felephants-dream.torrent',
    type: 'video',
    source: 'Nyaa'
  },
];

const WebTorrentScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  
  // States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'search' | 'downloads'>('search');
  const [selectedEngine, setSelectedEngine] = useState(TORRENT_ENGINES[0]);
  const [showEngineSelector, setShowEngineSelector] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState(TORRENT_CATEGORIES[0]);
  const [searchResults, setSearchResults] = useState(SAMPLE_SEARCH_RESULTS);
  const [downloads, setDownloads] = useState(SAMPLE_DOWNLOADS);
  const [showVideoPlayer, setShowVideoPlayer] = useState<boolean>(false);
  const [currentVideo, setCurrentVideo] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.8);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [showWebView, setShowWebView] = useState<boolean>(false);
  const [webViewUrl, setWebViewUrl] = useState<string>('');
  const [showControls, setShowControls] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [showPlaybackOptions, setShowPlaybackOptions] = useState<boolean>(false);
  const [showQualityOptions, setShowQualityOptions] = useState<boolean>(false);
  const [selectedQuality, setSelectedQuality] = useState<string>('720p');
  const [brightness, setBrightness] = useState<number>(0.5);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [bufferedTime, setBufferedTime] = useState<number>(0);
  
  const webViewRef = useRef<WebView>(null);
  const searchInputRef = useRef<TextInput>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const videoRef = useRef<any>(null);
  
  const playbackSpeeds = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
  const qualityOptions = ['Auto', '240p', '360p', '480p', '720p', '1080p'];
  
  // Process search from browser if available
  useEffect(() => {
    if (route.params) {
      const { searchQuery, searchEngine } = route.params as any;
      
      if (searchQuery) {
        setSearchQuery(searchQuery);
        
        // Set the selected engine if specified
        if (searchEngine && searchEngine !== 'all') {
          const engine = TORRENT_ENGINES.find(e => e.id === searchEngine);
          if (engine) {
            setSelectedEngine(engine);
          }
        }
        
        // Auto-search on mount with a small delay
        setTimeout(() => {
          handleSearchSubmit();
        }, 300);
      }
    }
  }, [route.params]);

  // Extract magnet links from WebView
  const extractMagnetLinks = () => {
    if (webViewRef.current) {
      const extractScript = `
        (function() {
          var magnets = [];
          var links = document.querySelectorAll('a[href^="magnet:"]');
          
          for (var i = 0; i < links.length; i++) {
            var href = links[i].getAttribute('href');
            var title = '';
            
            // Try to find the title - look for parent containers with text
            var parent = links[i].parentElement;
            for (var j = 0; j < 3; j++) {
              if (parent && parent.textContent && parent.textContent.trim().length > 10) {
                title = parent.textContent.trim().replace(/\\s+/g, ' ').substr(0, 100);
                break;
              }
              if (parent) parent = parent.parentElement;
            }
            
            magnets.push({
              magnetUri: href,
              title: title || 'Unknown Torrent'
            });
          }
          
          return JSON.stringify(magnets);
        })();
      `;
      
      webViewRef.current.injectJavaScript(extractScript);
    }
  };
  
  // Handle message from WebView (for extracted magnet links)
  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    try {
      const magnets = JSON.parse(event.nativeEvent.data);
      
      if (magnets && magnets.length > 0) {
        // Convert magnets to search results format
        const newResults = magnets.map((item: any, index: number) => ({
          id: `ext-${Date.now()}-${index}`,
          name: item.title,
          size: 'Unknown size',
          seeders: item.seeders || 'N/A',
          leechers: item.leechers || 'N/A',
          added: 'Just now',
          magnetUri: item.magnetUri
        }));
        
        // Update search results
        setSearchResults(prevResults => [...prevResults, ...newResults]);
      }
    } catch (error) {
      console.log('Error parsing WebView message', error);
    }
  };

  // Handle search input submission
  const handleSearchSubmit = () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    
    // If "All Sites" is selected, use the first actual engine
    if (selectedEngine.id === 'all') {
      // Start with the first actual engine (index 1, after "All Sites")
      const firstEngine = TORRENT_ENGINES[1];
      
      if (firstEngine && firstEngine.formatUrl) {
        const searchUrl = firstEngine.formatUrl(searchQuery);
        setWebViewUrl(searchUrl);
        setShowWebView(true);
      }
    } else if (selectedEngine.formatUrl) {
      // Use the selected engine
      const searchUrl = selectedEngine.formatUrl(searchQuery);
      setWebViewUrl(searchUrl);
      setShowWebView(true);
    }
  };
  
  // Handle WebView navigation state change
  const handleWebViewNavigationStateChange = (navState: any) => {
    // Keep the WebView open and visible - don't automatically close it
    if (navState.loading === false) {
      setIsSearching(false);
      // No longer hiding the WebView - user can interact with search results directly
    }
  };
  
  // Handle torrent download
  const handleDownloadTorrent = (torrent: any) => {
    // Check if already downloading/downloaded
    const isAlreadyInDownloads = downloads.some(d => d.magnetUri === torrent.magnetUri);
    
    if (isAlreadyInDownloads) {
      Alert.alert('Already in Downloads', 'This torrent is already in your downloads list.');
      return;
    }
    
    // In a real implementation, this would add to WebTorrent client
    // For demo purposes, we're adding to our downloads list
    const newDownload = {
      id: `dl-${Date.now()}`,
      name: torrent.name,
      size: torrent.size,
      progress: 0,
      seeders: torrent.seeders,
      leechers: torrent.leechers,
      downloadSpeed: '0 KB/s',
      uploadSpeed: '0 KB/s',
      status: 'queued',
      magnetUri: torrent.magnetUri,
      type: torrent.type || 'unknown',
      thumbnail: 'https://via.placeholder.com/150'
    };
    
    setDownloads([newDownload, ...downloads]);
    setActiveTab('downloads');
    
    // Simulate download progress
    setTimeout(() => {
      setDownloads(prevDownloads => 
        prevDownloads.map(d => 
          d.id === newDownload.id 
            ? {...d, status: 'downloading', downloadSpeed: '1.2 MB/s'} 
            : d
        )
      );
      
      // Start progress simulation
      simulateDownloadProgress(newDownload.id);
    }, 1500);
  };
  
  // Simulate download progress
  const simulateDownloadProgress = (downloadId: string) => {
    const interval = setInterval(() => {
      setDownloads(prevDownloads => {
        const updatedDownloads = prevDownloads.map(d => {
          if (d.id === downloadId) {
            const newProgress = Math.min(d.progress + Math.random() * 0.1, 1);
            let status = 'downloading';
            let downloadSpeed = `${(Math.random() * 3).toFixed(1)} MB/s`;
            
            if (newProgress >= 1) {
              status = 'completed';
              downloadSpeed = '0 KB/s';
              clearInterval(interval);
            }
            
            return {
              ...d,
              progress: newProgress,
              status,
              downloadSpeed
            };
          }
          return d;
        });
        
        return updatedDownloads;
      });
    }, 1000);
  };
  
  // Handle download actions (pause, resume, cancel)
  const handleDownloadAction = (downloadId: string, action: 'pause' | 'resume' | 'cancel') => {
    if (action === 'cancel') {
      Alert.alert(
        'Cancel Download',
        'Are you sure you want to cancel and remove this download?',
        [
          { text: 'No', style: 'cancel' },
          { 
            text: 'Yes',
            onPress: () => {
              setDownloads(prevDownloads => prevDownloads.filter(d => d.id !== downloadId));
            }
          }
        ]
      );
      return;
    }
    
    setDownloads(prevDownloads => 
      prevDownloads.map(d => {
        if (d.id === downloadId) {
          if (action === 'pause') {
            return {...d, status: 'paused', downloadSpeed: '0 KB/s'};
          } else if (action === 'resume') {
            return {...d, status: 'downloading', downloadSpeed: `${(Math.random() * 3).toFixed(1)} MB/s`};
          }
        }
        return d;
      })
    );
  };
  
  // Handle playing a downloaded video
  const handlePlayVideo = (download: any) => {
    // Only for completed downloads or streaming while downloading
    if (download.status === 'completed' || download.progress > 0.1) {
      setCurrentVideo(download);
      setShowVideoPlayer(true);
      setIsPlaying(true);
      
      // In a real implementation, the duration would come from the video metadata
      // For demo purposes, we'll use a fixed duration
      setDuration(300); // 5 minute video
      
      // Reset playback position
      setCurrentTime(0);
    } else {
      // If download progress is too low, offer to start streaming anyway
      Alert.alert(
        'Start Streaming?',
        'This file has not downloaded enough to ensure smooth playback. Do you want to start streaming anyway?',
        [
          { 
            text: 'Cancel',
            style: 'cancel'
          },
          {
            text: 'Stream Now',
            onPress: () => {
              setCurrentVideo(download);
              setShowVideoPlayer(true);
              setIsPlaying(true);
              setDuration(300);
              setCurrentTime(0);
            }
          }
        ]
      );
    }
  };
  
  // Handle direct play from magnet link
  const handlePlayFromMagnet = (torrent: any) => {
    // Check if torrent is already in downloads
    const existingDownload = downloads.find(d => d.magnetUri === torrent.magnetUri);
    
    if (existingDownload) {
      // If already downloading or downloaded, play from there
      handlePlayVideo(existingDownload);
    } else {
      // Otherwise, start a new stream
      Alert.alert(
        'Start Streaming',
        'Would you like to start streaming this torrent immediately?',
        [
          { 
            text: 'Cancel',
            style: 'cancel' 
          },
          {
            text: 'Download Only',
            onPress: () => handleDownloadTorrent(torrent)
          },
          {
            text: 'Stream Now',
            onPress: () => {
              // Create a new "downloading" entry
              const newDownload = {
                id: `dl-${Date.now()}`,
                name: torrent.name,
                size: torrent.size,
                progress: 0,
                seeders: torrent.seeders,
                leechers: torrent.leechers,
                downloadSpeed: '0 KB/s',
                uploadSpeed: '0 KB/s',
                status: 'downloading',
                magnetUri: torrent.magnetUri,
                type: torrent.type || 'video',
                thumbnail: 'https://via.placeholder.com/150',
              };
              
              setDownloads([newDownload, ...downloads]);
              
              // Start "downloading" in background
              simulateDownloadProgress(newDownload.id);
              
              // Immediately open video player
              setCurrentVideo(newDownload);
              setShowVideoPlayer(true);
              setIsPlaying(true);
              setDuration(300);
              setCurrentTime(0);
              
              // Show buffering message
              Alert.alert('Streaming Started', 'Buffering content... The playback will begin shortly.');
            }
          }
        ]
      );
    }
  };
  
  // Render search engine item
  const renderEngineItem = ({ item }: { item: typeof TORRENT_ENGINES[0] }) => (
    <TouchableOpacity
      style={[styles.engineItem, selectedEngine.id === item.id && styles.selectedEngineItem]}
      onPress={() => {
        setSelectedEngine(item);
        setShowEngineSelector(false);
      }}
    >
      <MaterialCommunityIcons name={item.icon} size={20} color={item.color} />
      <Text style={styles.engineItemText}>{item.name}</Text>
      {selectedEngine.id === item.id && (
        <MaterialIcons name="check" size={18} color="#4A00E0" />
      )}
    </TouchableOpacity>
  );
  
  // Render category item
  const renderCategoryItem = ({ item }: { item: typeof TORRENT_CATEGORIES[0] }) => (
    <TouchableOpacity
      style={[styles.categoryItem, selectedCategory.id === item.id && styles.selectedCategoryItem]}
      onPress={() => setSelectedCategory(item)}
    >
      <MaterialIcons 
        name={item.icon} 
        size={22} 
        color={selectedCategory.id === item.id ? '#4A00E0' : '#5F6368'} 
      />
      <Text style={[
        styles.categoryItemText,
        selectedCategory.id === item.id && styles.selectedCategoryItemText
      ]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );
  
  // Render search result item
  const renderSearchResultItem = ({ item }: { item: typeof SAMPLE_SEARCH_RESULTS[0] }) => (
    <View style={styles.searchResultItem}>
      <View style={styles.resultInfo}>
        <Text style={styles.resultName} numberOfLines={2}>{item.name}</Text>
        
        <View style={styles.resultMeta}>
          <Text style={styles.resultMetaText}>{item.size}</Text>
          <View style={styles.dot} />
          <Text style={styles.resultMetaText}>{item.date}</Text>
          <View style={styles.dot} />
          <Text style={styles.resultMetaText}>{item.source}</Text>
        </View>
        
        <View style={styles.seedInfo}>
          <MaterialCommunityIcons name="arrow-up" size={16} color="#34A853" />
          <Text style={[styles.seedInfoText, { color: '#34A853' }]}>{item.seeders}</Text>
          
          <MaterialCommunityIcons name="arrow-down" size={16} color="#EA4335" style={{marginLeft: 12}} />
          <Text style={[styles.seedInfoText, { color: '#EA4335' }]}>{item.leechers}</Text>
        </View>
      </View>
      
      <View style={styles.resultActions}>
        <TouchableOpacity
          style={styles.streamButton}
          onPress={() => handlePlayFromMagnet(item)}
        >
          <LinearGradient
            colors={['#34A853', '#1E8449']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.streamButtonGradient}
          >
            <MaterialIcons name="play-arrow" size={22} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.downloadButton}
          onPress={() => handleDownloadTorrent(item)}
        >
          <LinearGradient
            colors={['#4A00E0', '#8E2DE2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.downloadButtonGradient}
          >
            <MaterialCommunityIcons name="magnet" size={22} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
  
  // Render download item
  const renderDownloadItem = ({ item }: { item: typeof SAMPLE_DOWNLOADS[0] }) => (
    <View style={styles.downloadItem}>
      <TouchableOpacity 
        style={styles.downloadItemContent}
        onPress={() => item.type === 'video' && handlePlayVideo(item)}
        activeOpacity={0.7}
      >
        <View style={styles.downloadItemThumbnail}>
          {item.thumbnail ? (
            <Image 
              source={{ uri: item.thumbnail }} 
              style={styles.thumbnailImage}
              resizeMode="cover"
            />
          ) : (
            <MaterialCommunityIcons 
              name={item.type === 'video' ? 'file-video' : 'file-document'} 
              size={36} 
              color="#5F6368" 
            />
          )}
          
          {item.type === 'video' && (
            <LinearGradient
              colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']}
              style={styles.thumbnailGradient}
            >
              {item.status === 'completed' && (
                <View style={styles.playButton}>
                  <MaterialIcons name="play-arrow" size={26} color="#FFF" />
                </View>
              )}
            </LinearGradient>
          )}
        </View>
        
        <View style={styles.downloadItemInfo}>
          <Text style={styles.downloadItemName} numberOfLines={2}>{item.name}</Text>
          
          <View style={styles.downloadItemMeta}>
            <Text style={styles.downloadItemSize}>{item.size}</Text>
            <View style={styles.dot} />
            <Text 
              style={[
                styles.downloadItemStatus, 
                {
                  color: item.status === 'completed' ? '#34A853' : 
                         item.status === 'paused' ? '#5F6368' : 
                         item.status === 'downloading' ? '#4285F4' : 
                         '#FBBC05'
                }
              ]}
            >
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
          
          <View style={styles.progressBarContainer}>
            <View 
              style={[
                styles.progressBar, 
                { width: `${item.progress * 100}%` },
                item.status === 'completed' ? styles.progressBarCompleted :
                item.status === 'paused' ? styles.progressBarPaused :
                styles.progressBarDownloading
              ]} 
            />
            <Text style={styles.progressText}>{Math.round(item.progress * 100)}%</Text>
          </View>
          
          {(item.status === 'downloading' || item.status === 'completed') && (
            <View style={styles.speedInfo}>
              <View style={styles.speedItem}>
                <MaterialCommunityIcons name="arrow-down" size={14} color="#4285F4" />
                <Text style={styles.speedText}>{item.downloadSpeed}</Text>
              </View>
              <View style={styles.speedItem}>
                <MaterialCommunityIcons name="arrow-up" size={14} color="#34A853" />
                <Text style={styles.speedText}>{item.uploadSpeed}</Text>
              </View>
            </View>
          )}
        </View>
      </TouchableOpacity>
      
      <View style={styles.downloadItemActions}>
        {item.status === 'downloading' && (
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleDownloadAction(item.id, 'pause')}
          >
            <LinearGradient
              colors={['#F5F5F5', '#E0E0E0']}
              style={styles.actionButtonGradient}
            >
              <MaterialIcons name="pause" size={20} color="#5F6368" />
            </LinearGradient>
          </TouchableOpacity>
        )}
        
        {item.status === 'paused' && (
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleDownloadAction(item.id, 'resume')}
          >
            <LinearGradient
              colors={['#E3F2FD', '#BBDEFB']}
              style={styles.actionButtonGradient}
            >
              <MaterialIcons name="play-arrow" size={20} color="#4285F4" />
            </LinearGradient>
          </TouchableOpacity>
        )}
        
        {item.status === 'completed' && item.type === 'video' && (
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handlePlayVideo(item)}
          >
            <LinearGradient
              colors={['#E8F5E9', '#C8E6C9']}
              style={styles.actionButtonGradient}
            >
              <MaterialIcons name="play-arrow" size={20} color="#34A853" />
            </LinearGradient>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleDownloadAction(item.id, 'cancel')}
        >
          <LinearGradient
            colors={['#FFEBEE', '#FFCDD2']}
            style={styles.actionButtonGradient}
          >
            <MaterialIcons name="delete" size={20} color="#EA4335" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
  
  // Render header with better design
  const renderHeader = () => (
    <View style={styles.enhancedHeader}>
      <LinearGradient
        colors={['#4A00E0', '#8E2DE2']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerGradient}
      >
        <View style={styles.compactHeaderContent}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => {
              // Close WebView if open when going back
              if (showWebView) {
                setShowWebView(false);
                setIsSearching(false);
              } else {
                navigation.goBack();
              }
            }}
          >
            <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.headerTitleContainer}>
            <MaterialCommunityIcons name="magnet" size={22} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.headerTitleText}>WebTorrent</Text>
          </View>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerActionButton}>
              <Feather name="settings" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
      
      <View style={styles.tabButtonsContainer}>
        <View style={styles.tabButtons}>
          <TouchableOpacity 
            style={[styles.tabButton, activeTab === 'search' && styles.activeTabButton]}
            onPress={() => setActiveTab('search')}
          >
            <MaterialIcons 
              name="search" 
              size={20} 
              color={activeTab === 'search' ? '#4A00E0' : '#5F6368'} 
            />
            <Text style={[styles.tabButtonText, activeTab === 'search' && styles.activeTabButtonText]}>
              Search
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tabButton, activeTab === 'downloads' && styles.activeTabButton]}
            onPress={() => setActiveTab('downloads')}
          >
            <MaterialIcons 
              name="download" 
              size={20} 
              color={activeTab === 'downloads' ? '#4A00E0' : '#5F6368'} 
            />
            <Text style={[styles.tabButtonText, activeTab === 'downloads' && styles.activeTabButtonText]}>
              Downloads
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
  
  // Fix for status bar and fullscreen mode
  useEffect(() => {
    // Reset orientation when component unmounts
    return () => {
      Orientation.lockToPortrait();
    };
  }, []);

  // Handle hardware back button
  useEffect(() => {
    const backAction = () => {
      if (showVideoPlayer && isFullscreen) {
        toggleFullscreen();
        return true; // Prevent default back action
      }
      return false; // Allow default back action
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction
    );

    return () => backHandler.remove();
  }, [isFullscreen, showVideoPlayer]);

  // Auto-hide controls after a period of inactivity
  useEffect(() => {
    if (showControls) {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      
      controlsTimeoutRef.current = setTimeout(() => {
        if (isPlaying) setShowControls(false);
      }, 3000);
    }
    
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, [showControls, isPlaying]);

  // Toggle fullscreen mode
  const toggleFullscreen = () => {
    if (isFullscreen) {
      Orientation.lockToPortrait();
    } else {
      Orientation.lockToLandscape();
    }
    
    setIsFullscreen(!isFullscreen);
  };

  // Toggle video player controls visibility
  const toggleControls = () => {
    setShowControls(!showControls);
  };
  
  // Handle playback speed change
  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    setShowPlaybackOptions(false);
    if (Platform.OS === 'android') {
      ToastAndroid.show(`Playback speed: ${speed}x`, ToastAndroid.SHORT);
    }
  };
  
  // Handle quality change
  const handleQualityChange = (quality: string) => {
    setSelectedQuality(quality);
    setShowQualityOptions(false);
    if (Platform.OS === 'android') {
      ToastAndroid.show(`Quality: ${quality}`, ToastAndroid.SHORT);
    }
    
    // In a real implementation, this would switch the video source or adjust streaming quality
  };
  
  // Create pan responder for swipe gestures
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gestureState) => {
      const { dx, dy } = gestureState;
      return Math.abs(dx) > 20 || Math.abs(dy) > 20;
    },
    onPanResponderMove: (_, gestureState) => {
      const { dx, dy } = gestureState;
      
      // Horizontal swipe for seeking
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 20) {
        const seekTime = Math.max(0, Math.min(duration, currentTime + dx / 50));
        setCurrentTime(seekTime);
        if (videoRef.current) {
          videoRef.current.seek(seekTime);
        }
      }
      
      // Vertical swipe on right side for volume
      if (dx > width / 3 && Math.abs(dy) > 20) {
        const newVolume = Math.max(0, Math.min(1, volume - dy / 200));
        setVolume(newVolume);
      }
      
      // Vertical swipe on left side for brightness
      if (dx < -width / 3 && Math.abs(dy) > 20) {
        const newBrightness = Math.max(0, Math.min(1, brightness - dy / 200));
        setBrightness(newBrightness);
        // In a real implementation, this would adjust screen brightness
      }
    },
    onPanResponderRelease: () => {
      // Reset controls timeout on gesture end
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      
      setShowControls(true);
      controlsTimeoutRef.current = setTimeout(() => {
        if (isPlaying) setShowControls(false);
      }, 3000);
    }
  });
  
  // Enhanced video player modal
  const renderVideoPlayer = () => (
    <Modal
      visible={showVideoPlayer}
      animationType="fade"
      transparent={false}
      statusBarTranslucent={true}
      onRequestClose={() => {
        if (isFullscreen) {
          toggleFullscreen();
        } else {
          setShowVideoPlayer(false);
          setIsPlaying(false);
          Orientation.lockToPortrait();
        }
      }}
    >
      <SafeAreaView style={[
        styles.videoPlayerContainer, 
        isFullscreen && styles.fullscreenContainer
      ]}>
        {/* Video Content */}
        <TouchableWithoutFeedback onPress={toggleControls}>
          <View style={[
            styles.videoContainer, 
            isFullscreen && styles.fullscreenVideoContainer
          ]}>
            {currentVideo && (
              <>
                {/* Actual Video Player */}
                {currentVideo.status === 'completed' ? (
                  <Video
                    ref={videoRef}
                    source={{ 
                      uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
                    }}
                    style={styles.videoPlayer}
                    paused={!isPlaying}
                    resizeMode={isFullscreen ? "cover" : "contain"}
                    volume={volume}
                    rate={playbackSpeed}
                    onLoad={(data) => {
                      setDuration(data.duration);
                    }}
                    onProgress={(data) => {
                      setCurrentTime(data.currentTime);
                    }}
                    onEnd={() => {
                      setIsPlaying(false);
                      setCurrentTime(0);
                    }}
                    repeat={false}
                  />
                ) : (
                  // Placeholder for downloading videos
                  <View style={styles.videoPlayerPlaceholder}>
                    <LinearGradient
                      colors={['#000000', '#1a1a2e']}
                      start={{x: 0, y: 0}}
                      end={{x: 0, y: 1}}
                      style={styles.videoBackground}
                    >
                      <Image 
                        source={{ uri: currentVideo.thumbnail || 'https://peach.blender.org/wp-content/uploads/bbb-splash.png' }}
                        style={styles.videoBackgroundImage}
                        blurRadius={3}
                      />
                      
                      <View style={styles.videoOverlay}>
                        <Text style={styles.streamingText}>
                          {currentVideo.progress < 0.2 ? 'Buffering...' : 'Streaming...'}
                        </Text>
                        <Text style={styles.streamingProgress}>{Math.round(currentVideo.progress * 100)}% Downloaded</Text>
                        <ActivityIndicator size="large" color="#FFFFFF" style={{marginTop: 20}} />
                      </View>
                    </LinearGradient>
                  </View>
                )}
                
                {/* Subtitles */}
                {showSubtitles && (
                  <View style={styles.subtitlesContainer}>
                    <Text style={styles.subtitlesText}>
                      Sample subtitle text would appear here.
                    </Text>
                  </View>
                )}
                
                {/* Center Play/Pause Button (shown briefly on tap) */}
                {showControls && (
                  <TouchableOpacity 
                    style={styles.centerControlButton}
                    onPress={() => setIsPlaying(!isPlaying)}
                  >
                    <MaterialIcons 
                      name={isPlaying ? "pause" : "play-arrow"} 
                      size={60} 
                      color="#FFFFFF" 
                    />
                  </TouchableOpacity>
                )}
                
                {/* Controls Overlay - only visible when showControls is true */}
                {showControls && (
                  <View style={styles.controlsOverlay}>
                    {/* Top Video Controls */}
                    <View style={styles.videoTopControls}>
                      <TouchableOpacity 
                        style={styles.videoBackButton}
                        onPress={() => {
                          if (isFullscreen) {
                            toggleFullscreen();
                          } else {
                            setShowVideoPlayer(false);
                            setIsPlaying(false);
                            Orientation.lockToPortrait();
                          }
                        }}
                      >
                        <MaterialIcons name="arrow-back" size={26} color="#FFFFFF" />
                      </TouchableOpacity>
                      
                      <Text style={styles.videoTitleText} numberOfLines={1}>
                        {currentVideo.name}
                      </Text>
                      
                      <View style={styles.videoTopRightControls}>
                        <TouchableOpacity 
                          style={styles.videoControlButton}
                          onPress={() => setShowSubtitles(!showSubtitles)}
                        >
                          <MaterialIcons name={showSubtitles ? "closed-caption" : "closed-caption-off"} size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                        
                        <TouchableOpacity style={styles.videoControlButton}>
                          <MaterialIcons name="settings" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    
                    {/* Bottom Video Controls */}
                    <View style={styles.videoBottomControls}>
                      <View style={styles.videoProgressContainer}>
                        <Text style={styles.videoTimeText}>
                          {Math.floor(currentTime / 60)}:{(currentTime % 60).toFixed(0).padStart(2, '0')}
                        </Text>
                        
                        <Slider
                          style={styles.videoProgressSlider}
                          minimumValue={0}
                          maximumValue={duration}
                          value={currentTime}
                          onValueChange={setCurrentTime}
                          onSlidingComplete={(value) => {
                            setCurrentTime(value);
                            if (videoRef.current) {
                              videoRef.current.seek(value);
                            }
                          }}
                          minimumTrackTintColor="#4A00E0"
                          maximumTrackTintColor="rgba(255,255,255,0.3)"
                          thumbTintColor="#FFFFFF"
                        />
                        
                        <Text style={styles.videoTimeText}>
                          {Math.floor(duration / 60)}:{(duration % 60).toFixed(0).padStart(2, '0')}
                        </Text>
                      </View>
                      
                      <View style={styles.videoControlsRow}>
                        <TouchableOpacity 
                          style={styles.videoControlButton}
                          onPress={() => {
                            const newTime = Math.max(0, currentTime - 10);
                            setCurrentTime(newTime);
                            if (videoRef.current) {
                              videoRef.current.seek(newTime);
                            }
                          }}
                        >
                          <MaterialIcons name="replay-10" size={26} color="#FFFFFF" />
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={styles.videoPlayPauseButton}
                          onPress={() => setIsPlaying(!isPlaying)}
                        >
                          <MaterialIcons 
                            name={isPlaying ? "pause" : "play-arrow"} 
                            size={32} 
                            color="#FFFFFF" 
                          />
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={styles.videoControlButton}
                          onPress={() => {
                            const newTime = Math.min(duration, currentTime + 10);
                            setCurrentTime(newTime);
                            if (videoRef.current) {
                              videoRef.current.seek(newTime);
                            }
                          }}
                        >
                          <MaterialIcons name="forward-10" size={26} color="#FFFFFF" />
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={styles.videoControlButton}
                          onPress={() => {
                            setVolume(volume === 0 ? 0.8 : 0);
                          }}
                        >
                          <MaterialIcons 
                            name={volume === 0 ? "volume-mute" : "volume-up"} 
                            size={26} 
                            color="#FFFFFF" 
                          />
                        </TouchableOpacity>
                        
                        <TouchableOpacity
                          style={styles.videoControlButton}
                          onPress={() => {
                            // Show a quality selection menu
                            Alert.alert(
                              "Select Quality",
                              "Choose video quality",
                              [
                                { text: "Auto", onPress: () => handleQualityChange("auto") },
                                { text: "1080p", onPress: () => handleQualityChange("1080p") },
                                { text: "720p", onPress: () => handleQualityChange("720p") },
                                { text: "480p", onPress: () => handleQualityChange("480p") },
                                { text: "360p", onPress: () => handleQualityChange("360p") },
                                { text: "Cancel", style: "cancel" }
                              ]
                            );
                          }}
                        >
                          <MaterialIcons name="hd" size={26} color="#FFFFFF" />
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={styles.videoControlButton}
                          onPress={toggleFullscreen}
                        >
                          <MaterialIcons 
                            name={isFullscreen ? "fullscreen-exit" : "fullscreen"} 
                            size={26} 
                            color="#FFFFFF" 
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}
              </>
            )}
          </View>
        </TouchableWithoutFeedback>
        
        {/* Video Info Section - Hidden in fullscreen mode */}
        {!isFullscreen && (
          <ScrollView style={styles.videoInfoScrollView}>
            {/* Modern title card with gradient background */}
            <View style={styles.videoTitleCard}>
              <LinearGradient
                colors={['#4A00E0', '#8E2DE2']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.titleGradient}
              >
                <Text style={styles.videoTitleCardText} numberOfLines={2}>
                  {currentVideo?.name}
                </Text>
                <View style={styles.videoMetaRow}>
                  <Text style={styles.videoMetaText}>
                    {currentVideo?.size}
                  </Text>
                  <View style={styles.statusChip}>
                    <View style={[
                      styles.statusDot, 
                      {
                        backgroundColor: currentVideo?.status === 'completed' 
                          ? '#34A853' 
                          : currentVideo?.status === 'downloading' 
                            ? '#4285F4' 
                            : '#F9AB00'
                      }
                    ]} />
                    <Text style={styles.statusText}>
                      {currentVideo?.status === 'completed' 
                        ? 'Downloaded' 
                        : `${Math.round(currentVideo?.progress * 100)}%`}
                  </Text>
                </View>
                </View>
              </LinearGradient>
              </View>
              
            {/* Modern action buttons with enhanced UI */}
            <View style={styles.actionsCard}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => {
                  setIsPlaying(true);
                  setShowVideoPlayer(true);
                }}
              >
                <LinearGradient
                  colors={['#4A00E0', '#8E2DE2']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={styles.actionButtonGradient}
                >
                  <MaterialIcons name="play-arrow" size={28} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.actionButtonText}>Play</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.actionButton}>
                <LinearGradient
                  colors={['#00C6FB', '#005BEA']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={styles.actionButtonGradient}
                >
                  <MaterialIcons name="download" size={28} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.actionButtonText}>Download</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.actionButton}>
                <LinearGradient
                  colors={['#FF512F', '#F09819']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={styles.actionButtonGradient}
                >
                  <MaterialIcons name="share" size={28} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.actionButtonText}>Share</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.actionButton}>
                <LinearGradient
                  colors={['#FF3E9D', '#C829C8']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={styles.actionButtonGradient}
                >
                  <Ionicons name="heart-outline" size={28} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.actionButtonText}>Like</Text>
              </TouchableOpacity>
            </View>
            
            {/* Stream Info Card with modern statistics layout */}
            <View style={styles.infoCard}>
              <View style={styles.infoCardHeader}>
                <MaterialIcons name="info-outline" size={22} color="#4A00E0" />
                <Text style={styles.infoCardTitle}>Stream Information</Text>
              </View>
              
              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <View style={styles.statIconContainer}>
                    <LinearGradient
                      colors={currentVideo?.status === 'completed' 
                        ? ['#34A853', '#1E8E3E'] 
                        : currentVideo?.status === 'downloading' 
                          ? ['#4285F4', '#1A73E8']
                          : ['#F9AB00', '#F29900']}
                      style={styles.statIconBackground}
                    >
                      <MaterialIcons 
                        name={currentVideo?.status === 'completed' 
                          ? "check-circle" 
                          : currentVideo?.status === 'downloading' 
                            ? "cloud-download" 
                            : "pause-circle-filled"} 
                        size={20} 
                        color="#FFFFFF" 
                      />
                    </LinearGradient>
                  </View>
                  <Text style={styles.statLabel}>Status</Text>
                  <Text style={styles.statValue}>
                    {currentVideo?.status === 'completed' 
                      ? 'Complete' 
                      : currentVideo?.status === 'downloading' 
                        ? 'Downloading' 
                        : 'Paused'}
                </Text>
              </View>
              
                <View style={styles.statItem}>
                  <View style={styles.statIconContainer}>
                    <LinearGradient
                      colors={['#FF512F', '#F09819']}
                      style={styles.statIconBackground}
                    >
                      <MaterialIcons name="settings-ethernet" size={20} color="#FFFFFF" />
                    </LinearGradient>
              </View>
                  <Text style={styles.statLabel}>Speed</Text>
                  <Text style={styles.statValue}>
                    {currentVideo?.downloadSpeed || '0 KB/s'}
                  </Text>
              </View>
              
                <View style={styles.statItem}>
                  <View style={styles.statIconContainer}>
                    <LinearGradient
                      colors={['#4A00E0', '#8E2DE2']}
                      style={styles.statIconBackground}
                    >
                      <MaterialIcons name="people" size={20} color="#FFFFFF" />
                    </LinearGradient>
                  </View>
                  <Text style={styles.statLabel}>Seeds</Text>
                  <Text style={styles.statValue}>
                    {currentVideo?.seeders || 0}
                  </Text>
              </View>
              
                <View style={styles.statItem}>
                  <View style={styles.statIconContainer}>
                    <LinearGradient
                      colors={['#00C6FB', '#005BEA']}
                      style={styles.statIconBackground}
                    >
                      <MaterialIcons name="download" size={20} color="#FFFFFF" />
                    </LinearGradient>
              </View>
                  <Text style={styles.statLabel}>Peers</Text>
                  <Text style={styles.statValue}>
                    {currentVideo?.leechers || 0}
                  </Text>
                </View>
              </View>
            </View>
            
            {/* Magnet Link with modern button */}
            <View style={styles.magnetCard}>
              <View style={styles.magnetHeader}>
                <MaterialIcons name="link" size={18} color="#4A00E0" />
                <Text style={styles.magnetTitle}>Magnet Link</Text>
            </View>
            
            <View style={styles.magnetLinkContainer}>
                <Text style={styles.magnetLinkText} numberOfLines={1} ellipsizeMode="middle">
                  {currentVideo?.magnetUri || 'No magnet link available'}
                </Text>
                
                <TouchableOpacity 
                  style={styles.copyButton}
                  onPress={() => {
                    Clipboard.setString(currentVideo?.magnetUri || '');
                    ToastAndroid.show('Magnet link copied', ToastAndroid.SHORT);
                  }}
                >
                  <LinearGradient
                    colors={['#4A00E0', '#8E2DE2']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    style={styles.copyButtonGradient}
                  >
                    <MaterialIcons name="content-copy" size={16} color="#FFFFFF" />
                    <Text style={styles.copyButtonText}>Copy</Text>
                  </LinearGradient>
              </TouchableOpacity>
              </View>
            </View>
            
            {/* Related Content with modern card design */}
            <View style={styles.relatedVideosContainer}>
              <View style={styles.relatedHeader}>
                <MaterialIcons name="video-library" size={18} color="#4A00E0" />
                <Text style={styles.relatedTitle}>Related Content</Text>
              </View>
              
              {downloads.filter(d => d.id !== currentVideo?.id).slice(0, 3).map((item) => (
                  <TouchableOpacity 
                  key={item.id}
                    style={styles.relatedVideoItem}
                    onPress={() => {
                      setCurrentVideo(item);
                      setIsPlaying(true);
                      setCurrentTime(0);
                    }}
                  >
                    <View style={styles.relatedVideoThumbnail}>
                      <Image 
                        source={{ uri: item.thumbnail || 'https://via.placeholder.com/100x56' }} 
                        style={styles.relatedVideoThumbnailImage}
                      />
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.7)']}
                      start={{x: 0, y: 0}}
                      end={{x: 0, y: 1}}
                      style={styles.thumbnailGradient}
                    />
                    <View style={styles.relatedPlayButton}>
                      <MaterialIcons name="play-arrow" size={20} color="#FFFFFF" />
                      </View>
                    </View>
                  
                    <View style={styles.relatedVideoInfo}>
                    <Text style={styles.relatedVideoTitle} numberOfLines={2}>
                      {item.name}
                    </Text>
                    
                    <View style={styles.relatedMetaRow}>
                      <Text style={styles.relatedMetaText}>
                        {item.size}
                      </Text>
                      
                      <View style={styles.relatedProgressContainer}>
                        <View style={styles.relatedProgressBg}>
                          <View 
                            style={[
                              styles.relatedProgress, 
                              {width: `${item.progress * 100}%`}
                            ]} 
                          />
                        </View>
                        <Text style={styles.relatedPercentText}>
                          {Math.round(item.progress * 100)}%
                        </Text>
                      </View>
                    </View>
                    </View>
                  </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4A00E0" translucent={true} />
      
      {/* Enhanced Header */}
      {renderHeader()}
      
      {/* Search bar - hidden when WebView is visible */}
      {activeTab === 'search' && !showWebView && (
        <View style={styles.searchBar}>
          <View style={styles.searchInputContainer}>
            <MaterialIcons name="search" size={22} color="#5F6368" style={styles.searchIcon} />
            
            <TextInput
              ref={searchInputRef}
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search torrents..."
              placeholderTextColor="#5F6368"
              returnKeyType="search"
              onSubmitEditing={handleSearchSubmit}
              autoCapitalize="none"
              autoCorrect={false}
            />
            
            {searchQuery.length > 0 && (
              <TouchableOpacity 
                style={styles.clearButton}
                onPress={() => setSearchQuery('')}
              >
                <MaterialIcons name="clear" size={20} color="#5F6368" />
              </TouchableOpacity>
            )}
          </View>
          
          <TouchableOpacity 
            style={styles.engineButton}
            onPress={() => setShowEngineSelector(!showEngineSelector)}
          >
            <MaterialCommunityIcons name={selectedEngine.icon} size={20} color={selectedEngine.color} />
            <MaterialIcons name="arrow-drop-down" size={20} color="#5F6368" />
          </TouchableOpacity>
        </View>
      )}
      
      {/* Engine selector */}
      {showEngineSelector && (
        <View style={styles.engineSelector}>
          <View style={styles.engineSelectorHeader}>
            <Text style={styles.engineSelectorTitle}>Select Search Engine</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowEngineSelector(false)}
            >
              <MaterialIcons name="close" size={22} color="#5F6368" />
            </TouchableOpacity>
          </View>
          
          <FlatList
            data={TORRENT_ENGINES}
            renderItem={renderEngineItem}
            keyExtractor={item => item.id}
            ItemSeparatorComponent={() => <View style={styles.engineItemSeparator} />}
            style={styles.engineList}
          />
        </View>
      )}
      
      {/* Category tabs - Only for search mode */}
      {activeTab === 'search' && (
        <View style={styles.categoriesContainer}>
          <FlatList
            data={TORRENT_CATEGORIES}
            renderItem={renderCategoryItem}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesList}
          />
        </View>
      )}
      
      {/* Main content - hidden when WebView is visible */}
      {!showWebView && (
        <View style={styles.content}>
          {activeTab === 'search' ? (
            <>
              {isSearching ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#4A00E0" />
                  <Text style={styles.loadingText}>Searching torrents...</Text>
                </View>
              ) : searchResults.length > 0 ? (
                <FlatList
                  data={searchResults}
                  renderItem={renderSearchResultItem}
                  keyExtractor={item => item.id}
                  showsVerticalScrollIndicator={true}
                  contentContainerStyle={styles.searchResultsList}
                />
              ) : (
                <View style={styles.emptyStateContainer}>
                  <MaterialCommunityIcons name="file-search-outline" size={64} color="#E1E3E5" />
                  <Text style={styles.emptyStateTitle}>Search for torrents</Text>
                  <Text style={styles.emptyStateMessage}>
                    Enter a search term and select a category to find torrents
                  </Text>
                </View>
              )}
            </>
          ) : (
            <>
              {downloads.length > 0 ? (
                <FlatList
                  data={downloads}
                  renderItem={renderDownloadItem}
                  keyExtractor={item => item.id}
                  showsVerticalScrollIndicator={true}
                  contentContainerStyle={styles.downloadsList}
                />
              ) : (
                <View style={styles.emptyStateContainer}>
                  <MaterialCommunityIcons name="download-off" size={64} color="#E1E3E5" />
                  <Text style={styles.emptyStateTitle}>No downloads yet</Text>
                  <Text style={styles.emptyStateMessage}>
                    Search for torrents and download them to see them here
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      )}
      
      {/* WebView for searching */}
      {showWebView && (
        <View style={styles.webViewContainer}>
          <View style={styles.webViewHeader}>
            <View style={styles.webViewHeaderInfo}>
              <Text style={styles.webViewTitle}>Searching: {searchQuery}</Text>
              <Text style={styles.webViewSubtitle}>on {selectedEngine.name}</Text>
            </View>
            <View style={styles.webViewActions}>
              <TouchableOpacity 
                onPress={extractMagnetLinks}
                style={styles.webViewActionButton}
              >
                <MaterialCommunityIcons name="magnet" size={22} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => {
                  setShowWebView(false);
                }}
                style={styles.webViewCloseButton}
              >
                <MaterialIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.webViewHint}>
            <MaterialIcons name="info-outline" size={16} color="#4A00E0" />
            <Text style={styles.webViewHintText}>Browse to torrent details page, then tap the magnet icon to extract links</Text>
          </View>
          <WebView
            ref={webViewRef}
            source={{ uri: webViewUrl }}
            style={styles.webView}
            onNavigationStateChange={handleWebViewNavigationStateChange}
            onMessage={handleWebViewMessage}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            cacheEnabled={true}
            thirdPartyCookiesEnabled={true}
            sharedCookiesEnabled={true}
            renderLoading={() => (
              <View style={styles.webViewLoading}>
                <ActivityIndicator size="large" color="#4A00E0" />
                <Text style={styles.loadingText}>Loading search results...</Text>
              </View>
            )}
            startInLoadingState={true}
            pullToRefreshEnabled={true}
          />
        </View>
      )}
      
      {/* Enhanced Video Player Modal */}
      {renderVideoPlayer()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  enhancedHeader: {
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  headerGradient: {
    height: 52,
  },
  compactHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    height: '100%',
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingLeft: 4,
  },
  headerTitleText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerActionButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabButtonsContainer: {
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  tabButtons: {
    flexDirection: 'row',
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    padding: 2,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 100,
    justifyContent: 'center',
  },
  activeTabButton: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  tabButtonText: {
    fontSize: 14,
    color: '#5F6368',
    marginLeft: 6,
    fontWeight: '500',
  },
  activeTabButtonText: {
    color: '#4A00E0',
    fontWeight: '600',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F3F4',
    borderRadius: 24,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333333',
    height: 44,
  },
  clearButton: {
    padding: 4,
  },
  engineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    marginLeft: 8,
  },
  engineSelector: {
    position: 'absolute',
    top: 112,
    right: 16,
    left: 16,
    zIndex: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    maxHeight: height * 0.6,
  },
  engineSelectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  engineSelectorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  closeButton: {
    padding: 4,
  },
  engineList: {
    padding: 8,
    maxHeight: height * 0.5,
  },
  engineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  selectedEngineItem: {
    backgroundColor: '#F0F8FF',
  },
  engineItemText: {
    fontSize: 16,
    color: '#333333',
    marginLeft: 12,
    flex: 1,
  },
  engineItemSeparator: {
    height: 1,
    backgroundColor: '#EEEEEE',
  },
  categoriesContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  categoriesList: {
    paddingHorizontal: 8,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  selectedCategoryItem: {
    backgroundColor: '#EDE7F6',
  },
  categoryItemText: {
    fontSize: 14,
    color: '#5F6368',
    marginLeft: 4,
  },
  selectedCategoryItemText: {
    color: '#4A00E0',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginTop: 16,
  },
  emptyStateMessage: {
    fontSize: 14,
    color: '#5F6368',
    textAlign: 'center',
    marginTop: 8,
    maxWidth: '80%',
  },
  searchResultsList: {
    padding: 16,
  },
  searchResultItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    marginBottom: 4,
  },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultMetaText: {
    fontSize: 12,
    color: '#5F6368',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#BBBBBB',
    marginHorizontal: 6,
  },
  seedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seedInfoText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  resultActions: {
    marginLeft: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streamButton: {
    marginBottom: 8,
  },
  streamButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  downloadButton: {
    padding: 8,
  },
  downloadButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  downloadsList: {
    padding: 16,
  },
  downloadItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  downloadItemContent: {
    flexDirection: 'row',
  },
  downloadItemThumbnail: {
    width: 90,
    height: 90,
    borderRadius: 8,
    backgroundColor: '#F1F3F4',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginRight: 16,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 8,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(74, 0, 224, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  downloadItemInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  downloadItemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    marginBottom: 6,
  },
  downloadItemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  downloadItemSize: {
    fontSize: 13,
    color: '#5F6368',
  },
  downloadItemStatus: {
    fontSize: 13,
    fontWeight: '500',
  },
  progressBarContainer: {
    height: 20,
    backgroundColor: '#F1F3F4',
    borderRadius: 10,
    marginBottom: 10,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    position: 'absolute',
    left: 0,
    borderRadius: 10,
  },
  progressBarDownloading: {
    backgroundColor: '#4285F4',
  },
  progressBarCompleted: {
    backgroundColor: '#34A853',
  },
  progressBarPaused: {
    backgroundColor: '#BBBBBB',
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333333',
    alignSelf: 'center',
    textShadowColor: 'rgba(255,255,255,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  speedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  speedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  speedText: {
    fontSize: 12,
    color: '#5F6368',
    marginLeft: 4,
  },
  downloadItemActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  actionButton: {
    alignItems: 'center',
    width: 70,
    marginLeft: 12,
  },
  actionButtonGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#202124',
    fontWeight: '500',
  },
  videoPlayerContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  fullscreenContainer: {
    backgroundColor: '#000000',
  },
  videoContainer: {
    width: '100%',
    height: width * 9 / 16, // 16:9 aspect ratio
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenVideoContainer: {
    height: '100%',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  videoPlayerPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  videoBackground: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  videoBackgroundImage: {
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  streamingText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  streamingProgress: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  videoTopControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 12,
    backgroundColor: 'transparent',
  },
  videoTopRightControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  videoBackButton: {
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
  },
  videoControlButton: {
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
  },
  videoPlayPauseButton: {
    padding: 0,
    backgroundColor: 'rgba(74, 0, 224, 0.8)',
    borderRadius: 28,
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
  },
  videoTitleText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginHorizontal: 12,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  videoTimeText: {
    color: '#FFFFFF',
    fontSize: 12,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  videoProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  videoProgressSlider: {
    flex: 1,
    height: 40,
    marginHorizontal: 8,
  },
  videoControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  videoBottomControls: {
    padding: 12,
    paddingBottom: 16,
    backgroundColor: 'transparent',
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  centerControlButton: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 40,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subtitlesContainer: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
    padding: 8,
  },
  subtitlesText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webViewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#4A00E0',
  },
  webViewHeaderInfo: {
    flex: 1,
  },
  webViewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  webViewSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  webViewActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  webViewActionButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  webViewCloseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  webViewHint: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#EDE7F6',
    borderBottomWidth: 1,
    borderBottomColor: '#D1C4E9',
  },
  webViewHintText: {
    fontSize: 12,
    color: '#4A00E0',
    marginLeft: 6,
    flex: 1,
  },
  webView: {
    flex: 1,
  },
  webViewLoading: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  // Add enhanced Video Information Section styles
  videoInfoScrollView: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  videoTitleCard: {
    marginBottom: 16,
    borderRadius: 0,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
  },
  titleGradient: {
    padding: 20,
  },
  videoTitleCardText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  videoMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  videoMetaText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  // Cards and info sections
  actionsCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#ffffff',
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#202124',
    marginLeft: 8,
  },
  // Stats
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  statIconContainer: {
    marginBottom: 8,
  },
  statIconBackground: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#5F6368',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#202124',
  },
  // Magnet Link
  magnetCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
  },
  magnetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  magnetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#202124',
    marginLeft: 8,
  },
  magnetLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
  },
  magnetLinkText: {
    flex: 1,
    fontSize: 14,
    color: '#5F6368',
    marginRight: 12,
  },
  copyButton: {
    overflow: 'hidden',
    borderRadius: 20,
  },
  copyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  copyButtonText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 4,
  },
  // Related Videos
  relatedVideosContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 12,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
  },
  relatedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  relatedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#202124',
    marginLeft: 8,
  },
  relatedVideoItem: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    overflow: 'hidden',
  },
  relatedVideoThumbnail: {
    width: 120,
    height: 68,
    position: 'relative',
  },
  relatedVideoThumbnailImage: {
    width: '100%',
    height: '100%',
  },
  relatedPlayButton: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(74,0,224,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  relatedVideoInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  relatedVideoTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#202124',
    marginBottom: 8,
  },
  relatedMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  relatedMetaText: {
    fontSize: 12,
    color: '#5F6368',
  },
  relatedProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  relatedProgressBg: {
    width: 50,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    marginRight: 6,
    overflow: 'hidden',
  },
  relatedProgress: {
    height: '100%',
    backgroundColor: '#4A00E0',
    borderRadius: 2,
  },
  relatedPercentText: {
    fontSize: 10,
    color: '#5F6368',
    fontWeight: '500',
  },
  // Loading states
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#5F6368',
  }
});

export default WebTorrentScreen; 