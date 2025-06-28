import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  FlatList,
  StatusBar,
  Dimensions,
  Animated,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Get window dimensions for responsive layout
const { width } = Dimensions.get('window');
const STATUS_BAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0;

// Define types
interface Status {
  id: string;
  type: 'image' | 'video' | 'text';
  content: string;
  backgroundColor?: string;
  thumbnail?: string;
  timestamp: string;
}

interface User {
  id: string;
  name: string;
  username: string;
  avatar: string;
  lastUpdated: string;
  viewed: boolean;
  hasMultiple: boolean;
  highlight: boolean;
  statuses: Status[];
  isFollowing?: boolean;
  mutualFriends?: number;
  lastSeen?: string;
  viewCount?: number;
  likeCount?: number;
}

// Add more users with multiple statuses
const ADDITIONAL_USERS: User[] = [
  {
    id: 'user_8',
    name: 'Rahul Dravid',
    username: '@rahuldravid',
    avatar: 'https://randomuser.me/api/portraits/men/72.jpg',
    lastUpdated: '10m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: true,
    lastSeen: 'Active now',
    statuses: [
      {
        id: 'status_8_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=500&h=800&fit=crop',
        timestamp: '10 minutes ago'
      },
      {
        id: 'status_8_2',
        type: 'text',
        content: 'Cricket is not just a game, it\'s a way of life! 🏏',
        backgroundColor: '#3498db',
        timestamp: '25 minutes ago'
      },
      {
        id: 'status_8_3',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=500&h=800&fit=crop',
        timestamp: '40 minutes ago'
      }
    ],
    viewCount: 67500,
    likeCount: 32800
  },
  {
    id: 'user_9',
    name: 'Aishwarya Rai',
    username: '@aishwaryarai',
    avatar: 'https://randomuser.me/api/portraits/women/57.jpg',
    lastUpdated: '20m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: true,
    lastSeen: '5m ago',
    statuses: [
      {
        id: 'status_9_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1604514628550-27bcce812c63?w=500&h=800&fit=crop',
        timestamp: '20 minutes ago'
      },
      {
        id: 'status_9_2',
        type: 'video',
        content: 'https://example.com/video4.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&h=800&fit=crop',
        timestamp: '35 minutes ago'
      },
      {
        id: 'status_9_3',
        type: 'text',
        content: 'Beauty lies in the eyes of the beholder ✨',
        backgroundColor: '#e74c3c',
        timestamp: '50 minutes ago'
      },
      {
        id: 'status_9_4',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?w=500&h=800&fit=crop',
        timestamp: '1 hour ago'
      }
    ],
    viewCount: 89200,
    likeCount: 45600
  },
  {
    id: 'user_10',
    name: 'Amitabh Bachchan',
    username: '@amitabhb',
    avatar: 'https://randomuser.me/api/portraits/men/28.jpg',
    lastUpdated: '30m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 8,
    lastSeen: '15m ago',
    statuses: [
      {
        id: 'status_10_1',
        type: 'text',
        content: 'Age is just a number. Attitude is everything! 💪',
        backgroundColor: '#9b59b6',
        timestamp: '30 minutes ago'
      },
      {
        id: 'status_10_2',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=500&h=800&fit=crop',
        timestamp: '45 minutes ago'
      },
      {
        id: 'status_10_3',
        type: 'text',
        content: 'Grateful for another day of life and opportunities 🙏',
        backgroundColor: '#2c3e50',
        timestamp: '1 hour ago'
      }
    ],
    viewCount: 125000,
    likeCount: 78400
  }
];

// Update the USERS_WITH_STATUS array to include additional users
const USERS_WITH_STATUS: User[] = [
  {
    id: 'user_1',
    name: 'Sarah Johnson',
    username: '@sarah_j',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    lastUpdated: '15m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: true,
    lastSeen: 'Active now',
    statuses: [
      {
        id: 'status_1_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=500&h=800&fit=crop',
        timestamp: '15 minutes ago'
      },
      {
        id: 'status_1_2',
        type: 'text',
        content: 'Having an amazing time at the beach! 🏖️',
        backgroundColor: '#FF416C',
        timestamp: '30 minutes ago'
      },
      {
        id: 'status_1_3',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&h=800&fit=crop',
        timestamp: '45 minutes ago'
      }
    ],
    viewCount: 8700,
    likeCount: 3200
  },
  {
    id: 'user_2',
    name: 'Mike Chen',
    username: '@mikechen',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    lastUpdated: '45m',
    viewed: true,
    hasMultiple: false,
    highlight: false,
    isFollowing: true,
    lastSeen: '20m ago',
    statuses: [
      {
        id: 'status_2_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500&h=800&fit=crop',
        timestamp: '45 minutes ago'
      }
    ]
  },
  {
    id: 'user_3',
    name: 'Emma Taylor',
    username: '@emma_t',
    avatar: 'https://randomuser.me/api/portraits/women/42.jpg',
    lastUpdated: '1h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: true,
    lastSeen: 'Active now',
    statuses: [
      {
        id: 'status_3_1',
        type: 'video',
        content: 'https://example.com/video.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&h=800&fit=crop',
        timestamp: '1 hour ago'
      },
      {
        id: 'status_3_2',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&h=800&fit=crop',
        timestamp: '2 hours ago'
      }
    ]
  },
  {
    id: 'user_4',
    name: 'James Wilson',
    username: '@jwilson',
    avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
    lastUpdated: '3h',
    viewed: true,
    hasMultiple: false,
    highlight: false,
    isFollowing: false,
    mutualFriends: 5,
    lastSeen: '1h ago',
    statuses: [
      {
        id: 'status_4_1',
        type: 'text',
        content: 'Just finished my first marathon! 🏃‍♂️ #achievement #fitness',
        backgroundColor: '#0083B0',
        timestamp: '3 hours ago'
      }
    ]
  },
  {
    id: 'user_5',
    name: 'Olivia Garcia',
    username: '@olivia_g',
    avatar: 'https://randomuser.me/api/portraits/women/89.jpg',
    lastUpdated: '5h',
    viewed: false,
    hasMultiple: true,
    highlight: false,
    isFollowing: false,
    mutualFriends: 12,
    lastSeen: '30m ago',
    statuses: [
      {
        id: 'status_5_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1513732822839-24f03a92f633?w=500&h=800&fit=crop',
        timestamp: '5 hours ago'
      },
      {
        id: 'status_5_2',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=500&h=800&fit=crop',
        timestamp: '6 hours ago'
      }
    ]
  },
  {
    id: 'user_6',
    name: 'Daniel Brown',
    username: '@dan_brown',
    avatar: 'https://randomuser.me/api/portraits/men/41.jpg',
    lastUpdated: '1d',
    viewed: true,
    hasMultiple: false,
    highlight: false,
    isFollowing: false,
    mutualFriends: 3,
    lastSeen: '3h ago',
    statuses: [
      {
        id: 'status_6_1',
        type: 'text',
        content: 'New job, new beginnings! So excited for this chapter. 🚀',
        backgroundColor: '#43cea2',
        timestamp: 'Yesterday'
      }
    ]
  },
  {
    id: 'user_7',
    name: 'Sophia Martinez',
    username: '@sophia_m',
    avatar: 'https://randomuser.me/api/portraits/women/29.jpg',
    lastUpdated: '1d',
    viewed: true,
    hasMultiple: true,
    highlight: false,
    isFollowing: true,
    lastSeen: '2h ago',
    statuses: [
      {
        id: 'status_7_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1513732822839-24f03a92f633?w=500&h=800&fit=crop',
        timestamp: 'Yesterday'
      }
    ]
  },
  // Add the additional users
  ...ADDITIONAL_USERS
];

// Separate users into network and explore
const NETWORK_USERS: User[] = USERS_WITH_STATUS.filter(user => user.isFollowing);
const EXPLORE_USERS: User[] = USERS_WITH_STATUS.filter(user => !user.isFollowing);

// Add category types for explore content with colors
const EXPLORE_CATEGORIES = [
  { id: 'for_you', name: 'For You', icon: 'favorite', color: '#6C5CE7' },
  { id: 'trending', name: 'Trending', icon: 'trending-up', color: '#FF6B6B' },
  { id: 'most_watched', name: 'Most Watched', icon: 'visibility', color: '#4CAF50' },
  { id: 'most_liked', name: 'Most Liked', icon: 'thumb-up', color: '#FF9800' },
  { id: 'new', name: 'New', icon: 'fiber-new', color: '#00BCD4' },
  { id: 'sports', name: 'Sports', icon: 'sports-cricket', color: '#E91E63' },
  { id: 'music', name: 'Music', icon: 'music-note', color: '#9C27B0' },
  { id: 'fashion', name: 'Fashion', icon: 'style', color: '#795548' },
];

// Add more users for the new categories
const NEW_USERS: User[] = [
  {
    id: 'new_1',
    name: 'Priya Sharma',
    username: '@priya_s',
    avatar: 'https://randomuser.me/api/portraits/women/79.jpg',
    lastUpdated: '30m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 2,
    lastSeen: '5m ago',
    statuses: [
      {
        id: 'status_new_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1533561797500-4fad4750814e?w=500&h=800&fit=crop',
        timestamp: '30 minutes ago'
      },
      {
        id: 'status_new_1_2',
        type: 'text',
        content: 'New to this platform! Excited to connect with everyone 😊',
        backgroundColor: '#00BCD4',
        timestamp: '45 minutes ago'
      }
    ],
    viewCount: 5200,
    likeCount: 1800
  },
  {
    id: 'new_2',
    name: 'Marcus Johnson',
    username: '@marc_j',
    avatar: 'https://randomuser.me/api/portraits/men/42.jpg',
    lastUpdated: '1h',
    viewed: false,
    hasMultiple: false,
    highlight: true,
    isFollowing: false,
    mutualFriends: 4,
    lastSeen: '15m ago',
    statuses: [
      {
        id: 'status_new_2',
        type: 'text',
        content: 'Just joined! Looking forward to connecting with everyone here 👋',
        backgroundColor: '#00BCD4',
        timestamp: '1 hour ago'
      }
    ],
    viewCount: 3600,
    likeCount: 950
  },
  {
    id: 'new_3',
    name: 'Riya Patel',
    username: '@riya_patel',
    avatar: 'https://randomuser.me/api/portraits/women/85.jpg',
    lastUpdated: '10m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 1,
    lastSeen: '2m ago',
    statuses: [
      {
        id: 'status_new_3_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?w=500&h=800&fit=crop',
        timestamp: '10 minutes ago'
      },
      {
        id: 'status_new_3_2',
        type: 'text',
        content: 'First day on this app! Any recommendations on who to follow? 🤔',
        backgroundColor: '#03A9F4',
        timestamp: '20 minutes ago'
      },
      {
        id: 'status_new_3_3',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=500&h=800&fit=crop',
        timestamp: '30 minutes ago'
      }
    ],
    viewCount: 2100,
    likeCount: 780
  },
  {
    id: 'new_4',
    name: 'Arjun Mehta',
    username: '@arjun_m',
    avatar: 'https://randomuser.me/api/portraits/men/36.jpg',
    lastUpdated: '5m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 3,
    lastSeen: '1m ago',
    statuses: [
      {
        id: 'status_new_4_1',
        type: 'video',
        content: 'https://example.com/video7.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1600486913747-55e5470d6f40?w=500&h=800&fit=crop',
        timestamp: '5 minutes ago'
      },
      {
        id: 'status_new_4_2',
        type: 'text',
        content: 'Hello world! Starting my social media journey today 🚀',
        backgroundColor: '#00BCD4',
        timestamp: '15 minutes ago'
      }
    ],
    viewCount: 1500,
    likeCount: 620
  }
];

const SPORTS_USERS: User[] = [
  {
    id: 'sports_1',
    name: 'Virat Kohli',
    username: '@virat.official',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
    lastUpdated: '3h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 0,
    lastSeen: '1h ago',
    statuses: [
      {
        id: 'status_sports_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=500&h=800&fit=crop',
        timestamp: '3 hours ago'
      },
      {
        id: 'status_sports_1_2',
        type: 'text',
        content: 'Practice makes perfect. Never stop grinding! 💯',
        backgroundColor: '#4CAF50',
        timestamp: '4 hours ago'
      },
      {
        id: 'status_sports_1_3',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=500&h=800&fit=crop',
        timestamp: '5 hours ago'
      }
    ],
    viewCount: 52000,
    likeCount: 18500
  },
  {
    id: 'sports_2',
    name: 'Serena Williams',
    username: '@serena',
    avatar: 'https://randomuser.me/api/portraits/women/65.jpg',
    lastUpdated: '5h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 1,
    lastSeen: '2h ago',
    statuses: [
      {
        id: 'status_sports_2',
        type: 'video',
        content: 'https://example.com/video3.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1560012057-4372e14c5085?w=500&h=800&fit=crop',
        timestamp: '5 hours ago'
      },
      {
        id: 'status_sports_2_2',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1517344884509-a0c97ec11bcc?w=500&h=800&fit=crop',
        timestamp: '6 hours ago'
      }
    ],
    viewCount: 48000,
    likeCount: 16700
  },
  {
    id: 'sports_3',
    name: 'Sachin Tendulkar',
    username: '@sachint',
    avatar: 'https://randomuser.me/api/portraits/men/78.jpg',
    lastUpdated: '1h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 7,
    lastSeen: '30m ago',
    statuses: [
      {
        id: 'status_sports_3_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=500&h=800&fit=crop',
        timestamp: '1 hour ago'
      },
      {
        id: 'status_sports_3_2',
        type: 'text',
        content: 'Cricket is a religion in India, and we all are devoted to it 🏏',
        backgroundColor: '#4CAF50',
        timestamp: '2 hours ago'
      },
      {
        id: 'status_sports_3_3',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=500&h=800&fit=crop',
        timestamp: '3 hours ago'
      }
    ],
    viewCount: 75000,
    likeCount: 42000
  },
  {
    id: 'sports_4',
    name: 'PV Sindhu',
    username: '@pvsindhu',
    avatar: 'https://randomuser.me/api/portraits/women/23.jpg',
    lastUpdated: '2h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 3,
    lastSeen: '1h ago',
    statuses: [
      {
        id: 'status_sports_4_1',
        type: 'video',
        content: 'https://example.com/video8.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1626624340240-aadc087844fa?w=500&h=800&fit=crop',
        timestamp: '2 hours ago'
      },
      {
        id: 'status_sports_4_2',
        type: 'text',
        content: 'Badminton is not just a sport, it\'s my passion and my life ❤️🏸',
        backgroundColor: '#4CAF50',
        timestamp: '3 hours ago'
      }
    ],
    viewCount: 32000,
    likeCount: 14500
  }
];

const MUSIC_USERS: User[] = [
  {
    id: 'music_1',
    name: 'AR Rahman',
    username: '@arrahman',
    avatar: 'https://randomuser.me/api/portraits/men/52.jpg',
    lastUpdated: '2h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 3,
    lastSeen: '30m ago',
    statuses: [
      {
        id: 'status_music_1',
        type: 'text',
        content: 'Working on something special for my fans! Stay tuned 🎵',
        backgroundColor: '#9C27B0',
        timestamp: '2 hours ago'
      },
      {
        id: 'status_music_1_2',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&h=800&fit=crop',
        timestamp: '3 hours ago'
      }
    ],
    viewCount: 42000,
    likeCount: 15800
  },
  {
    id: 'music_2',
    name: 'Shreya Ghoshal',
    username: '@shreyaghoshal',
    avatar: 'https://randomuser.me/api/portraits/women/62.jpg',
    lastUpdated: '1h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 5,
    lastSeen: '10m ago',
    statuses: [
      {
        id: 'status_music_2_1',
        type: 'video',
        content: 'https://example.com/video5.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&h=800&fit=crop',
        timestamp: '1 hour ago'
      },
      {
        id: 'status_music_2_2',
        type: 'text',
        content: 'Just finished recording a beautiful song. Can\'t wait for you all to hear it! 🎤✨',
        backgroundColor: '#673AB7',
        timestamp: '2 hours ago'
      },
      {
        id: 'status_music_2_3',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=500&h=800&fit=crop',
        timestamp: '3 hours ago'
      }
    ],
    viewCount: 38500,
    likeCount: 17200
  },
  {
    id: 'music_3',
    name: 'Arijit Singh',
    username: '@arijitsingh',
    avatar: 'https://randomuser.me/api/portraits/men/75.jpg',
    lastUpdated: '30m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 2,
    lastSeen: '5m ago',
    statuses: [
      {
        id: 'status_music_3_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=800&fit=crop',
        timestamp: '30 minutes ago'
      },
      {
        id: 'status_music_3_2',
        type: 'text',
        content: 'Music is the language of emotions that words cannot express 🎵❤️',
        backgroundColor: '#9C27B0',
        timestamp: '1 hour ago'
      }
    ],
    viewCount: 56700,
    likeCount: 28900
  }
];

const FASHION_USERS: User[] = [
  {
    id: 'fashion_1',
    name: 'Priyanka Chopra',
    username: '@priyanka',
    avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    lastUpdated: '4h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 2,
    lastSeen: '1h ago',
    statuses: [
      {
        id: 'status_fashion_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?w=500&h=800&fit=crop',
        timestamp: '4 hours ago'
      },
      {
        id: 'status_fashion_1_2',
        type: 'text',
        content: 'Fashion is about expressing yourself and feeling confident! 👗✨',
        backgroundColor: '#E91E63',
        timestamp: '5 hours ago'
      }
    ],
    viewCount: 38000,
    likeCount: 14200
  },
  {
    id: 'fashion_2',
    name: 'Sonam Kapoor',
    username: '@sonamkapoor',
    avatar: 'https://randomuser.me/api/portraits/women/26.jpg',
    lastUpdated: '2h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 4,
    lastSeen: '30m ago',
    statuses: [
      {
        id: 'status_fashion_2_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=500&h=800&fit=crop',
        timestamp: '2 hours ago'
      },
      {
        id: 'status_fashion_2_2',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=500&h=800&fit=crop',
        timestamp: '3 hours ago'
      },
      {
        id: 'status_fashion_2_3',
        type: 'text',
        content: 'Style is a way to say who you are without having to speak 💫',
        backgroundColor: '#FF4081',
        timestamp: '4 hours ago'
      }
    ],
    viewCount: 42500,
    likeCount: 19800
  },
  {
    id: 'fashion_3',
    name: 'Ranveer Singh',
    username: '@ranveersingh',
    avatar: 'https://randomuser.me/api/portraits/men/94.jpg',
    lastUpdated: '1h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 6,
    lastSeen: '15m ago',
    statuses: [
      {
        id: 'status_fashion_3_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1550246140-29f40b909e5a?w=500&h=800&fit=crop',
        timestamp: '1 hour ago'
      },
      {
        id: 'status_fashion_3_2',
        type: 'video',
        content: 'https://example.com/video6.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1536766768598-e09213fdcf22?w=500&h=800&fit=crop',
        timestamp: '2 hours ago'
      }
    ],
    viewCount: 51200,
    likeCount: 24700
  }
];

// Add more user data for different categories
const TRENDING_USERS: User[] = [
  {
    id: 'trending_1',
    name: 'Rohit Sharma',
    username: '@hitman45',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    lastUpdated: '15m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 5,
    lastSeen: '2m ago',
    statuses: [
      {
        id: 'status_trending_1',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=500&h=800&fit=crop',
        timestamp: '15 minutes ago'
      }
    ],
    viewCount: 25000,
    likeCount: 8700
  },
  {
    id: 'trending_2',
    name: 'Deepika Padukone',
    username: '@deepikaofficial',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    lastUpdated: '45m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 2,
    lastSeen: '10m ago',
    statuses: [
      {
        id: 'status_trending_2',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?w=500&h=800&fit=crop',
        timestamp: '45 minutes ago'
      }
    ],
    viewCount: 32000,
    likeCount: 12500
  }
];

const MOST_WATCHED_USERS: User[] = [
  {
    id: 'most_watched_1',
    name: 'Alia Bhatt',
    username: '@aliabhatt',
    avatar: 'https://randomuser.me/api/portraits/women/63.jpg',
    lastUpdated: '1h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 3,
    lastSeen: '30m ago',
    statuses: [
      {
        id: 'status_most_watched_1',
        type: 'video',
        content: 'https://example.com/video1.mp4',
        thumbnail: 'https://images.unsplash.com/photo-1517230878791-4d28214057c2?w=500&h=800&fit=crop',
        timestamp: '1 hour ago'
      }
    ],
    viewCount: 45000,
    likeCount: 15800
  },
  {
    id: 'most_watched_2',
    name: 'MS Dhoni',
    username: '@mahi7',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    lastUpdated: '2h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 4,
    lastSeen: '1h ago',
    statuses: [
      {
        id: 'status_most_watched_2',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=500&h=800&fit=crop',
        timestamp: '2 hours ago'
      }
    ],
    viewCount: 62000,
    likeCount: 28000
  }
];

const MOST_LIKED_USERS: User[] = [
  {
    id: 'most_liked_1',
    name: 'Ranveer Singh',
    username: '@ranveersingh',
    avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
    lastUpdated: '30m',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 6,
    lastSeen: '5m ago',
    statuses: [
      {
        id: 'status_most_liked_1',
        type: 'text',
        content: 'Energy never dies, it just transforms! 🔥✨',
        backgroundColor: '#FF6B6B',
        timestamp: '30 minutes ago'
      }
    ],
    viewCount: 38000,
    likeCount: 21500
  },
  {
    id: 'most_liked_2',
    name: 'Anushka Sharma',
    username: '@anushka',
    avatar: 'https://randomuser.me/api/portraits/women/29.jpg',
    lastUpdated: '1h',
    viewed: false,
    hasMultiple: true,
    highlight: true,
    isFollowing: false,
    mutualFriends: 3,
    lastSeen: '25m ago',
    statuses: [
      {
        id: 'status_most_liked_2',
        type: 'image',
        content: 'https://images.unsplash.com/photo-1604514628550-27bcce812c63?w=500&h=800&fit=crop',
        timestamp: '1 hour ago'
      }
    ],
    viewCount: 42000,
    likeCount: 24000
  }
];

const StatusExploreScreen = () => {
  // @ts-ignore - Navigation typing issue
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('network');
  const [activeExploreCategory, setActiveExploreCategory] = useState('for_you');
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const headerAnimation = useRef(new Animated.Value(0)).current;
  const contentAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate header and content on mount
    Animated.parallel([
      Animated.timing(headerAnimation, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(contentAnimation, {
        toValue: 1,
        duration: 800,
        delay: 200,
        useNativeDriver: true,
      })
    ]).start();
  }, [headerAnimation, contentAnimation]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleUserStatusPress = (user: User) => {
    // @ts-ignore
    navigation.navigate('StatusViewScreen', { 
      user,
      initialStatusIndex: 0
    });
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    Animated.spring(tabIndicatorAnim, {
      toValue: tab === 'network' ? 0 : 1,
      useNativeDriver: true,
      friction: 10,
      tension: 60
    }).start();
  };

  const getFilteredExploreUsers = () => {
    switch (activeExploreCategory) {
      case 'trending':
        return [...TRENDING_USERS, ...EXPLORE_USERS.slice(0, 2)];
      case 'most_watched':
        return MOST_WATCHED_USERS.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
      case 'most_liked':
        return MOST_LIKED_USERS.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));
      case 'new':
        return NEW_USERS;
      case 'sports':
        return SPORTS_USERS;
      case 'music':
        return MUSIC_USERS;
      case 'fashion':
        return FASHION_USERS;
      case 'for_you':
      default:
        return EXPLORE_USERS;
    }
  };

  const renderStoryCircle = ({ item }: { item: User }) => {
    const borderColor = !item.viewed ? 
      ['#6C5CE7', '#8A3AB9'] : 
      ['#E0E0E0', '#CCCCCC'];
    
    return (
      <TouchableOpacity 
        style={styles.storyCircleContainer}
        onPress={() => handleUserStatusPress(item)}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={borderColor}
          style={styles.storyCircleBorder}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
        >
          <View style={styles.storyCircleImageContainer}>
            <Image source={{ uri: item.avatar }} style={styles.storyCircleImage} />
          </View>
        </LinearGradient>
        
        {item.hasMultiple && (
          <View style={styles.multipleIndicator}>
            <MaterialIcons name="filter-none" size={10} color="#FFF" />
          </View>
        )}
        
        <Text style={styles.storyUsername} numberOfLines={1}>
          {item.name.split(' ')[0]}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderNetworkItem = ({ item }: { item: User }) => {
    return (
      <TouchableOpacity 
        style={styles.networkItem}
        onPress={() => handleUserStatusPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.networkItemLeft}>
          <View style={styles.networkAvatarContainer}>
            <LinearGradient
              colors={!item.viewed ? ['#6C5CE7', '#8A3AB9'] : ['#E0E0E0', '#CCCCCC']}
              style={styles.networkAvatarBorder}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
            >
              <Image source={{ uri: item.avatar }} style={styles.networkAvatar} />
            </LinearGradient>
          </View>
          
          <View style={styles.networkItemInfo}>
            <Text style={styles.networkItemName}>{item.name}</Text>
            <Text style={styles.networkItemTime}>{item.lastUpdated} · {item.lastSeen}</Text>
          </View>
        </View>
        
        <View style={styles.networkItemRight}>
          {item.hasMultiple && (
            <View style={styles.statusCountBadge}>
              <Text style={styles.statusCountText}>{item.statuses.length}</Text>
            </View>
          )}
          <MaterialIcons name="chevron-right" size={20} color="#CCCCCC" />
        </View>
      </TouchableOpacity>
    );
  };

  const renderExploreCard = ({ item }: { item: User }) => {
    const statusPreview = item.statuses[0];
    const isTextStatus = statusPreview.type === 'text';
    
    return (
      <Animated.View 
        style={[
          styles.exploreCard,
          {
            opacity: contentAnimation,
            transform: [
              { translateY: contentAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, 0]
                })
              }
            ]
          }
        ]}
      >
        <View style={styles.exploreCardHeader}>
          <Image source={{ uri: item.avatar }} style={styles.exploreCardAvatar} />
          <View style={styles.exploreCardUserInfo}>
            <Text style={styles.exploreCardName}>{item.name}</Text>
            <Text style={styles.exploreCardUsername}>{item.username}</Text>
          </View>
          <TouchableOpacity style={styles.followButton}>
            <LinearGradient
              colors={['#6C5CE7', '#8A3AB9']}
              style={styles.followButtonGradient}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
            >
              <Text style={styles.followButtonText}>Follow</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={styles.exploreCardContent}
          onPress={() => handleUserStatusPress(item)}
          activeOpacity={0.95}
        >
          {isTextStatus ? (
            <LinearGradient
              colors={[statusPreview.backgroundColor || '#6C5CE7', '#8A3AB9']}
              style={styles.exploreCardTextContent}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
            >
              <Text style={styles.exploreCardTextContentText} numberOfLines={3}>
                {statusPreview.content}
              </Text>
            </LinearGradient>
          ) : (
            <Image 
              source={{ uri: statusPreview.type === 'video' ? statusPreview.thumbnail : statusPreview.content }} 
              style={styles.exploreCardImage} 
            />
          )}
          
          {statusPreview.type === 'video' && (
            <View style={styles.videoIndicator}>
              <MaterialIcons name="play-arrow" size={24} color="#FFFFFF" />
            </View>
          )}
          
          {item.hasMultiple && (
            <View style={styles.multipleStatusIndicator}>
              <MaterialIcons name="collections" size={18} color="#FFFFFF" />
            </View>
          )}
        </TouchableOpacity>
        
        <View style={styles.exploreCardFooter}>
          <View style={styles.exploreCardStats}>
            <View style={styles.exploreCardStat}>
              <MaterialIcons name="visibility" size={14} color="#666" />
              <Text style={styles.exploreCardStatText}>
                {(item as any).viewCount ? `${(Math.round((item as any).viewCount / 100) / 10).toFixed(1)}k` : '2.3k'}
              </Text>
            </View>
            <View style={styles.exploreCardStat}>
              <MaterialIcons name="favorite" size={14} color="#666" />
              <Text style={styles.exploreCardStatText}>
                {(item as any).likeCount ? `${(Math.round((item as any).likeCount / 100) / 10).toFixed(1)}k` : '184'}
              </Text>
            </View>
          </View>
          
          {item.mutualFriends && (
            <Text style={styles.mutualFriendsText}>{item.mutualFriends} mutual</Text>
          )}
        </View>
      </Animated.View>
    );
  };

  const renderNetworkContent = () => {
    return (
      <Animated.View 
        style={[
          {flex: 1},
          {
            opacity: contentAnimation,
            transform: [
              { translateY: contentAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0]
                })
              }
            ]
          }
        ]}
      >
        {/* Stories Row */}
        <View style={styles.storiesSection}>
          <FlatList
            data={NETWORK_USERS.filter(user => !user.viewed)}
            renderItem={renderStoryCircle}
            keyExtractor={item => `story-${item.id}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.storiesListContent}
            ListHeaderComponent={() => (
              <TouchableOpacity 
                style={styles.myStoryCircleContainer}
                onPress={() => {
                  // @ts-ignore
                  navigation.navigate('StatusScreen');
                }}
              >
                <LinearGradient
                  colors={['#F2F2F2', '#FFFFFF']}
                  style={styles.myStoryCircle}
                >
                  <View style={styles.myStoryImageContainer}>
                    <LinearGradient
                      colors={['#6C5CE7', '#8A3AB9']}
                      style={styles.addIconContainer}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                    >
                      <MaterialIcons name="add" size={24} color="#FFFFFF" />
                    </LinearGradient>
                  </View>
                </LinearGradient>
                <Text style={styles.storyUsername}>Your Story</Text>
              </TouchableOpacity>
            )}
          />
        </View>
        
        <View style={styles.networkList}>
          <FlatList
            data={NETWORK_USERS}
            renderItem={renderNetworkItem}
            keyExtractor={item => `network-${item.id}`}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.networkSeparator} />}
            ListHeaderComponent={() => (
              <View style={styles.networkListHeader}>
                <Text style={styles.networkListTitle}>Status Updates</Text>
              </View>
            )}
            ListFooterComponent={() => <View style={styles.listFooter} />}
          />
        </View>
      </Animated.View>
    );
  };

  const renderExploreCategoryItem = ({ item }: { item: {id: string, name: string, icon: string, color: string} }) => (
    <TouchableOpacity 
      style={[
        styles.exploreCategoryItem, 
        activeExploreCategory === item.id && [styles.activeExploreCategoryItem, {borderColor: item.color}]
      ]}
      onPress={() => setActiveExploreCategory(item.id)}
    >
      <View style={[
        styles.exploreCategoryIconContainer,
        {backgroundColor: activeExploreCategory === item.id ? item.color : '#F2F2F2'}
      ]}>
        <MaterialIcons 
          name={item.icon} 
          size={16} 
          color={activeExploreCategory === item.id ? '#FFFFFF' : '#8E8E8E'} 
        />
      </View>
      <Text 
        style={[
          styles.exploreCategoryText,
          activeExploreCategory === item.id && [styles.activeExploreCategoryText, {color: item.color}]
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderExploreContent = () => {
    const filteredUsers = getFilteredExploreUsers();
    
    return (
      <View style={styles.exploreContainer}>
        <FlatList
          data={EXPLORE_CATEGORIES}
          renderItem={renderExploreCategoryItem}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.exploreCategoriesContainer}
          style={styles.exploreCategoriesList}
        />
        
        <FlatList
          data={filteredUsers}
          renderItem={renderExploreCard}
          keyExtractor={item => `explore-${item.id}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.exploreContentContainer}
          ListHeaderComponent={() => (
            <Animated.View style={{
              opacity: contentAnimation,
              transform: [
                { translateY: contentAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0]
                  })
                }
              ]
            }}>
              <Text style={styles.exploreTitle}>
                {activeExploreCategory === 'for_you' ? 'Discover Stories For You' :
                 activeExploreCategory === 'trending' ? 'Trending Stories' :
                 activeExploreCategory === 'most_watched' ? 'Most Watched Stories' : 'Most Liked Stories'}
              </Text>
              <Text style={styles.exploreSubtitle}>
                {activeExploreCategory === 'for_you' ? 'Stories you might be interested in' :
                 activeExploreCategory === 'trending' ? 'See what\'s popular right now' :
                 activeExploreCategory === 'most_watched' ? 'Stories everyone is watching' : 'Stories with the most likes'}
              </Text>
            </Animated.View>
          )}
          ItemSeparatorComponent={() => <View style={styles.exploreSeparator} />}
          ListFooterComponent={() => <View style={styles.listFooter} />}
        />
      </View>
    );
  };

  return (
    <>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="transparent" 
        translucent={true}
      />
      <SafeAreaView style={styles.safeAreaTop} />
      <SafeAreaView style={styles.safeAreaBottom}>
        <View style={styles.container}>
          {/* Header */}
          <Animated.View style={{
            opacity: headerAnimation,
            transform: [
              { translateY: headerAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-20, 0]
                })
              }
            ]
          }}>
            <LinearGradient
              colors={['#6C5CE7', '#8A3AB9']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.header}
            >
              <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
                <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
              </TouchableOpacity>
              
              <View style={styles.headerTitleContainer}>
                <Text style={styles.headerTitle}>Status</Text>
                <MaterialCommunityIcons name="flash" size={20} color="#FFC107" style={styles.headerIcon} />
              </View>
              
              <TouchableOpacity style={styles.headerIconButton}>
                <MaterialIcons name="search" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
          
          {/* Tab Navigation */}
          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={styles.tab}
              onPress={() => handleTabChange('network')}
            >
              <Text style={[styles.tabText, activeTab === 'network' && styles.activeTabText]}>
                Your Network
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.tab}
              onPress={() => handleTabChange('explore')}
            >
              <Text style={[styles.tabText, activeTab === 'explore' && styles.activeTabText]}>
                Explore
              </Text>
            </TouchableOpacity>
            <Animated.View 
              style={[
                styles.activeTabIndicator, 
                {
                  transform: [{
                    translateX: tabIndicatorAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [width * 0.125, width * 0.625]
                    })
                  }]
                }
              ]} 
            />
          </View>
          
          {/* Main Content */}
          <View style={styles.content}>
            {activeTab === 'network' ? renderNetworkContent() : renderExploreContent()}
          </View>
          
          {/* Floating Action Button */}
          <TouchableOpacity 
            style={styles.fabContainer}
            onPress={() => {
              // @ts-ignore
              navigation.navigate('StatusScreen');
            }}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#6C5CE7', '#8A3AB9']}
              style={styles.fab}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
            >
              <MaterialCommunityIcons name="plus" size={28} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  safeAreaTop: {
    flex: 0,
    backgroundColor: '#6C5CE7',
  },
  safeAreaBottom: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    height: 54 + (Platform.OS === 'android' ? STATUS_BAR_HEIGHT : 0),
    paddingTop: Platform.OS === 'android' ? STATUS_BAR_HEIGHT : 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerIcon: {
    marginLeft: 6,
  },
  headerIconButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
    position: 'relative',
    height: 44,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTabIndicator: {
    position: 'absolute',
    bottom: 0,
    width: width * 0.25,
    height: 3,
    backgroundColor: '#6C5CE7',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E8E',
  },
  activeTabText: {
    color: '#6C5CE7',
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  storiesSection: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
    backgroundColor: '#FFFFFF',
  },
  storiesListContent: {
    paddingHorizontal: 12,
  },
  storyCircleContainer: {
    alignItems: 'center',
    marginRight: 12,
    width: 68,
  },
  storyCircleBorder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  storyCircleImageContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  storyCircleImage: {
    width: '100%',
    height: '100%',
  },
  multipleIndicator: {
    position: 'absolute',
    bottom: 18,
    right: 8,
    backgroundColor: '#6C5CE7',
    borderRadius: 6,
    width: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  storyUsername: {
    fontSize: 11,
    color: '#262626',
    marginTop: 4,
    textAlign: 'center',
    fontWeight: '500',
  },
  myStoryCircleContainer: {
    alignItems: 'center',
    marginRight: 12,
    width: 68,
  },
  myStoryCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderWidth: 1,
    borderColor: '#DBDBDB',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  myStoryImageContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  networkList: {
    flex: 1,
  },
  networkListHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  networkListTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#262626',
  },
  networkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  networkItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  networkAvatarContainer: {
    marginRight: 12,
  },
  networkAvatarBorder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  networkAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 23,
  },
  networkItemInfo: {
    flex: 1,
  },
  networkItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#262626',
    marginBottom: 2,
  },
  networkItemTime: {
    fontSize: 12,
    color: '#8E8E8E',
  },
  networkItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusCountBadge: {
    backgroundColor: '#6C5CE7',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  statusCountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  networkSeparator: {
    height: 1,
    backgroundColor: '#F2F2F2',
    marginLeft: 78,
  },
  exploreContainer: {
    flex: 1,
  },
  exploreCategoriesList: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  exploreCategoriesContainer: {
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  exploreCategoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  activeExploreCategoryItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    elevation: 2,
    shadowOpacity: 0.1,
  },
  exploreCategoryIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  exploreCategoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555555',
  },
  activeExploreCategoryText: {
    fontWeight: '700',
  },
  exploreContentContainer: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  exploreTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#262626',
    marginBottom: 2,
  },
  exploreSubtitle: {
    fontSize: 13,
    color: '#8E8E8E',
    marginBottom: 16,
  },
  exploreCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 0,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 12,
  },
  exploreCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  exploreCardAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  exploreCardUserInfo: {
    flex: 1,
  },
  exploreCardName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#262626',
  },
  exploreCardUsername: {
    fontSize: 11,
    color: '#8E8E8E',
  },
  followButton: {
    borderRadius: 6,
    overflow: 'hidden',
  },
  followButtonGradient: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  followButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  exploreCardContent: {
    position: 'relative',
  },
  exploreCardImage: {
    width: '100%',
    height: 260,
  },
  exploreCardTextContent: {
    width: '100%',
    height: 180,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exploreCardTextContentText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  videoIndicator: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -20,
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  multipleStatusIndicator: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exploreCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F2',
  },
  exploreCardStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exploreCardStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  exploreCardStatText: {
    fontSize: 12,
    color: '#8E8E8E',
    marginLeft: 4,
  },
  mutualFriendsText: {
    fontSize: 11,
    color: '#8E8E8E',
  },
  exploreSeparator: {
    height: 12,
  },
  listFooter: {
    height: 70,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default StatusExploreScreen; 