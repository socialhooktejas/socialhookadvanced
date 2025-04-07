import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Dimensions,
  ViewToken,
  TouchableOpacity,
  Image,
  Text,
  Platform,
  AppState,
  Animated,
  ActivityIndicator,
  Share,
  Modal
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import ReelItem from '../components/ReelItem';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../utils/theme';

// Helper function to format numbers
const formatCount = (count: number): string => {
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1) + 'M';
  }
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'K';
  }
  return count.toString();
};

// Import local icons
const searchIcon = require('../assets/icons/search.png');
const podiumIcon = require('../assets/icons/podium.png');
const musicIcon = require('../assets/icons/music.png');
const heartIcon = require('../assets/icons/heart.png');
const chatIcon = require('../assets/icons/chat.png');
const sendIcon = require('../assets/icons/send.png');
const moreIcon = require('../assets/icons/more.png');

// Sample data with demo video URLs
// These videos will be cached when they load for faster subsequent viewing
const SAMPLE_REELS = [
  {
    id: '1',
    type: 'video',
    videoUri: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    user: {
      id: '1',
      username: 'travel_diary',
      profilePic: 'https://randomuser.me/api/portraits/women/1.jpg',
      isVerified: true
    },
    description: 'Exploring the hidden gems of Bali 🌴 #Travel #Adventure',
    likes: 1234,
    comments: 89,
    shares: 45,
    music: 'Original Sound - Travel Diary'
  },
  {
    id: '2',
    type: 'image',
    imageUri: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
    user: {
      id: '2',
      username: 'meme_lord',
      profilePic: 'https://randomuser.me/api/portraits/men/1.jpg',
      isVerified: false
    },
    description: 'When you finally fix that bug at 3 AM 😅 #coding #memes #developer',
    likes: 856,
    comments: 42,
    shares: 23,
    music: 'Original Sound - Meme Lord'
  },
  {
    id: '3',
    type: 'carousel',
    carouselImages: [
      'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
      'https://images.unsplash.com/photo-1542831371-29b0f74f9713',
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e',
      'https://images.unsplash.com/photo-1505238680356-667803448bb6'
    ],
    user: {
      id: '3',
      username: 'ui_designer',
      profilePic: 'https://randomuser.me/api/portraits/women/23.jpg',
      isVerified: true
    },
    description: 'My UI design evolution over 4 years 📱 Swipe to see the progress! Which one do you like best? #uidesign #process #design',
    likes: 4521,
    comments: 132,
    shares: 78,
    music: 'Original Sound - Design Thoughts'
  },
  {
    id: '4',
    type: 'dynamicGroup',
    videoUri: null,
    imageUri: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e',
    user: {
      id: '4',
      username: 'cricketverse',
      profilePic: 'https://randomuser.me/api/portraits/men/32.jpg',
      isVerified: true
    },
    description: 'Cricket GOAT Debate: Virat Kohli vs MS Dhoni',
    likes: 15700,
    comments: 2100,
    shares: 954,
    music: null,
    groupDetails: {
      debateTopic: 'Virat Kohli vs MS Dhoni: Who is the GOAT?',
      liveCount: 1200,
      timeAgo: '2h ago',
      closesIn: {
        hours: 2,
        minutes: 45
      },
      player1: {
        name: 'Virat Kohli',
        avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        votePercentage: 52,
        voteCount: 48200,
        gradientColors: ['#00B0FF', '#2979FF']
      },
      player2: {
        name: 'MS Dhoni',
        avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
        votePercentage: 48,
        voteCount: 45800,
        gradientColors: ['#FF4081', '#F50057']
      }
    }
  },
  {
    id: '5',
    type: 'dynamicGroup',
    videoUri: null,
    imageUri: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da',
    user: {
      id: 'cricket101',
      username: 'CricketDebates',
      isVerified: true,
      profilePic: 'https://randomuser.me/api/portraits/men/22.jpg'
    },
    description: 'Who is the Cricket GOAT? Join the debate now!',
    likes: 1845,
    comments: 258,
    shares: 76,
    music: null,
    groupDetails: {
      debateTopic: 'Sachin vs Virat: Who is the GOAT?',
      liveCount: 432,
      timeAgo: '3h ago',
      closesIn: {
        hours: 5,
        minutes: 30
      },
      player1: {
        name: 'Sachin Tendulkar',
        avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
        votePercentage: 52,
        voteCount: 1248,
        gradientColors: ['#00B0FF', '#2979FF']
      },
      player2: {
        name: 'Virat Kohli',
        avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        votePercentage: 48,
        voteCount: 1152,
        gradientColors: ['#FF4081', '#F50057']
      }
    }
  },
  {
    id: '6',
    type: 'image',
    imageUri: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c',
    user: {
      id: '4',
      username: 'tech_humor',
      profilePic: 'https://randomuser.me/api/portraits/men/36.jpg',
      isVerified: false,
    },
    description: 'My code vs My code after 6 months 😂 #programming #memes #coding',
    likes: 23500,
    comments: 412,
    shares: 98,
    music: 'Original Sound - Tech Humor',
  },
  {
    id: '7',
    type: 'carousel',
    carouselImages: [
      'https://images.unsplash.com/photo-1581276879432-15e50529f34b',
      'https://images.unsplash.com/photo-1505685296765-3a2736de412f',
      'https://images.unsplash.com/photo-1592194996308-7b43878e84a6',
      'https://images.unsplash.com/photo-1555952494-efd681c7e3f9'
    ],
    user: {
      id: '6',
      username: 'webdev_tips',
      profilePic: 'https://randomuser.me/api/portraits/men/45.jpg',
      isVerified: true
    },
    description: '4 CSS tricks every frontend developer should know 💻 Swipe for all tips! #webdev #tips #css #frontend',
    likes: 12680,
    comments: 342,
    shares: 187,
    music: 'Original Sound - WebDev Community'
  },
  {
    id: '8',
    type: 'video',
    videoUri: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    user: {
      id: 'user5',
      username: 'neonwave',
      profilePic: 'https://randomuser.me/api/portraits/women/29.jpg',
      isVerified: true,
    },
    description: 'Lost in the neon dream 💫 #neon #aesthetic #vibes',
    likes: 67800,
    comments: 703,
    shares: 412,
    music: 'Retrowave - Neon Dreams',
  },
  {
    id: '9',
    type: 'carousel',
    carouselImages: [
      'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e',
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
      'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d',
      'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6'
    ],
    user: {
      id: '8',
      username: 'coding_journey',
      profilePic: 'https://randomuser.me/api/portraits/women/42.jpg',
      isVerified: false
    },
    description: 'My desk setup evolution from beginner to pro developer 🖥️ Swipe to see all phases! Which one is your favorite? #workspace #programming #setup',
    likes: 34560,
    comments: 678,
    shares: 230,
    music: 'Original Sound - Tech Life'
  },
  {
    id: '10',
    type: 'image',
    imageUri: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb',
    user: {
      id: '9',
      username: 'dev_jokes',
      profilePic: 'https://randomuser.me/api/portraits/men/42.jpg',
      isVerified: true,
    },
    description: 'When the client says "make it pop" 🎨 #design #memes #developer',
    likes: 32700,
    comments: 456,
    shares: 213,
    music: 'Original Sound - Dev Jokes',
  },
  {
    id: '11',
    type: 'video',
    videoUri: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    user: {
      id: 'user7',
      username: 'travel_addict',
      profilePic: 'https://randomuser.me/api/portraits/women/58.jpg',
      isVerified: false,
    },
    description: 'Morning hike in the mountains 🏔️ #travel #adventure #nature',
    likes: 54200,
    comments: 623,
    shares: 312,
    music: 'Adventure - John Smith',
  },
  {
    id: '12',
    type: 'carousel',
    carouselImages: [
      'https://images.unsplash.com/photo-1593642634367-d91a135587b5',
      'https://images.unsplash.com/photo-1593642533144-3d62aa4783ec',
      'https://images.unsplash.com/photo-1523800503107-5bc3ba2a6f81',
      'https://images.unsplash.com/photo-1523800503107-5bc3ba2a6f81'
    ],
    user: {
      id: '11',
      username: 'mobile_dev',
      profilePic: 'https://randomuser.me/api/portraits/men/56.jpg',
      isVerified: true
    },
    description: 'React Native vs Flutter - Pros & Cons comparison 📊 Swipe through to see my analysis! Which do you prefer? #reactnative #flutter #mobiledev',
    likes: 56789,
    comments: 1254,
    shares: 842,
    music: 'Original Sound - Tech Talk'
  },
  {
    id: '13',
    type: 'image',
    imageUri: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
    user: {
      id: '12',
      username: 'code_memes',
      profilePic: 'https://randomuser.me/api/portraits/men/22.jpg',
      isVerified: true,
    },
    description: 'When you find a bug in production 😱 #coding #memes #developer',
    likes: 89100,
    comments: 1423,
    shares: 732,
    music: 'Original Sound - Code Memes',
  },
  // Adding more diverse content here
  {
    id: '14',
    type: 'dynamicGroup',
    videoUri: null,
    imageUri: 'https://images.unsplash.com/photo-1560272564-c83b66b1ad12',
    user: {
      id: 'football101',
      username: 'FootballFever',
      isVerified: true,
      profilePic: 'https://randomuser.me/api/portraits/men/75.jpg'
    },
    description: 'The ultimate football debate! Cast your vote now! ⚽️',
    likes: 24856,
    comments: 3782,
    shares: 1245,
    music: null,
    groupDetails: {
      debateTopic: 'Messi vs Ronaldo: Who is the Football GOAT?',
      liveCount: 5832,
      timeAgo: '1h ago',
      closesIn: {
        hours: 3,
        minutes: 15
      },
      player1: {
        name: 'Lionel Messi',
        avatar: 'https://randomuser.me/api/portraits/men/75.jpg',
        votePercentage: 49,
        voteCount: 78500,
        gradientColors: ['#4CAF50', '#8BC34A']
      },
      player2: {
        name: 'Cristiano Ronaldo',
        avatar: 'https://randomuser.me/api/portraits/men/81.jpg',
        votePercentage: 51,
        voteCount: 82300,
        gradientColors: ['#FF5722', '#FF9800']
      }
    }
  },
  {
    id: '15',
    type: 'video',
    videoUri: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    user: {
      id: 'chef101',
      username: 'culinary_master',
      profilePic: 'https://randomuser.me/api/portraits/women/65.jpg',
      isVerified: true,
    },
    description: 'Easy 5-minute pasta recipe that will change your life! 🍝 #cooking #recipe #foodie',
    likes: 45700,
    comments: 982,
    shares: 1745,
    music: 'Italian Kitchen - Cooking Vibes',
  },
  {
    id: '16',
    type: 'carousel',
    carouselImages: [
      'https://images.unsplash.com/photo-1611162616475-46b635cb6868',
      'https://images.unsplash.com/photo-1615554803662-b0294cf3de79',
      'https://images.unsplash.com/photo-1628520962210-93ba9acd971f',
      'https://images.unsplash.com/photo-1627308595171-d1b5d67129c4'
    ],
    user: {
      id: 'fitness101',
      username: 'fit_journey',
      profilePic: 'https://randomuser.me/api/portraits/women/33.jpg',
      isVerified: true
    },
    description: 'My 6-month transformation 💪 Swipe to see the progress! Hard work pays off! #fitness #transformation #motivation',
    likes: 98750,
    comments: 2431,
    shares: 3754,
    music: 'Workout Motivation - Fitness Beats'
  },
  {
    id: '17',
    type: 'dynamicGroup',
    videoUri: null,
    imageUri: 'https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead',
    user: {
      id: 'music101',
      username: 'MusicDebates',
      isVerified: true,
      profilePic: 'https://randomuser.me/api/portraits/men/91.jpg'
    },
    description: 'The ultimate music debate! Which genre reigns supreme? 🎵',
    likes: 12453,
    comments: 1782,
    shares: 845,
    music: null,
    groupDetails: {
      debateTopic: 'Rock vs Hip Hop: Better Music Genre?',
      liveCount: 3254,
      timeAgo: '45m ago',
      closesIn: {
        hours: 1,
        minutes: 30
      },
      player1: {
        name: 'Rock Music',
        avatar: 'https://randomuser.me/api/portraits/men/91.jpg',
        votePercentage: 45,
        voteCount: 52400,
        gradientColors: ['#673AB7', '#3F51B5']
      },
      player2: {
        name: 'Hip Hop',
        avatar: 'https://randomuser.me/api/portraits/men/85.jpg',
        votePercentage: 55,
        voteCount: 64100,
        gradientColors: ['#FFC107', '#FF9800']
      }
    }
  },
  {
    id: '18',
    type: 'image',
    imageUri: 'https://images.unsplash.com/photo-1573456108123-3f289c2b6e1c',
    user: {
      id: 'pet101',
      username: 'cute_pets',
      profilePic: 'https://randomuser.me/api/portraits/women/12.jpg',
      isVerified: false,
    },
    description: 'When your cat decides your keyboard is the perfect bed 😼 #cats #petlife #funny',
    likes: 145890,
    comments: 3845,
    shares: 2198,
    music: 'Original Sound - Cute Pets',
  },
  {
    id: '19',
    type: 'video',
    videoUri: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    user: {
      id: 'travel102',
      username: 'wanderlust_diaries',
      profilePic: 'https://randomuser.me/api/portraits/women/89.jpg',
      isVerified: true,
    },
    description: 'Hidden waterfall I found in Bali - you won\'t believe this place exists! 🌊 #travel #bali #paradise',
    likes: 87450,
    comments: 1543,
    shares: 3421,
    music: 'Tropical Vibes - Summer Mix',
  },
  {
    id: '20',
    type: 'carousel',
    carouselImages: [
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c',
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836',
      'https://images.unsplash.com/photo-1473093295043-cdd812d0e601'
    ],
    user: {
      id: 'food101',
      username: 'foodie_adventures',
      profilePic: 'https://randomuser.me/api/portraits/women/21.jpg',
      isVerified: true
    },
    description: 'Best food spots in NYC that won\'t break the bank 🍕 Swipe for all recommendations! #nyc #foodie #budget',
    likes: 56740,
    comments: 2843,
    shares: 1924,
    music: 'City Vibes - NYC Sounds'
  },
  {
    id: '21',
    type: 'video',
    videoUri: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    user: {
      id: 'cars101',
      username: 'car_enthusiast',
      profilePic: 'https://randomuser.me/api/portraits/men/55.jpg',
      isVerified: true,
    },
    description: 'Test driving the new Subaru Outback - perfect blend of city and off-road capabilities 🚗 #cars #review #offroad',
    likes: 32450,
    comments: 876,
    shares: 1245,
    music: 'Engine Sounds - Car Channel',
  },
  {
    id: '22',
    type: 'carousel',
    carouselImages: [
      'https://images.unsplash.com/photo-1606787366850-de6330128bfc',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9',
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874',
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd'
    ],
    user: {
      id: 'coffee101',
      username: 'coffee_artisan',
      profilePic: 'https://randomuser.me/api/portraits/women/35.jpg',
      isVerified: true
    },
    description: 'My journey learning latte art over 12 months ☕ Swipe to see the progression! #coffee #latteart #barista',
    likes: 67890,
    comments: 1532,
    shares: 943,
    music: 'Coffeehouse Jazz - Relaxing Vibes'
  },
  {
    id: '23',
    type: 'dynamicGroup',
    videoUri: null,
    imageUri: 'https://images.unsplash.com/photo-1453728013993-6d66e9c9123a',
    user: {
      id: 'movie101',
      username: 'FilmFanatics',
      isVerified: true,
      profilePic: 'https://randomuser.me/api/portraits/men/71.jpg'
    },
    description: 'The ultimate movie debate! Cast your vote now! 🎬',
    likes: 38756,
    comments: 4982,
    shares: 2143,
    music: null,
    groupDetails: {
      debateTopic: 'Avengers Endgame vs Avatar: Best Movie Ever?',
      liveCount: 7865,
      timeAgo: '30m ago',
      closesIn: {
        hours: 2,
        minutes: 15
      },
      player1: {
        name: 'Avengers Endgame',
        avatar: 'https://randomuser.me/api/portraits/men/71.jpg',
        votePercentage: 53,
        voteCount: 92400,
        gradientColors: ['#E91E63', '#9C27B0']
      },
      player2: {
        name: 'Avatar',
        avatar: 'https://randomuser.me/api/portraits/men/72.jpg',
        votePercentage: 47,
        voteCount: 81900,
        gradientColors: ['#2196F3', '#00BCD4']
      }
    }
  },
  {
    id: '24',
    type: 'image',
    imageUri: 'https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf',
    user: {
      id: 'gaming101',
      username: 'pro_gamer',
      profilePic: 'https://randomuser.me/api/portraits/men/92.jpg',
      isVerified: true,
    },
    description: 'My gaming setup is finally complete! 🎮 What do you think? #gaming #setup #battlestation',
    likes: 53410,
    comments: 1243,
    shares: 724,
    music: 'Gaming Beats - EDM Mix',
  },
  {
    id: '25',
    type: 'video',
    videoUri: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    user: {
      id: 'tech102',
      username: 'tech_reviewer',
      profilePic: 'https://randomuser.me/api/portraits/women/42.jpg',
      isVerified: true,
    },
    description: 'Unboxing the latest iPhone - is it worth the upgrade? 📱 #tech #unboxing #iphone',
    likes: 76540,
    comments: 3254,
    shares: 1843,
    music: 'Tech Review - Background Music',
  },
];

// Sample interstitial ad data
const INTERSTITIAL_ADS = [
  {
    id: 'ad-1',
    type: 'interstitialAd',
    imageUrl: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7',
    logo: 'https://randomuser.me/api/portraits/lego/1.jpg',
    advertiser: 'Social Hook Pro',
    tagline: 'Elevate your social media presence',
    ctaText: 'Get Started',
    ctaUrl: 'https://example.com/socialhook',
    rating: 4.8,
    style: 'gradient' // gradient or overlay
  },
  {
    id: 'ad-2',
    type: 'interstitialAd',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30',
    logo: 'https://randomuser.me/api/portraits/lego/2.jpg',
    advertiser: 'Designer Collection',
    tagline: 'Premium products for modern lifestyle',
    ctaText: 'Shop Now',
    ctaUrl: 'https://example.com/shop',
    discount: '20% OFF',
    style: 'minimal'
  },
  {
    id: 'ad-3',
    type: 'interstitialAd',
    imageUrl: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e',
    logo: 'https://randomuser.me/api/portraits/lego/3.jpg',
    advertiser: 'Fantasy League',
    tagline: 'Create your dream team today',
    ctaText: 'Download',
    ctaUrl: 'https://example.com/app',
    downloads: '5M+',
    style: 'gradient'
  },
  {
    id: 'ad-4',
    type: 'interstitialAd',
    imageUrl: 'https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1',
    logo: 'https://randomuser.me/api/portraits/lego/4.jpg',
    advertiser: 'Travel Essentials',
    tagline: 'Adventure awaits. Pack smart.',
    ctaText: 'Learn More',
    ctaUrl: 'https://example.com/travel',
    style: 'overlay'
  },
  {
    id: 'ad-5',
    type: 'interstitialAd',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
    logo: 'https://randomuser.me/api/portraits/lego/5.jpg',
    advertiser: 'Music Stream',
    tagline: 'Unlimited music at your fingertips',
    ctaText: 'Listen Now',
    ctaUrl: 'https://example.com/music',
    rating: 4.6,
    style: 'minimal'
  }
];

const HomeScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [activeTab, setActiveTab] = useState('foryou');
  const [hasNotification, setHasNotification] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [reels, setReels] = useState<typeof SAMPLE_REELS>([]);
  const [viewableItems, setViewableItems] = useState<ViewToken[]>([]);
  const [activeReelItem, setActiveReelItem] = useState<ViewToken | null>(null);
  const [loadingError, setLoadingError] = useState(false);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const [showOptionsOverlay, setShowOptionsOverlay] = useState(false);
  const [showShareAdOverlay, setShowShareAdOverlay] = useState(false);
  const [currentShareItem, setCurrentShareItem] = useState(null);
  const flatListRef = useRef<FlatList>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const windowHeight = Dimensions.get('window').height;
  
  // Function to handle navigation to NotificationScreen
  const handleNotificationPress = () => {
    console.log('[HomeScreen] Notification icon pressed');
    // Use setTimeout to prevent potential navigation race conditions
    setTimeout(() => {
      navigation.navigate('NotificationScreen');
    }, 0);
  };
  
  // Function to handle navigation to LeaderboardScreen
  const handleLeaderboardPress = () => {
    console.log('[HomeScreen] Leaderboard button pressed');
    setTimeout(() => {
    navigation.navigate('LeaderboardScreen');
    }, 0);
  };

  // Function to handle navigation to ExploreScreen
  const handleExplorePress = () => {
    console.log('[HomeScreen] Explore button pressed');
    setTimeout(() => {
    navigation.navigate('ExploreScreen', { focusSearch: true });
    }, 0);
  };
  
  // Function to handle opening comments
  const handleCommentsPress = (item) => {
    console.log('[HomeScreen] Opening comment modal for item:', item?.id);
    
    try {
      // Navigate to CommentsScreen with proper params for a modal
      navigation.navigate('CommentsScreen', {
        commentCount: item?.comments || 0,
        postOwnerUsername: item?.user?.username || 'Unknown',
        postOwnerAvatar: item?.user?.profilePic || '',
        isPostOwnerVerified: item?.user?.isVerified || false,
        postCaption: item?.description || ''
      });
    } catch (error) {
      console.error('[HomeScreen] Error navigating to CommentsScreen:', error);
    }
  };
  
  // Function to handle sharing content
  const handleShare = async (item) => {
    // First show the ad overlay
    setCurrentShareItem(item);
    setShowShareAdOverlay(true);
  };
  
  // Function to handle actual sharing after ad is shown
  const handleActualShare = async (item) => {
    try {
      const shareOptions = {
        title: 'Share this content',
        message: item.description,
        url: item.type === 'video' ? item.videoUri : 
             item.type === 'image' ? item.imageUri : 
             item.type === 'carousel' ? item.carouselImages[0] : 
             item.imageUri || 'https://socialhook.app'
      };
      
      const result = await Share.share(shareOptions);
      
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
          console.log(`Shared with ${result.activityType}`);
        } else {
          // shared
          console.log('Content shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
        console.log('Share dismissed');
      }
    } catch (error) {
      console.error('Error sharing content:', error);
    } finally {
      // Hide the ad overlay after sharing
      setShowShareAdOverlay(false);
    }
  };
  
  // Shuffle and set reels on component mount and when screen is focused
  useEffect(() => {
    // Fisher-Yates shuffle algorithm
    const shuffleReels = () => {
      const reelsCopy = [...SAMPLE_REELS];
      for (let i = reelsCopy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [reelsCopy[i], reelsCopy[j]] = [reelsCopy[j], reelsCopy[i]];
      }
      return reelsCopy;
    };
    
    setReels(shuffleReels());
    setIsLoading(false);
  }, []);
  
  // Listen for navigation focus/blur events
  useEffect(() => {
    const unsubscribeFocus = navigation.addListener('focus', () => {
      setIsScreenFocused(true);
      // Reshuffle reels when screen comes into focus
      const shuffleReels = () => {
        const reelsCopy = [...SAMPLE_REELS];
        for (let i = reelsCopy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [reelsCopy[i], reelsCopy[j]] = [reelsCopy[j], reelsCopy[i]];
        }
        return reelsCopy;
      };
      setReels(shuffleReels());
    });

    const unsubscribeBlur = navigation.addListener('blur', () => {
      setIsScreenFocused(false);
    });

    return () => {
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [navigation]);
  
  // Handle app state changes to pause videos when app goes to background
  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState.match(/inactive|background/)) {
        setIsScreenFocused(false);
      } else if (nextAppState === 'active') {
        setIsScreenFocused(true);
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription.remove();
    };
  }, []);
  
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) {
      setActiveReelItem(viewableItems[0]);
    }
  }).current;
  
  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50
  };
  
  const handleItemError = (itemId: string) => {
    console.log(`Video error for item ${itemId}`);
    setLoadingError(true);
  };
  
  const handleJoinDebate = (item) => {
    // Fade out animation
    Animated.timing(fadeAnim, {
      toValue: 0.3,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      if (flatListRef.current) {
        flatListRef.current.scrollToOffset({ offset: 0, animated: true });
      }
      
      setTimeout(() => {
        navigation.navigate('DynamicGroupScreen', { groupId: item.user.id });
        
        // Fade back in after navigation
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }, 300);
    });
  };
  
  const toggleOptionsOverlay = () => {
    if (showOptionsOverlay) {
      // Hide overlay
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0.3,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShowOptionsOverlay(false);
      });
    } else {
      // Show overlay
      setShowOptionsOverlay(true);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };
  
  // Prepare combined feed with ads interspersed
  useEffect(() => {
    const insertAdsIntoFeed = () => {
      // Clone the original reels array
      const newReels = [...SAMPLE_REELS];
      
      // Insert ads at random positions (approximately every 3-5 reels)
      let adIndex = 0;
      for (let i = 0; i < INTERSTITIAL_ADS.length; i++) {
        // Get a random position to insert this ad (between 2 and length of reels)
        const randomPosition = Math.floor(Math.random() * (newReels.length - 2)) + 2;
        
        // Insert ad if we have any left
        if (adIndex < INTERSTITIAL_ADS.length) {
          newReels.splice(randomPosition, 0, INTERSTITIAL_ADS[adIndex]);
          adIndex++;
        }
      }
      
      setReels(newReels);
    };
    
    insertAdsIntoFeed();
  }, []);

  const handleAdAction = (item: any) => {
    // In a real app, this would navigate to the ad URL or app store
    console.log(`Ad clicked: ${item.id}, URL: ${item.ctaUrl}`);
    
    // For demo, just show a message
    alert(`You clicked an ad by ${item.advertiser}`);
  };

  const renderInterstitialAd = (item: any) => {
    const isGradientStyle = item.style === 'gradient';
    const isOverlayStyle = item.style === 'overlay';
    
    return (
      <View style={styles.reelContainer}>
        {/* Full screen ad image */}
        <Image 
          source={{ uri: item.imageUrl }} 
          style={styles.adImage}
          resizeMode="cover"
        />
        
        {/* Stylish overlay based on ad style */}
        {isGradientStyle && (
          <LinearGradient
            colors={['rgba(0,0,0,0.1)', 'rgba(0,0,0,0.7)']}
            locations={[0.4, 1]}
            style={styles.adFullGradient}
          />
        )}
        
        {isOverlayStyle && (
          <View style={styles.adOverlay} />
        )}
        
        {/* Top section with logo and ad tag */}
        <View style={styles.adTopSection}>
          <View style={styles.adBrandSection}>
            <Image 
              source={{ uri: item.logo }} 
              style={styles.adLogo}
            />
            <View style={styles.adBrandInfo}>
              <Text style={styles.adAdvertiserName}>{item.advertiser}</Text>
              {item.rating && (
                <View style={styles.adRatingContainer}>
                  <MaterialIcons name="star" size={12} color="#FFC107" />
                  <Text style={styles.adRatingText}>{item.rating}</Text>
                </View>
              )}
              {item.downloads && (
                <Text style={styles.adDownloadsText}>{item.downloads} downloads</Text>
              )}
            </View>
          </View>
          
          <View style={styles.adTagContainer}>
            <Text style={styles.adTagText}>Ad</Text>
          </View>
        </View>
        
        {/* Center content - empty for minimal style */}
        {!isGradientStyle && !isOverlayStyle && (
          <View style={styles.adCenterContent}>
            {item.discount && (
              <View style={styles.adDiscountBadge}>
                <Text style={styles.adDiscountText}>{item.discount}</Text>
              </View>
            )}
          </View>
        )}
        
        {/* Bottom section with tagline and CTA */}
        <View style={styles.adBottomSection}>
          <View style={styles.adInfo}>
            <Text style={styles.adAdvertiserTagline}>{item.tagline}</Text>
          </View>
          
          <TouchableOpacity 
            style={[
              styles.adCtaButton,
              isGradientStyle && styles.adCtaButtonGradient,
              isOverlayStyle && styles.adCtaButtonOverlay
            ]}
            onPress={() => handleAdAction(item)}
          >
            <LinearGradient
              colors={isGradientStyle ? ['#FFC107', '#FFD700'] : ['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.95)']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.adCtaGradient}
            >
              <Text style={[
                styles.adCtaText,
                isGradientStyle && styles.adCtaTextGradient,
                isOverlayStyle && styles.adCtaTextOverlay
              ]}>{item.ctaText}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  
  const renderItem = ({ item, index }: { item: any; index: number }) => {
    // Only consider the item active if it's the active index AND the screen is focused
    const isVisible = index === activeReelItem?.index && isScreenFocused;
    
    // If it's an interstitial ad, render the ad component
    if (item.type === 'interstitialAd') {
      return renderInterstitialAd(item);
    }
    
    // If it's a dynamic group card, render the custom group card
    if (item.type === 'dynamicGroup') {
      const formatCountdown = () => {
        const { hours, minutes } = item.groupDetails.closesIn;
        return `${hours}h ${minutes}m`;
      };
      
      const renderRightSidebar = (item) => (
        <View style={styles.interactionSidebar}>
          <View style={styles.interactionButton}>
            <Image source={heartIcon} style={styles.actionIconImage} />
            <Text style={styles.actionCount}>{formatCount(item.likes)}</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.interactionButton}
            onPress={() => {
              console.log('[HomeScreen] Opening comment modal from sidebar for item:', item?.id);
              
              try {
                // Navigate to CommentsScreen with proper params
                navigation.navigate('CommentsScreen', {
                  commentCount: item?.comments || 0,
                  postOwnerUsername: item?.user?.username || 'Unknown',
                  postOwnerAvatar: item?.user?.profilePic || '',
                  isPostOwnerVerified: item?.user?.isVerified || false,
                  postCaption: item?.description || ''
                });
              } catch (error) {
                console.error('[HomeScreen] Error navigating to CommentsScreen from sidebar:', error);
              }
            }}
          >
            <Image source={chatIcon} style={styles.actionIconImage} />
            <Text style={styles.actionCount}>{formatCount(item.comments)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.interactionButton}
            onPress={() => handleShare(item)}
          >
            <Image source={sendIcon} style={styles.actionIconImage} />
            <Text style={styles.actionCount}>{formatCount(item.shares)}</Text>
          </TouchableOpacity>
          
          <View style={styles.interactionButton}>
            <Image source={moreIcon} style={styles.actionIconImage} />
          </View>
        </View>
      );
      
      return (
        <View style={styles.reelContainer}>
          {/* User info overlay */}
          <TouchableOpacity 
            style={styles.userInfoOverlay}
            onPress={() => navigation.navigate('ProfileScreen', { userId: item.user.id })}
          >
            <Image 
              source={{ uri: item.user.profilePic }} 
              style={styles.profilePic}
            />
            <View>
              <Text style={styles.username}>
                {item.user.username}
                {item.user.isVerified && (
                  <Text style={styles.verifiedBadge}> ✓</Text>
                )}
              </Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          </TouchableOpacity>
          
          {/* Hot debate card - exact copy from GroupScreen */}
          <View style={styles.hotDebateContainer}>
            <View style={styles.debateCardContainer}>
              {/* Top row with tags */}
              <View style={styles.debateCardTopRow}>
                <View style={styles.debateCardBadge}>
                  <Text style={styles.debateCardBadgeText}>HOT DEBATE</Text>
                </View>
                <View style={styles.liveCountBadge}>
                  <View style={styles.liveIndicator} />
                  <Text style={styles.liveCountText}>{item.groupDetails.liveCount} LIVE</Text>
                </View>
              </View>
              
              {/* Title section */}
              <Text style={styles.debateCardTitle}>
                {item.groupDetails.debateTopic}
              </Text>
              
              {/* Image with timer overlay */}
              <View style={styles.imageContainer}>
                <Image 
                  source={{ uri: item.imageUri }} 
                  style={styles.debateImage}
                  resizeMode="cover"
                  defaultSource={require('../assets/icons/placeholder.png')}
                />
                <View style={styles.timerContainer}>
                  <LinearGradient
                    colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.6)']}
                    style={styles.timerGradient}
                  >
                    <MaterialIcons name="timer" size={14} color="#FFFFFF" />
                    <Text style={styles.timerText}>
                      Closes in {formatCountdown()}
                    </Text>
                  </LinearGradient>
                </View>
              </View>
              
              {/* Vote cards row */}
              <View style={styles.voteCardsContainer}>
                <TouchableOpacity style={styles.voteCard} onPress={() => handleJoinDebate(item)}>
                  <View style={styles.voteCardTop}>
                    <Image 
                      source={{uri: item.groupDetails.player1.avatar}} 
                      style={styles.playerAvatar}
                      defaultSource={require('../assets/icons/profile.png')}
                    />
                    <Text style={styles.playerName}>{item.groupDetails.player1.name}</Text>
                  </View>
                  <View style={styles.voteProgressContainer}>
                    <LinearGradient
                      colors={item.groupDetails.player1.gradientColors}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 0}}
                      style={[styles.voteProgressBar, {width: `${item.groupDetails.player1.votePercentage}%`}]}
                    />
                  </View>
                  <Text style={styles.votePercentage}>{item.groupDetails.player1.votePercentage}% · {formatCount(item.groupDetails.player1.voteCount)} votes</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.voteCard} onPress={() => handleJoinDebate(item)}>
                  <View style={styles.voteCardTop}>
                    <Image 
                      source={{uri: item.groupDetails.player2.avatar}} 
                      style={styles.playerAvatar}
                      defaultSource={require('../assets/icons/profile.png')}
                    />
                    <Text style={styles.playerName}>{item.groupDetails.player2.name}</Text>
                  </View>
                  <View style={styles.voteProgressContainer}>
                    <LinearGradient
                      colors={item.groupDetails.player2.gradientColors}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 0}}
                      style={[styles.voteProgressBar, {width: `${item.groupDetails.player2.votePercentage}%`}]}
                    />
                  </View>
                  <Text style={styles.votePercentage}>{item.groupDetails.player2.votePercentage}% · {formatCount(item.groupDetails.player2.voteCount)} votes</Text>
                </TouchableOpacity>
              </View>
              
              {/* Join button row */}
              <View style={styles.engagementRow}>
                <TouchableOpacity style={styles.joinButton} onPress={() => handleJoinDebate(item)}>
                  <LinearGradient
                    colors={['#FFC107', '#FF9800']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    style={styles.joinButtonGradient}
                  >
                    <Text style={styles.joinButtonText}>Join Debate</Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.joinButton, styles.joinStreamButton]} 
                  onPress={() => {
                    console.log('[HomeScreen] Navigating to UnifiedReelsStream');
                    // Use setTimeout to prevent potential navigation race conditions
                    setTimeout(() => {
                      // Fix the screen name to match the one in AppNavigator.tsx
                      navigation.navigate('UnifiedReelsStream', {
                        streamId: item.id,
                        streamTitle: item.groupDetails.debateTopic,
                        hostUsername: item.user.username,
                        hostAvatar: item.user.profilePic
                      });
                    }, 0);
                  }}
                >
                  <LinearGradient
                    colors={['#F44336', '#D32F2F']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    style={styles.joinButtonGradient}
                  >
                    <Text style={styles.joinButtonText}>Join Stream</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          
          {renderRightSidebar(item)}
        </View>
      );
    }
    
    // Otherwise render normal reel item
    return (
      <ReelItem
        item={item}
        isActive={isVisible}
        onError={handleItemError}
        onShare={handleShare} // Pass the share handler to ReelItem
      />
    );
  };
  
  const renderHeader = () => {
    return (
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setActiveTab('following')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'following' && styles.activeTabText
            ]}>
              Following
            </Text>
            {activeTab === 'following' && (
              <View style={styles.activeTabIndicator} />
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setActiveTab('foryou')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'foryou' && styles.activeTabText
            ]}>
              For You
            </Text>
            {activeTab === 'foryou' && (
              <View style={styles.activeTabIndicator} />
            )}
          </TouchableOpacity>
        </View>
        
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => {
              console.log('[HomeScreen] Direct leaderboard navigation');
              navigation.navigate('LeaderboardScreen');
            }}
          >
            <Image
              source={require('../assets/icons/podium.png')}
              style={styles.actionIcon}
            />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => {
              console.log('[HomeScreen] Direct notification navigation');
              navigation.navigate('NotificationScreen');
            }}
          >
            <View style={styles.notificationIconContainer}>
              <MaterialIcons name="notifications" size={33} color="white" />
              {hasNotification && (
                <View style={styles.notificationBadge} />
              )}
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => {
              console.log('[HomeScreen] Direct explore navigation');
              navigation.navigate('ExploreScreen', { focusSearch: true });
            }}
          >
            <MaterialIcons name="search" size={33} color="white" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };
  
  const renderOptionsOverlay = () => {
    // This function is no longer needed but we'll keep it empty to avoid breaking changes
    return null;
  };
  
  // Render share ad overlay
  const renderShareAdOverlay = () => {
    if (!showShareAdOverlay) return null;
    
    return (
      <Modal
        transparent={true}
        animationType="slide"
        visible={showShareAdOverlay}
        onRequestClose={() => setShowShareAdOverlay(false)}
      >
        <View style={styles.shareAdOverlayContainer}>
          <View style={styles.shareAdCard}>
            <TouchableOpacity 
              style={styles.closeAdButton}
              onPress={() => setShowShareAdOverlay(false)}
            >
              <MaterialIcons name="close" size={24} color="white" />
            </TouchableOpacity>
            
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9' }} 
              style={styles.adCardImage}
              resizeMode="cover"
            />
            
            <LinearGradient
              colors={['rgba(0,0,0,0.0)', 'rgba(0,0,0,0.8)']}
              style={styles.adCardGradient}
            >
              <View style={styles.adCardContent}>
                <View style={styles.adCardBadge}>
                  <Text style={styles.adCardBadgeText}>SPONSORED</Text>
                </View>
                
                <Text style={styles.adCardTitle}>Premium SocialHook Experience</Text>
                <Text style={styles.adCardDescription}>
                  Upgrade today for an enhanced social experience with exclusive features and premium content.
                </Text>
                
                <View style={styles.adCardRatingContainer}>
                  <View style={styles.adCardRatingStars}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <MaterialIcons 
                        key={star} 
                        name="star" 
                        size={16} 
                        color={star <= 4 ? "#FFC107" : "rgba(255,255,255,0.3)"} 
                      />
                    ))}
                  </View>
                  <Text style={styles.adCardRatingText}>4.0 • 50K+ Downloads</Text>
                </View>
                
                <View style={styles.adCardButtonsContainer}>
                  <TouchableOpacity 
                    style={styles.adCardActionButton}
                    onPress={() => {
                      // In a real app, navigate to upgrade screen
                      console.log('Navigate to upgrade');
                      setShowShareAdOverlay(false);
                    }}
                  >
                    <LinearGradient
                      colors={['#4CAF50', '#2E7D32']}
                      style={styles.adCardActionGradient}
                    >
                      <Text style={styles.adCardActionText}>Upgrade Now</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.adCardActionButton, styles.adCardSecondaryButton]}
                    onPress={() => {
                      // Continue with sharing
                      if (currentShareItem) {
                        handleActualShare(currentShareItem);
                      } else {
                        setShowShareAdOverlay(false);
                      }
                    }}
                  >
                    <Text style={styles.adCardSecondaryText}>Continue to Share</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </LinearGradient>
          </View>
        </View>
      </Modal>
    );
  };
  
  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {renderHeader()}
      
      <FlatList
        data={reels}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        pagingEnabled
        snapToAlignment="start"
        decelerationRate="fast"
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        showsVerticalScrollIndicator={false}
        snapToInterval={windowHeight}
        scrollEventThrottle={16}
        maxToRenderPerBatch={3}
        windowSize={5}
        initialNumToRender={2}
        removeClippedSubviews={true}
        bounces={false}
        contentContainerStyle={styles.flatListContent}
        getItemLayout={(data, index) => ({
          length: windowHeight,
          offset: windowHeight * index,
          index,
        })}
        ref={flatListRef}
      />
      
      {renderShareAdOverlay()}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  flatListContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 45,
    paddingBottom: 10,
    height: Platform.OS === 'ios' ? 100 : 90,
    width: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0)',
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 3,
  },
  tabButton: {
    paddingHorizontal: 16,
    position: 'relative',
    alignItems: 'center',
  },
  tabText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 7,
  },
  activeTabText: {
    color: 'white',
    fontWeight: '700',
  },
  activeTabIndicator: {
    position: 'absolute',
    bottom: -8,
    width: 20,
    height: 3,
    backgroundColor: 'white',
    borderRadius: 2,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    marginRight: -2,
  },
  actionButton: {
    marginLeft: 13,
  },
  actionIcon: {
    width: 29,
    height: 29,
    tintColor: 'white',
    marginTop: 0,
  },
  notificationIconContainer: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'red',
    borderWidth: 1,
    borderColor: 'black',
  },
  reelContainer: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    backgroundColor: '#121212',
    position: 'relative',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  bottomSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
  },
  bottomLeftSection: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profilePic: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 10,
  },
  username: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  verifiedBadge: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 5,
  },
  description: {
    color: 'white',
    fontSize: 14,
    fontWeight: '400',
  },
  musicContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  musicIcon: {
    marginRight: 5,
  },
  musicText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '400',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIconImage: {
    width: 32,
    height: 32,
    tintColor: 'white',
  },
  actionCount: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 3,
  },
  menuIconContainer: {
    width: 32, // Increased from 24 to 32
    height: 32, // Increased from 24 to 32
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)', // Added subtle background for more professional look
    borderRadius: 16, // Half of width/height
  },
  menuIconImage: {
    width: 22, // Adjusted from 20 to 22
    height: 22, // Adjusted from 20 to 22
    tintColor: 'white',
  },
  debateCardContainer: {
    width: Dimensions.get('window').width,
    backgroundColor: '#3F51B5',
    paddingBottom: 19, // Increased from 12 to 19 (adding 7px height)
    borderBottomWidth: 2,
    borderBottomColor: '#5C6BC0',
    borderRadius: 0,
    overflow: 'hidden',
  },
  debateCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#3F51B5',
  },
  debateCardBadge: {
    backgroundColor: '#FFC107',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  debateCardBadgeText: {
    color: '#212121',
    fontWeight: 'bold',
    fontSize: 11,
    letterSpacing: 0.3,
  },
  liveCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F44336',
    marginRight: 4,
  },
  liveCountText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  debateCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  imageContainer: {
    width: Dimensions.get('window').width,
    height: 240,
    position: 'relative',
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderColor: '#EFEFEF',
    backgroundColor: '#000',
  },
  debateImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    opacity: 0.9,
  },
  timerContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  timerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    width: '100%',
    height: '100%',
  },
  timerText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  voteCardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#3F51B5',
  },
  voteCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  voteCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  playerAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  playerName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  voteProgressContainer: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 4,
    marginBottom: 6,
    overflow: 'hidden',
  },
  voteProgressBar: {
    height: '100%',
    borderRadius: 5,
  },
  votePercentage: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  engagementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    marginTop: 5, // Added for more spacing below vote cards
  },
  joinButton: {
    flex: 1,
    height: 46, // Increased from 40 to 46
    borderRadius: 23, // Adjusted for new height
    overflow: 'hidden',
    elevation: 3, // Increased from 2 to 3 for better shadow
    marginHorizontal: 4,
  },
  joinStreamButton: {
    marginLeft: 8,
  },
  joinButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  joinButtonText: {
    color: 'white',
    fontSize: 15, // Increased from 14 to 15
    fontWeight: 'bold',
    letterSpacing: 0.3, // Added for more professional look
  },
  rightSidebar: {
    position: 'absolute',
    bottom: 127, // Increased from 120 to 127 to match the 7px card extension
    right: 16,
    alignItems: 'center',
    zIndex: 100,
  },
  sidebarIconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  sidebarIconText: {
    color: 'white',
    fontSize: 12,
    marginTop: 5,
  },
  userInfoOverlay: {
    position: 'absolute',
    bottom: 70,
    left: 16,
    right: 100,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  hotDebateContainer: {
    width: Dimensions.get('window').width,
    marginTop: Platform.OS === 'ios' ? 110 : 100,
    backgroundColor: '#303F9F',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    alignSelf: 'center',
  },
  playerNameBig: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
  },
  votePercentageBig: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 8,
  },
  interactionSidebar: {
    position: 'absolute',
    bottom: 127, // Increased from 120 to 127 to match the 7px card extension
    right: 16,
    alignItems: 'center',
    zIndex: 100,
  },
  interactionButton: {
    alignItems: 'center',
    marginBottom: 20,
  },
  optionsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  overlayBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  optionsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#121212',
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
    marginBottom: 10,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  optionContent: {
    flexDirection: 'column',
  },
  optionTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  optionSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '400',
  },
  settingsOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
    marginBottom: 10,
  },
  settingsOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  settingsOptionContent: {
    flexDirection: 'column',
  },
  settingsOptionTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  settingsOptionDescription: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '400',
  },
  adImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  adFullGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  adOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  adTopSection: {
    position: 'absolute',
    top: 90,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adBrandSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  adBrandInfo: {
    marginLeft: 10,
  },
  adRatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  adRatingText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '500',
    marginLeft: 3,
  },
  adDownloadsText: {
    color: 'white',
    fontSize: 11,
    marginTop: 2,
  },
  adTagContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  adTagText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  adCenterContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adDiscountBadge: {
    backgroundColor: '#FF3D00',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
    transform: [{ rotate: '-15deg' }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  adDiscountText: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },
  adBottomSection: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adInfo: {
    flex: 1,
    marginRight: 16,
  },
  adAdvertiserName: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  adAdvertiserTagline: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  adCtaButton: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  adCtaButtonGradient: {
    elevation: 5,
    shadowOpacity: 0.4,
  },
  adCtaButtonOverlay: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  adCtaGradient: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adCtaText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000000',
  },
  adCtaTextGradient: {
    color: '#000000',
  },
  adCtaTextOverlay: {
    color: '#000000',
  },
  // Share ad overlay styles
  shareAdOverlayContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  shareAdCard: {
    width: Dimensions.get('window').width * 0.9,
    height: 450, // 450px height as requested
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#202020',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    position: 'relative',
  },
  closeAdButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 100,
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adCardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  adCardGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%',
    justifyContent: 'flex-end',
  },
  adCardContent: {
    padding: 20,
  },
  adCardBadge: {
    backgroundColor: 'rgba(255, 193, 7, 0.9)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  adCardBadgeText: {
    color: '#000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  adCardTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  adCardDescription: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 16,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  adCardRatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  adCardRatingStars: {
    flexDirection: 'row',
    marginRight: 8,
  },
  adCardRatingText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  adCardButtonsContainer: {
    width: '100%',
    marginTop: 8,
  },
  adCardActionButton: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
  },
  adCardActionGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  adCardActionText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  adCardSecondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    paddingVertical: 12,
    alignItems: 'center',
  },
  adCardSecondaryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '400',
  },
});

export default HomeScreen; 