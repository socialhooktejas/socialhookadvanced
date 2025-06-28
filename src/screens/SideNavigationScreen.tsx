import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
  Modal,
  Animated,
  Platform,
  Easing,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import eventEmitter from '../utils/EventEmitter';

// Colors for the UI
const colors = {
  blue: '#2196F3',
  green: '#4CAF50',
  purple: '#9C27B0',
  pink: '#FF4081',
  orange: '#FF9800',
  red: '#F44336',
};

// Profile data (using the same data as ProfileScreen)
const PROFILE_DATA = {
  username: 'falcao8000',
  displayName: 'Radamel Falcao',
  avatar: 'https://i.imgur.com/lqe9Brx.jpg',
  bio: 'Join my livestream everyday',
  following: 583,
  followers: 921900,
  likes: 19600000,
  website: 'https://youtube.com/channel/UCMvgzN1E-...',
  isVerified: true,
  isLive: false,
};

// Streak data
const STREAK_DATA = {
  currentStreak: 7,
  streakPoints: 350,
  nextCheckInTime: new Date(new Date().setHours(new Date().getHours() + 5)),
  streakExpiryTime: new Date(new Date().setHours(new Date().getHours() + 48)),
};

// Add user stats data
const USER_STATS = {
  points: 3750,
  ranking: 42,
  totalUsers: 10000,
  level: 7,
  nextLevel: 8,
  progress: 75, // percentage to next level
};

const { width } = Dimensions.get('window');

// Define menu item types
type MenuItem = {
  id: string;
  icon: string;
  iconType: 'material' | 'ionicons' | 'community' | 'fontawesome';
  label: string;
  screen: string;
  showArrow: boolean;
  toggle?: boolean;
  badge?: string;
  subtitle?: string;
  color?: string;
  isNew?: boolean;
  isPro?: boolean;
};

type MenuSection = {
  title: string;
  items: MenuItem[];
};

// Menu sections
const MENU_SECTIONS: MenuSection[] = [
  {
    title: "Account",
    items: [
      { id: '1', icon: 'account-circle', iconType: 'material', label: 'Profile', screen: 'ProfileScreen', showArrow: true, subtitle: 'Edit your profile information', color: '#2196F3' },
      { id: '2', icon: 'email', iconType: 'material', label: 'Email & Phone', screen: 'ContactInfoScreen', showArrow: true, subtitle: 'Manage your contact details', color: '#4CAF50' },
      { id: '3', icon: 'alternate-email', iconType: 'material', label: 'Username', screen: 'UsernameScreen', showArrow: true, subtitle: 'Change your username', color: '#673AB7' },
      { id: '5', icon: 'link', iconType: 'material', label: 'Connected Accounts', screen: 'ConnectedAccountsScreen', showArrow: true, subtitle: 'Manage linked platforms', color: '#9C27B0' },
    ]
  },
  {
    title: "Privacy & Security",
    items: [
      { id: '6', icon: 'visibility', iconType: 'material', label: 'Profile Visibility', screen: 'VisibilityScreen', showArrow: true, subtitle: 'Control who can see your content', color: '#607D8B' },
      { id: '7', icon: 'block', iconType: 'material', label: 'Blocked Users', screen: 'BlockedUsersScreen', showArrow: true, subtitle: 'Manage your blocked accounts', color: '#795548', badge: "3" },
      { id: '8', icon: 'verified-user', iconType: 'material', label: 'Two-factor Authentication', screen: 'TwoFactorScreen', showArrow: false, toggle: true, subtitle: 'Add extra security to your account', color: '#E91E63' },
    ]
  },
  {
    title: "Notifications",
    items: [
      { id: '11', icon: 'notifications', iconType: 'material', label: 'Push Notifications', screen: 'PushNotificationsScreen', showArrow: false, toggle: true, subtitle: 'Receive alerts on your device', color: '#F44336' },
      { id: '12', icon: 'email', iconType: 'material', label: 'Email Alerts', screen: 'EmailAlertsScreen', showArrow: false, toggle: true, subtitle: 'Get updates via email', color: '#2196F3' },
      { id: '14', icon: 'volume-up', iconType: 'material', label: 'In-app Notifications', screen: 'SoundVibrationScreen', showArrow: true, subtitle: 'Customize notification feedback', color: '#FFC107' },
    ]
  },
  {
    title: "Content Preferences",
    items: [
      { id: '15', icon: 'translate', iconType: 'material', label: 'Language', screen: 'LanguageScreen', showArrow: true, subtitle: 'Change app language', color: '#3F51B5' },
      { id: '16', icon: 'dashboard', iconType: 'material', label: 'Feed Preferences', screen: 'FeedPreferencesScreen', showArrow: true, subtitle: 'Customize your content feed', color: '#00BCD4' },
      { id: '17', icon: 'filter-list', iconType: 'material', label: 'Content Filters', screen: 'ContentFiltersScreen', showArrow: true, subtitle: 'Set NSFW and other filters', color: '#9C27B0' },
      { id: '18', icon: 'play-circle-outline', iconType: 'material', label: 'Autoplay Media', screen: 'AutoplayScreen', showArrow: false, toggle: true, subtitle: 'Control video autoplay settings', color: '#FF5722' },
    ]
  },
  {
    title: "Monetization / Wallet",
    items: [
      { id: '19', icon: 'account-balance-wallet', iconType: 'material', label: 'Wallet Balance', screen: 'WalletScreen', showArrow: true, subtitle: 'Check your current balance', color: '#2196F3', badge: "$250" },
      { id: '20', icon: 'verified-user', iconType: 'material', label: 'KYC Verification', screen: 'KYCScreen', showArrow: true, subtitle: 'Verify your identity', color: '#4CAF50', isNew: true },
      { id: '21', icon: 'history', iconType: 'material', label: 'Purchase History', screen: 'PurchaseHistoryScreen', showArrow: true, subtitle: 'View your coin purchases', color: '#673AB7' },
      { id: '22', icon: 'chat', iconType: 'material', label: 'Messages', screen: 'DMListScreen', showArrow: true, subtitle: 'Chat with your connections', color: '#FF9800' },
      { id: '23', icon: 'payment', iconType: 'material', label: 'Withdraw Methods', screen: 'WithdrawScreen', showArrow: true, subtitle: 'Manage payment options', color: '#009688' },
    ]
  },
  {
    title: "App Appearance",
    items: [
      { id: '24', icon: 'brightness-4', iconType: 'material', label: 'Theme', screen: 'ThemeScreen', showArrow: false, toggle: true, subtitle: 'Light/Dark mode', color: '#607D8B' },
    ]
  },
  {
    title: "Data & Storage",
    items: [
      { id: '27', icon: 'delete-sweep', iconType: 'material', label: 'Clear Cache', screen: 'ClearCacheScreen', showArrow: true, subtitle: 'Free up storage space', color: '#F44336' },
      { id: '28', icon: 'cloud-download', iconType: 'material', label: 'Media Download', screen: 'MediaDownloadScreen', showArrow: true, subtitle: 'Control auto-downloads', color: '#2196F3' },
    ]
  },
  {
    title: "Support & Help",
    items: [
      { id: '30', icon: 'help', iconType: 'material', label: 'FAQs', screen: 'FAQScreen', showArrow: true, subtitle: 'Frequently asked questions', color: '#3F51B5' },
      { id: '31', icon: 'contact-support', iconType: 'material', label: 'Contact & Report', screen: 'ContactSupportScreen', showArrow: true, subtitle: 'Get help or report issues', color: '#00BCD4' },
    ]
  },
  {
    title: "Legal & About",
    items: [
      { id: '34', icon: 'description', iconType: 'material', label: 'Terms of Use', screen: 'TermsScreen', showArrow: true, subtitle: 'Read our terms and conditions', color: '#607D8B' },
      { id: '35', icon: 'privacy-tip', iconType: 'material', label: 'Privacy Policy', screen: 'PrivacyScreen', showArrow: true, subtitle: 'How we handle your data', color: '#795548' },
      { id: '37', icon: 'info', iconType: 'material', label: 'App Version', screen: 'VersionScreen', showArrow: true, subtitle: 'v1.0.0', color: '#9E9E9E' },
    ]
  },
];

// Add profile options
const PROFILE_OPTIONS: MenuItem[] = [
  { id: 'p1', icon: 'account-edit', iconType: 'community', label: 'Edit Profile', screen: 'ProfileEditScreen', showArrow: true, subtitle: 'Update your profile information', color: '#2196F3' },
  { id: 'p2', icon: 'email', iconType: 'material', label: 'Email & Phone', screen: 'ContactInfoScreen', showArrow: true, subtitle: 'Manage your contact details', color: '#4CAF50' },
  { id: 'p3', icon: 'alternate-email', iconType: 'material', label: 'Username', screen: 'UsernameScreen', showArrow: true, subtitle: 'Change your username', color: '#673AB7' },
  { id: 'p4', icon: 'photo-camera', iconType: 'material', label: 'Profile Photo', screen: 'ProfilePhotoScreen', showArrow: true, subtitle: 'Update your profile picture', color: '#FF9800' },
];

interface SideNavigationScreenProps {
  visible?: boolean;
  onClose?: () => void;
}

// Similar to SettingItem in SettingsScreen
const NavigationItem = ({
  icon,
  iconType = 'material',
  label,
  subtitle,
  onPress,
  toggle,
  badge,
  showArrow,
  color = '#2196F3',
  isNew,
  isPro,
}: MenuItem & { onPress?: () => void }) => {
  const scale = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      friction: 8,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  const renderIcon = () => {
    switch (iconType) {
      case 'material':
        return <MaterialIcons name={icon} size={24} color={color} />;
      case 'ionicons':
        return <Ionicons name={icon} size={24} color={color} />;
      case 'community':
        return <MaterialCommunityIcons name={icon} size={24} color={color} />;
      case 'fontawesome':
        return <FontAwesome name={icon} size={24} color={color} />;
      default:
        return <MaterialIcons name={icon} size={24} color={color} />;
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.7}
      disabled={toggle}
    >
      <Animated.View
        style={[
          styles.settingItem,
          { transform: [{ scale }] },
          { shadowColor: color, shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 }, shadowRadius: 3 }
        ]}
      >
        <View style={styles.settingItemLeft}>
          <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
            {renderIcon()}
          </View>
          <View style={styles.settingItemContent}>
            <View style={styles.titleContainer}>
              <Text style={styles.settingItemTitle}>{label}</Text>
              {isNew && (
                <View style={styles.newBadge}>
                  <Text style={styles.newBadgeText}>NEW</Text>
                </View>
              )}
              {isPro && (
                <View style={styles.proBadge}>
                  <Text style={styles.proBadgeText}>PRO</Text>
                </View>
              )}
            </View>
            {subtitle && <Text style={styles.settingItemSubtitle}>{subtitle}</Text>}
          </View>
        </View>
        <View style={styles.settingItemRight}>
          {badge && (
            <View style={[styles.badge, { backgroundColor: color }]}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
          {toggle ? (
            <View style={styles.toggleContainer}>
              <View style={styles.toggleOn} />
            </View>
          ) : showArrow ? (
            <MaterialIcons name="chevron-right" size={22} color="#999" />
          ) : null}
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

// Update the SectionHeader component with gradient background
const SectionHeader = ({ title, onPress, isExpanded }: { title: string, onPress: () => void, isExpanded: boolean }) => (
  <TouchableOpacity 
    style={[styles.sectionHeaderButton, isExpanded && styles.sectionHeaderButtonExpanded]} 
    onPress={onPress}
    activeOpacity={0.8}
  >
    <LinearGradient
      colors={isExpanded ? ['#2A2A3A', '#1E1E2E'] : ['#1E1E2E', '#1A1A1A']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.sectionHeaderContent}
    >
      <View style={styles.sectionHeaderLeft}>
        <MaterialIcons 
          name={title === "Account" ? "account-circle" : 
               title === "Privacy & Security" ? "security" :
               title === "Notifications" ? "notifications" :
               title === "Content Preferences" ? "dashboard" :
               title === "Monetization / Wallet" ? "account-balance-wallet" :
               title === "App Appearance" ? "palette" :
               title === "Data & Storage" ? "storage" :
               title === "Support & Help" ? "help" :
               title === "Legal & About" ? "description" : "settings"} 
          size={24} 
          color="#FFFFFF" 
          style={styles.sectionHeaderIcon}
        />
        <Text style={styles.sectionHeaderText}>{title}</Text>
  </View>
      <MaterialIcons 
        name={isExpanded ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
        size={24} 
        color="#FFFFFF" 
      />
    </LinearGradient>
  </TouchableOpacity>
);

const SideNavigationScreen: React.FC<SideNavigationScreenProps> = ({ visible = true, onClose }) => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  
  // Track which sections are expanded - all closed by default
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({});
  
  // State to show profile edit options
  const [showProfileOptions, setShowProfileOptions] = useState(false);
  
  // Toggle section expansion
  const toggleSection = (title: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [title]: !prev[title]
    }));
    
    // Add a small vibration feedback when toggling sections
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      try {
        const ReactNative = require('react-native');
        if (ReactNative.Vibration) {
          ReactNative.Vibration.vibrate(30); // Very subtle vibration
        }
      } catch (e) {
        // Ignore if vibration is not available
      }
    }
  };
  
  // Scroll to Settings section
  const settingsRef = useRef<ScrollView>(null);
  
  // Scroll to Settings section
  const scrollToSettings = () => {
    // Scroll to just below the dashboard header
    setTimeout(() => {
      if (settingsRef.current) {
        // Scroll to top where dashboard text is
        settingsRef.current.scrollTo({ y: 0, animated: true });
      }
    }, 100);
  };
  
  // Animation values
  const pointsScale = useRef(new Animated.Value(1)).current;
  const rankRotate = useRef(new Animated.Value(0)).current;
  const streakScale = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    // Points animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pointsScale, {
          toValue: 1.15,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease)
        }),
        Animated.timing(pointsScale, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease)
        })
      ])
    ).start();
    
    // Rank animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(rankRotate, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease)
        }),
        Animated.timing(rankRotate, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease)
        })
      ])
    ).start();
    
    // Streak animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(streakScale, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true
        }),
        Animated.timing(streakScale, {
          toValue: 0.9,
          duration: 800,
          useNativeDriver: true
        }),
        Animated.timing(streakScale, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true
        })
      ])
    ).start();
  }, [pointsScale, rankRotate, streakScale]);
  
  const handleNavigate = (screenName: string) => {
    // Close the side navigation when navigating
    if (onClose) {
      onClose();
    }
    // Navigate to the selected screen
    // @ts-ignore - TypeScript might complain about dynamic navigation
    navigation.navigate(screenName);
  };

  // Handle Edit Profile button click
  const handleEditProfile = () => {
    setShowProfileOptions(true);
  };

  const renderStreakCard = () => {
    // Format ranking with suffix
    const formatRanking = (rank: number) => {
      if (rank % 10 === 1 && rank % 100 !== 11) return `${rank}st`;
      if (rank % 10 === 2 && rank % 100 !== 12) return `${rank}nd`;
      if (rank % 10 === 3 && rank % 100 !== 13) return `${rank}rd`;
      return `${rank}th`;
    };
    
    return (
      <View style={styles.userStatsCardContainer}>
        <View style={styles.userStatsCardSimple}>
          {/* Main Stats Row - Now with 3 vertical parts */}
          <View style={styles.mainStatsRow}>
            {/* Coins */}
            <View style={styles.mainStatItem}>
              <View style={[styles.statIconContainerSimple, {backgroundColor: 'rgba(255, 215, 0, 0.2)'}]}>
                <MaterialCommunityIcons name="currency-usd" size={24} color="#FFD700" />
              </View>
              <Text style={styles.mainStatValue}>{USER_STATS.points.toLocaleString()}</Text>
              <Text style={styles.mainStatLabel}>COINS</Text>
            </View>
            
            {/* Ranking */}
            <View style={styles.statDivider} />
            <View style={styles.mainStatItem}>
              <View style={[styles.statIconContainerSimple, {backgroundColor: 'rgba(76, 175, 80, 0.2)'}]}>
                <MaterialCommunityIcons name="trophy-variant" size={24} color="#4CAF50" />
              </View>
              <Text style={styles.mainStatValue}>{formatRanking(USER_STATS.ranking)}</Text>
              <Text style={styles.mainStatLabel}>RANK</Text>
            </View>
            
            {/* Streak */}
            <View style={styles.statDivider} />
            <View style={styles.mainStatItem}>
              <View style={[styles.statIconContainerSimple, {backgroundColor: 'rgba(255, 87, 34, 0.2)'}]}>
                <MaterialCommunityIcons name="fire" size={24} color="#FF5722" />
              </View>
              <Text style={styles.mainStatValue}>{STREAK_DATA.currentStreak} DAYS</Text>
              <Text style={styles.mainStatLabel}>STREAK</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Handle logout
  const handleLogout = () => {
    // Add logout logic here
    // For now, just navigate to login screen
    // Use reset to avoid navigation type issues
    if (onClose) {
      onClose();
    }
    // Show a message instead of navigating for now
    Alert.alert('Logout', 'Logout functionality will be implemented in the future');
  };

  // Render profile options
  const renderProfileOptions = () => {
    if (!showProfileOptions) return null;
    
    return (
      <View style={styles.profileOptionsOverlay}>
        <View style={styles.profileOptionsContainer}>
          <View style={styles.profileOptionsHeader}>
            <Text style={styles.profileOptionsTitle}>Edit Profile</Text>
            <TouchableOpacity 
              style={styles.profileOptionsCloseButton}
              onPress={() => setShowProfileOptions(false)}
            >
              <MaterialIcons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          {PROFILE_OPTIONS.map((item) => (
            <NavigationItem 
              key={item.id} 
              {...item}
              onPress={() => {
                setShowProfileOptions(false);
                handleNavigate(item.screen);
              }}
            />
          ))}
        </View>
      </View>
    );
  };

  const renderMenuSections = () => {
    return MENU_SECTIONS.map((section, index) => {
      // Skip rendering the Account Management section
      if (section.title === "Account Management") return null;
      
      const isExpanded = expandedSections[section.title] === true; // Default to closed
      
      return (
        <View 
          key={index} 
          style={[
            styles.section,
            index === MENU_SECTIONS.length - 1 ? { marginBottom: 30 } : {}
          ]}
        >
          <SectionHeader 
            title={section.title} 
            onPress={() => toggleSection(section.title)}
            isExpanded={isExpanded}
          />
          {isExpanded && section.items.map((item) => (
          <NavigationItem 
            key={item.id} 
            {...item}
            onPress={() => handleNavigate(item.screen)}
          />
        ))}
      </View>
      );
    });
  };

  // Content for both modal and direct navigation views
  const renderContent = () => (
    <>
      <LinearGradient
        colors={['#1a1a1a', '#121212']}
        style={styles.headerBackground}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={onClose || (() => navigation.goBack())}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <TouchableOpacity 
            style={styles.searchButton}
            onPress={() => handleNavigate('SettingsScreen')}
          >
            <MaterialCommunityIcons name="magnify" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        ref={settingsRef}
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Profile section moved below header */}
        <View style={styles.profileSection}>
          <View style={styles.profileInfo}>
            <Image source={{ uri: PROFILE_DATA.avatar }} style={styles.profileImage} />
            <View style={styles.profileDetails}>
              <Text style={styles.profileName}>{PROFILE_DATA.displayName}</Text>
              <Text style={styles.profileUsername}>@{PROFILE_DATA.username}</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.editProfileButton}
            onPress={handleEditProfile}
          >
            <Text style={styles.editProfileText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>
        
        {/* Streak Card */}
        {renderStreakCard()}
        
        {/* Premium banner */}
        <TouchableOpacity 
          style={styles.premiumBanner}
          onPress={() => handleNavigate('SubscriptionScreen')}
        >
          <LinearGradient
            colors={['#8134AF', '#DD2A7B', '#FEDA77']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.premiumGradient}
          >
            <View style={styles.premiumContent}>
              <View style={styles.premiumIconContainer}>
                <MaterialCommunityIcons name="crown" size={28} color="#FFFFFF" />
              </View>
              <View style={styles.premiumTextContainer}>
                <Text style={styles.premiumTitle}>Try Premium Features</Text>
                <Text style={styles.premiumSubtitle}>Unlock all features and benefits</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color="#FFFFFF" />
            </View>
          </LinearGradient>
        </TouchableOpacity>
        
        {/* Feed Customization button */}
          <TouchableOpacity 
          style={styles.feedCustomizationBanner}
          onPress={() => {
            // Close side navigation and go back to HomeScreen
            if (onClose) onClose();
            else navigation.goBack();
            
            // Emit an event for HomeScreen to listen to
            setTimeout(() => {
              eventEmitter.emit('OPEN_FEED_CUSTOMIZATION', true);
            }, 300);
          }}
          >
            <LinearGradient
            colors={['#1A1A1A', '#333333']}
              start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.feedCustomizationGradient}
            >
            <View style={styles.premiumContent}>
              <View style={[styles.premiumIconContainer, styles.feedCustomizationIconContainer]}>
                <MaterialIcons name="tune" size={28} color="#FFFFFF" />
              </View>
              <View style={styles.premiumTextContainer}>
                <Text style={styles.premiumTitle}>Feed Customization</Text>
                <Text style={styles.premiumSubtitle}>Personalize your content feed</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color="#FFFFFF" />
            </View>
            </LinearGradient>
          </TouchableOpacity>
          
        {/* Feature Blocks - Two rows of two blocks side by side */}
        <View style={styles.featureBlocksContainer}>
          {/* Row 1: Blog and Earnings */}
          <View style={styles.featureRow}>
          {/* Blog Section */}
          <TouchableOpacity 
              style={styles.featureBlock}
            onPress={() => handleNavigate('BlogScreen')}
          >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(33, 150, 243, 0.2)'}]}>
                <MaterialCommunityIcons name="post-outline" size={24} color={colors.blue} />
              </View>
              <Text style={styles.featureBlockText}>Blog</Text>
          </TouchableOpacity>
          
          {/* Messages Section */}
          <TouchableOpacity 
              style={styles.featureBlock}
            onPress={() => handleNavigate('DMListScreen')}
          >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(76, 175, 80, 0.2)'}]}>
                <MaterialCommunityIcons name="message-text" size={24} color={colors.green} />
              </View>
              <Text style={styles.featureBlockText}>Messages</Text>
          </TouchableOpacity>
              </View>
              
          {/* Row 2: Video Chat and Dating */}
          <View style={styles.featureRow}>
            {/* Video Chat Section (formerly Omegle) */}
          <TouchableOpacity 
              style={styles.featureBlock}
            onPress={() => handleNavigate('OmegleScreen')}
          >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(156, 39, 176, 0.2)'}]}>
                <MaterialCommunityIcons name="message-video" size={24} color={colors.purple} />
              </View>
              <Text style={styles.featureBlockText}>Video Chat</Text>
          </TouchableOpacity>
          
          {/* Dating Section */}
          <TouchableOpacity 
              style={styles.featureBlock}
            onPress={() => handleNavigate('DatingScreen')}
          >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(255, 64, 129, 0.2)'}]}>
                <MaterialCommunityIcons name="heart" size={24} color={colors.pink} />
              </View>
              <Text style={styles.featureBlockText}>Dating</Text>
            </TouchableOpacity>
          </View>
          
          {/* Row 3: Suggestions & Feedback and Leaderboard */}
          <View style={styles.featureRow}>
            {/* Suggestions & Feedback Section */}
            <TouchableOpacity 
              style={styles.featureBlock}
              onPress={() => handleNavigate('SuggestionsScreen')}
            >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(0, 188, 212, 0.2)'}]}>
                <MaterialCommunityIcons name="message-text-outline" size={24} color="#00BCD4" />
              </View>
              <Text style={styles.featureBlockText}>Feedback</Text>
          </TouchableOpacity>
            
            {/* Leaderboard Section */}
            <TouchableOpacity 
              style={styles.featureBlock}
              onPress={() => handleNavigate('LeaderboardScreen')}
            >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(255, 152, 0, 0.2)'}]}>
                <MaterialCommunityIcons name="trophy" size={24} color={colors.orange} />
              </View>
              <Text style={styles.featureBlockText}>Leaderboard</Text>
            </TouchableOpacity>
          </View>

          {/* Row 4: Quiz and Ludo side by side */}
          <View style={styles.featureRow}>
            {/* Quiz Section */}
            <TouchableOpacity 
              style={styles.featureBlock}
              onPress={() => handleNavigate('MegaQuizScreen')}
            >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(156, 39, 176, 0.2)'}]}>
                <MaterialCommunityIcons name="brain" size={24} color={colors.purple} />
                  </View>
              <Text style={styles.featureBlockText}>Quiz</Text>
            </TouchableOpacity>
            
            {/* Ludo Section */}
            <TouchableOpacity 
              style={styles.featureBlock}
              onPress={() => handleNavigate('MegaLudoScreen')}
            >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(76, 175, 80, 0.2)'}]}>
                <MaterialCommunityIcons name="dice-multiple" size={24} color={colors.green} />
                  </View>
              <Text style={styles.featureBlockText}>Ludo</Text>
            </TouchableOpacity>
          </View>
              
          {/* Row 5: Chess and IPL Groups side by side */}
          <View style={styles.featureRow}>
            {/* Chess Section */}
            <TouchableOpacity 
              style={styles.featureBlock}
              onPress={() => handleNavigate('MegaChessScreen')}
            >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(33, 150, 243, 0.2)'}]}>
                <MaterialCommunityIcons name="chess-king" size={24} color={colors.blue} />
                  </View>
              <Text style={styles.featureBlockText}>Chess</Text>
            </TouchableOpacity>
            
            {/* IPL Groups Section */}
            <TouchableOpacity 
              style={styles.featureBlock}
              onPress={() => handleNavigate('IPLZoneScreen')}
            >
              <View style={[styles.featureBlockIcon, {backgroundColor: 'rgba(255, 152, 0, 0.2)'}]}>
                <MaterialCommunityIcons name="cricket" size={24} color={colors.orange} />
                  </View>
              <Text style={styles.featureBlockText}>IPL Groups</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Menu sections with Settings heading */}
        <View style={styles.settingsHeaderContainer}>
          <MaterialIcons name="settings" size={24} color="#FFFFFF" />
          <Text style={styles.settingsHeaderText}>Settings</Text>
        </View>
        
        {renderMenuSections()}
        
        {/* Logout Button - less appealing */}
        <TouchableOpacity 
          style={styles.logoutButtonSubtle}
          onPress={handleLogout}
        >
          <MaterialIcons name="logout" size={22} color="#888888" />
          <Text style={styles.logoutTextSubtle}>Logout</Text>
        </TouchableOpacity>
        
        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © 2023 Social Hook. All rights reserved.
          </Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Terms</Text>
            </TouchableOpacity>
            <Text style={styles.footerDivider}>•</Text>
            <TouchableOpacity>
              <Text style={styles.footerLink}>Privacy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Bottom right floating buttons */}
      <View style={styles.bottomRightButtons}>
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={scrollToSettings}
        >
          <MaterialIcons name="settings" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={onClose || (() => navigation.goBack())}
        >
          <MaterialIcons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      
      {/* Profile Options Modal */}
      {renderProfileOptions()}
    </>
  );

  // If we're using direct navigation (not embedded modal), just render the content directly
  if (!onClose) {
    return (
      <View style={styles.container}>
        <StatusBar
          backgroundColor="transparent"
          barStyle="light-content"
          translucent
        />
        {renderContent()}
      </View>
    );
  }

  // If we're using as a modal component embedded in another screen
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <TouchableOpacity
          style={styles.dismissArea}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.sideMenuContainer}>
          <StatusBar
            backgroundColor="transparent"
            barStyle="light-content"
            translucent
          />
          {renderContent()}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  modalContainer: {
    flex: 1,
  },
  dismissArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sideMenuContainer: {
    width: width,
    height: '100%',
    backgroundColor: '#121212',
    shadowColor: '#000',
    shadowOffset: { width: -5, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 15,
  },
  headerBackground: {
    paddingTop: Platform.OS === 'ios' ? 28 : (StatusBar.currentHeight ? StatusBar.currentHeight - 2 : 13),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 1,
    paddingTop: 1,
  },
  backButton: {
    padding: 10,
  },
  searchButton: {
    padding: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  profileSection: {
    margin: 16,
    marginTop: 12,
    padding: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  profileDetails: {
    marginLeft: 12,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileUsername: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 2,
  },
  editProfileButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
  },
  editProfileText: {
    color: '#fff',
    fontWeight: '600',
  },
  statsCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingVertical: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 3,
  },
  statDivider: {
    height: 60,
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 5,
  },
  premiumBanner: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  premiumGradient: {
    padding: 15,
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  premiumTextContainer: {
    flex: 1,
  },
  premiumTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  premiumSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  section: {
    marginBottom: 16,
  },
  sectionHeaderButton: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  sectionHeaderButtonExpanded: {
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowOpacity: 0.3,
  },
  sectionHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    height: 60, // Make it broader in height
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionHeaderIcon: {
    marginRight: 12,
  },
  sectionHeaderText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  footer: {
    marginHorizontal: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  footerText: {
    color: '#aaa',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 8,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLink: {
    color: '#2196F3',
    fontSize: 12,
    fontWeight: '500',
  },
  footerDivider: {
    color: '#aaa',
    marginHorizontal: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 12,
    marginBottom: 8,
    height: 68, // Slightly reduced height
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingItemContent: {
    marginLeft: 14,
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingItemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    marginRight: 6,
    letterSpacing: 0.3,
  },
  settingItemSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 3,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  newBadge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  newBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  proBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  proBadgeText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
  },
  toggleContainer: {
    width: 40,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#4CD964',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleOn: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'white',
    alignSelf: 'flex-end',
  },
  userStatsCardContainer: {
    paddingHorizontal: 16,
    marginBottom: 15,
    width: '100%',
  },
  userStatsCardSimple: {
    borderRadius: 16,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
    backgroundColor: 'rgba(40, 40, 50, 0.8)',
  },
  mainStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  mainStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIconContainerSimple: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  mainStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  mainStatLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 1,
    letterSpacing: 0.5,
  },
  featuresContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  featureTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  featureSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  settingsHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingsHeaderText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
    letterSpacing: 0.5,
  },
  bottomRightButtons: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 1000,
  },
  settingsButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#6A3DE8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  closeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  recentSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  recentSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
    paddingLeft: 8,
  },
  recentItemsContainer: {
    marginTop: 0,
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  recentItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recentItemText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
    marginLeft: 10,
  },
  profileOptionsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  profileOptionsContainer: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 16,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  profileOptionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  profileOptionsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileOptionsCloseButton: {
    padding: 4,
  },
  featureBlocksContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  featureBlock: {
    width: '48%',
    height: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  featureBlockIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureBlockText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F44336',
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 14,
    borderRadius: 12,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  logoutButtonSubtle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 69, 58, 0.15)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 69, 58, 0.3)',
  },
  logoutTextSubtle: {
    color: '#FF453A',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  feedCustomizationBanner: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  feedCustomizationGradient: {
    padding: 15,
  },
  feedCustomizationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  megaFeatureBlock: {
    flex: 1,
    height: 80,
    marginHorizontal: 4,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  megaFeatureGradient: {
    flex: 1,
    padding: 10,
  },
  megaFeatureContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  megaFeatureIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  megaFeatureTextContainer: {
    flex: 1,
  },
  megaFeatureTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  megaFeatureSubtitle: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  megaFeatureLiveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  megaFeatureLiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF0000',
    marginRight: 3,
  },
  megaFeatureLiveText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default SideNavigationScreen; 