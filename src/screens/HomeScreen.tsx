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
  Modal,
  ScrollView
} from 'react-native';
import Toast from 'react-native-toast-message';
import { 
  useNavigation,
  StackNavigationProp,
  useIsFocused,
  useRoute
} from '../utils/navigationCompatibility';
import { RootStackParamList } from '../navigation/AppNavigator';
import ReelItem from '../components/ReelItem';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../utils/theme';
import LottieView from 'lottie-react-native';
import FeedCustomizationSheet from '../components/FeedCustomizationSheet';
import PostBoostModal from '../components/PostBoostModal';
import FilterIcon from '../assets/icons/filter';
import BoostIcon from '../assets/icons/boost';
import MusicIcon from '../assets/icons/music';
import eventEmitter from '../utils/EventEmitter';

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
    videoUri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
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
    id: 'quiz1',
    type: 'quiz',
    imageUri: 'https://images.unsplash.com/photo-1544511916-0148ccdeb877',
    user: {
      id: 'quiz101',
      username: 'CodeQuizMaster',
      profilePic: 'https://randomuser.me/api/portraits/men/35.jpg',
      isVerified: true
    },
    description: 'Test your programming knowledge! 🧠 #quiz #coding #programming',
    likes: 4576,
    comments: 367,
    shares: 289,
    music: null,
    quizDetails: {
      question: 'Which of the following is NOT a JavaScript framework?',
      imageUri: 'https://images.unsplash.com/photo-1555099962-4199c345e5dd',
      timeAgo: '30m ago',
      participants: 8432,
      options: [
        {
          id: 'A',
          text: 'Angular',
          color: '#4CAF50'
        },
        {
          id: 'B',
          text: 'React',
          color: '#2196F3'
        },
        {
          id: 'C',
          text: 'Django',
          color: '#FF5722'
        },
        {
          id: 'D',
          text: 'Vue',
          color: '#9C27B0'
        }
      ],
      correctAnswer: 'C'
    }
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
        gradientColors: ['#FF5722', '#FF9800']
      }
    }
  },
  {
    id: '5',
    type: 'dynamicGroup',
    videoUri: null,
    imageUri: 'https://images.unsplash.com/photo-1531415074968-d3d4b5a92ead',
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
    imageUri: 'https://images.unsplash.com/photo-1555066931-ff9fe0c870eb',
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
    videoUri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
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
    videoUri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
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
    videoUri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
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
    id: 'quiz2',
    type: 'quiz',
    imageUri: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1',
    user: {
      id: 'quiz102',
      username: 'TechTrivia',
      profilePic: 'https://randomuser.me/api/portraits/women/42.jpg',
      isVerified: true
    },
    description: 'Test your knowledge about tech history! 💻 #quiz #technology #history',
    likes: 7892,
    comments: 523,
    shares: 345,
    music: null,
    quizDetails: {
      question: 'When was the first iPhone released?',
      imageUri: 'https://images.unsplash.com/photo-1556656793-08538906a9f8',
      timeAgo: '2h ago',
      participants: 12345,
      options: [
        {
          id: 'A',
          text: '2005',
          color: '#E91E63'
        },
        {
          id: 'B',
          text: '2007',
          color: '#2196F3'
        },
        {
          id: 'C',
          text: '2009',
          color: '#4CAF50'
        },
        {
          id: 'D',
          text: '2010',
          color: '#FF9800'
        }
      ],
      correctAnswer: 'B'
    }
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
    videoUri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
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
    videoUri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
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
    videoUri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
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
  {
    id: '104',
    type: 'quiz',
    user: {
      id: '6',
      username: 'GK_Master',
      profilePic: 'https://i.ibb.co/CJnDnVJ/user1.jpg',
      isVerified: true
    },
    description: 'Test your knowledge with this multi-question quiz!',
    likes: 12650,
    comments: 678,
    shares: 342,
    music: null,
    videoUri: null,
    imageUri: 'https://i.ibb.co/4NhdyNp/quiz-bg.jpg',
    quizDetails: {
      question: "Which country hosted the 2016 Summer Olympics?",
      options: [
        { id: 'A', text: 'China' },
        { id: 'B', text: 'Brazil' },
        { id: 'C', text: 'United Kingdom' },
        { id: 'D', text: 'Russia' }
      ],
      correctAnswer: 'B',
      participants: 12300,
      timeAgo: '2 days ago',
      multiQuestions: [
        {
          question: "Which country hosted the 2016 Summer Olympics?",
          options: [
            { id: 'A', text: 'China' },
            { id: 'B', text: 'Brazil' },
            { id: 'C', text: 'United Kingdom' },
            { id: 'D', text: 'Russia' }
          ],
          correctAnswer: 'B',
          imageUri: 'https://i.ibb.co/4NhdyNp/quiz-bg.jpg'
        },
        {
          question: "Which planet is known as the Red Planet?",
          options: [
            { id: 'A', text: 'Venus' },
            { id: 'B', text: 'Jupiter' },
            { id: 'C', text: 'Mars' },
            { id: 'D', text: 'Saturn' }
          ],
          correctAnswer: 'C',
          imageUri: 'https://i.ibb.co/QDXTvnq/mars-planet.jpg'
        },
        {
          question: "Who painted the Mona Lisa?",
          options: [
            { id: 'A', text: 'Michelangelo' },
            { id: 'B', text: 'Leonardo da Vinci' },
            { id: 'C', text: 'Pablo Picasso' },
            { id: 'D', text: 'Vincent van Gogh' }
          ],
          correctAnswer: 'B',
          imageUri: 'https://i.ibb.co/PtLBJGF/mona-lisa.jpg'
        }
      ]
    },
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
  
  // First, add state for managing multi-quiz questions near the existing state declarations
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizComplete, setQuizComplete] = useState(false);
  
  // Add state for showing the ad between questions
  const [showAdScreen, setShowAdScreen] = useState(false);
  const [adIndex, setAdIndex] = useState(0);
  
  // Add timer states
  const [questionTimer, setQuestionTimer] = useState(15);
  const [quizCloseTime, setQuizCloseTime] = useState('23:45:12');
  
  const [showFeedCustomization, setShowFeedCustomization] = useState(false);
  const [showPostBoost, setShowPostBoost] = useState(false);
  const [currentPost, setCurrentPost] = useState<any>(null);
  const [selectedContentTypes, setSelectedContentTypes] = useState<string[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [isCompetitionFilterEnabled, setIsCompetitionFilterEnabled] = useState(false);
  const [displayedReels, setDisplayedReels] = useState<any[]>([]);
  
  // Add useIsFocused to detect when screen comes into focus
  const isFocused = useIsFocused();
  const route = useRoute<any>();

  // Listen for feed customization events
  useEffect(() => {
    // Subscribe to feed customization events
    const unsubscribe = eventEmitter.on('OPEN_FEED_CUSTOMIZATION', () => {
      console.log('[HomeScreen] Received event to open feed customization');
      setShowFeedCustomization(true);
    });
    
    // Clean up subscription when component unmounts
    return () => {
      unsubscribe();
    };
  }, []);

  // Check for openFeedCustomization parameter when the screen comes into focus
  useEffect(() => {
    if (isFocused) {
      // Check if we have the parameter to open feed customization
      const params = route.params || {};
      if (params && typeof params === 'object' && 'openFeedCustomization' in params) {
        // Open feed customization sheet
        setShowFeedCustomization(true);
        // Reset the parameter to avoid reopening on next focus
        navigation.setParams({ ...params, openFeedCustomization: undefined });
      }
    }
  }, [isFocused, route.params]);

  // Apply content filtering based on selected filters
  useEffect(() => {
    if (isCompetitionFilterEnabled) {
      // When competition filter is enabled, insert ads after every post
      const reelsWithAds: typeof SAMPLE_REELS = [];
      let adCounter = 0;
      
      reels.forEach((reel, index) => {
        // Add the current reel
        reelsWithAds.push(reel);
        
        // After each reel (except the last one), add an ad
        if (index < reels.length - 1) {
          // Get the next ad in rotation
          const adIndex = adCounter % INTERSTITIAL_ADS.length;
          reelsWithAds.push(INTERSTITIAL_ADS[adIndex] as any);
          adCounter++;
        }
      });
      
      setDisplayedReels(reelsWithAds);
    } else {
      // Filter content based on selected content types
      const filteredReels = reels.filter(reel => {
        // If no content types are selected, show all
        if (selectedContentTypes.length === 0) return true;
        
        // Map reel.type to the corresponding content type id
        let contentTypeId;
        switch (reel.type) {
          case 'video':
            contentTypeId = 'videos';
            break;
          case 'image':
            contentTypeId = 'images';
            break;
          case 'carousel':
            contentTypeId = 'carousel';
            break;
          case 'quiz':
            contentTypeId = 'quiz';
            break;
          case 'dynamicGroup':
            contentTypeId = 'dynamicgroup';
            break;
          case 'interstitialAd':
            return true; // Always show ads
          default:
            contentTypeId = reel.type;
        }
        
        return selectedContentTypes.includes(contentTypeId);
      });
      
      setDisplayedReels(filteredReels);
    }
  }, [reels, selectedContentTypes, isCompetitionFilterEnabled]);
  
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
      const newActiveItem = viewableItems[0];
      setActiveReelItem(newActiveItem);
      
      // Check if the newly visible item is a quiz post and reset the timer
      if (newActiveItem?.item?.type === 'quiz') {
        // Reset quiz state when a quiz post becomes visible
        setCurrentQuizIndex(0);
        setQuizAnswers({});
        setQuizComplete(false);
        setShowAdScreen(false);
        setQuestionTimer(15); // Reset timer to full 15 seconds
        console.log('[HomeScreen] Quiz post visible, timer reset to 15 seconds');
      }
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
    console.log(`You clicked an ad by ${item.advertiser}`);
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
    
    // If it's a quiz post, render the quiz card
    if (item.type === 'quiz') {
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
            onPress={() => handleShareButtonPress(item)}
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
          {/* Quiz Card */}
          <View style={styles.hotDebateContainer}>
            <View style={styles.modernQuizContainer}>
              {/* Quiz Badge Header */}
              <LinearGradient
                colors={['#4776E6', '#8E54E9']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.quizHeaderGradient}
              >
                <View style={styles.quizHeaderContent}>
                  <View style={styles.quizBadgeRow}>
                    <MaterialIcons name="quiz" size={18} color="#FFFFFF" />
                    <Text style={styles.modernQuizBadgeText}>QUIZ</Text>
                  </View>
                  <View style={styles.quizProgressContainer}>
                    <Text style={styles.quizProgressText}>
                      {currentQuizIndex + 1}/3
                    </Text>
                    <View style={styles.quizProgressBar}>
                      <View 
                        style={[
                          styles.quizProgressFill, 
                          { width: `${((currentQuizIndex + 1) / 3) * 100}%` }
                        ]} 
                      />
                    </View>
                  </View>
                  <View style={styles.quizPlayersBadge}>
                    <MaterialIcons name="people" size={14} color="#FFFFFF" />
                    <Text style={styles.quizPlayersText}>{formatCount(item.quizDetails?.participants || 12300)}</Text>
                  </View>
                </View>
              </LinearGradient>
              
              {!quizComplete && !showAdScreen ? (
                <>
                  {/* Current Question */}
                  {currentQuizIndex === 0 && (
                    <>
                      <View style={styles.modernImageContainer}>
                        <Image 
                          source={{ uri: currentQuizIndex === 0 
                            ? "https://images.pexels.com/photos/3120386/pexels-photo-3120386.jpeg"
                            : currentQuizIndex === 1 
                              ? "https://images.pexels.com/photos/39896/space-station-moon-landing-apollo-15-james-irwin-39896.jpeg"
                              : "https://images.pexels.com/photos/69903/pexels-photo-69903.jpeg"
                          }}
                          style={styles.modernQuizImage}
                          resizeMode="cover"
                        />
                        <LinearGradient
                          colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
                          style={styles.imageOverlayGradient}
                        >
                          {/* Question timer */}
                          <View style={styles.questionTimerContainer}>
                            <View style={styles.questionTimerBadge}>
                              <MaterialIcons name="timer" size={14} color="#FFFFFF" />
                              <Text style={styles.questionTimerText}>{questionTimer}s</Text>
                            </View>
                          </View>
                          
                          {/* Quiz closes timer */}
                          <View style={styles.quizClosesContainer}>
                            <Text style={styles.quizClosesLabel}>Closes in:</Text>
                            <Text style={styles.quizClosesTime}>{quizCloseTime}</Text>
                          </View>
                          
                          {/* Winning prize badge - NEW */}
                          <View style={styles.winningPrizeContainer}>
                            <View style={styles.winningPrizeBadge}>
                              <MaterialIcons name="monetization-on" size={16} color="#FFD700" />
                              <Text style={styles.winningPrizeText}>₹5,000 Prize</Text>
                            </View>
                          </View>
                          
                          <View style={styles.imageTimeBadge}>
                            <MaterialIcons name="access-time" size={12} color="#FFFFFF" />
                            <Text style={styles.imageTimeText}>2 days ago</Text>
                          </View>
                        </LinearGradient>
                      </View>
                      
                      <View style={styles.modernQuestionContainer}>
                        <Text style={styles.modernQuestionText}>
                          Which country hosted the 2016 Summer Olympics?
                        </Text>
                      </View>
                      
                      <View style={styles.modernOptionsContainer}>
                        {[
                          { id: 'A', text: 'China' },
                          { id: 'B', text: 'Brazil' },
                          { id: 'C', text: 'United Kingdom' },
                          { id: 'D', text: 'Russia' }
                        ].map((option, index) => (
                          <TouchableOpacity 
                            key={option.id}
                            style={styles.modernQuizOption}
                            onPress={() => handleQuizAnswer(item, option.id)}
                          >
                            <LinearGradient
                              colors={index === 0 ? ['#4568DC', '#B06AB3'] : 
                                    index === 1 ? ['#009FFF', '#0084FF'] : 
                                    index === 2 ? ['#FF416C', '#FF4B2B'] : 
                                    ['#834D9B', '#D04ED6']}
                              start={{x: 0, y: 0}}
                              end={{x: 1, y: 0}}
                              style={styles.modernOptionGradient}
                            >
                              <View style={styles.modernOptionContent}>
                                <View style={styles.modernOptionBadge}>
                                  <Text style={styles.modernOptionBadgeText}>{option.id}</Text>
                                </View>
                                <Text style={styles.modernOptionText}>{option.text}</Text>
                              </View>
                            </LinearGradient>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </>
                  )}
                  
                  {currentQuizIndex === 1 && (
                    <>
                      <View style={styles.modernImageContainer}>
                        <Image 
                          source={{ uri: currentQuizIndex === 0 
                            ? "https://images.pexels.com/photos/3120386/pexels-photo-3120386.jpeg"
                            : currentQuizIndex === 1 
                              ? "https://images.pexels.com/photos/39896/space-station-moon-landing-apollo-15-james-irwin-39896.jpeg"
                              : "https://images.pexels.com/photos/69903/pexels-photo-69903.jpeg"
                          }}
                          style={styles.modernQuizImage}
                          resizeMode="cover"
                        />
                        <LinearGradient
                          colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
                          style={styles.imageOverlayGradient}
                        >
                          {/* Question timer */}
                          <View style={styles.questionTimerContainer}>
                            <View style={styles.questionTimerBadge}>
                              <MaterialIcons name="timer" size={14} color="#FFFFFF" />
                              <Text style={styles.questionTimerText}>{questionTimer}s</Text>
                            </View>
                          </View>
                          
                          {/* Quiz closes timer */}
                          <View style={styles.quizClosesContainer}>
                            <Text style={styles.quizClosesLabel}>Closes in:</Text>
                            <Text style={styles.quizClosesTime}>{quizCloseTime}</Text>
                          </View>
                          
                          {/* Winning prize badge - NEW */}
                          <View style={styles.winningPrizeContainer}>
                            <View style={styles.winningPrizeBadge}>
                              <MaterialIcons name="monetization-on" size={16} color="#FFD700" />
                              <Text style={styles.winningPrizeText}>₹5,000 Prize</Text>
                            </View>
                          </View>
                          
                          <View style={styles.imageTimeBadge}>
                            <MaterialIcons name="access-time" size={12} color="#FFFFFF" />
                            <Text style={styles.imageTimeText}>2 days ago</Text>
                          </View>
                        </LinearGradient>
                      </View>
                      
                      <View style={styles.modernQuestionContainer}>
                        <Text style={styles.modernQuestionText}>
                          Which planet is known as the Red Planet?
                        </Text>
                      </View>
                      
                      <View style={styles.modernOptionsContainer}>
                        {[
                          { id: 'A', text: 'Venus' },
                          { id: 'B', text: 'Jupiter' },
                          { id: 'C', text: 'Mars' },
                          { id: 'D', text: 'Saturn' }
                        ].map((option, index) => (
                          <TouchableOpacity 
                            key={option.id}
                            style={styles.modernQuizOption}
                            onPress={() => handleQuizAnswer(item, option.id)}
                          >
                            <LinearGradient
                              colors={index === 0 ? ['#4568DC', '#B06AB3'] : 
                                    index === 1 ? ['#009FFF', '#0084FF'] : 
                                    index === 2 ? ['#FF416C', '#FF4B2B'] : 
                                    ['#834D9B', '#D04ED6']}
                              start={{x: 0, y: 0}}
                              end={{x: 1, y: 0}}
                              style={styles.modernOptionGradient}
                            >
                              <View style={styles.modernOptionContent}>
                                <View style={styles.modernOptionBadge}>
                                  <Text style={styles.modernOptionBadgeText}>{option.id}</Text>
                                </View>
                                <Text style={styles.modernOptionText}>{option.text}</Text>
                              </View>
                            </LinearGradient>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </>
                  )}
                  
                  {currentQuizIndex === 2 && (
                    <>
                      <View style={styles.modernImageContainer}>
                        <Image 
                          source={{ uri: currentQuizIndex === 0 
                            ? "https://images.pexels.com/photos/3120386/pexels-photo-3120386.jpeg"
                            : currentQuizIndex === 1 
                              ? "https://images.pexels.com/photos/39896/space-station-moon-landing-apollo-15-james-irwin-39896.jpeg"
                              : "https://images.pexels.com/photos/69903/pexels-photo-69903.jpeg"
                          }}
                          style={styles.modernQuizImage}
                          resizeMode="cover"
                        />
                        <LinearGradient
                          colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
                          style={styles.imageOverlayGradient}
                        >
                          {/* Question timer */}
                          <View style={styles.questionTimerContainer}>
                            <View style={styles.questionTimerBadge}>
                              <MaterialIcons name="timer" size={14} color="#FFFFFF" />
                              <Text style={styles.questionTimerText}>{questionTimer}s</Text>
                            </View>
                          </View>
                          
                          {/* Quiz closes timer */}
                          <View style={styles.quizClosesContainer}>
                            <Text style={styles.quizClosesLabel}>Closes in:</Text>
                            <Text style={styles.quizClosesTime}>{quizCloseTime}</Text>
                          </View>
                          
                          {/* Winning prize badge - NEW */}
                          <View style={styles.winningPrizeContainer}>
                            <View style={styles.winningPrizeBadge}>
                              <MaterialIcons name="monetization-on" size={16} color="#FFD700" />
                              <Text style={styles.winningPrizeText}>₹5,000 Prize</Text>
                            </View>
                          </View>
                          
                          <View style={styles.imageTimeBadge}>
                            <MaterialIcons name="access-time" size={12} color="#FFFFFF" />
                            <Text style={styles.imageTimeText}>2 days ago</Text>
                          </View>
                        </LinearGradient>
                      </View>
                      
                      <View style={styles.modernQuestionContainer}>
                        <Text style={styles.modernQuestionText}>
                          Who painted the Mona Lisa?
                        </Text>
                      </View>
                      
                      <View style={styles.modernOptionsContainer}>
                        {[
                          { id: 'A', text: 'Michelangelo' },
                          { id: 'B', text: 'Leonardo da Vinci' },
                          { id: 'C', text: 'Pablo Picasso' },
                          { id: 'D', text: 'Vincent van Gogh' }
                        ].map((option, index) => (
                          <TouchableOpacity 
                            key={option.id}
                            style={styles.modernQuizOption}
                            onPress={() => handleQuizAnswer(item, option.id)}
                          >
                            <LinearGradient
                              colors={index === 0 ? ['#4568DC', '#B06AB3'] : 
                                    index === 1 ? ['#009FFF', '#0084FF'] : 
                                    index === 2 ? ['#FF416C', '#FF4B2B'] : 
                                    ['#834D9B', '#D04ED6']}
                              start={{x: 0, y: 0}}
                              end={{x: 1, y: 0}}
                              style={styles.modernOptionGradient}
                            >
                              <View style={styles.modernOptionContent}>
                                <View style={styles.modernOptionBadge}>
                                  <Text style={styles.modernOptionBadgeText}>{option.id}</Text>
                                </View>
                                <Text style={styles.modernOptionText}>{option.text}</Text>
                              </View>
                            </LinearGradient>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </>
                  )}
                </>
              ) : showAdScreen ? (
                // Full Screen Ad with Continue Button
                <View style={styles.fullScreenAdContainer}>
                  <View style={styles.fullScreenAdHeader}>
                    <View style={styles.adBadge}>
                      <Text style={styles.adBadgeText}>AD</Text>
                    </View>
                  </View>
                  
                  <Image 
                    source={{ uri: adIndex === 0 
                      ? "https://images.pexels.com/photos/5797908/pexels-photo-5797908.jpeg"
                      : "https://images.pexels.com/photos/6956926/pexels-photo-6956926.jpeg"
                    }}
                    style={styles.fullScreenAdImage}
                    resizeMode="cover"
                  />
                  
                  <View style={styles.fullScreenAdContent}>
                    <Text style={styles.fullScreenAdTitle}>
                      {adIndex === 0 ? 'Premium Membership Offer!' : 'Stream Exclusive Content!'}
                    </Text>
                    <Text style={styles.fullScreenAdDescription}>
                      {adIndex === 0 
                        ? 'Get 50% off annual subscription. Limited time offer.' 
                        : 'Watch thousands of movies and shows. Start your free trial today.'}
                    </Text>
                    
                    <View style={styles.fullScreenAdActions}>
                      <TouchableOpacity style={styles.fullScreenAdCTA}>
                        <LinearGradient
                          colors={adIndex === 0 ? ['#FF9800', '#F57C00'] : ['#2196F3', '#1976D2']}
                          start={{x: 0, y: 0}}
                          end={{x: 1, y: 0}}
                          style={styles.fullScreenAdCTAGradient}
                        >
                          <Text style={styles.fullScreenAdCTAText}>
                            {adIndex === 0 ? 'Get Premium' : 'Start Free Trial'}
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        style={styles.continueButton}
                        onPress={handleContinueFromAd}
                      >
                        <Text style={styles.continueButtonText}>Continue to next question</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ) : (
                // Enhanced Results Screen
                <View style={styles.resultsContainer}>
                  {isAllCorrect() ? (
                    // Winner View - Enhanced for big tech look
                    <View style={styles.winnerContainer}>
                      <LottieView
                        source={require('../assets/animations/confetti.json')}
                        autoPlay
                        loop
                        style={styles.confettiAnimation}
                      />
                      
                      <ScrollView contentContainerStyle={styles.scrollContentContainer}>
                        <View style={styles.resultContentCard}>
                          <View style={styles.trophyCircle}>
                            <MaterialIcons name="emoji-events" size={60} color="#FFD700" />
                          </View>
                          
                          <Text style={styles.winnerHeadline}>Congratulations!</Text>
                          <Text style={styles.winnerSubheadline}>You answered all 3 questions correctly!</Text>
                          
                          <View style={styles.perfectScoreContainer}>
                            <Text style={styles.perfectScoreText}>Perfect Score</Text>
                            <Text style={styles.perfectScoreValue}>3/3</Text>
                          </View>
                        </View>
                      </ScrollView>
                    </View>
                  ) : (
                    // Better Luck Next Time View - Enhanced with tech giant design
                    <View style={styles.betterLuckContainer}>
                      <ScrollView contentContainerStyle={styles.scrollContentContainer}>
                        <View style={styles.resultContentCard}>
                          <View style={styles.loseIconContainer}>
                            <MaterialIcons name="sentiment-dissatisfied" size={50} color="#607D8B" />
                          </View>
                          
                          <Text style={styles.betterLuckHeadline}>Better Luck Next Time</Text>
                          <Text style={styles.betterLuckSubheadline}>
                            You got {3 - getMissedCount()}/3 correct
                          </Text>
                          
                          <View style={styles.resultsSummaryList}>
                            {Object.keys(quizAnswers).map((questionIndex) => (
                              renderEnhancedAnswerSummary(parseInt(questionIndex))
                            ))}
                          </View>
                        </View>
                      </ScrollView>
                    </View>
                  )}
                  
                  {/* GUARANTEED VISIBLE TRY AGAIN BUTTON */}
                  <View style={styles.alwaysVisibleButtonContainer}>
                    <TouchableOpacity 
                      style={styles.alwaysVisibleButton}
                      onPress={restartQuiz}
                    >
                      <LinearGradient
                        colors={['#F44336', '#D32F2F']}
                        start={{x: 0, y: 0}}
                        end={{x: 1, y: 0}}
                        style={styles.alwaysVisibleButtonGradient}
                      >
                        <MaterialIcons name="replay" size={24} color="#FFFFFF" />
                        <Text style={styles.alwaysVisibleButtonText}>TRY AGAIN</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </View>
          
          {renderRightSidebar(item)}
        </View>
      );
    }
    
    // If it's a dynamic group card, render the custom group card
    if (item.type === 'dynamicGroup') {
      const formatCountdown = () => {
        const { hours, minutes } = item.groupDetails.closesIn;
        return `${hours}h ${minutes}m`;
      };
      
      const renderRightSidebar = (item: any) => (
        <View style={styles.sidebar}>
          <View style={styles.sidebarTop}>
            <TouchableOpacity style={styles.iconButton}>
              <Image
                source={item.user?.profilePic ? { uri: item.user.profilePic } : require('../assets/icons/profile.png')}
                style={styles.profileImage}
                defaultSource={require('../assets/icons/profile.png')}
              />
              {item.user?.isVerified && (
                <View style={styles.verifiedBadge}>
                  <Image
                    source={require('../assets/icons/verified.png')}
                    style={styles.verifiedIcon}
                  />
                </View>
              )}
            </TouchableOpacity>
          </View>
          
          {/* Add boost button above the like button */}
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => handlePostBoostPress(item)}
          >
            <BoostIcon size={24} color="white" />
            <Text style={styles.iconText}>Boost</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconButton}>
            <Image source={heartIcon} style={styles.icon} />
            <Text style={styles.iconText}>{formatCount(item.likes)}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => handleCommentsPress(item)}
          >
            <Image source={chatIcon} style={styles.icon} />
            <Text style={styles.iconText}>{formatCount(item.comments)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => handleShareButtonPress(item)}
          >
            <Image source={sendIcon} style={styles.icon} />
            <Text style={styles.iconText}>{formatCount(item.shares)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.iconButton}>
            <Image source={moreIcon} style={styles.icon} />
          </TouchableOpacity>

          {item.music && (
            <TouchableOpacity style={styles.musicButton}>
              <MusicIcon size={24} color="white" />
            </TouchableOpacity>
          )}
          
          {/* Add a small gap at the bottom for aesthetics */}
          <View style={{height: 10}} />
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
        onShare={handleShareButtonPress} // Use the double tap handler
      />
    );
  };
  
  const renderHeader = () => {
    return (
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <View style={styles.headerLeftSection}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleFeedCustomizationPress}
          >
            <FilterIcon size={29} color="white" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => {
              setActiveTab('following');
              navigation.navigate('ShortVideoScreen');
            }}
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
  
  // Add these handler functions before the renderItem function
  
  // Update handleQuizAnswer to safely check for multiQuestions existence
  const handleQuizAnswer = (item: any, optionId: string) => {
    // Store the answer
    setQuizAnswers(prev => ({
      ...prev,
      [currentQuizIndex]: optionId
    }));
    
    // If there are more questions, show ad first then next question
    if (currentQuizIndex < 2) {
      setShowAdScreen(true);
      setAdIndex(currentQuizIndex);
    } else {
      // Quiz is complete, show results
      setQuizComplete(true);
    }
  };
  
  const handleShareQuiz = (item: any) => {
    // Reuse the existing share function
    handleShare(item);
  };
  
  const handleSeeResults = (item: any) => {
    console.log(`Showing results for quiz ${item.id}`);
    // In a real app, this would navigate to a results screen or show a modal
    // with statistics about how others answered
  };
  
  // Add helper functions for the quiz result view
  const isAllCorrect = () => {
    const correctAnswers = {
      0: 'B', // Brazil
      1: 'C', // Mars
      2: 'B'  // Leonardo da Vinci
    };
    
    return Object.keys(quizAnswers).every(qIndex => 
      quizAnswers[qIndex] === correctAnswers[qIndex]
    );
  };
  
  const getMissedCount = () => {
    const correctAnswers = {
      0: 'B', // Brazil
      1: 'C', // Mars
      2: 'B'  // Leonardo da Vinci
    };
    
    return Object.keys(quizAnswers).filter(qIndex => 
      quizAnswers[qIndex] !== correctAnswers[qIndex]
    ).length;
  };
  
  const renderAnswerSummary = (questionIndex) => {
    const questions = [
      "Which country hosted the 2016 Summer Olympics?",
      "Which planet is known as the Red Planet?",
      "Who painted the Mona Lisa?"
    ];
    
    const correctAnswers = {
      0: 'B', // Brazil
      1: 'C', // Mars
      2: 'B'  // Leonardo da Vinci
    };
    
    const correctTexts = {
      0: 'Brazil',
      1: 'Mars',
      2: 'Leonardo da Vinci'
    };
    
    const userAnswer = quizAnswers[questionIndex];
    const isCorrect = userAnswer === correctAnswers[questionIndex];
    
    return (
      <View style={styles.answerSummaryItem}>
        <View style={styles.answerQuestionContainer}>
          <Text style={styles.answerQuestionNumber}>Q{questionIndex + 1}</Text>
          <Text style={styles.answerQuestionText} numberOfLines={1}>
            {questions[questionIndex]}
          </Text>
        </View>
        
        <View style={[
          styles.answerResultContainer,
          {backgroundColor: isCorrect ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)'}
        ]}>
          <MaterialIcons 
            name={isCorrect ? "check-circle" : "cancel"} 
            size={16} 
            color={isCorrect ? "#4CAF50" : "#F44336"} 
          />
          <Text style={[
            styles.answerResultText,
            {color: isCorrect ? "#4CAF50" : "#F44336"}
          ]}>
            {isCorrect ? 'Correct' : `Incorrect (Correct: ${correctTexts[questionIndex]})`}
          </Text>
        </View>
      </View>
    );
  };
  
  // Add enhanced answer summary renderer for the improved results screen
  const renderEnhancedAnswerSummary = (questionIndex) => {
    const questions = [
      "Which country hosted the 2016 Summer Olympics?",
      "Which planet is known as the Red Planet?",
      "Who painted the Mona Lisa?"
    ];
    
    const correctAnswers = {
      0: 'B', // Brazil
      1: 'C', // Mars
      2: 'B'  // Leonardo da Vinci
    };
    
    const correctTexts = {
      0: 'Brazil',
      1: 'Mars',
      2: 'Leonardo da Vinci'
    };
    
    const userAnswer = quizAnswers[questionIndex];
    const isCorrect = userAnswer === correctAnswers[questionIndex];
    
    return (
      <View key={questionIndex} style={styles.enhancedAnswerItem}>
        <LinearGradient
          colors={isCorrect ? ['rgba(76, 175, 80, 0.1)', 'rgba(76, 175, 80, 0.05)'] : ['rgba(244, 67, 54, 0.1)', 'rgba(244, 67, 54, 0.05)']}
          style={styles.enhancedAnswerGradient}
        >
          <View style={styles.enhancedAnswerNumberContainer}>
            <View style={[
              styles.enhancedAnswerNumber,
              {backgroundColor: isCorrect ? '#4CAF50' : '#F44336'}
            ]}>
              <Text style={styles.enhancedAnswerNumberText}>{questionIndex + 1}</Text>
            </View>
          </View>
          
          <View style={styles.enhancedAnswerContent}>
            <Text style={styles.enhancedAnswerQuestion} numberOfLines={1}>
              {questions[questionIndex]}
            </Text>
            
            <View style={styles.enhancedAnswerResult}>
              <MaterialIcons 
                name={isCorrect ? "check-circle" : "cancel"} 
                size={16} 
                color={isCorrect ? "#4CAF50" : "#F44336"} 
              />
              <Text style={[
                styles.enhancedAnswerResultText,
                {color: isCorrect ? "#4CAF50" : "#F44336"}
              ]}>
                {userAnswer} - {isCorrect ? correctTexts[questionIndex] : `Correct: ${correctTexts[questionIndex]}`}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  };
  
  // Add a function to handle continuing past the ad
  const handleContinueFromAd = () => {
    setShowAdScreen(false);
    setCurrentQuizIndex(currentQuizIndex + 1);
    setQuestionTimer(15); // Reset timer for next question
  };
  
  // Reset timer when starting a new quiz
  const restartQuiz = () => {
    setCurrentQuizIndex(0);
    setQuizAnswers({});
    setQuizComplete(false);
    setShowAdScreen(false);
    setQuestionTimer(15);
  };
  
  // Add useEffect for the question timer
  useEffect(() => {
    if (!quizComplete && !showAdScreen && questionTimer > 0) {
      const timer = setTimeout(() => {
        setQuestionTimer(prev => prev - 1);
      }, 1000);

      return () => clearTimeout(timer);
    } else if (questionTimer === 0 && !showAdScreen && !quizComplete) {
      // Auto-select first option when time runs out
      handleQuizAnswer(SAMPLE_REELS.find(item => item.type === 'quiz'), 'A');
    }
  }, [questionTimer, showAdScreen, quizComplete]);
  
  const handleFeedCustomizationPress = () => {
    console.log('[HomeScreen] Opening side navigation');
    navigation.navigate('SideNavigationScreen');
  };

  const handlePostBoostPress = (item) => {
    console.log('[HomeScreen] Opening post boost');
    setCurrentPost(item);
    setShowPostBoost(true);
  };

  const handleApplyFilters = (contentTypes: string[], filters: string[]) => {
    setSelectedContentTypes(contentTypes);
    setSelectedFilters(filters);
    
    // Check if competition filter is enabled
    const isCompetitionEnabled = filters.includes('competition');
    setIsCompetitionFilterEnabled(isCompetitionEnabled);
    
    // Apply filters to the feed
    console.log(`[HomeScreen] Applying filters: ${contentTypes.join(', ')}, ${filters.join(', ')}`);
    
    // If shuffle filter is selected, shuffle the reels
    if (filters.includes('shuffle')) {
      shuffleReels();
    }
  };

  // Function to shuffle reels
  const shuffleReels = () => {
    const reelsCopy = [...SAMPLE_REELS];
    for (let i = reelsCopy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [reelsCopy[i], reelsCopy[j]] = [reelsCopy[j], reelsCopy[i]];
    }
    setReels(reelsCopy);
  };

  const handleBoostPost = (amount: number, ownershipType?: string) => {
    if (!currentPost) return;
    
    console.log(`[HomeScreen] Boosting post ${currentPost.id} with ${amount} coins`);
    
    if (ownershipType) {
      switch (ownershipType) {
        case 'repost':
          console.log(`[HomeScreen] Reposting post ${currentPost.id} - User will get 50% of earnings`);
          // Here you would implement the logic to repost and share earnings
          Toast.show({
            type: 'success',
            text1: 'Post Reposted',
            text2: 'You will receive 50% of this post\'s earnings',
            visibilityTime: 3000,
            autoHide: true,
            topOffset: 60,
          });
          break;
          
        case 'purchase':
          console.log(`[HomeScreen] Purchasing post ${currentPost.id} - User will get 100% of earnings`);
          // Here you would implement the logic to purchase the post
          Toast.show({
            type: 'success',
            text1: 'Post Purchased',
            text2: 'You now own this post and will receive 100% of its earnings',
            visibilityTime: 3000,
            autoHide: true,
            topOffset: 60,
          });
          break;
          
        case 'co-own':
          console.log(`[HomeScreen] Co-owning post ${currentPost.id} - Earnings will be distributed among owners`);
          // Here you would implement the logic for co-ownership
          Toast.show({
            type: 'success',
            text1: 'Co-ownership Successful',
            text2: 'You now co-own this post. Earnings will be distributed among all owners',
            visibilityTime: 3000,
            autoHide: true,
            topOffset: 60,
          });
          break;
          
        default:
          // Regular boost
          console.log(`[HomeScreen] Regular boost for post ${currentPost.id}`);
          Toast.show({
            type: 'success',
            text1: 'Post Boosted',
            text2: `Your post will reach approximately ${amount * 10} more viewers`,
            visibilityTime: 3000,
            autoHide: true,
            topOffset: 60,
          });
      }
    } else {
      // Regular boost (backward compatibility)
      Toast.show({
        type: 'success',
        text1: 'Post Boosted',
        text2: `Your post will reach approximately ${amount * 10} more viewers`,
        visibilityTime: 3000,
        autoHide: true,
        topOffset: 60,
      });
    }
  };
  
  // Add double tap detection for share button
  const lastTapRef = useRef(0);
  const handleShareButtonPress = (item) => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      // Double tap detected
      console.log('[HomeScreen] Double tap on share button detected');
      handlePostBoostPress(item);
    } else {
      // Single tap - normal share action
      handleShare(item);
    }
    
    lastTapRef.current = now;
  };

  // Update the renderRightSidebar function to use the new double tap handler
  const renderRightSidebar = (item: any) => (
    <View style={styles.sidebar}>
      <View style={styles.sidebarTop}>
        <TouchableOpacity style={styles.iconButton}>
          <Image
            source={item.user?.profilePic ? { uri: item.user.profilePic } : require('../assets/icons/profile.png')}
            style={styles.profileImage}
            defaultSource={require('../assets/icons/profile.png')}
          />
          {item.user?.isVerified && (
            <View style={styles.verifiedBadge}>
              <Image
                source={require('../assets/icons/verified.png')}
                style={styles.verifiedIcon}
              />
            </View>
          )}
        </TouchableOpacity>
      </View>
          
      {/* Add boost button above the like button */}
      <TouchableOpacity 
        style={styles.iconButton}
        onPress={() => handlePostBoostPress(item)}
      >
        <BoostIcon size={24} color="white" />
        <Text style={styles.iconText}>Boost</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.iconButton}>
        <Image source={heartIcon} style={styles.icon} />
        <Text style={styles.iconText}>{formatCount(item.likes)}</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.iconButton}
        onPress={() => handleCommentsPress(item)}
      >
        <Image source={chatIcon} style={styles.icon} />
        <Text style={styles.iconText}>{formatCount(item.comments)}</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.iconButton}
        onPress={() => handleShareButtonPress(item)}
      >
        <Image source={sendIcon} style={styles.icon} />
        <Text style={styles.iconText}>{formatCount(item.shares)}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.iconButton}>
        <Image source={moreIcon} style={styles.icon} />
      </TouchableOpacity>

      {item.music && (
        <TouchableOpacity style={styles.musicButton}>
          <MusicIcon size={24} color="white" />
        </TouchableOpacity>
      )}
      
      {/* Add a small gap at the bottom for aesthetics */}
      <View style={{height: 10}} />
    </View>
  );
  
  return (
    <View style={styles.container}>
      {renderHeader()}
      
      <FlatList
        data={displayedReels.length > 0 ? displayedReels : reels}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.id}-${index}`}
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
      
      {/* Add FeedCustomizationSheet */}
      <FeedCustomizationSheet
        visible={showFeedCustomization}
        onClose={() => setShowFeedCustomization(false)}
        onApplyFilters={handleApplyFilters}
      />
      
      {/* Add PostBoostModal */}
      <PostBoostModal
        visible={showPostBoost}
        onClose={() => setShowPostBoost(false)}
        onBoost={handleBoostPost}
        postOwner={currentPost?.user?.username || 'Unknown Creator'}
        postImage={currentPost?.imageUri || currentPost?.videoUri}
      />
    </View>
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
  headerLeftSection: {
    width: 40,
    alignItems: 'flex-start',
  },
  tabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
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
  videoChatButton: {
    marginLeft: 8,
  },
  videoChatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: '#FF5A5F',
    borderRadius: 16,
  },
  videoChatText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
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
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  adCardDescription: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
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
  quizBadgeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 10,
  },
  quizBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF9800',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  quizBadgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 5,
  },
  quizPlayerCount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  quizOptionsContainer: {
    marginVertical: 10,
    backgroundColor: '#000E35',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#2C5EF2',
    marginHorizontal: 12,
  },
  quizOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  quizOption: {
    flex: 0.48,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 25,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  quizOptionLabel: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  quizOptionLabelText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  quizOptionText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  quizQuestionContainer: {
    padding: 14,
    borderRadius: 12,
    marginHorizontal: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#3470FF',
    shadowColor: '#2C5EF2',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.5,
    shadowRadius: 3.84,
    elevation: 6,
  },
  quizQuestionText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 24,
  },
  modernQuizContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
    minHeight: 480,
    maxHeight: Dimensions.get('window').height - 120, // Account for top and bottom navigation
  },
  quizHeaderGradient: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  quizHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quizBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modernQuizBadgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 6,
  },
  quizProgressContainer: {
    flex: 1,
    marginHorizontal: 10,
    justifyContent: 'center',
  },
  quizProgressText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  quizProgressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  quizProgressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  quizResultsContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    minHeight: 400, // Ensure results container has similar size to questions view
  },
  quizResultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  quizResultsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 10,
  },
  quizResultsList: {
    marginBottom: 16,
  },
  quizResultItem: {
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    padding: 12,
  },
  quizResultQuestion: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  quizResultQuestionNumber: {
    fontWeight: 'bold',
    color: '#212121',
    marginRight: 6,
  },
  quizResultQuestionText: {
    color: '#212121',
    flex: 1,
  },
  quizResultAnswer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  quizResultAnswerText: {
    marginLeft: 8,
    fontWeight: 'bold',
  },
  quizScoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: 16,
  },
  quizScoreLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  quizScoreValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4568DC',
  },
  retryQuizButton: {
    width: '100%',
    height: 48,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  retryQuizButtonGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryQuizButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
  quizPlayersBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  quizPlayersText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  modernImageContainer: {
    width: '100%',
    height: 180, // Fixed height for all images
    position: 'relative',
  },
  modernQuizImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlayGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 12,
  },
  imageTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageTimeText: {
    fontSize: 11,
    color: '#FFFFFF',
    marginLeft: 4,
  },
  modernQuestionContainer: {
    padding: 16,
    backgroundColor: '#F8F9FA',
    height: 80, // Fixed height for all questions
  },
  modernQuestionText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    lineHeight: 24,
  },
  modernOptionsContainer: {
    padding: 12,
    backgroundColor: '#F8F9FA',
    minHeight: 180, // Fixed height for options section
  },
  modernQuizOption: {
    marginBottom: 10,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  modernOptionGradient: {
    width: '100%',
    padding: 0,
  },
  modernOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  modernOptionBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modernOptionBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  modernOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  quizResultsScroll: {
    maxHeight: 240,
  },
  adContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    padding: 10,
    marginBottom: 10,
  },
  adBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    zIndex: 10,
  },
  adBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  adContent: {
    padding: 10,
  },
  adTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  adDescription: {
    fontSize: 14,
    color: '#616161',
    marginBottom: 10,
  },
  adButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  adButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  winnerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingBottom: 80, // Add padding to prevent overlap with navigation
  },
  confettiAnimation: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  trophyContainer: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderRadius: 50,
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  winnerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 8,
  },
  winnerSubtitle: {
    fontSize: 16,
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 16,
  },
  winnerInfoContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    width: '100%',
    marginBottom: 16,
  },
  winnerInfoText: {
    fontSize: 14,
    color: '#212121',
    textAlign: 'center',
    marginBottom: 8,
  },
  winnerPrizeText: {
    fontSize: 14,
    color: '#FF9800',
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 12,
  },
  countdownContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  countdownLabel: {
    fontSize: 14,
    color: '#616161',
    marginRight: 8,
  },
  countdownTime: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  shareResultButton: {
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 8,
  },
  shareResultButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  shareResultButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
  betterLuckContainer: {
    alignItems: 'center',
    justifyContent: 'flex-start', // Align from top
    width: '100%',
    paddingTop: 20,
    paddingBottom: 100, // Extra space at bottom
    height: '100%',
  },
  betterLuckTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#607D8B',
    marginTop: 16,
    marginBottom: 8,
  },
  betterLuckSubtitle: {
    fontSize: 16,
    color: '#9E9E9E',
    marginBottom: 16,
  },
  resultsSummaryContainer: {
    width: '100%',
    marginBottom: 16,
  },
  answerSummaryItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  answerQuestionContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  answerQuestionNumber: {
    width: 24,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212121',
  },
  answerQuestionText: {
    flex: 1,
    fontSize: 14,
    color: '#212121',
  },
  answerResultContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  answerResultText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  viewOtherQuizzesButton: {
    marginTop: 12,
  },
  viewOtherQuizzesText: {
    color: '#2196F3',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  fullScreenAdContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    minHeight: 460,
    maxHeight: Dimensions.get('window').height - 120, // Prevent overlap
    overflow: 'hidden',
  },
  fullScreenAdHeader: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 10,
    padding: 10,
  },
  fullScreenAdImage: {
    width: '100%',
    height: 240,
  },
  fullScreenAdContent: {
    padding: 16,
  },
  fullScreenAdTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  fullScreenAdDescription: {
    fontSize: 16,
    color: '#757575',
    marginBottom: 16,
    lineHeight: 22,
  },
  fullScreenAdActions: {
    marginTop: 16,
  },
  fullScreenAdCTA: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
  },
  fullScreenAdCTAGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  fullScreenAdCTAText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  continueButton: {
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BDBDBD',
    backgroundColor: '#FAFAFA',
  },
  continueButtonText: {
    color: '#616161',
    fontWeight: '500',
    fontSize: 14,
  },
  resultsContainer: {
    width: '100%',
    backgroundColor: '#F5F5F5',
    height: Dimensions.get('window').height - 180, // Fixed height to prevent overflow
    borderRadius: 16,
    overflow: 'hidden',
  },
  resultContentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    margin: 0, // Reduce margin for more width
    marginTop: 12,
    width: Dimensions.get('window').width - 24, // Make it almost full width
    alignSelf: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    maxHeight: Dimensions.get('window').height - 240, // More room for the buttons
  },
  trophyCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  winnerHeadline: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 8,
  },
  winnerSubheadline: {
    fontSize: 16,
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 16,
  },
  perfectScoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  perfectScoreText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  perfectScoreValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  winnerInfoPanel: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  winnerInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  winnerInfoText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#424242',
  },
  highlightText: {
    fontWeight: 'bold',
    color: '#212121',
  },
  winnerActionButtons: {
    marginTop: 24,
    width: '100%',
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionButton: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16, // More space between buttons
    width: '100%', // Full width button
    alignSelf: 'center',
  },
  primaryActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
    textAlign: 'center',
  },
  secondaryActionButton: {
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%', // Full width button
    marginBottom: 20, // Extra space at bottom
  },
  secondaryActionText: {
    color: '#2196F3',
    fontWeight: '500',
    fontSize: 16,
    textAlign: 'center',
  },
  loseIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(96, 125, 139, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  betterLuckHeadline: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#607D8B',
    textAlign: 'center',
    marginBottom: 8,
  },
  betterLuckSubheadline: {
    fontSize: 16,
    color: '#9E9E9E',
    textAlign: 'center',
    marginBottom: 16,
  },
  resultsSummaryList: {
    marginBottom: 16,
  },
  enhancedAnswerItem: {
    marginBottom: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  enhancedAnswerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    padding: 2,
  },
  enhancedAnswerNumberContainer: {
    padding: 8,
  },
  enhancedAnswerNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  enhancedAnswerNumberText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  enhancedAnswerContent: {
    flex: 1,
    padding: 8,
  },
  enhancedAnswerQuestion: {
    fontSize: 14,
    fontWeight: '500',
    color: '#212121',
    marginBottom: 4,
  },
  enhancedAnswerResult: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  enhancedAnswerResultText: {
    fontSize: 13,
    marginLeft: 6,
  },
  betterLuckActionButtons: {
    marginTop: 24,
    width: '100%',
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContentContainer: {
    flexGrow: 1,
    paddingBottom: 100, // Extra padding at the bottom
    width: '100%',
  },
  questionTimerContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
  },
  questionTimerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(244, 67, 54, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  questionTimerText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 4,
  },
  quizClosesContainer: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  quizClosesLabel: {
    color: '#FFFFFF',
    fontSize: 12,
    marginRight: 4,
  },
  quizClosesTime: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  tryAgainButton: {
    width: '100%',
    height: 48,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  tryAgainButtonGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tryAgainButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
  exploreQuizzesButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2196F3',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  exploreQuizzesText: {
    color: '#2196F3',
    fontWeight: '500',
    fontSize: 16,
  },
  forceVisibleTryAgainButton: {
    position: 'absolute',
    bottom: 120,
    left: '10%',
    right: '10%',
    width: '80%',
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    zIndex: 1000,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  forceVisibleTryAgainGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  forceVisibleTryAgainText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
    marginLeft: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  bigTryAgainContainer: {
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
  },
  bigTryAgainButton: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  bigTryAgainGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigTryAgainText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
    marginLeft: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  winningPrizeContainer: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    zIndex: 10,
  },
  winningPrizeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  winningPrizeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 6,
  },
  resultsMainContainer: {
    width: '100%',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  winnerContainerNew: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    padding: 16,
  },
  betterLuckContainerNew: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    padding: 16,
  },
  standaloneButtonContainer: {
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 20,
    zIndex: 100,
  },
  standaloneTryAgainButton: {
    width: '100%',
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  standaloneTryAgainGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  standaloneTryAgainText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 20,
    marginLeft: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  alwaysVisibleButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
  },
  alwaysVisibleButton: {
    width: '80%',
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.5,
    shadowRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  alwaysVisibleButtonGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alwaysVisibleButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
    marginLeft: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: {width: 0, height: 1},
    textShadowRadius: 2,
  },
  sidebar: {
    position: 'absolute',
    bottom: 127, // Increased from 120 to 127 to match the 7px card extension
    right: 16,
    alignItems: 'center',
    zIndex: 100,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 16,
    padding: 8,
  },
  sidebarTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconButton: {
    alignItems: 'center',
    marginVertical: 10,
  },
  profileImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  verifiedBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'black',
  },
  verifiedIcon: {
    width: 10,
    height: 10,
    tintColor: 'black',
  },
  icon: {
    width: 24,
    height: 24,
    tintColor: 'white',
    marginRight: 5,
  },
  iconText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  musicButton: {
    marginLeft: 10,
  },
  musicIcon: {
    width: 24,
    height: 24,
    tintColor: 'white',
  },
});

export default HomeScreen;