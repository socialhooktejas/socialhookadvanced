import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  Platform,
  ScrollView,
  Keyboard,
  Image,
  Animated,
  Easing,
  Linking,
  Modal,
  FlatList,
  Dimensions,
  PermissionsAndroid,
  ToastAndroid,
  Clipboard,
  Switch,
  InteractionManager
} from 'react-native';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import * as FileSystem from 'react-native-file-access';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Entypo from 'react-native-vector-icons/Entypo';
import LinearGradient from 'react-native-linear-gradient';
import RNFetchBlob from 'rn-fetch-blob';
import { colors, typography, spacing, borderRadius } from '../utils/theme';
import { useNavigation } from '@react-navigation/native';
import NetInfo from '@react-native-community/netinfo';
import BottomSheet from '@gorhom/bottom-sheet';
import Carousel from 'react-native-snap-carousel';
import { BlurView } from '@react-native-community/blur';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import Share from 'react-native-share';
import { PanGestureHandler } from 'react-native-gesture-handler';

// Standard screen dimensions
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Import MediaLibrary as a custom implementation
const MediaLibrary = {
  requestPermissionsAsync: async () => {
    // Use react-native-permissions instead
    const result = Platform.OS === 'ios' 
      ? await request(PERMISSIONS.IOS.PHOTO_LIBRARY) 
      : await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE);
    return { status: result === RESULTS.GRANTED ? 'granted' : 'denied' };
  },
  saveToLibraryAsync: async (filePath) => {
    try {
      if (Platform.OS === 'ios') {
        // For iOS, use CameraRoll (you'd need to import it if using this approach)
        // await CameraRoll.save(filePath);
        return true;
      } else {
        // For Android, the file is already in the Download directory
        // Just need to make it visible to the gallery
        return true;
      }
    } catch (error) {
      console.error('Error saving to library:', error);
      return false;
    }
  }
};

// Supported platforms with their icons - enhanced with more platforms and better categorization
const SUPPORTED_PLATFORMS = [
  // Main video platforms
  { name: 'YouTube', icon: 'youtube', color: '#FF0000', iconType: 'font-awesome', category: 'primary' },
  { name: 'Vimeo', icon: 'vimeo', color: '#1AB7EA', iconType: 'font-awesome', category: 'primary' },
  { name: 'TikTok', icon: 'tiktok', color: '#000000', iconType: 'font-awesome-5', category: 'primary' },
  { name: 'Dailymotion', icon: 'play-circle', color: '#0066DC', iconType: 'font-awesome', category: 'primary' },
  { name: 'Twitch', icon: 'twitch', color: '#6441A4', iconType: 'font-awesome', category: 'primary' },
  
  // Social media platforms
  { name: 'Facebook', icon: 'facebook', color: '#1877F2', iconType: 'font-awesome', category: 'social' },
  { name: 'Instagram', icon: 'instagram', color: '#E1306C', iconType: 'font-awesome', category: 'social' },
  { name: 'Twitter', icon: 'twitter', color: '#1DA1F2', iconType: 'font-awesome', category: 'social' },
  { name: 'LinkedIn', icon: 'linkedin', color: '#0077B5', iconType: 'font-awesome', category: 'social' },
  { name: 'Reddit', icon: 'reddit', color: '#FF4500', iconType: 'font-awesome', category: 'social' },
  { name: 'Pinterest', icon: 'pinterest', color: '#E60023', iconType: 'font-awesome', category: 'social' },
  { name: 'Tumblr', icon: 'tumblr', color: '#35465C', iconType: 'font-awesome', category: 'social' },
  { name: 'Snapchat', icon: 'snapchat', color: '#FFFC00', iconType: 'font-awesome', category: 'social' },
  
  // Meeting/streaming platforms
  { name: 'Zoom', icon: 'video', color: '#2D8CFF', iconType: 'font-awesome-5', category: 'meetings' },
  { name: 'Rumble', icon: 'fire', color: '#85c742', iconType: 'font-awesome-5', category: 'alternative' },
  { name: 'OnlyFans', icon: 'lock', color: '#00AFF0', iconType: 'font-awesome-5', category: 'alternative' },
  { name: 'Vevo', icon: 'music', color: '#FF0021', iconType: 'font-awesome', category: 'music' },
  { name: 'Soundcloud', icon: 'soundcloud', color: '#FF5500', iconType: 'font-awesome', category: 'music' },
  { name: 'Spotify', icon: 'spotify', color: '#1DB954', iconType: 'font-awesome', category: 'music' },
  { name: 'Udemy', icon: 'graduation-cap', color: '#A435F0', iconType: 'font-awesome-5', category: 'education' },
  { name: 'Coursera', icon: 'book', color: '#0056D2', iconType: 'font-awesome-5', category: 'education' },
];

// Supported download formats
const FORMAT_OPTIONS = [
  { label: 'Standard MP4', value: 'mp4', icon: 'videocam', description: 'Universal video format (H.264)' },
  { label: 'High Efficiency (HEVC)', value: 'hevc', icon: 'high-quality', description: 'Better quality, smaller size' },
  { label: 'WebM', value: 'webm', icon: 'video-library', description: 'Modern web video format' },
  { label: 'AVI', value: 'avi', icon: 'movie', description: 'Legacy format, high compatibility' },
  { label: 'MKV', value: 'mkv', icon: 'featured-video', description: 'Container format supporting multiple codecs' },
  { label: 'GIF', value: 'gif', icon: 'gif', description: 'Animated GIF (no sound)' },
  { label: 'MP3', value: 'mp3', icon: 'audiotrack', description: 'Audio only (MP3)' },
  { label: 'AAC', value: 'aac', icon: 'audiotrack', description: 'High quality audio' },
  { label: 'WAV', value: 'wav', icon: 'audiotrack', description: 'Lossless audio format' },
  { label: 'FLAC', value: 'flac', icon: 'audiotrack', description: 'Lossless audio format, smaller than WAV' },
];

// Quality options for video download
const QUALITY_OPTIONS = [
  { label: '8K', value: '4320p', icon: 'high-quality', description: 'Ultra HD quality (7680×4320)' },
  { label: '4K', value: '2160p', icon: 'high-quality', description: 'Ultra HD quality (3840×2160)' },
  { label: '2K', value: '1440p', icon: 'high-quality', description: 'Quad HD quality (2560×1440)' },
  { label: '1080p', value: '1080p', icon: 'hd', description: 'Full HD quality (1920×1080)' },
  { label: '720p', value: '720p', icon: 'hd', description: 'HD quality (1280×720)' },
  { label: '480p', value: '480p', icon: 'sd', description: 'SD quality (854×480)' },
  { label: '360p', value: '360p', icon: 'sd', description: 'Low quality (640×360)' },
  { label: '240p', value: '240p', icon: 'sd', description: 'Very low quality (426×240)' },
  { label: '144p', value: '144p', icon: 'sd', description: 'Lowest quality (256×144)' },
];

// Download speed limits
const SPEED_LIMITS = [
  { label: 'Unlimited', value: 0, icon: 'speed' },
  { label: 'Fast (10MB/s)', value: 10485760, icon: 'speed' },
  { label: 'Medium (5MB/s)', value: 5242880, icon: 'speed' },
  { label: 'Slow (2MB/s)', value: 2097152, icon: 'speed' },
  { label: 'Very Slow (1MB/s)', value: 1048576, icon: 'speed' },
];

// Download modes with descriptions
const DOWNLOAD_MODES = [
  { 
    id: 'direct', 
    name: 'Direct Download', 
    icon: 'cloud-download',
    description: 'Download directly to your device',
    advantages: ['Fastest download speed', 'Works offline after starting'],
    disadvantages: ['Uses device storage', 'Limited by device space']
  },
  { 
    id: 'server', 
    name: 'Server Download', 
    icon: 'cloud',
    description: 'Process video on our secure servers first',
    advantages: ['Supports more platforms', 'Advanced video processing'],
    disadvantages: ['Requires internet connection', 'May take longer']
  },
  { 
    id: 'stream', 
    name: 'Stream Capture', 
    icon: 'video-library',
    description: 'Capture while streaming',
    advantages: ['Works with live streams', 'Minimal processing'],
    disadvantages: ['Requires stable connection', 'Limited quality options']
  },
];

// Featured video topics for recommendations
const FEATURED_VIDEOS = [
  { 
    id: '1',
    title: 'Beautiful Nature Compilation 2023',
    thumbnail: 'https://i.ytimg.com/vi/35IvYQGxs8Q/maxresdefault.jpg',
    platform: 'YouTube',
    duration: '12:34',
    views: '1.2M',
    category: 'Nature'
  },
  { 
    id: '2',
    title: 'Quick Workout for Beginners',
    thumbnail: 'https://i.ytimg.com/vi/gC_L9qAHVJ8/maxresdefault.jpg',
    platform: 'Vimeo',
    duration: '8:15',
    views: '845K',
    category: 'Fitness'
  },
  { 
    id: '3',
    title: 'Learn React Native in 30 Minutes',
    thumbnail: 'https://i.ytimg.com/vi/0-S5a0eXPoc/maxresdefault.jpg',
    platform: 'YouTube',
    duration: '30:21',
    views: '2.3M',
    category: 'Programming'
  },
  { 
    id: '4',
    title: 'The Best Music of 2023',
    thumbnail: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 
    platform: 'YouTube',
    duration: '15:45',
    views: '3.7M',
    category: 'Music'
  },
];

const VideoDownloaderScreen = () => {
  // Basic state
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [downloadedFiles, setDownloadedFiles] = useState<Array<{
    id: string;
    url: string;
    filename: string;
    date: Date;
    size: string;
    platform: string;
    thumbnail?: string;
    quality: string;
    format: string;
    path: string;
    duration?: string;
  }>>([]);

  // Advanced state
  const [isQualityModalVisible, setIsQualityModalVisible] = useState(false);
  const [isFormatModalVisible, setIsFormatModalVisible] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState(QUALITY_OPTIONS[3]); // Default to 1080p
  const [selectedFormat, setSelectedFormat] = useState(FORMAT_OPTIONS[0]); // Default to MP4
  const [selectedSpeedLimit, setSelectedSpeedLimit] = useState(SPEED_LIMITS[0]); // Default to unlimited
  const [videoInfo, setVideoInfo] = useState<{
    title?: string;
    thumbnail?: string;
    duration?: string;
    platform?: string;
    author?: string;
    description?: string;
    publishDate?: string;
    availableQualities?: string[];
    views?: string;
    likes?: string;
    isLive?: boolean;
  } | null>(null);
  const [isInfoLoading, setIsInfoLoading] = useState(false);
  const [downloadTask, setDownloadTask] = useState<any>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [downloadMode, setDownloadMode] = useState(DOWNLOAD_MODES[0]);
  const [isAdvancedOptionsVisible, setIsAdvancedOptionsVisible] = useState(false);
  const [isClipboardModalVisible, setIsClipboardModalVisible] = useState(false);
  const [clipboardContent, setClipboardContent] = useState('');
  const [isConnected, setIsConnected] = useState(true);
  const [downloadQueue, setDownloadQueue] = useState<string[]>([]);
  const [showDownloadButton, setShowDownloadButton] = useState(false);
  const [isFeaturedVisible, setIsFeaturedVisible] = useState(true);
  const [activePlatformCategory, setActivePlatformCategory] = useState('all');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [autoDetectLinks, setAutoDetectLinks] = useState(true);
  const [isPlatformSelectorVisible, setIsPlatformSelectorVisible] = useState(false);
  const [currentDownloadId, setCurrentDownloadId] = useState<string | null>(null);
  const [isMultiDownloadEnabled, setIsMultiDownloadEnabled] = useState(false);
  const [downloadOptions, setDownloadOptions] = useState({
    convertSubtitles: true,
    highQualityAudio: true,
    customFilename: false,
    customFilenameValue: '',
    downloadLocation: 'default',
    enableNotifications: true,
    autoPlay: false,
    saveHistory: true,
    cropVideo: false,
    cropStart: '00:00',
    cropEnd: '00:00',
    maxRetries: 3,
    proxyEnabled: false,
    proxyUrl: '',
    userAgent: 'default',
    concurrentDownloads: 1,
  });
  
  // UI Animation Refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const headerHeight = useRef(new Animated.Value(200)).current;
  const floatingButtonTranslateY = useRef(new Animated.Value(100)).current;
  const urlInputRef = useRef<TextInput>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const carouselRef = useRef<any>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);
  
  // Navigation
  const navigation = useNavigation();

  // Request permissions at component mount and animate entrance
  useEffect(() => {
    requestPermissions();
    
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.back(1.5)),
        useNativeDriver: true,
      }),
    ]).start();
    
    // Start with clean state
    setVideoInfo(null);
    setIsLoading(false);
    setProgress(0);
    setStatus('');
    
    // Load any previously downloaded files
    // In a real app, you would load this from persistent storage
    const mockDownloads = [
      {
        url: 'https://www.youtube.com/watch?v=example1',
        filename: 'How_to_code_react_native.mp4',
        date: new Date(Date.now() - 86400000), // yesterday
        size: '45MB'
      },
      {
        url: 'https://vimeo.com/example2',
        filename: 'Amazing_travel_destinations.mp4',
        date: new Date(Date.now() - 172800000), // 2 days ago
        size: '78MB'
      }
    ];
    
    setDownloadedFiles(mockDownloads);
    
    // Cleanup function
    return () => {
      // Cancel any ongoing downloads when unmounting
      if (downloadTask && typeof downloadTask.cancel === 'function') {
        downloadTask.cancel();
      }
    };
  }, []);

  // Request permissions with better UI feedback
  const requestPermissions = async () => {
    try {
      if (Platform.OS === 'android') {
        const result = await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE);
        if (result !== RESULTS.GRANTED) {
          Alert.alert(
            'Storage Permission Required',
            'To download and save videos, this app needs storage access permission.',
            [
              { text: 'Cancel', style: 'cancel' },
              { 
                text: 'Request Again', 
                onPress: () => requestPermissions() 
              }
            ]
          );
        }
        
        // Also request read permission to access downloaded files
        await request(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
      } else if (Platform.OS === 'ios') {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Media Library Permission Required',
            'To save videos to your library, this app needs media library permission.',
            [
              { text: 'Cancel', style: 'cancel' },
              { 
                text: 'Go to Settings', 
                onPress: () => Linking.openSettings() 
              }
            ]
          );
        }
      }
    } catch (error) {
      console.error('Error requesting permissions:', error);
      Alert.alert('Permission Error', 'Could not request necessary permissions. Please try again.');
    }
  };

  // Enhanced URL validation with more platforms supported
  const validateUrl = (inputUrl: string) => {
    if (!inputUrl) return false;
    
    // Check if it's a valid URL first
    try {
      new URL(inputUrl);
    } catch (_) {
      try {
        new URL('https://' + inputUrl);
        setUrl('https://' + inputUrl); // Auto-fix the URL by adding https://
        return true;
      } catch (e) {
        return false;
      }
    }
    
    // Check if it's from a supported video platform
    const urlPattern = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be|vimeo\.com|dailymotion\.com|facebook\.com|instagram\.com|twitter\.com|tiktok\.com|twitch\.tv)\/.*$/i;
    return urlPattern.test(inputUrl);
  };

  // Function to fetch video info (thumbnail, title, etc.)
  const fetchVideoInfo = async (videoUrl: string) => {
    if (!validateUrl(videoUrl)) return null;
    
    setIsInfoLoading(true);
    
    try {
      // In a real implementation, you would make a server API call to get video info
      // For this demo, we'll simulate fetching info
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock response based on URL patterns
      if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
        return {
          title: 'YouTube Video Sample',
          thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
          duration: '4:15',
        };
      } else if (videoUrl.includes('vimeo.com')) {
        return {
          title: 'Vimeo Sample Video',
          thumbnail: 'https://i.vimeocdn.com/video/438240026_640.jpg',
          duration: '3:42',
        };
      } else {
        // Generic response for other platforms
        return {
          title: 'Video from ' + videoUrl.split('/')[2],
          thumbnail: null,
          duration: 'Unknown',
        };
      }
    } catch (error) {
      console.error('Error fetching video info:', error);
      return null;
    } finally {
      setIsInfoLoading(false);
    }
  };

  // Function to handle URL input change with debounce
  const handleUrlChange = (text: string) => {
    setUrl(text);
    
    // Clear any previous video info when URL changes
    setVideoInfo(null);
    
    // If the URL is long enough and valid, fetch video info
    if (text.length > 10 && validateUrl(text)) {
      fetchVideoInfo(text).then(info => {
        if (info) setVideoInfo(info);
      });
    }
  };

  // Enhanced download function with proper progress tracking and error handling
  const handleDownload = async () => {
    Keyboard.dismiss();

    if (!url) {
      Alert.alert('Error', 'Please enter a video URL');
      return;
    }

    if (!validateUrl(url)) {
      Alert.alert('Error', 'Please enter a valid video URL from a supported platform');
      return;
    }

    // Show quality selection modal
    setIsQualityModalVisible(true);
  };
  
  // Function to start download after quality selection
  const startDownload = async () => {
    setIsQualityModalVisible(false);
    setIsLoading(true);
    setProgress(0);
    setStatus('Preparing download...');

    // Animate the header to collapse
    Animated.timing(headerHeight, {
      toValue: 80,
      duration: 300,
      useNativeDriver: false,
    }).start();

    try {
      // For demo purposes, we'll use the simulation code
      // In a real app, you'd implement the actual download logic
      
      // Simulate download preparation
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStatus('Connecting to server...');
      
      // Simulate download progress
      let currentProgress = 0;
      const progressInterval = setInterval(() => {
        currentProgress += Math.random() * 0.05;
        if (currentProgress > 1) {
          currentProgress = 1;
          clearInterval(progressInterval);
        }
        setProgress(currentProgress);
        setStatus(`Downloading ${selectedQuality.label}... ${Math.floor(currentProgress * 100)}%`);
      }, 300);

      // Simulate a download completion after some time
      const downloadTimeout = setTimeout(async () => {
        clearInterval(progressInterval);
        setProgress(1);
        setStatus('Processing video...');
        
        // Simulate processing
        await new Promise(resolve => setTimeout(resolve, 800));
        
        setStatus('Download completed!');
        
        // Generate a realistic filename and filesize
        const filename = `video_${new Date().getTime()}.mp4`;
        const filesize = `${Math.floor(Math.random() * 100) + 20}MB`;
        
        // Add to downloaded files
        setDownloadedFiles(prevFiles => [
          {
            url,
            filename,
            date: new Date(),
            size: filesize
          },
          ...prevFiles
        ]);
        
        setUrl('');
        setVideoInfo(null);
        
        // Animate the header back to expanded state after download completes
        Animated.timing(headerHeight, {
          toValue: 200,
          duration: 300,
          useNativeDriver: false,
        }).start();
        
        setIsLoading(false);
      }, 5000);
      
      // Save reference to the timeout so we can cancel it if needed
      setDownloadTask({
        cancel: () => {
          clearInterval(progressInterval);
          clearTimeout(downloadTimeout);
          setStatus('Download cancelled');
          setIsLoading(false);
          
          // Animate the header back to expanded state
          Animated.timing(headerHeight, {
            toValue: 200,
            duration: 300,
            useNativeDriver: false,
          }).start();
        }
      });
      
      /* 
      // Here's how the real implementation might look:
      const { dirs } = RNFetchBlob.fs;
      const title = videoInfo?.title || 'video';
      const sanitizedTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const filename = `${sanitizedTitle}_${selectedQuality.value}_${new Date().getTime()}.mp4`;
      const downloadPath = `${dirs.DownloadDir}/${filename}`;
      
      // Start the actual download
      const task = RNFetchBlob.config({
        fileCache: true,
        path: downloadPath,
        addAndroidDownloads: {
          useDownloadManager: true,
          notification: true,
          title: filename,
          description: `Downloading ${selectedQuality.label} video`,
          mime: 'video/mp4',
          mediaScannable: true,
        },
        progress: (received, total) => {
          const percentage = received / total;
          setProgress(percentage);
          setStatus(`Downloading ${selectedQuality.label}... ${Math.floor(percentage * 100)}%`);
        },
      }).fetch('GET', actualVideoUrl);
      
      setDownloadTask(task);
      
      const resp = await task;
      
      // For iOS, save to media library
      if (Platform.OS === 'ios') {
        await MediaLibrary.saveToLibraryAsync(resp.path());
      }
      
      // Get file size
      const fileSize = await RNFetchBlob.fs.stat(resp.path());
      const formattedSize = formatFileSize(fileSize.size);
      
      setStatus('Download completed!');
      setDownloadedFiles(prevFiles => [
        {
          url,
          filename,
          date: new Date(),
          size: formattedSize
        },
        ...prevFiles
      ]);
      setUrl('');
      setVideoInfo(null);
      setIsLoading(false);
      */
      
    } catch (error) {
      console.error('Error downloading video:', error);
      setStatus('Download failed. Please try again.');
      Alert.alert('Error', 'Failed to download video. Please check the URL and try again.');
      setIsLoading(false);
      
      // Animate the header back to expanded state
      Animated.timing(headerHeight, {
        toValue: 200,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };
  
  // Function to cancel an active download
  const cancelDownload = () => {
    if (downloadTask && typeof downloadTask.cancel === 'function') {
      downloadTask.cancel();
      setDownloadTask(null);
    }
  };

  // Function to clear download history
  const clearDownloads = () => {
    Alert.alert(
      'Clear Download History',
      'Are you sure you want to clear your download history? This won\'t delete the actual files.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: () => setDownloadedFiles([]) }
      ]
    );
  };

  // Helper function to format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + ' MB';
    else return (bytes / 1073741824).toFixed(1) + ' GB';
  };
  
  // Helper function to format date
  const formatDate = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };
  
  // Toggle dark mode
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Render the platform icons in a categorized vertical scrollable card
  const renderPlatformSelector = () => {
    return (
      <View style={[
        styles.platformCard,
        isDarkMode && styles.platformCardDark
      ]}>
        {/* Category tabs */}
        <View style={styles.platformCategoriesContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScrollContent}
          >
            <TouchableOpacity 
              style={[
                styles.categoryTab, 
                activePlatformCategory === 'all' && styles.activeCategoryTab
              ]}
              onPress={() => setActivePlatformCategory('all')}
            >
              <MaterialIcons 
                name="apps" 
                size={18} 
                color={activePlatformCategory === 'all' ? colors.primary : '#888'} 
              />
              <Text style={[
                styles.categoryText,
                activePlatformCategory === 'all' && styles.activeCategoryText
              ]}>All</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.categoryTab, 
                activePlatformCategory === 'primary' && styles.activeCategoryTab
              ]}
              onPress={() => setActivePlatformCategory('primary')}
            >
              <FontAwesome5 
                name="video" 
                size={16} 
                color={activePlatformCategory === 'primary' ? colors.primary : '#888'} 
              />
              <Text style={[
                styles.categoryText,
                activePlatformCategory === 'primary' && styles.activeCategoryText
              ]}>Videos</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.categoryTab, 
                activePlatformCategory === 'social' && styles.activeCategoryTab
              ]}
              onPress={() => setActivePlatformCategory('social')}
            >
              <MaterialIcons 
                name="people" 
                size={18} 
                color={activePlatformCategory === 'social' ? colors.primary : '#888'} 
              />
              <Text style={[
                styles.categoryText,
                activePlatformCategory === 'social' && styles.activeCategoryText
              ]}>Social</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.categoryTab, 
                activePlatformCategory === 'music' && styles.activeCategoryTab
              ]}
              onPress={() => setActivePlatformCategory('music')}
            >
              <FontAwesome 
                name="music" 
                size={16} 
                color={activePlatformCategory === 'music' ? colors.primary : '#888'} 
              />
              <Text style={[
                styles.categoryText,
                activePlatformCategory === 'music' && styles.activeCategoryText
              ]}>Music</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.categoryTab, 
                activePlatformCategory === 'alternative' && styles.activeCategoryTab
              ]}
              onPress={() => setActivePlatformCategory('alternative')}
            >
              <MaterialIcons 
                name="more-horiz" 
                size={18} 
                color={activePlatformCategory === 'alternative' ? colors.primary : '#888'} 
              />
              <Text style={[
                styles.categoryText,
                activePlatformCategory === 'alternative' && styles.activeCategoryText
              ]}>More</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
        
        {/* Platform icons - scrollable grid */}
        <ScrollView style={styles.platformIconsScrollView}>
          <View style={styles.platformIconsGrid}>
            {SUPPORTED_PLATFORMS
              .filter(p => activePlatformCategory === 'all' || p.category === activePlatformCategory)
              .map((item) => (
                <TouchableOpacity 
                  key={item.name}
                  style={styles.platformItem}
                  onPress={() => {
                    let demoUrl = '';
                    switch(item.name) {
                      case 'YouTube': demoUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'; break;
                      case 'Vimeo': demoUrl = 'https://vimeo.com/148751763'; break;
                      case 'Facebook': demoUrl = 'https://www.facebook.com/facebook/videos/10153231379946729/'; break;
                      default: demoUrl = `https://www.${item.name.toLowerCase()}.com/example`;
                    }
                    setUrl(demoUrl);
                    handleUrlChange(demoUrl);
                  }}
                >
                  <View style={[styles.platformIconCircle, { backgroundColor: item.color }]}>
                    {item.iconType === 'font-awesome' ? (
                      <FontAwesome name={item.icon} size={24} color="#fff" />
                    ) : item.iconType === 'font-awesome-5' ? (
                      <FontAwesome5 name={item.icon} size={24} color="#fff" />
                    ) : (
                      <MaterialIcons name={item.icon} size={24} color="#fff" />
                    )}
                  </View>
                  <Text style={styles.platformName}>{item.name}</Text>
                </TouchableOpacity>
              ))
            }
          </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <SafeAreaView style={[
      styles.container, 
      isDarkMode && styles.containerDark
    ]}>
      <StatusBar 
        backgroundColor={isDarkMode ? '#121212' : colors.primary} 
        barStyle="light-content" 
        translucent={false}
      />
      
      {/* Simple header without rounded corners */}
      <View style={[
        styles.header,
        isDarkMode && styles.headerDark
      ]}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Video Downloader</Text>
        <TouchableOpacity onPress={toggleDarkMode} style={styles.darkModeButton}>
          <MaterialIcons 
            name={isDarkMode ? "light-mode" : "dark-mode"} 
            size={24} 
            color="#fff" 
          />
        </TouchableOpacity>
      </View>

      {/* Platform Card */}
      {renderPlatformSelector()}
      
      <ScrollView 
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Video Info Preview */}
        {videoInfo && (
          <Animated.View 
            style={[
              styles.videoInfoContainer,
              isDarkMode && styles.videoInfoContainerDark,
              { opacity: fadeAnim }
            ]}
          >
            {videoInfo.thumbnail ? (
              <Image
                source={{ uri: videoInfo.thumbnail }}
                style={styles.thumbnail}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.placeholderThumbnail}>
                <MaterialIcons name="videocam" size={48} color={isDarkMode ? "#aaa" : "#888"} />
              </View>
            )}
            <View style={styles.videoInfoDetails}>
              <Text 
                style={[
                  styles.videoTitle,
                  isDarkMode && styles.videoTitleDark
                ]} 
                numberOfLines={2}
              >
                {videoInfo.title || 'Unknown Title'}
              </Text>
              {videoInfo.duration && (
                <View style={styles.videoDuration}>
                  <MaterialIcons 
                    name="access-time" 
                    size={16} 
                    color={isDarkMode ? "#aaa" : "#888"} 
                  />
                  <Text 
                    style={[
                      styles.durationText,
                      isDarkMode && styles.durationTextDark
                    ]}
                  >
                    {videoInfo.duration}
                  </Text>
                </View>
              )}
            </View>
          </Animated.View>
        )}

        {/* Progress Container */}
        {isLoading && (
          <Animated.View 
            style={[
              styles.progressContainer,
              isDarkMode && styles.progressContainerDark,
              { opacity: fadeAnim }
            ]}
          >
            <Text 
              style={[
                styles.statusText,
                isDarkMode && styles.statusTextDark
              ]}
            >
              {status}
            </Text>
            <View style={[
              styles.progressBarContainer,
              isDarkMode && styles.progressBarContainerDark
            ]}>
              <Animated.View 
                style={[
                  styles.progressBar, 
                  { width: `${progress * 100}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressPercentage}>
              {Math.floor(progress * 100)}%
            </Text>
            
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={cancelDownload}
            >
              <MaterialIcons name="cancel" size={18} color={colors.primary} />
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Success Message */}
        {!isLoading && status === 'Download completed!' && (
          <Animated.View 
            style={[
              styles.successContainer,
              isDarkMode && styles.successContainerDark,
              { opacity: fadeAnim }
            ]}
          >
            <MaterialIcons name="check-circle" size={48} color="green" />
            <Text 
              style={[
                styles.successText,
                isDarkMode && styles.successTextDark
              ]}
            >
              Video downloaded successfully!
            </Text>
            <Text 
              style={[
                styles.infoText,
                isDarkMode && styles.infoTextDark
              ]}
            >
              Check your device's download folder or media gallery.
            </Text>
          </Animated.View>
        )}

        {/* Download History */}
        {downloadedFiles.length > 0 && (
          <View 
            style={[
              styles.historyContainer,
              isDarkMode && styles.historyContainerDark
            ]}
          >
            <View style={styles.historyHeader}>
              <Text 
                style={[
                  styles.historyTitle,
                  isDarkMode && styles.historyTitleDark
                ]}
              >
                Download History
              </Text>
              <TouchableOpacity onPress={clearDownloads}>
                <Text style={styles.clearText}>Clear All</Text>
              </TouchableOpacity>
            </View>
            
            {downloadedFiles.map((file, index) => (
              <View 
                key={index} 
                style={[
                  styles.historyItem,
                  isDarkMode && styles.historyItemDark,
                  index === downloadedFiles.length - 1 && styles.lastHistoryItem
                ]}
              >
                <View 
                  style={[
                    styles.videoIconContainer,
                    isDarkMode && styles.videoIconContainerDark
                  ]}
                >
                  <MaterialIcons 
                    name="videocam" 
                    size={24} 
                    color={isDarkMode ? colors.primary : colors.primary} 
                  />
                </View>
                <View style={styles.historyDetails}>
                  <Text 
                    style={[
                      styles.historyFilename,
                      isDarkMode && styles.historyFilenameDark
                    ]} 
                    numberOfLines={1}
                  >
                    {file.filename}
                  </Text>
                  <Text 
                    style={[
                      styles.historyUrl,
                      isDarkMode && styles.historyUrlDark
                    ]} 
                    numberOfLines={1}
                  >
                    {file.url}
                  </Text>
                  <View style={styles.historyMeta}>
                    <Text 
                      style={[
                        styles.historyDate,
                        isDarkMode && styles.historyDateDark
                      ]}
                    >
                      {formatDate(file.date)}
                    </Text>
                    <Text 
                      style={[
                        styles.historySize,
                        isDarkMode && styles.historySizeDark
                      ]}
                    >
                      {file.size}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.historyAction}>
                  <Ionicons 
                    name="play-circle-outline" 
                    size={28} 
                    color={isDarkMode ? colors.primary : colors.primary} 
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Instructions */}
        <View 
          style={[
            styles.instructionsContainer,
            isDarkMode && styles.instructionsContainerDark
          ]}
        >
          <Text 
            style={[
              styles.instructionsTitle,
              isDarkMode && styles.instructionsTitleDark
            ]}
          >
            How to use:
          </Text>
          <View style={styles.instructionStep}>
            <View 
              style={[
                styles.stepNumber,
                isDarkMode && styles.stepNumberDark
              ]}
            >
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <Text 
              style={[
                styles.instructionText,
                isDarkMode && styles.instructionTextDark
              ]}
            >
              Copy the video URL from your browser or app
            </Text>
          </View>
          <View style={styles.instructionStep}>
            <View 
              style={[
                styles.stepNumber,
                isDarkMode && styles.stepNumberDark
              ]}
            >
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <Text 
              style={[
                styles.instructionText,
                isDarkMode && styles.instructionTextDark
              ]}
            >
              Paste the URL in the input field below
            </Text>
          </View>
          <View style={styles.instructionStep}>
            <View 
              style={[
                styles.stepNumber,
                isDarkMode && styles.stepNumberDark
              ]}
            >
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <Text 
              style={[
                styles.instructionText,
                isDarkMode && styles.instructionTextDark
              ]}
            >
              Tap Download and select quality options
            </Text>
          </View>
        </View>
      </ScrollView>
      
      {/* Fixed URL Input Container at the bottom */}
      <View style={[
        styles.fixedUrlInputWrapper,
        isDarkMode && styles.fixedUrlInputWrapperDark
      ]}>
        <View style={[
          styles.urlContainer,
          isDarkMode && styles.urlContainerDark
        ]}>
          <MaterialIcons 
            name="link" 
            size={24} 
            color={isDarkMode ? "#aaa" : "#888"} 
            style={styles.linkIcon} 
          />
          <TextInput
            ref={urlInputRef}
            style={[
              styles.input,
              isDarkMode && styles.inputDark
            ]}
            placeholder="Paste video URL here..."
            placeholderTextColor={isDarkMode ? "#888" : "#888"}
            value={url}
            onChangeText={handleUrlChange}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {url ? (
            <TouchableOpacity onPress={() => setUrl('')} style={styles.clearButton}>
              <MaterialIcons 
                name="clear" 
                size={20} 
                color={isDarkMode ? "#aaa" : "#888"} 
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              onPress={async () => {
                const text = await Clipboard.getString();
                if (text) {
                  setUrl(text);
                  handleUrlChange(text);
                }
              }}
              style={styles.pasteButton}
            >
              <MaterialIcons 
                name="content-paste" 
                size={20} 
                color={isDarkMode ? "#aaa" : "#888"} 
              />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.downloadButton, 
            isLoading && styles.disabledButton,
            isDarkMode && styles.downloadButtonDark
          ]}
          onPress={handleDownload}
          disabled={isLoading || !url}
        >
          {isInfoLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <FontAwesome name="download" size={18} color="#fff" style={styles.downloadIcon} />
              <Text style={styles.downloadButtonText}>Download</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  // Simple header without rounded corners
  header: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: spacing.medium,
    justifyContent: 'space-between',
  },
  headerDark: {
    backgroundColor: '#121212',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    color: '#fff',
    fontSize: typography.fontSize.large,
    fontWeight: 'bold',
  },
  darkModeButton: {
    padding: 8,
  },
  fixedUrlInputWrapper: {
    padding: spacing.medium,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  fixedUrlInputWrapperDark: {
    backgroundColor: '#1a1a1a',
    borderTopColor: '#333',
  },
  urlContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: borderRadius.medium,
    paddingHorizontal: spacing.medium,
    marginBottom: spacing.medium,
    backgroundColor: '#fff',
    elevation: 1,
    height: 56,
  },
  urlContainerDark: {
    backgroundColor: '#2a2a2a',
    borderColor: '#444',
  },
  linkIcon: {
    marginRight: spacing.small,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: typography.fontSize.medium,
    color: '#333',
    paddingVertical: spacing.small,
  },
  inputDark: {
    color: '#fff',
  },
  clearButton: {
    padding: spacing.small,
  },
  pasteButton: {
    padding: spacing.small,
  },
  downloadButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.medium,
    paddingVertical: spacing.medium,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    elevation: 2,
    height: 52,
  },
  downloadButtonDark: {
    backgroundColor: colors.primary,
  },
  disabledButton: {
    backgroundColor: '#999',
  },
  downloadIcon: {
    marginRight: spacing.small,
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.medium,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: spacing.medium,
    paddingBottom: 140, // Add padding at bottom for fixed input container
  },
  platformCard: {
    backgroundColor: '#fff',
    padding: 0,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    height: 380,
  },
  platformCardDark: {
    backgroundColor: '#1e1e1e',
  },
  platformCategoriesContainer: {
    paddingVertical: spacing.small,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  categoriesScrollContent: {
    paddingHorizontal: spacing.medium,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  activeCategoryTab: {
    backgroundColor: '#e6f2ff',
  },
  categoryText: {
    fontSize: typography.fontSize.small,
    color: '#888',
    marginLeft: 6,
  },
  activeCategoryText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  platformIconsScrollView: {
    flex: 1,
  },
  platformIconsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.medium,
  },
  platformItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '33.33%',
    paddingVertical: spacing.medium,
  },
  platformIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  platformName: {
    fontSize: typography.fontSize.small,
    color: '#555',
    marginTop: 4,
    textAlign: 'center',
    maxWidth: 90,
  },
  videoInfoContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: borderRadius.medium,
    padding: spacing.medium,
    marginBottom: spacing.medium,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  videoInfoContainerDark: {
    backgroundColor: '#2a2a2a',
  },
  thumbnail: {
    width: 120,
    height: 80,
    borderRadius: borderRadius.small,
  },
  placeholderThumbnail: {
    width: 120,
    height: 80,
    borderRadius: borderRadius.small,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoInfoDetails: {
    flex: 1,
    marginLeft: spacing.medium,
    justifyContent: 'space-between',
  },
  videoTitle: {
    fontSize: typography.fontSize.medium,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  videoTitleDark: {
    color: '#fff',
  },
  videoDuration: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationText: {
    fontSize: typography.fontSize.small,
    color: '#888',
    marginLeft: 4,
  },
  durationTextDark: {
    color: '#aaa',
  },
  progressContainer: {
    marginVertical: spacing.medium,
    padding: spacing.medium,
    backgroundColor: '#fff',
    borderRadius: borderRadius.medium,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  progressContainerDark: {
    backgroundColor: '#2a2a2a',
  },
  statusText: {
    fontSize: typography.fontSize.medium,
    color: '#333',
    marginBottom: spacing.small,
  },
  statusTextDark: {
    color: '#ddd',
  },
  progressBarContainer: {
    height: 10,
    width: '100%',
    backgroundColor: '#eee',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: spacing.small,
  },
  progressBarContainerDark: {
    backgroundColor: '#444',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  progressPercentage: {
    fontSize: typography.fontSize.medium,
    color: colors.primary,
    fontWeight: 'bold',
    marginBottom: spacing.small,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.small,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: borderRadius.small,
    marginTop: spacing.small,
  },
  cancelText: {
    color: colors.primary,
    marginLeft: 4,
    fontSize: typography.fontSize.small,
  },
  successContainer: {
    alignItems: 'center',
    marginVertical: spacing.large,
    padding: spacing.medium,
    backgroundColor: '#fff',
    borderRadius: borderRadius.medium,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  successContainerDark: {
    backgroundColor: '#2a2a2a',
  },
  successText: {
    fontSize: typography.fontSize.large,
    fontWeight: 'bold',
    color: 'green',
    marginVertical: spacing.small,
  },
  successTextDark: {
    // No change needed for color
  },
  infoText: {
    fontSize: typography.fontSize.medium,
    color: '#666',
    textAlign: 'center',
  },
  infoTextDark: {
    color: '#aaa',
  },
  historyContainer: {
    marginVertical: spacing.large,
    borderRadius: borderRadius.medium,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    overflow: 'hidden',
  },
  historyContainerDark: {
    backgroundColor: '#2a2a2a',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.medium,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  historyTitle: {
    fontSize: typography.fontSize.medium,
    fontWeight: 'bold',
    color: '#333',
  },
  historyTitleDark: {
    color: '#fff',
  },
  clearText: {
    fontSize: typography.fontSize.small,
    color: colors.primary,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.medium,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  historyItemDark: {
    borderBottomColor: '#444',
  },
  lastHistoryItem: {
    borderBottomWidth: 0,
  },
  videoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.medium,
  },
  videoIconContainerDark: {
    backgroundColor: '#333',
  },
  historyDetails: {
    flex: 1,
  },
  historyFilename: {
    fontSize: typography.fontSize.small,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  historyFilenameDark: {
    color: '#fff',
  },
  historyUrl: {
    fontSize: typography.fontSize.xsmall,
    color: '#555',
    marginBottom: 4,
  },
  historyUrlDark: {
    color: '#aaa',
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyDate: {
    fontSize: typography.fontSize.xsmall,
    color: '#999',
  },
  historyDateDark: {
    color: '#777',
  },
  historySize: {
    fontSize: typography.fontSize.xsmall,
    color: '#999',
    marginLeft: spacing.medium,
  },
  historySizeDark: {
    color: '#777',
  },
  historyAction: {
    padding: spacing.small,
  },
  instructionsContainer: {
    marginVertical: spacing.large,
    backgroundColor: '#f9f9f9',
    borderRadius: borderRadius.medium,
    padding: spacing.medium,
  },
  instructionsContainerDark: {
    backgroundColor: '#222',
  },
  instructionsTitle: {
    fontSize: typography.fontSize.medium,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: spacing.medium,
  },
  instructionsTitleDark: {
    color: '#fff',
  },
  instructionStep: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.small,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.medium,
  },
  stepNumberDark: {
    // No additional styles needed
  },
  stepNumberText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  instructionText: {
    flex: 1,
    fontSize: typography.fontSize.medium,
    color: '#555',
  },
  instructionTextDark: {
    color: '#bbb',
  },
});

export default VideoDownloaderScreen; 