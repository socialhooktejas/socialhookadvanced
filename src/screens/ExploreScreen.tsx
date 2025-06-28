import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  Image,
  FlatList,
  StatusBar,
  Platform,
  Dimensions,
  Animated,
  ActivityIndicator
} from 'react-native';
import { colors } from '../utils/theme';
import { useNavigation, useRoute } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import TriggerNotificationOverlay from '../components/TriggerNotificationOverlay';
import LinearGradient from 'react-native-linear-gradient';
import AINotificationTrigger from '../components/AINotificationTrigger';
import CallNotification from '../components/CallNotification';

// Type for route params
type RouteParams = {
  focusSearch?: boolean;
};

// Extend the trendingTopics item type to ensure TypeScript knows about subtitle
type TrendingItem = {
  id: string;
  title: string;
  category?: string;
  image: string;
  likes: string;
  comments: string;
  tag: string;
  subtitle?: string;
};

// Category data
const categories = [
  { id: '1', name: 'For You', color: '#8E2DE2', icon: 'verified', gradient: true },
  { id: '2', name: 'Trending', color: '#4E50F4', icon: 'trending-up' },
  { id: '3', name: 'Viral', color: '#FF4081', icon: 'whatshot' },
  { id: '4', name: 'Memes', color: '#607D8B', icon: 'mood' },
  { id: '5', name: 'Movies', color: '#9C27B0', icon: 'movie' },
  { id: '6', name: 'Gaming', color: '#2196F3', icon: 'sports-esports' },
  { id: '7', name: 'Sports', color: '#009688', icon: 'sports-basketball' },
  { id: '8', name: 'Tech', color: '#FF9800', icon: 'devices' },
  { id: '9', name: 'Music', color: '#9C27B0', icon: 'music-note' },
];

// Trending topics data
const trendingTopics = [
  { 
    id: '1', 
    title: 'Virat Kohli vs MS Dhoni - The GOAT Debate', 
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=500&h=300&fit=crop', 
    likes: '15.2K', 
    comments: '2.1K',
    tag: 'Join'
  },
  { 
    id: '2', 
    title: 'AI Will Take Over? Tech Talks', 
    category: 'Technology',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=500&h=300&fit=crop', 
    likes: '8.7K', 
    comments: '1.5K',
    tag: 'Join'
  },
  { 
    id: '3', 
    title: 'Cricket GOAT Debate 🏏', 
    subtitle: 'Virat vs Dhoni - Who\'s the real GOAT?',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=500&h=300&fit=crop', 
    likes: '15.7K', 
    comments: '2.1K',
    tag: 'Hot'
  },
  { 
    id: '4', 
    title: 'AI Revolution 🤖', 
    subtitle: 'The future of AI and its impact on society',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=500&h=300&fit=crop', 
    likes: '9.5K', 
    comments: '956',
    tag: 'Trending'
  },
  { 
    id: '5', 
    title: 'Latest Fashion Trends 2023 👗', 
    subtitle: 'What\'s hot and what\'s not this season',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&h=300&fit=crop', 
    likes: '11.2K', 
    comments: '1.3K',
    tag: 'Hot'
  },
  { 
    id: '6', 
    title: 'Climate Change Solutions 🌍', 
    subtitle: 'Innovative approaches to save our planet',
    image: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=500&h=300&fit=crop', 
    likes: '7.8K', 
    comments: '834',
    tag: 'Important'
  },
  { 
    id: '7', 
    title: 'Cryptocurrency: Bubble or Future? 💰', 
    subtitle: 'Experts debate the long-term viability of crypto',
    image: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=500&h=300&fit=crop', 
    likes: '12.4K', 
    comments: '1.7K',
    tag: 'Trending'
  },
  { 
    id: '8', 
    title: 'Mental Health Awareness 🧠', 
    subtitle: 'Breaking stigmas and promoting wellbeing',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500&h=300&fit=crop', 
    likes: '14.9K', 
    comments: '2.3K',
    tag: 'Essential'
  },
];

// Add more diverse trending topics
const diverseTrendingPosts = [
  { 
    id: '101',
    title: 'Latest Gadgets of 2023', 
    category: 'Tech',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&h=300&fit=crop', 
    likes: '12.5K', 
    comments: '1.8K',
    tag: 'New'
  },
  { 
    id: '102',
    title: 'Remote Work Tips & Tricks', 
    category: 'Work',
    image: 'https://images.unsplash.com/photo-1497215842964-222b430dc12f?w=500&h=300&fit=crop', 
    likes: '9.3K', 
    comments: '1.2K',
    tag: 'Useful'
  },
  { 
    id: '103',
    title: 'Healthy Meal Prep Ideas', 
    category: 'Food',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=500&h=300&fit=crop', 
    likes: '18.7K', 
    comments: '2.9K',
    tag: 'Trending'
  },
  { 
    id: '104',
    title: 'Future of Electric Vehicles', 
    category: 'Automotive',
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500&h=300&fit=crop', 
    likes: '10.1K', 
    comments: '1.5K',
    tag: 'Hot'
  },
  { 
    id: '105',
    title: 'Travel Destinations 2023', 
    category: 'Travel',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=500&h=300&fit=crop', 
    likes: '22.4K', 
    comments: '3.2K',
    tag: 'Popular'
  },
];

// Recommended groups data
const recommendedGroups = [
  {
    id: '1',
    name: 'Startup Founders Hub',
    category: 'Tech',
    description: 'Connect with fellow entrepreneurs and share your startup journey',
    members: '5.2K',
    posts: '12K posts today'
  },
  {
    id: '2',
    name: 'Home Workout Warriors',
    category: 'Fitness',
    description: 'Share tips, routines, and progress for home fitness enthusiasts',
    members: '3.8K',
    posts: '850 posts today'
  },
  {
    id: '3',
    name: 'Startup Hub',
    category: 'Tech & innovation',
    description: 'Connect with founders, share ideas, and grow together',
    members: '5.2K',
    posts: 'Very active'
  },
  {
    id: '4',
    name: 'Sustainable Living',
    category: 'Lifestyle',
    description: 'Tips and discussions about eco-friendly lifestyle',
    members: '3.8K',
    posts: 'Active'
  }
];

// Content creators data
const contentCreators = [
  {
    id: '1',
    name: 'John Smith',
    username: '@johnsmith',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
    followers: '1.2M',
    category: 'Tech',
    verified: true
  },
  {
    id: '2',
    name: 'Sarah Wilson',
    username: '@sarahcreates',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    followers: '456K',
    category: 'Lifestyle',
    verified: true
  },
  {
    id: '3',
    name: 'Mike Chen',
    username: '@miketech',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    followers: '890K',
    category: 'Gaming',
    verified: false
  },
  {
    id: '4',
    name: 'Jessica Lee',
    username: '@jesslee',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    followers: '2.5M',
    category: 'Fashion',
    verified: true
  }
];

// For You content data
const forYouContent = [
  {
    id: '1',
    type: 'post',
    title: 'The Rise of AI in Healthcare',
    content: 'Artificial intelligence is transforming healthcare delivery and patient outcomes.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=500&h=300&fit=crop',
    author: {
      name: 'Dr. Alex Johnson',
      avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&h=100&fit=crop',
      verified: true
    },
    likes: '3.4K',
    comments: '286',
    time: '2h ago'
  },
  {
    id: '2',
    type: 'question',
    question: 'What programming language should I learn in 2023?',
    answers: '24 answers',
    topAnswer: 'It depends on your goals. For web development, JavaScript/TypeScript is essential. For data science, Python is dominant...',
    tags: ['Programming', 'Career Advice', 'Tech'],
    image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=500&h=300&fit=crop',
    time: '4h ago'
  }
];

// Reels data
const reelsData = [
  {
    id: 'reel1',
    title: 'Morning Workout Routine',
    thumbnail: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=500&h=300&fit=crop',
    duration: '1:24',
    views: '45.2K',
    category: 'Fitness'
  },
  {
    id: 'reel2',
    title: 'Quick Coding Tips: React Hooks',
    thumbnail: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=500&h=300&fit=crop',
    duration: '2:15',
    views: '32.7K',
    category: 'Tech'
  },
  {
    id: 'reel3',
    title: 'Easy 5-Minute Recipes',
    thumbnail: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=500&h=300&fit=crop',
    duration: '3:42',
    views: '78.9K',
    category: 'Food'
  },
  {
    id: 'reel4',
    title: 'Travel Vlog: Hidden Beaches',
    thumbnail: 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=500&h=300&fit=crop',
    duration: '4:18',
    views: '56.3K',
    category: 'Travel'
  },
  {
    id: 'reel5',
    title: 'DIY Home Decor Ideas',
    thumbnail: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500&h=300&fit=crop',
    duration: '2:56',
    views: '23.5K',
    category: 'DIY'
  },
  {
    id: 'reel6',
    title: 'Gaming Highlights: Fortnite',
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&h=300&fit=crop',
    duration: '1:47',
    views: '89.1K',
    category: 'Gaming'
  },
];

// Group type labels for vertical cards
const groupTypes = ['Dynamic Group', 'Stream', 'Group'];

// Additional group images for more variety
const GROUP_IMAGES = [
  'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=500&h=350&fit=crop',
  'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=500&h=350&fit=crop',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=500&h=350&fit=crop',
  'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=500&h=350&fit=crop',
  'https://images.unsplash.com/photo-1581091226033-c6e0b0cf8715?w=500&h=350&fit=crop',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=500&h=350&fit=crop',
  'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=500&h=350&fit=crop',
  'https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?w=500&h=350&fit=crop'
];

// Status data for the circle status section
const STATUS_DATA = [
  {
    id: 'status1',
    username: 'You',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
    hasNewStatus: false,
    type: 'Add',
    tagColor: '#8E2DE2'
  },
  {
    id: 'status2',
    username: 'mike_t',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    hasNewStatus: true,
    type: 'Live',
    tagColor: '#FF9500'
  },
  {
    id: 'status3',
    username: 'alex_r',
    avatar: 'https://randomuser.me/api/portraits/men/62.jpg',
    hasNewStatus: false,
    type: 'Stream',
    tagColor: '#007AFF'
  },
  {
    id: 'status4',
    username: 'jessica_l',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    hasNewStatus: true,
    type: 'Status',
    tagColor: '#FF3B30'
  },
  {
    id: 'status5',
    username: 'david_m',
    avatar: 'https://randomuser.me/api/portraits/men/41.jpg',
    hasNewStatus: false,
    type: 'Live',
    tagColor: '#FF9500'
  },
  {
    id: 'status6',
    username: 'emma_s',
    avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    hasNewStatus: true,
    type: 'Stream',
    tagColor: '#007AFF'
  },
  {
    id: 'status7',
    username: 'james_k',
    avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
    hasNewStatus: false,
    type: 'Status',
    tagColor: '#FF3B30'
  },
  {
    id: 'status8',
    username: 'olivia_p',
    avatar: 'https://randomuser.me/api/portraits/women/29.jpg',
    hasNewStatus: true,
    type: 'Live',
    tagColor: '#FF9500'
  }
];

const { width } = Dimensions.get('window');

const ExploreScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as RouteParams || {};
  const [activeCategory, setActiveCategory] = useState('1');
  const [searchText, setSearchText] = useState('');
  const searchInputRef = useRef<TextInput>(null);
  const [showTriggerNotification, setShowTriggerNotification] = useState(false);
  const [hasNewTrigger, setHasNewTrigger] = useState(true);
  const [notificationType, setNotificationType] = useState<'ai' | 'call' | 'other'>('ai');
  const [demomodeActive, setDemomodeActive] = useState(false);
  const notificationIconAnim = useRef(new Animated.Value(1)).current;
  const notificationIconColor = useRef(new Animated.Value(0)).current;
  
  // Group call notification data
  const [callData, setCallData] = useState({
    callerNames: ['Alex', 'Taylor', 'Jordan'],
    groupName: 'Social Hub Group',
    callerAvatars: [
      'https://randomuser.me/api/portraits/men/32.jpg',
      'https://randomuser.me/api/portraits/women/44.jpg',
      'https://randomuser.me/api/portraits/men/62.jpg'
    ]
  });
  
  // Convert animated value to color for the notification icon
  const iconColor = notificationIconColor.interpolate({
    inputRange: [0, 1],
    outputRange: ['#333', '#6A3DE8']
  });
  
  // Reference for auto scrolling
  const trendingScrollRef = useRef<ScrollView>(null);
  const [trendingScrollX, setTrendingScrollX] = useState(0);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);
  
  // Auto scrolling effect for trending cards
  useEffect(() => {
    let scrollInterval: NodeJS.Timeout;
    
    if (isAutoScrolling) {
      scrollInterval = setInterval(() => {
        // Calculate next position
        const nextScrollX = trendingScrollX + (width - 50) / 1.5 + 12;
        
        // If we're at the end, go back to beginning
        if (nextScrollX >= ((width - 50) / 1.5 + 12) * ([...trendingTopics, ...diverseTrendingPosts].length - 2)) {
          trendingScrollRef.current?.scrollTo({ x: 0, animated: true });
          setTrendingScrollX(0);
        } else {
          // Otherwise, scroll to next position
          trendingScrollRef.current?.scrollTo({ x: nextScrollX, animated: true });
          setTrendingScrollX(nextScrollX);
        }
      }, 3000); // Scroll every 3 seconds
    }
    
    return () => {
      if (scrollInterval) {
        clearInterval(scrollInterval);
      }
    };
  }, [trendingScrollX, isAutoScrolling]);

  // Handle scroll events to update position
  const handleTrendingScroll = (event: any) => {
    setTrendingScrollX(event.nativeEvent.contentOffset.x);
  };

  // Pause auto-scrolling when user interacts
  const handleTrendingScrollBeginDrag = () => {
    setIsAutoScrolling(false);
  };

  // Resume auto-scrolling after user interaction
  const handleTrendingScrollEndDrag = () => {
    // Resume after a delay to ensure user is done interacting
    setTimeout(() => setIsAutoScrolling(true), 5000);
  };
  
  // Handle long press on notification icon to toggle demo mode
  const handleNotificationLongPress = () => {
    const newDemoState = !demomodeActive;
    setDemomodeActive(newDemoState);
    
    // Animate the notification icon when demo mode changes
    Animated.parallel([
      Animated.spring(notificationIconAnim, {
        toValue: newDemoState ? 1.2 : 1,
        friction: 5,
        tension: 300,
        useNativeDriver: true
      }),
      Animated.timing(notificationIconColor, {
        toValue: newDemoState ? 1 : 0,
        duration: 300,
        useNativeDriver: false
      })
    ]).start();
    
    // If demo mode is turned on, start showing notifications at random intervals
    if (newDemoState) {
      triggerRandomNotification();
    }
  };
  
  // Function to trigger a random notification
  const triggerRandomNotification = () => {
    if (!demomodeActive) return;
    
    // Choose random notification type
    const notifType = Math.random() > 0.5 ? 'call' : 'ai';
    setNotificationType(notifType);
    
    // If it's a call notification, generate random call data
    if (notifType === 'call') {
      // Generate random call data
      const randomCallerCount = Math.floor(Math.random() * 3) + 1;
      const callerNames = ['Alex', 'Jordan', 'Taylor', 'Sam', 'Morgan'].slice(0, randomCallerCount);
      
      const callerAvatars = [
        'https://randomuser.me/api/portraits/men/32.jpg',
        'https://randomuser.me/api/portraits/women/44.jpg',
        'https://randomuser.me/api/portraits/men/62.jpg',
        'https://randomuser.me/api/portraits/women/68.jpg',
        'https://randomuser.me/api/portraits/men/41.jpg',
      ].slice(0, randomCallerCount);
      
      const groupNames = ['Social Hub', 'Tech Squad', 'Weekend Plans', 'Study Group', 'Project Team'];
      const randomGroupName = groupNames[Math.floor(Math.random() * groupNames.length)];
      
      setCallData({
        callerNames,
        groupName: randomGroupName,
        callerAvatars
      });
    }
    
    setHasNewTrigger(true);
    
    // Automatically show notification after a short delay
    setTimeout(() => {
      if (demomodeActive) {
        handleNotificationClick();
      }
    }, 500);
    
    // Schedule the next random notification if demo mode is still active
    const randomDelay = 5000 + Math.floor(Math.random() * 10000); // 5-15 seconds
    setTimeout(() => {
      if (demomodeActive) {
        triggerRandomNotification();
      }
    }, randomDelay);
  };
  
  // Check if we should auto-focus the search input
  useEffect(() => {
    if (params.focusSearch) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 300); // Small delay to ensure component is fully mounted
    }
    
    return () => {
      // Cleanup
      setDemomodeActive(false);
    };
  }, [params.focusSearch]);

  // Handle notification click
  const handleNotificationClick = () => {
    setShowTriggerNotification(true);
    setHasNewTrigger(false);
  };
  
  // Handle notification action
  const handleTriggerAction = (notification: any) => {
    // Navigate to the appropriate screen based on trigger type
    if (notification.type === 'group_spike') {
      // @ts-ignore - Type safety for navigation
      navigation.push('DynamicGroupScreen', {
        groupId: notification.id,
        groupName: notification.title,
        debateTopic: notification.title,
        debateType: 'vs',
        fromScreen: 'Explore'
      });
    } else if (notification.type === 'viral_content' || notification.type === 'debate' || 
              notification.type === 'opportunity' || notification.type === 'personalized') {
      // Navigate to unified reels stream for all content types
      // @ts-ignore - Type safety for navigation
      navigation.navigate('UnifiedReelsStream');
    } else if (notification.type === 'friend_action') {
      // Navigate to friends section
      // @ts-ignore - Type safety for navigation
      navigation.navigate('ActivityScreen');
    } else if (notification.type === 'hot_content') {
      // Navigate to trending content
      // @ts-ignore - Type safety for navigation
      navigation.navigate('TrendingScreen');
    } else {
      // Default navigation
      // @ts-ignore - Type safety for navigation
      navigation.navigate('NotificationScreen');
    }
  };

  const handleGroupPress = () => {
    // @ts-ignore - Type safety for navigation
    navigation.navigate('GroupScreen', {
      groupId: '1' // Default group ID for now
    });
  };

  const handleDynamicGroupPress = (item: any) => {
    // @ts-ignore - Type safety for navigation
    navigation.push('DynamicGroupScreen', {
      groupId: item.id,
      groupName: item.title,
      debateTopic: item.title,
      debateType: 'vs',
      fromScreen: 'Explore' // Add source screen info
    });
  };

  // Handle unified reels navigation
  const handleUnifiedReelsNavigation = () => {
    // @ts-ignore - Navigation type safety is handled elsewhere
    navigation.navigate('UnifiedReelsStream');
  };

  // Add a new function to handle navigation to Profile screen
  const handleProfileNavigation = (creator: any) => {
    // @ts-ignore - Type safety for navigation
    navigation.navigate('Profile', {
      userId: creator.id,
      username: creator.username
    });
  };

  // For the full-size card area, let's update action buttons
  const renderActionButtons = () => {
    return (
      <View style={styles.fullSizeCardActions}>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialIcons name="favorite-outline" size={18} color="#666" />
          <Text style={styles.actionButtonText}>Like</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialIcons name="chat-bubble-outline" size={18} color="#666" />
          <Text style={styles.actionButtonText}>Comment</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <MaterialIcons name="share" size={18} color="#666" />
          <Text style={styles.actionButtonText}>Share</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // Replace the emoji indicators with actual icons
  const renderStatItem = (iconName: string, value: string) => {
    return (
      <View style={styles.statItem}>
        <MaterialIcons name={iconName} size={16} color="#666" style={styles.statIcon} />
        <Text style={styles.cardStatText}>{value}</Text>
      </View>
    );
  };

  // Handle join call action - this directly navigates to UnifiedReelsStream
  const handleJoinCall = () => {
    setShowTriggerNotification(false);
    // Navigate to UnifiedReelsStream 
    navigation.navigate('UnifiedReelsStream');
  };
  
  // Handle decline call action
  const handleDeclineCall = () => {
    setShowTriggerNotification(false);
  };

  // State for infinite scroll
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [verticalCards, setVerticalCards] = useState<TrendingItem[]>([...trendingTopics, ...diverseTrendingPosts].slice(2, 6));

  // Function to load more cards
  const loadMoreCards = () => {
    setIsLoadingMore(true);
    // Simulate API call delay
    setTimeout(() => {
      // Create new cards with random images for more variety
      const newCards = trendingTopics.slice(0, 4).map((item, index) => ({
        ...item,
        id: `new-${Date.now()}-${index}`,
        image: GROUP_IMAGES[Math.floor(Math.random() * GROUP_IMAGES.length)]
      }));
      setVerticalCards([...verticalCards, ...newCards]);
      setIsLoadingMore(false);
    }, 1500);
  };

  // Handle scroll end to trigger infinite scroll
  const handleScrollEnd = (event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    
    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom && !isLoadingMore) {
      loadMoreCards();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAFAFA" />
      
      {/* Sticky Search Bar */}
      <View style={styles.stickySearchWrapper}>
        <View style={styles.stickySearchContainer}>
          <View style={styles.searchInputContainer}>
            <MaterialIcons name="search" size={20} color="#888" style={styles.searchIcon} />
            <TextInput 
              ref={searchInputRef}
              style={styles.searchInput}
              placeholder="Explore groups & topics"
              placeholderTextColor="#888"
              value={searchText}
              onChangeText={setSearchText}
              returnKeyType="search"
            />
            {searchText.length > 0 ? (
              <TouchableOpacity onPress={() => setSearchText('')} style={styles.clearButton}>
                <View style={styles.clearButtonInner}>
                  <Text style={styles.clearButtonText}>✕</Text>
                </View>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                style={styles.searchShuffleButton}
                onPress={() => handleGroupPress()}
              >
                <MaterialCommunityIcons name="shuffle-variant" size={22} color="#6A3DE8" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity 
            style={[styles.filterButton, demomodeActive && styles.activeFilterButton]}
            onPress={handleNotificationClick}
            onLongPress={handleNotificationLongPress}
            delayLongPress={500}
          >
            <Animated.View style={{
              transform: [{ scale: notificationIconAnim }]
            }}>
              <Animated.Text style={{color: iconColor}}>
                <MaterialIcons name="notifications" size={22} />
              </Animated.Text>
            </Animated.View>
            {hasNewTrigger && (
              <Animated.View 
                style={[
                  styles.notificationBadgeSmall, 
                  { transform: [{ scale: notificationIconAnim }] }
                ]}
              />
            )}
            {demomodeActive && (
              <View style={styles.demoIndicator}>
                <Text style={styles.demoIndicatorText}>Demo</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
      
      {/* Scrollable Content */}
      <ScrollView 
        style={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScrollEnd}
        scrollEventThrottle={16}
      >
        {/* Categories and other content */}
        <View style={styles.categoriesContainer}>
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({item}) => (
              <TouchableOpacity 
                style={[
                  styles.categoryItem, 
                  activeCategory === item.id && styles.activeCategoryItem,
                  {borderColor: item.color}
                ]}
                activeOpacity={0.8}
                onPress={() => setActiveCategory(item.id)}
              >
                {item.gradient ? (
                  <>
                    <LinearGradient
                      colors={['#4776E6', '#8E54E9', '#4776E6']}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 0}}
                      style={styles.categoryGradient}
                    />
                    <View style={styles.categoryContent}>
                      <MaterialIcons name={item.icon} size={16} color="#FFFFFF" style={styles.categoryIcon} />
                      <Text style={[styles.categoryName, {color: '#FFFFFF'}]}>{item.name}</Text>
                    </View>
                  </>
                ) : (
                  <>
                    <MaterialIcons name={item.icon} size={15} color={item.color} style={styles.categoryIcon} />
                    <Text style={[styles.categoryName, {color: '#333'}]}>{item.name}</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Status Circles - Enhanced */}
        <View style={styles.statusContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.statusScrollContainer}
          >
            {STATUS_DATA.map((status, index) => {
              const isOwnStatus = index === 0;
              const hasStatus = status.hasNewStatus || isOwnStatus;
              
              return (
                <TouchableOpacity 
                  key={status.id} 
                  style={styles.statusItem}
                  activeOpacity={0.8}
                  onPress={() => {
                    if (isOwnStatus) {
                      // Navigate to StatusScreen for own status
                      // @ts-ignore
                      navigation.navigate('StatusScreen');
                    } else if (hasStatus) {
                      // Navigate to StatusViewScreen for other users' statuses
                      const mockStatus = {
                        id: `status_${index}`,
                        type: status.type === 'Live' ? 'video' : 
                              status.type === 'Stream' ? 'video' : 'image',
                        content: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=500&h=800&fit=crop',
                        timestamp: '15 minutes ago'
                      };
                      const mockUser = {
                        id: status.id,
                        name: status.username,
                        avatar: status.avatar,
                        lastUpdated: '15 minutes ago',
                        viewed: false,
                        statuses: [mockStatus]
                      };
                      // @ts-ignore
                      navigation.navigate('StatusViewScreen', { 
                        user: mockUser,
                        initialStatusIndex: 0
                      });
                    } else {
                      // Navigate to StatusExploreScreen for exploring all statuses
                      // @ts-ignore
                      navigation.navigate('StatusExploreScreen');
                    }
                  }}
                >
                  <View style={[
                    styles.statusAvatarContainer,
                    hasStatus && styles.statusAvatarContainerWithRing
                  ]}>
                    <Image 
                      source={{uri: status.avatar}} 
                      style={styles.statusAvatar} 
                    />
                    <View 
                      style={[
                        styles.statusTagContainer,
                        {backgroundColor: status.tagColor}
                      ]}
                    >
                      <MaterialIcons 
                        name={
                          status.type === 'Live' ? 'video-camera-front' : 
                          status.type === 'Stream' ? 'wifi-tethering' : 
                          isOwnStatus ? 'add' : 'auto-awesome'
                        } 
                        size={14} 
                        color="#FFFFFF" 
                      />
              </View>
            </View>
                  <Text style={styles.statusUsername} numberOfLines={1}>
                    {isOwnStatus ? 'Your Story' : status.username}
                  </Text>
            </TouchableOpacity>
              );
            })}
          </ScrollView>
          </View>

        {/* Trending Now section - header removed but cards kept */}
        <View style={styles.sectionContainer}>
          
          {/* Trending Cards - Horizontal Slider */}
          <ScrollView 
            ref={trendingScrollRef}
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trendingCardsSliderContainer}
            decelerationRate="fast"
            snapToInterval={(width - 50) / 1.5 + 12}
            onScroll={handleTrendingScroll}
            onScrollBeginDrag={handleTrendingScrollBeginDrag}
            onScrollEndDrag={handleTrendingScrollEndDrag}
            scrollEventThrottle={16}
          >
            {[...trendingTopics, ...diverseTrendingPosts, ...trendingTopics.slice(0, 4)].map((item, index) => {
              // Randomly assign a group type for each card
              const groupType = groupTypes[index % groupTypes.length];
              
              // Generate dynamic content based on group type
              let rightBadgeContent;
              if (groupType === 'Dynamic Group') {
                // Random timer between 30 minutes and 7 days
                const hours = Math.floor(Math.random() * 168) + 0.5;
                const timeDisplay = hours < 24 
                  ? `${hours < 1 ? Math.round(hours * 60) + 'm' : Math.round(hours) + 'h'}`
                  : `${Math.round(hours / 24)}d`;
                rightBadgeContent = (
                  <View style={styles.timerBadge}>
                    <MaterialIcons name="timer" size={12} color="#FFFFFF" />
                    <Text style={styles.timerText}>{timeDisplay}</Text>
                  </View>
                );
              } else if (groupType === 'Stream') {
                // Random number of live viewers
                const liveCount = Math.floor(Math.random() * 1500) + 50;
                rightBadgeContent = (
                  <View style={styles.liveBadge}>
                    <View style={styles.liveIndicator} />
                    <Text style={styles.liveText}>{liveCount} live</Text>
                  </View>
                );
              } else {
                // Random number of group members
                const memberCount = Math.floor(Math.random() * 10000) + 100;
                rightBadgeContent = (
                  <View style={styles.memberCountBadge}>
                    <MaterialIcons name="people" size={12} color="#FFFFFF" />
                    <Text style={styles.memberCountText}>{memberCount > 999 ? (memberCount/1000).toFixed(1) + 'K' : memberCount}</Text>
                  </View>
                );
              }
              
              return (
              <TouchableOpacity 
                  key={`${item.id}-${index}`}
                style={styles.trendingSliderCard} 
                activeOpacity={0.9}
                  onPress={() => handleDynamicGroupPress(item)}
              >
                <Image source={{uri: item.image}} style={styles.trendingSliderCardImage} />
                  
                  {/* Gradient overlay for better text visibility */}
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.cardGradientOverlay}
                  />
                  
                <View style={styles.trendingCardOverlay}>
                    <View style={styles.compactTagRow}>
                  <View style={styles.categoryTag}>
                        <MaterialIcons 
                          name={
                            groupType === 'Dynamic Group' ? 'bolt' : 
                            groupType === 'Stream' ? 'wifi-tethering' : 'group'
                          } 
                          size={12} 
                          color="#FFFFFF" 
                          style={{marginRight: 4}} 
                        />
                        <Text style={styles.categoryTagText}>
                          {groupType === 'Dynamic Group' ? 'Dynamic' : groupType}
                        </Text>
                  </View>
                      
                      {/* Dynamic right badge based on group type */}
                      {rightBadgeContent}
                </View>
                  </View>
                  
                <View style={styles.trendingSliderCardContent}>
                  <Text style={styles.trendingSliderCardTitle} numberOfLines={2}>{item.title}</Text>
                    </View>
                  
                  {/* Money tag positioned at top left corner with static amount */}
                  {groupType !== 'Group' && (
                    <View style={styles.moneyTag}>
                      <MaterialIcons name="attach-money" size={14} color="#4CAF50" />
                      <Text style={styles.moneyText}>150</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Reels Section - Removed header and See All button */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.reelsContainer}
            decelerationRate="fast"
          >
            {reelsData.map((reel) => (
                    <TouchableOpacity 
                key={reel.id} 
                style={styles.reelCard} 
                activeOpacity={0.9}
                onPress={() => handleUnifiedReelsNavigation()}
              >
                <Image source={{uri: reel.thumbnail}} style={styles.reelThumbnail} />
                
                {/* Views and play button in one row */}
                {/* Views count removed as requested */}
                
                <View style={styles.playButtonContainer}>
                  <View style={styles.playButton}>
                    <MaterialIcons name="play-arrow" size={16} color="#FFFFFF" />
                  </View>
                </View>
                
                {/* Content gradient */}
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.8)']}
                  style={styles.reelGradient}
                />
                
                <View style={styles.reelContent}>
                  <Text style={styles.reelTitle} numberOfLines={2}>{reel.title}</Text>
                </View>
              </TouchableOpacity>
            ))}

            {/* Explore More reel card */}
            <TouchableOpacity 
              style={styles.exploreMoreReelCard} 
              activeOpacity={0.9}
              onPress={() => handleUnifiedReelsNavigation()}
            >
              <LinearGradient
                colors={['#5C6BC0', '#3949AB', '#303F9F']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 1}}
                style={styles.exploreMoreGradient}
              >
                <View style={styles.exploreMoreContent}>
                  <MaterialIcons name="explore" size={32} color="#FFFFFF" />
                  <Text style={styles.exploreMoreText}>Explore More</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>

          {/* Vertical Full-Size Cards - Updated */}
          <View style={styles.verticalCardsContainer}>
            {verticalCards.map((item, index) => (
              <TouchableOpacity 
                key={`${item.id}-${index}`} 
                style={styles.fullSizeCard} 
                activeOpacity={0.9}
                onPress={handleGroupPress}
              >
                <Image source={{uri: item.image}} style={styles.fullSizeCardImage} />
                
                {/* Gradient overlay for better text visibility */}
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.8)']}
                  style={styles.fullSizeCardGradient}
                />
                
                <View style={styles.fullSizeCardOverlay}>
                  <View style={styles.compactTagRow}>
                    {/* Group type label with more variety */}
                    <View style={styles.categoryTag}>
                      <MaterialIcons 
                        name={
                          groupTypes[index % groupTypes.length] === 'Dynamic Group' ? 'bolt' : 
                          groupTypes[index % groupTypes.length] === 'Stream' ? 'wifi-tethering' : 'group'
                        } 
                        size={12} 
                        color="#FFFFFF" 
                        style={{marginRight: 4}} 
                      />
                      <Text style={styles.categoryTagText}>
                        {groupTypes[index % groupTypes.length] === 'Dynamic Group' ? 'Dynamic' : groupTypes[index % groupTypes.length]}
                      </Text>
                    </View>
                    {groupTypes[index % groupTypes.length] === 'Dynamic Group' ? (
                      <View style={styles.timerBadge}>
                        <MaterialIcons name="timer" size={12} color="#FFFFFF" />
                        <Text style={styles.timerText}>{Math.floor(Math.random() * 7) + 1}d</Text>
                      </View>
                    ) : groupTypes[index % groupTypes.length] === 'Stream' ? (
                      <View style={styles.liveBadge}>
                      <View style={styles.liveIndicator} />
                        <Text style={styles.liveText}>{Math.floor(Math.random() * 800) + 200} live</Text>
                    </View>
                    ) : (
                      <View style={styles.memberCountBadge}>
                        <MaterialIcons name="people" size={12} color="#FFFFFF" />
                        <Text style={styles.memberCountText}>{Math.floor(Math.random() * 5) + 1}.{Math.floor(Math.random() * 9)}K</Text>
                  </View>
                    )}
                </View>
                </View>
                
                <View style={styles.fullSizeCardContent}>
                  <Text style={styles.fullSizeCardTitle} numberOfLines={2}>{item.title}</Text>
                  {item.subtitle && (
                    <Text style={styles.fullSizeCardSubtitle} numberOfLines={1}>{item.subtitle}</Text>
                  )}
                      </View>
                
                  {/* Money tag positioned at top left corner with static amount */}
                  {groupTypes[index % groupTypes.length] !== 'Group' && (
                    <View style={styles.moneyTag}>
                      <MaterialIcons name="attach-money" size={14} color="#4CAF50" />
                      <Text style={styles.moneyText}>150</Text>
                      </View>
                  )}
              </TouchableOpacity>
            ))}
            
            {/* Loading indicator for infinite scroll */}
            {isLoadingMore && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            )}
          </View>
        </View>
        
        {/* Bottom Space */}
        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Bottom Navigation Hint */}
      <View style={styles.navHint}>
        <View style={styles.navPill} />
      </View>

      {/* Only show TriggerNotificationOverlay for 'other' notifications */}
      {showTriggerNotification && notificationType === 'other' && (
        <TriggerNotificationOverlay
          visible={true}
          onClose={() => setShowTriggerNotification(false)}
          onActionPress={handleTriggerAction}
          offsetTop={60} // Position below notification icon
        />
      )}

      {/* AINotificationTrigger component */}
      <AINotificationTrigger
        visible={showTriggerNotification && notificationType === 'ai'}
        onClose={() => setShowTriggerNotification(false)}
        username="User"
        onNotificationPress={handleTriggerAction}
      />
      
      {/* CallNotification component */}
      <CallNotification
        visible={showTriggerNotification && notificationType === 'call'}
        onClose={() => setShowTriggerNotification(false)}
        callType="group_standard"
        callerNames={callData.callerNames}
        groupName={callData.groupName}
        callerAvatars={callData.callerAvatars}
        onJoin={handleJoinCall}
        onDecline={handleDeclineCall}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  stickySearchWrapper: {
    position: 'relative', 
    zIndex: 2,
    paddingTop: Platform.OS === 'ios' ? 5 : StatusBar.currentHeight,
  },
  stickySearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 5,
    backgroundColor: '#FAFAFA',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    height: 56,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: 30,
    paddingHorizontal: 15,
    height: 46,
    position: 'relative',
  },
  searchShuffleButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFD500',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    right: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 2,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  categoriesContainer: {
    marginTop: 0,
    marginBottom: 8,
    paddingLeft: 16,
    paddingVertical: 5,
  },
  categoryItem: {
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  activeCategoryItem: {
    backgroundColor: '#FFFFFF',
    borderColor: '#6A3DE8',
    shadowColor: '#6A3DE8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  gradientCategoryItem: {
    borderWidth: 0,
    shadowColor: '#8E2DE2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  categoryGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  categoryIcon: {
    marginRight: 6,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionContainer: {
    marginBottom: 17,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  fireIcon: {
    marginLeft: 6,
  },
  seeAllButton: {
    backgroundColor: '#F0F0F0',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  seeAllText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  trendingCardsSliderContainer: {
    paddingLeft: 16,
    paddingRight: 4,
    paddingBottom: 5,
    marginTop: 5,
  },
  trendingSliderCard: {
    width: (width - 50) / 1.5,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'white',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 }, // Enhanced shadow
    shadowOpacity: 0.2, // Enhanced shadow
    shadowRadius: 8, // Enhanced shadow
    elevation: 6, // Enhanced shadow
    height: 180,
  },
  trendingSliderCardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  trendingSliderCardContent: {
    padding: 12,
    flex: 1,
    justifyContent: 'flex-end',
    position: 'relative',
    zIndex: 2,
  },
  trendingSliderCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
    lineHeight: 22,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
  },
  trendingCardOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 3,
  },
  trendingCardStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 4,
  },
  memberCountBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberCountText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
  },
  cardGradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%',
    zIndex: 1,
  },
  verticalCardsContainer: {
    marginTop: 16,
    paddingHorizontal: 8,
  },
  fullSizeCard: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'white',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    height: 240,
  },
  fullSizeCardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  fullSizeCardOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    zIndex: 3,
  },
  topicTagsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
  },
  categoryTag: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  categoryTagText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
  },
  liveUserTag: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveUserTagText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
  },
  liveIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF5722',
    marginRight: 5,
  },
  fullSizeCardContent: {
    padding: 16,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 2,
  },
  fullSizeCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
    lineHeight: 24,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
  },
  fullSizeCardSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 10,
    lineHeight: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
  },
  fullSizeCardGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%',
    zIndex: 1,
  },
  fullSizeCardStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  loadMoreButton: {
    backgroundColor: '#F0F0F0',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  loadMoreText: {
    fontSize: 15,
    color: colors.primary,
    fontWeight: '600',
  },
  hotTopicsSection: {
    marginTop: 20,
    marginBottom: 10,
  },
  hotTopicsHeader: {
    fontSize: 17,
    fontWeight: 'bold',
    marginLeft: 16,
    marginBottom: 12,
    color: '#333',
  },
  hotTopicsContainer: {
    paddingLeft: 16,
    paddingRight: 8,
  },
  hotTopicItem: {
    width: 150,
    height: 110,
    borderRadius: 12,
    marginRight: 12,
    overflow: 'hidden',
  },
  hotTopicImage: {
    width: '100%',
    height: '100%',
  },
  hotTopicOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 10,
    justifyContent: 'space-between',
  },
  hotTopicTagContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  hotTopicTagText: {
    fontSize: 11,
    color: 'white',
    fontWeight: '600',
  },
  hotTopicTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: 'white',
    lineHeight: 18,
  },
  forYouAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  forYouAuthorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  forYouAuthorInfo: {
    flex: 1,
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  forYouAuthorName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
    marginRight: 4,
  },
  forYouPostTime: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  forYouPostTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
    lineHeight: 22,
  },
  forYouPostImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginBottom: 12,
  },
  forYouActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  forYouActions: {
    flexDirection: 'row',
  },
  forYouAction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  forYouActionIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  forYouActionText: {
    color: '#666',
    fontSize: 14,
  },
  forYouShareButton: {
    backgroundColor: '#F0F0F0',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  forYouShareText: {
    color: '#555',
    fontSize: 13,
    fontWeight: '500',
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionPostedTime: {
    fontSize: 12,
    color: '#888',
    marginLeft: 'auto',
  },
  questionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
    lineHeight: 24,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  questionTag: {
    backgroundColor: '#F0F0F0',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 14,
    marginRight: 8,
    marginBottom: 6,
  },
  questionTagText: {
    fontSize: 12,
    color: '#555',
  },
  questionImage: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    marginBottom: 12,
  },
  answerButtonContainer: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  answerButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  refreshButton: {
    backgroundColor: '#F0F0F0',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  refreshButtonText: {
    fontSize: 14,
    color: '#555',
    fontWeight: '500',
  },
  groupItem: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  groupLeftSection: {
    flexDirection: 'row',
  },
  groupIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  techIcon: {
    backgroundColor: '#E3F2FD',
  },
  fitnessIcon: {
    backgroundColor: '#E8F5E9',
  },
  purpleIcon: {
    backgroundColor: '#EDE7F6',
  },
  greenIcon: {
    backgroundColor: '#E0F2F1',
  },
  groupIconText: {
    fontSize: 20,
  },
  groupDetails: {
    flex: 1,
  },
  groupTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  groupName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    width: '70%',
  },
  joinGroupButton: {
    backgroundColor: colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  joinGroupText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  groupCategory: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  groupDescription: {
    fontSize: 14,
    color: '#333',
    marginBottom: 10,
    lineHeight: 20,
  },
  groupStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
  },
  groupStatIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  groupStatText: {
    fontSize: 12,
    color: '#888',
  },
  bottomSpace: {
    height: 80,
  },
  creatorsScrollContent: {
    paddingLeft: 16,
    paddingRight: 8,
  },
  creatorCard: {
    width: 150,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  creatorAvatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  creatorAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  verifiedText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  creatorName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 2,
    textAlign: 'center',
  },
  creatorUsername: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
    textAlign: 'center',
  },
  creatorCategory: {
    fontSize: 12,
    color: '#888',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 8,
  },
  creatorStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  creatorFollowers: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  followButton: {
    backgroundColor: colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  followButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionBadge: {
    marginLeft: 6,
  },
  sectionBadgeText: {
    fontSize: 16,
  },
  cardStatIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  fullSizeJoinButton: {
    backgroundColor: colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  fullSizeJoinButtonText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
  },
  navHint: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 8,
  },
  navPill: {
    width: 40,
    height: 5,
    backgroundColor: '#DDD',
    borderRadius: 3,
  },
  smallVerifiedBadge: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallVerifiedText: {
    color: 'white',
    fontSize: 8,
    fontWeight: 'bold',
  },
  questionBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF5722',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  questionBadgeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  forYouCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  fullSizeCardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    marginLeft: 4,
  },
  statIcon: {
    marginRight: 4,
  },
  notificationButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 18,
  },
  notificationBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: 'white',
  },
  notificationBadgeSmall: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF5722',
    borderWidth: 1,
    borderColor: 'white',
  },
  searchIcon: {
    marginRight: 10,
    marginLeft: 5,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    height: 46,
    paddingVertical: 10,
  },
  clearButton: {
    padding: 6,
  },
  clearButtonInner: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#DDD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: 'bold',
    lineHeight: 16,
  },
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    backgroundColor: '#FFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  statsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardStatText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    marginLeft: 6,
  },
  statItemRight: {
    marginLeft: 16,
  },
  activeFilterButton: {
    backgroundColor: 'rgba(106, 61, 232, 0.1)',
  },
  demoIndicator: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: '#6A3DE8',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  demoIndicatorText: {
    color: 'white',
    fontSize: 8,
    fontWeight: 'bold',
  },
  reelsContainer: {
    paddingLeft: 16,
    paddingRight: 4,
    paddingBottom: 8,
    paddingTop: 16, // Added top padding since we removed the header
    marginTop: 8,
  },
  reelCard: {
    width: width * 0.42, // Adjusted to be more appropriate (42% of screen width)
    height: 280, // Increased height
    borderRadius: 16, // More rounded corners
    overflow: 'hidden',
    backgroundColor: 'white',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5, // Enhanced shadow
    position: 'relative',
  },
  reelThumbnail: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  playButtonContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 5,
  },
  playButton: {
    width: 40, // Bigger play button
    height: 40, // Bigger play button
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    backdropFilter: 'blur(3px)', // Modern UI effect
  },
  durationBadge: {
    position: 'absolute',
    bottom: 70,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // More opaque
    paddingVertical: 4, // More padding
    paddingHorizontal: 8, // More padding
    borderRadius: 6, // More rounded
    zIndex: 3,
  },
  durationText: {
    color: 'white',
    fontSize: 12, // Slightly bigger text
    fontWeight: '600',
  },
  reelGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%', // Extend gradient
    zIndex: 1,
  },
  reelContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14, // More padding
    zIndex: 2,
  },
  reelTitle: {
    color: 'white',
    fontSize: 15, // Bigger title
    fontWeight: 'bold',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
  },
  reelStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reelStatsText: {
    color: 'white',
    fontSize: 13, // Bigger stats text
    marginLeft: 4,
    fontWeight: '500',
  },
  loadingContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  // Status styles
  statusContainer: {
    marginVertical: 12,
    paddingLeft: 16,
  },
  statusScrollContainer: {
    paddingRight: 16,
  },
  statusItem: {
    alignItems: 'center',
    marginRight: 14,
    width: 80,
  },
  statusAvatarContainer: {
    position: 'relative',
    padding: 3,
  },
  statusAvatarContainerWithRing: {
    borderWidth: 3,
    borderColor: '#FF4081',
    borderRadius: 43,
  },
  statusAvatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
  },
  statusTagContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  statusTagText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  statusUsername: {
    fontSize: 12,
    color: '#333',
    marginTop: 6,
    textAlign: 'center',
    width: 80,
    fontWeight: '500',
  },
  timerBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  timerText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  liveBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveText: {
    color: '#FF3B30',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  liveIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF3B30',
    marginRight: 4,
  },
  moneyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  moneyText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 2,
  },
  viewsCountBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 5,
  },
  viewsCountText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '500',
    marginLeft: 4,
  },
  exploreMoreReelCard: {
    width: width * 0.42,
    height: 280,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  exploreMoreGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exploreMoreContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreMoreText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 12,
  },
  cardMoneyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  cardMoneyText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 2,
  },
  cardBottomInfo: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 5,
  },
  reelTopBar: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 5,
  },
  playButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  moneyTag: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    zIndex: 5,
    top: 40, // Changed to 40px (15px below current position of 25px)
    left: 10,
  },
  compactTagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
});

export default ExploreScreen; 