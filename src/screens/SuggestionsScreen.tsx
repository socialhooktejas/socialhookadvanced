import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Animated,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

// Mock data for suggestions/feedback
const INITIAL_SUGGESTIONS: Suggestion[] = [
  {
    id: '1',
    user: {
      id: 'user1',
      username: 'sarah_parker',
      avatar: 'https://randomuser.me/api/portraits/women/12.jpg',
      isVerified: true,
      bio: 'Content Creator | Photography Enthusiast',
      followers: 12500,
    },
    text: 'I love the new reels feature! It would be great if we could add more filters and effects to make our content stand out. Maybe partner with some AR creators for custom effects?',
    timestamp: '2h',
    likes: 124,
    isLiked: false,
    replies: [
      {
        id: 'reply1',
        user: {
          id: 'user2',
          username: 'mike_johnson',
          avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
          isVerified: false,
          bio: 'Digital Marketer | Coffee Addict',
          followers: 3200,
        },
        text: 'Totally agree! More creative tools would be amazing. I\'d love to see something like the face filters that TikTok has but with better quality.',
        timestamp: '1h',
        likes: 18,
        isLiked: false,
      },
      {
        id: 'reply4',
        user: {
          id: 'user15',
          username: 'creative_director',
          avatar: 'https://randomuser.me/api/portraits/women/29.jpg',
          isVerified: true,
          bio: 'AR/VR Designer | SocialHook Partner',
          followers: 45600,
        },
        text: 'As someone who works with AR, I\'d love to contribute some filter designs! Maybe we could have a creator marketplace for custom effects?',
        timestamp: '45m',
        likes: 67,
        isLiked: true,
      },
    ],
    showReplies: false,
  },
  {
    id: '2',
    user: {
      id: 'user3',
      username: 'tech_enthusiast',
      avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
      isVerified: false,
      bio: 'Software Engineer | Bug Hunter',
      followers: 1840,
    },
    text: 'Found a bug in the video player - sometimes videos freeze after 30 seconds when watching in full screen mode. Using iPhone 13 Pro with latest iOS. Steps to reproduce: 1) Open any 60+ second video 2) Go full screen 3) Wait 30 seconds. Happens about 70% of the time.',
    timestamp: '5h',
    likes: 87,
    isLiked: true,
    replies: [
      {
        id: 'reply5',
        user: {
          id: 'user16',
          username: 'app_developer',
          avatar: 'https://randomuser.me/api/portraits/men/36.jpg',
          isVerified: false,
          bio: 'iOS Developer | Tech Blogger',
          followers: 2300,
        },
        text: 'I\'ve noticed this too! It seems to happen more often with HDR content. Might be a memory management issue.',
        timestamp: '3h',
        likes: 29,
        isLiked: false,
      },
      {
        id: 'reply6',
        user: {
          id: 'user17',
          username: 'socialhook_support',
          avatar: 'https://randomuser.me/api/portraits/women/41.jpg',
          isVerified: true,
          bio: 'Official SocialHook Support',
          followers: 58900,
        },
        text: 'Thanks for the detailed report! We\'ve logged this issue (BUG-2457) and our dev team is investigating. We\'ll have a fix in the next update.',
        timestamp: '2h',
        likes: 45,
        isLiked: true,
      },
    ],
    showReplies: false,
  },
  {
    id: '3',
    user: {
      id: 'user4',
      username: 'creative_soul',
      avatar: 'https://randomuser.me/api/portraits/women/22.jpg',
      isVerified: true,
      bio: 'UX Designer | Night Mode Advocate',
      followers: 8700,
    },
    text: 'Would love to see a dark mode option! It would be easier on the eyes when using the app at night. Also helps with battery life on OLED screens. Maybe add an auto-switch based on time of day?',
    timestamp: '1d',
    likes: 256,
    isLiked: false,
    replies: [
      {
        id: 'reply2',
        user: {
          id: 'user5',
          username: 'night_owl',
          avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
          isVerified: false,
          bio: 'Insomniac | Tech Reviewer',
          followers: 5400,
        },
        text: 'Yes please! Dark mode is essential these days. I literally use every app in dark mode when available. My eyes thank me at 2AM!',
        timestamp: '23h',
        likes: 42,
        isLiked: true,
      },
      {
        id: 'reply3',
        user: {
          id: 'user6',
          username: 'ui_designer',
          avatar: 'https://randomuser.me/api/portraits/women/45.jpg',
          isVerified: true,
          bio: 'Senior UI Designer at DesignCo',
          followers: 22800,
        },
        text: 'As a designer, I think dark mode would really enhance the user experience. Hope the team considers this! I\'d also love to see a custom accent color option to personalize the experience.',
        timestamp: '20h',
        likes: 38,
        isLiked: false,
      },
      {
        id: 'reply7',
        user: {
          id: 'user18',
          username: 'product_manager',
          avatar: 'https://randomuser.me/api/portraits/men/28.jpg',
          isVerified: true,
          bio: 'Product @ SocialHook',
          followers: 15600,
        },
        text: 'Great suggestion! Dark mode is actually in our roadmap for Q3. We\'re working on both manual toggle and auto-switch based on system settings.',
        timestamp: '12h',
        likes: 89,
        isLiked: true,
      },
    ],
    showReplies: false,
  },
  {
    id: '4',
    user: {
      id: 'user7',
      username: 'daily_poster',
      avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
      isVerified: false,
      bio: 'Content Creator | Social Media Manager',
      followers: 7300,
    },
    text: 'The app is getting better with each update! One suggestion: could we have the option to schedule posts in advance? As someone who manages multiple accounts, this would be a game-changer for my workflow.',
    timestamp: '2d',
    likes: 189,
    isLiked: false,
    replies: [
      {
        id: 'reply8',
        user: {
          id: 'user19',
          username: 'marketing_guru',
          avatar: 'https://randomuser.me/api/portraits/women/56.jpg',
          isVerified: true,
          bio: 'Digital Marketing Strategist',
          followers: 18900,
        },
        text: 'This would be amazing! I currently use third-party tools for scheduling, but having it built into the app would streamline everything.',
        timestamp: '1d',
        likes: 45,
        isLiked: false,
      },
      {
        id: 'reply9',
        user: {
          id: 'user20',
          username: 'socialhook_dev',
          avatar: 'https://randomuser.me/api/portraits/men/77.jpg',
          isVerified: true,
          bio: 'SocialHook Developer',
          followers: 9200,
        },
        text: 'We\'re actually working on a comprehensive creator studio with scheduling, analytics, and audience insights. Should be available in the next major update!',
        timestamp: '1d',
        likes: 76,
        isLiked: true,
      },
    ],
    showReplies: false,
  },
  {
    id: '5',
    user: {
      id: 'user8',
      username: 'privacy_advocate',
      avatar: 'https://randomuser.me/api/portraits/women/32.jpg',
      isVerified: false,
      bio: 'Digital Privacy Consultant | Speaker',
      followers: 6500,
    },
    text: 'I appreciate the recent privacy updates. Would be great to have more granular controls over who can see specific posts or stories. Maybe implement custom privacy lists like "Close Friends+" with different levels of content access?',
    timestamp: '3d',
    likes: 142,
    isLiked: false,
    replies: [
      {
        id: 'reply10',
        user: {
          id: 'user21',
          username: 'security_expert',
          avatar: 'https://randomuser.me/api/portraits/men/52.jpg',
          isVerified: true,
          bio: 'Cybersecurity Researcher',
          followers: 11200,
        },
        text: 'This would be a great addition. I\'d also love to see an option to automatically expire/archive older content after a set time period.',
        timestamp: '2d',
        likes: 38,
        isLiked: false,
      },
    ],
    showReplies: false,
  },
  {
    id: '6',
    user: {
      id: 'user9',
      username: 'video_creator',
      avatar: 'https://randomuser.me/api/portraits/men/42.jpg',
      isVerified: true,
      bio: 'Filmmaker | 1M+ on YouTube',
      followers: 34800,
    },
    text: 'The video editing tools are good, but could we get more advanced features? Things like keyframe animations, better text tools, and maybe some basic color grading options would take content creation to the next level!',
    timestamp: '4d',
    likes: 315,
    isLiked: true,
    replies: [
      {
        id: 'reply11',
        user: {
          id: 'user22',
          username: 'motion_designer',
          avatar: 'https://randomuser.me/api/portraits/women/62.jpg',
          isVerified: false,
          bio: 'Motion Graphics Artist',
          followers: 8900,
        },
        text: 'Yes! Even simple keyframing would be amazing. I currently have to use other apps before importing to SocialHook.',
        timestamp: '3d',
        likes: 67,
        isLiked: true,
      },
      {
        id: 'reply12',
        user: {
          id: 'user23',
          username: 'product_designer',
          avatar: 'https://randomuser.me/api/portraits/men/33.jpg',
          isVerified: true,
          bio: 'Product Designer @ SocialHook',
          followers: 12400,
        },
        text: 'We\'re working on a major overhaul of the video creation tools! The beta should be available to select creators next month. DM me if you\'d like early access.',
        timestamp: '2d',
        likes: 98,
        isLiked: false,
      },
    ],
    showReplies: false,
  },
  {
    id: '7',
    user: {
      id: 'user10',
      username: 'music_lover',
      avatar: 'https://randomuser.me/api/portraits/women/76.jpg',
      isVerified: false,
      bio: 'Indie Musician | Playlist Curator',
      followers: 5200,
    },
    text: 'Could we get better music integration? It would be amazing to have a more extensive library, maybe partner with Spotify or Apple Music to let us use our playlists directly in posts and stories.',
    timestamp: '5d',
    likes: 208,
    isLiked: false,
    replies: [
      {
        id: 'reply13',
        user: {
          id: 'user24',
          username: 'dj_remix',
          avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
          isVerified: true,
          bio: 'DJ & Music Producer',
          followers: 28700,
        },
        text: 'This would be incredible! Also, what about letting artists upload their original music more easily for others to use?',
        timestamp: '4d',
        likes: 56,
        isLiked: false,
      },
    ],
    showReplies: false,
  },
  {
    id: '8',
    user: {
      id: 'user11',
      username: 'accessibility_matters',
      avatar: 'https://randomuser.me/api/portraits/women/91.jpg',
      isVerified: true,
      bio: 'Accessibility Advocate | Speaker',
      followers: 19600,
    },
    text: 'Please improve accessibility features! We need better screen reader support, caption tools, and color contrast options. Social media should be for everyone!',
    timestamp: '1w',
    likes: 427,
    isLiked: true,
    replies: [
      {
        id: 'reply14',
        user: {
          id: 'user25',
          username: 'inclusive_design',
          avatar: 'https://randomuser.me/api/portraits/men/82.jpg',
          isVerified: false,
          bio: 'UX Researcher | Accessibility Specialist',
          followers: 7800,
        },
        text: 'Completely agree! The auto-caption feature also needs improvement - it\'s often inaccurate with technical terms and names.',
        timestamp: '6d',
        likes: 89,
        isLiked: true,
      },
      {
        id: 'reply15',
        user: {
          id: 'user26',
          username: 'socialhook_accessibility',
          avatar: 'https://randomuser.me/api/portraits/women/35.jpg',
          isVerified: true,
          bio: 'Accessibility Team @ SocialHook',
          followers: 11200,
        },
        text: 'Thank you for this feedback! We\'re currently rebuilding our accessibility features from the ground up. We\'d love to have you both join our accessibility beta testing group.',
        timestamp: '5d',
        likes: 112,
        isLiked: false,
      },
    ],
    showReplies: false,
  },
  {
    id: '9',
    user: {
      id: 'user12',
      username: 'small_business_owner',
      avatar: 'https://randomuser.me/api/portraits/women/42.jpg',
      isVerified: false,
      bio: 'Boutique Owner | E-commerce Entrepreneur',
      followers: 4300,
    },
    text: 'The shopping features are great, but could we get better analytics for business accounts? I\'d love more detailed insights about customer behavior, best posting times, and conversion tracking.',
    timestamp: '1w',
    likes: 176,
    isLiked: false,
    replies: [
      {
        id: 'reply16',
        user: {
          id: 'user27',
          username: 'ecommerce_expert',
          avatar: 'https://randomuser.me/api/portraits/men/72.jpg',
          isVerified: true,
          bio: 'E-commerce Consultant | Former Amazon',
          followers: 23500,
        },
        text: 'This would be so valuable! Even basic cohort analysis and better attribution models would help small businesses optimize their social strategy.',
        timestamp: '6d',
        likes: 45,
        isLiked: false,
      },
    ],
    showReplies: false,
  },
  {
    id: '10',
    user: {
      id: 'user13',
      username: 'parent_perspective',
      avatar: 'https://randomuser.me/api/portraits/women/52.jpg',
      isVerified: false,
      bio: 'Parent of Teens | Digital Safety Advocate',
      followers: 6700,
    },
    text: 'As a parent, I appreciate the recent safety updates. Could we get more robust parental controls and time management features? Maybe a family link type option that respects teens\' privacy but gives parents some oversight.',
    timestamp: '2w',
    likes: 289,
    isLiked: true,
    replies: [
      {
        id: 'reply17',
        user: {
          id: 'user28',
          username: 'digital_wellbeing',
          avatar: 'https://randomuser.me/api/portraits/men/92.jpg',
          isVerified: true,
          bio: 'Digital Wellbeing Researcher | Author',
          followers: 31200,
        },
        text: 'Great suggestion! I\'d also love to see better screen time insights and maybe gentle reminders when you\'ve been scrolling for too long.',
        timestamp: '12d',
        likes: 76,
        isLiked: false,
      },
      {
        id: 'reply18',
        user: {
          id: 'user29',
          username: 'teen_user',
          avatar: 'https://randomuser.me/api/portraits/women/17.jpg',
          isVerified: false,
          bio: 'High School Student | Content Creator',
          followers: 8900,
        },
        text: 'As a teen, I actually wouldn\'t mind some of these features as long as they respect our privacy. The time management tools could be helpful for everyone!',
        timestamp: '10d',
        likes: 124,
        isLiked: true,
      },
    ],
    showReplies: false,
  },
  {
    id: '11',
    user: {
      id: 'user14',
      username: 'international_user',
      avatar: 'https://randomuser.me/api/portraits/men/37.jpg',
      isVerified: true,
      bio: 'Global Traveler | Content in 3 Languages',
      followers: 42800,
    },
    text: 'Please improve translation features! As someone who posts in multiple languages, it would be great to have built-in translation for captions and comments. Also, better support for right-to-left languages would be appreciated.',
    timestamp: '2w',
    likes: 352,
    isLiked: false,
    replies: [
      {
        id: 'reply19',
        user: {
          id: 'user30',
          username: 'language_lover',
          avatar: 'https://randomuser.me/api/portraits/women/23.jpg',
          isVerified: false,
          bio: 'Polyglot | Language Teacher',
          followers: 15600,
        },
        text: 'Yes! And maybe add an option to automatically show content in the viewer\'s preferred language when available?',
        timestamp: '13d',
        likes: 87,
        isLiked: true,
      },
    ],
    showReplies: false,
  },
];

interface User {
  id: string;
  username: string;
  avatar: string;
  isVerified: boolean;
  bio: string;
  followers: number;
}

interface Reply {
  id: string;
  user: User;
  text: string;
  timestamp: string;
  likes: number;
  isLiked: boolean;
}

interface Suggestion {
  id: string;
  user: User;
  text: string;
  timestamp: string;
  likes: number;
  isLiked: boolean;
  replies: Reply[];
  showReplies: boolean;
  category?: string;
}

// Categories for filtering suggestions
const CATEGORIES = [
  { id: 'all', name: 'All', icon: 'apps' },
  { id: 'features', name: 'Features', icon: 'lightbulb-outline' },
  { id: 'bugs', name: 'Bugs', icon: 'bug-report' },
  { id: 'ux', name: 'UX/UI', icon: 'dashboard' },
  { id: 'performance', name: 'Performance', icon: 'speed' },
];

const SuggestionsScreen = () => {
  const navigation = useNavigation();
  const [suggestions, setSuggestions] = useState<Suggestion[]>(INITIAL_SUGGESTIONS);
  const [filteredSuggestions, setFilteredSuggestions] = useState<Suggestion[]>(INITIAL_SUGGESTIONS);
  const [inputText, setInputText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('latest'); // 'latest', 'popular'
  const inputRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef<FlatList<Suggestion>>(null);
  
  // For the temporary popup banner
  const [showBanner, setShowBanner] = useState(true);
  const bannerAnimation = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    // Auto-hide the banner after 5 seconds
    const timer = setTimeout(() => {
      Animated.timing(bannerAnimation, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => setShowBanner(false));
    }, 5000);
    
    return () => clearTimeout(timer);
  }, [bannerAnimation]);

  // Filter suggestions based on selected category
  useEffect(() => {
    if (selectedCategory === 'all') {
      setFilteredSuggestions(suggestions);
    } else {
      // For demo purposes, we'll assign categories based on content
      // In a real app, each suggestion would have its proper category
      const filtered = suggestions.filter(suggestion => {
        const text = suggestion.text.toLowerCase();
        switch(selectedCategory) {
          case 'features':
            return text.includes('feature') || text.includes('add') || text.includes('new');
          case 'bugs':
            return text.includes('bug') || text.includes('issue') || text.includes('fix');
          case 'ux':
            return text.includes('ui') || text.includes('ux') || text.includes('design') || text.includes('dark mode');
          case 'performance':
            return text.includes('slow') || text.includes('crash') || text.includes('freeze') || text.includes('performance');
          default:
            return true;
        }
      });
      setFilteredSuggestions(filtered);
    }
  }, [selectedCategory, suggestions]);

  // Sort suggestions - fixed to avoid infinite loop
  useEffect(() => {
    if (filteredSuggestions === suggestions) {
      return; // Skip if we're just referencing the original data
    }
    
    const sortedSuggestions = [...filteredSuggestions];
    if (sortBy === 'popular') {
      // Avoid unnecessary updates if already sorted
      const temp = sortedSuggestions.sort((a, b) => b.likes - a.likes);
      if (JSON.stringify(temp) !== JSON.stringify(filteredSuggestions)) {
        setFilteredSuggestions(temp);
      }
    } else {
      // For demonstration, chronological order
      const temp = [...suggestions]; // Use original suggestions order
      if (JSON.stringify(temp) !== JSON.stringify(filteredSuggestions)) {
        setFilteredSuggestions(temp);
      }
    }
  }, [sortBy, suggestions]);
  
  // Handle like action
  const handleLike = (id: string, isReply: boolean = false, parentId: string | null = null) => {
    setSuggestions(prevSuggestions => {
      return prevSuggestions.map(suggestion => {
        if (!isReply && suggestion.id === id) {
          return {
            ...suggestion,
            likes: suggestion.isLiked ? suggestion.likes - 1 : suggestion.likes + 1,
            isLiked: !suggestion.isLiked,
          };
        } else if (isReply && parentId) {
          if (suggestion.id === parentId) {
            return {
              ...suggestion,
              replies: suggestion.replies.map(reply => {
                if (reply.id === id) {
                  return {
                    ...reply,
                    likes: reply.isLiked ? reply.likes - 1 : reply.likes + 1,
                    isLiked: !reply.isLiked,
                  };
                }
                return reply;
              }),
            };
          }
        }
        return suggestion;
      });
    });
  };

  // Toggle replies visibility
  const handleToggleReplies = (id: string) => {
    setSuggestions(prevSuggestions => {
      return prevSuggestions.map(suggestion => {
        if (suggestion.id === id) {
          return {
            ...suggestion,
            showReplies: !suggestion.showReplies,
          };
        }
        return suggestion;
      });
    });
  };

  // Submit new suggestion
  const submitSuggestion = () => {
    if (inputText.trim() === '' || isSubmitting) return;
    
    setIsSubmitting(true);
    
    // Animate the send button
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Create new suggestion object
    const newSuggestion: Suggestion = {
      id: `new-${Date.now()}`,
      user: {
        id: 'currentUser',
        username: 'you',
        avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
        isVerified: false,
        bio: '',
        followers: 0,
      },
      text: inputText,
      timestamp: 'Just now',
      likes: 0,
      isLiked: false,
      replies: [],
      showReplies: false,
      category: selectedCategory !== 'all' ? selectedCategory : 'features',
    };

    // Add new suggestion to the top of the list
    setSuggestions([newSuggestion, ...suggestions]);
    setInputText('');
    setIsSubmitting(false);
    
    // Scroll to top to show the new suggestion
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  };

  // Render category item
  const renderCategoryItem = ({ item }: { item: { id: string; name: string; icon: string } }) => (
    <TouchableOpacity 
      style={[
        styles.categoryButton, 
        selectedCategory === item.id && styles.categoryButtonActive
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <MaterialIcons 
        name={item.icon} 
        size={22} 
        color={selectedCategory === item.id ? '#FFF' : '#888'} 
      />
      <Text 
        style={[
          styles.categoryText, 
          selectedCategory === item.id && styles.categoryTextActive
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  // Render a suggestion item with improved UI
  const renderSuggestionItem = ({ item }: { item: Suggestion }) => (
    <View style={styles.suggestionContainer}>
      <View style={styles.suggestionHeader}>
        <Image source={{ uri: item.user.avatar }} style={styles.avatar} />
        <View style={styles.userInfo}>
          <View style={styles.usernameContainer}>
            <Text style={styles.username}>{item.user.username}</Text>
            {item.user.isVerified && (
              <MaterialIcons name="verified" size={16} color="#2196F3" style={styles.verifiedIcon} />
            )}
          </View>
          <Text style={styles.timestamp}>{item.timestamp}</Text>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <MaterialIcons name="more-horiz" size={24} color="#888" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.suggestionContent}>
        <Text style={styles.suggestionText}>{item.text}</Text>
        
        {/* Tag based on content analysis */}
        <View style={styles.tagsContainer}>
          {item.text.toLowerCase().includes('bug') && (
            <View style={[styles.tag, { backgroundColor: 'rgba(244, 67, 54, 0.2)' }]}>
              <Text style={[styles.tagText, { color: '#F44336' }]}>Bug Report</Text>
            </View>
          )}
          {item.text.toLowerCase().includes('feature') && (
            <View style={[styles.tag, { backgroundColor: 'rgba(76, 175, 80, 0.2)' }]}>
              <Text style={[styles.tagText, { color: '#4CAF50' }]}>Feature Request</Text>
            </View>
          )}
          {item.text.toLowerCase().includes('dark mode') && (
            <View style={[styles.tag, { backgroundColor: 'rgba(156, 39, 176, 0.2)' }]}>
              <Text style={[styles.tagText, { color: '#9C27B0' }]}>UI/UX</Text>
            </View>
          )}
        </View>
      </View>
      
      <View style={styles.actionContainer}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleLike(item.id)}
        >
          <MaterialIcons 
            name={item.isLiked ? "thumb-up" : "thumb-up-off-alt"} 
            size={22} 
            color={item.isLiked ? "#2196F3" : "#888"} 
          />
          <Text 
            style={[
              styles.actionText, 
              item.isLiked && { color: '#2196F3' }
            ]}
          >
            {item.likes}
          </Text>
        </TouchableOpacity>
        
        {item.replies.length > 0 && (
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleToggleReplies(item.id)}
          >
            <MaterialCommunityIcons 
              name={item.showReplies ? "comment" : "comment-outline"} 
              size={22} 
              color={item.showReplies ? "#2196F3" : "#888"} 
            />
            <Text 
              style={[
                styles.actionText,
                item.showReplies && { color: '#2196F3' }
              ]}
            >
              {item.replies.length}
            </Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity style={styles.actionButton}>
          <MaterialIcons name="share" size={22} color="#888" />
        </TouchableOpacity>
      </View>
      
      {/* Status indicators for official responses */}
      {item.replies.some(reply => 
        reply.user.username.includes('support') || 
        reply.user.username.includes('product') || 
        reply.user.bio.includes('SocialHook')
      ) && (
        <View style={styles.statusIndicator}>
          <MaterialIcons name="check-circle" size={16} color="#4CAF50" />
          <Text style={styles.statusText}>Official Response</Text>
        </View>
      )}
      
      {/* Replies section with improved styling */}
      {item.showReplies && item.replies.length > 0 && (
        <View style={styles.repliesContainer}>
          {item.replies.map((reply: Reply) => (
            <View key={reply.id} style={styles.replyItem}>
              <View style={styles.replyHeader}>
                <Image source={{ uri: reply.user.avatar }} style={styles.replyAvatar} />
                <View style={styles.replyUserInfo}>
                  <View style={styles.usernameContainer}>
                    <Text style={styles.replyUsername}>{reply.user.username}</Text>
                    {reply.user.isVerified && (
                      <MaterialIcons name="verified" size={14} color="#2196F3" style={styles.verifiedIcon} />
                    )}
                    
                    {/* Official tag for SocialHook team members */}
                    {(reply.user.username.includes('support') || 
                      reply.user.username.includes('product') || 
                      reply.user.bio.includes('SocialHook')) && (
                      <View style={styles.officialTag}>
                        <Text style={styles.officialTagText}>Team</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.replyTimestamp}>{reply.timestamp}</Text>
                </View>
              </View>
              
              <Text style={styles.replyText}>{reply.text}</Text>
              
              <View style={styles.replyActionContainer}>
                <TouchableOpacity 
                  style={styles.replyActionButton}
                  onPress={() => handleLike(reply.id, true, item.id)}
                >
                  <MaterialIcons 
                    name={reply.isLiked ? "thumb-up" : "thumb-up-off-alt"} 
                    size={18} 
                    color={reply.isLiked ? "#2196F3" : "#888"} 
                  />
                  <Text 
                    style={[
                      styles.replyActionText, 
                      reply.isLiked && { color: '#2196F3' }
                    ]}
                  >
                    {reply.likes}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
          
          {/* Add reply button */}
          <TouchableOpacity style={styles.addReplyButton}>
            <MaterialIcons name="reply" size={18} color="#2196F3" />
            <Text style={styles.addReplyText}>Add a reply</Text>
          </TouchableOpacity>
        </View>
      )}
      
      <View style={styles.divider} />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header properly positioned below status bar */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Suggestions & Feedback</Text>
        <TouchableOpacity style={styles.sortButton} onPress={() => setSortBy(sortBy === 'latest' ? 'popular' : 'latest')}>
          <MaterialIcons name={sortBy === 'latest' ? 'trending-up' : 'access-time'} size={24} color="#333" />
        </TouchableOpacity>
      </View>
      
      {/* Category filters moved below header */}
      <View style={styles.categoriesContainer}>
        <FlatList
          data={CATEGORIES}
          renderItem={renderCategoryItem}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        />
      </View>
      
      {/* Popup banner that disappears after a few seconds */}
      {showBanner && (
        <Animated.View style={[styles.featuredBanner, { opacity: bannerAnimation }]}>
          <View style={styles.bannerIcon}>
            <MaterialIcons name="lightbulb" size={32} color="#FFA000" />
          </View>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>We value your input!</Text>
            <Text style={styles.bannerText}>
              Share your ideas and help us improve SocialHook. Top suggestions may be featured in upcoming updates.
            </Text>
          </View>
        </Animated.View>
      )}
      
      {/* Suggestions list */}
      <FlatList
        data={filteredSuggestions}
        renderItem={renderSuggestionItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ref={scrollViewRef}
        initialNumToRender={5}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="feedback" size={64} color="#AAA" />
            <Text style={styles.emptyText}>No suggestions in this category yet</Text>
            <Text style={styles.emptySubtext}>Be the first to share your ideas!</Text>
          </View>
        }
      />
      
      {/* Input area with clear send button */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 84 : 0}
      >
        <View style={styles.inputContainer}>
          {/* Contact and Help buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.contactButton}>
              <MaterialIcons name="mail-outline" size={18} color="#2196F3" />
              <Text style={styles.buttonText}>Contact Us</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.helpButton}>
              <MaterialIcons name="help-outline" size={18} color="#4CAF50" />
              <Text style={styles.buttonText}>Need Help?</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.inputWrapper}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder="Share your suggestion or feedback..."
              placeholderTextColor="#888"
              multiline
              value={inputText}
              onChangeText={setInputText}
            />
            <TouchableOpacity 
              style={[
                styles.sendButton, 
                inputText.trim() === '' ? styles.sendButtonDisabled : styles.sendButtonActive
              ]}
              onPress={submitSuggestion}
              disabled={inputText.trim() === '' || isSubmitting}
            >
              <MaterialIcons 
                name="send" 
                size={22} 
                color={inputText.trim() === '' ? '#888' : '#FFFFFF'} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    marginTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
  },
  sortButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FFA000',
    position: 'absolute',
    top: 120,
    left: 0,
    right: 0,
    zIndex: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  bannerIcon: {
    marginRight: 16,
  },
  bannerContent: {
    flex: 1,
  },
  bannerTitle: {
    color: '#F57C00',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
  },
  bannerText: {
    color: '#555',
    fontSize: 14,
    lineHeight: 20,
  },
  categoriesContainer: {
    paddingVertical: 8,
    backgroundColor: '#FAFAFA',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  categoriesList: {
    paddingHorizontal: 12,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 4,
  },
  categoryButtonActive: {
    backgroundColor: '#2196F3',
  },
  categoryText: {
    color: '#666',
    marginLeft: 6,
    fontSize: 14,
  },
  categoryTextActive: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  listContent: {
    paddingBottom: 80,
    paddingTop: 8,
  },
  suggestionContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#F5F5F5',
  },
  userInfo: {
    flex: 1,
  },
  usernameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  username: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 14,
  },
  verifiedIcon: {
    marginLeft: 4,
  },
  timestamp: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  moreButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestionContent: {
    marginBottom: 12,
  },
  suggestionText: {
    color: '#333',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  actionContainer: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    paddingVertical: 6,
  },
  actionText: {
    color: '#666',
    fontSize: 14,
    marginLeft: 6,
    fontWeight: '500',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginVertical: 8,
  },
  statusText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginTop: 8,
  },
  repliesContainer: {
    marginTop: 12,
    paddingTop: 8,
    paddingLeft: 12,
    paddingRight: 4,
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(33, 150, 243, 0.3)',
    backgroundColor: '#F8F8F8',
    borderRadius: 8,
    marginLeft: 8,
    marginBottom: 8,
  },
  replyItem: {
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  replyAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
    backgroundColor: '#F0F0F0',
  },
  replyUserInfo: {
    flex: 1,
  },
  replyUsername: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 13,
  },
  officialTag: {
    backgroundColor: 'rgba(33, 150, 243, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 6,
  },
  officialTagText: {
    color: '#2196F3',
    fontSize: 10,
    fontWeight: 'bold',
  },
  replyTimestamp: {
    color: '#888',
    fontSize: 11,
    marginTop: 2,
  },
  replyText: {
    color: '#333',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  replyActionContainer: {
    flexDirection: 'row',
    marginTop: 4,
  },
  replyActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    paddingVertical: 4,
  },
  replyActionText: {
    color: '#888',
    fontSize: 12,
    marginLeft: 4,
  },
  addReplyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  addReplyText: {
    color: '#2196F3',
    fontSize: 13,
    marginLeft: 6,
  },
  inputContainer: {
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    width: '100%',
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(33, 150, 243, 0.3)',
    flex: 1,
    marginRight: 8,
    height: 48,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
    flex: 1,
    marginLeft: 8,
    height: 48,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
    color: '#333',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#333',
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  sendButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderRadius: 22,
  },
  sendButtonDisabled: {
    backgroundColor: '#F0F0F0',
  },
  sendButtonActive: {
    backgroundColor: '#2196F3',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    marginTop: 16,
    fontWeight: 'bold',
  },
  emptySubtext: {
    color: '#999',
    fontSize: 14,
    marginTop: 8,
  },
});

export default SuggestionsScreen;