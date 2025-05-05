import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
  Switch,
  Animated,
  Image,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

// Get screen dimensions for responsive UI
const { width } = Dimensions.get('window');

interface SettingItemProps {
  icon: string;
  iconType?: 'material-community' | 'material' | 'fontawesome';
  title: string;
  subtitle?: string;
  onPress?: () => void;
  hasToggle?: boolean;
  isToggled?: boolean;
  onToggle?: (value: boolean) => void;
  color?: string;
  badge?: string | number;
  isNew?: boolean;
  isPro?: boolean;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  iconType = 'material-community',
  title,
  subtitle,
  onPress,
  hasToggle,
  isToggled,
  onToggle,
  color = '#2196F3',
  badge,
  isNew,
  isPro,
}) => {
  const scale = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const renderIcon = () => {
    switch (iconType) {
      case 'material':
        return <MaterialIcons name={icon} size={24} color={color} />;
      case 'fontawesome':
        return <FontAwesome name={icon} size={24} color={color} />;
      default:
        return <Icon name={icon} size={24} color={color} />;
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.7}
      disabled={hasToggle}
    >
      <Animated.View
        style={[
          styles.settingItem,
          { transform: [{ scale }] },
        ]}
      >
        <View style={styles.settingItemLeft}>
          <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
            {renderIcon()}
          </View>
          <View style={styles.settingItemContent}>
            <View style={styles.titleContainer}>
              <Text style={[styles.settingItemTitle, darkMode ? {} : styles.lightText]}>{title}</Text>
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
            {subtitle && (
              <Text style={[styles.settingItemSubtitle, darkMode ? {} : styles.lightSubText]}>{subtitle}</Text>
            )}
          </View>
        </View>
        
        <View style={styles.settingItemRight}>
          {badge && (
            <View style={[styles.badge, { backgroundColor: color }]}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
          
          {hasToggle ? (
            <Switch
              value={isToggled}
              onValueChange={onToggle}
              trackColor={{ false: darkMode ? '#767577' : '#D1D1D6', true: `${color}50` }}
              thumbColor={isToggled ? color : darkMode ? '#f4f3f4' : '#FFFFFF'}
              ios_backgroundColor={darkMode ? '#3E3E3E' : '#D1D1D6'}
            />
          ) : (
            <Icon name="chevron-right" size={24} color={darkMode ? '#999' : '#8E8E93'} />
          )}
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

// Section Header Component
const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <View style={styles.sectionHeader}>
    <Text style={[styles.sectionTitle, darkMode ? {} : styles.lightText]}>{title}</Text>
    <View style={[styles.sectionDivider, darkMode ? {} : styles.lightDivider]} />
  </View>
);

// Global state for theme
let darkMode = true;

const SettingsScreen = () => {
  const navigation = useNavigation();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  
  // Update global darkMode variable when theme changes
  useEffect(() => {
    darkMode = theme === 'dark';
  }, [theme]);

  // State for all settings
  const [notifications, setNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [messageNotifications, setMessageNotifications] = useState(true);
  const [commentNotifications, setCommentNotifications] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [dataSync, setDataSync] = useState(true);
  const [locationServices, setLocationServices] = useState(true);
  const [autoplay, setAutoplay] = useState(true);
  const [saveData, setSaveData] = useState(false);
  const [profileVisibility, setProfileVisibility] = useState('public');

  const sections = [
    {
      title: 'Account Settings',
      items: [
        {
          icon: 'account-circle',
          title: 'Edit Profile',
          subtitle: 'Change your profile information and visibility',
          color: '#2196F3',
          onPress: () => console.log('Edit Profile'),
        },
        {
          icon: 'account-check',
          title: 'Verification Status',
          subtitle: 'Verified ✓',
          color: '#4CAF50',
          onPress: () => console.log('Verification'),
        },
        {
          icon: 'at',
          title: 'Username',
          subtitle: '@socialuser',
          color: '#673AB7',
          onPress: () => console.log('Change Username'),
        },
        {
          icon: 'lock-reset',
          title: 'Change Password',
          subtitle: 'Update your security credentials',
          color: '#F44336',
          onPress: () => console.log('Change Password'),
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          icon: 'shield-account',
          title: 'Privacy Settings',
          subtitle: 'Control who can see your content',
          color: '#FF9800',
          onPress: () => console.log('Privacy Settings'),
        },
        {
          icon: 'earth',
          title: 'Profile Visibility',
          subtitle: profileVisibility === 'public' ? 'Public profile' : 'Private profile',
          color: '#009688',
          onPress: () => setProfileVisibility(profileVisibility === 'public' ? 'private' : 'public'),
        },
        {
          icon: 'account-lock',
          title: 'Blocked Accounts',
          subtitle: 'Manage your blocked users',
          color: '#795548',
          badge: 2,
          onPress: () => console.log('Blocked Accounts'),
        },
        {
          icon: 'fingerprint',
          title: 'Biometric Authentication',
          subtitle: 'Secure your account with biometrics',
          hasToggle: true,
          isToggled: biometric,
          onToggle: setBiometric,
          color: '#9C27B0',
        },
        {
          icon: 'two-factor-authentication',
          iconType: 'material-community' as const,
          title: 'Two-Factor Authentication',
          subtitle: 'Add an extra layer of security',
          hasToggle: true,
          isToggled: twoFactor,
          onToggle: setTwoFactor,
          color: '#E91E63',
          isNew: true,
        },
        {
          icon: 'history',
          title: 'Login Activity',
          subtitle: 'See where you are logged in',
          color: '#607D8B',
          onPress: () => console.log('Login Activity'),
        },
      ],
    },
    {
      title: 'Notification Preferences',
      items: [
        {
          icon: 'bell',
          title: 'Push Notifications',
          subtitle: 'Receive alerts on your device',
          hasToggle: true,
          isToggled: notifications,
          onToggle: setNotifications,
          color: '#F44336',
        },
        {
          icon: 'email-outline',
          title: 'Email Notifications',
          subtitle: 'Receive updates via email',
          hasToggle: true,
          isToggled: emailNotifications,
          onToggle: setEmailNotifications,
          color: '#4CAF50',
        },
        {
          icon: 'message-text',
          title: 'Message Notifications',
          subtitle: 'Alerts for new messages',
          hasToggle: true,
          isToggled: messageNotifications,
          onToggle: setMessageNotifications,
          color: '#2196F3',
        },
        {
          icon: 'comment-text-multiple',
          title: 'Comment Notifications',
          subtitle: 'Alerts for comments on your posts',
          hasToggle: true,
          isToggled: commentNotifications,
          onToggle: setCommentNotifications,
          color: '#FF9800',
        },
      ],
    },
    {
      title: 'Content & Display',
      items: [
        {
          icon: 'theme-light-dark',
          title: 'Theme',
          subtitle: theme === 'dark' ? 'Dark Mode' : 'Light Mode',
          hasToggle: true,
          isToggled: theme === 'dark',
          onToggle: (value: boolean) => setTheme(value ? 'dark' : 'light'),
          color: '#607D8B',
        },
        {
          icon: 'play-circle',
          title: 'Auto-play Videos',
          subtitle: 'Play videos automatically while scrolling',
          hasToggle: true,
          isToggled: autoplay,
          onToggle: setAutoplay,
          color: '#8BC34A',
        },
        {
          icon: 'data-usage',
          title: 'Data Saver Mode',
          subtitle: 'Reduce data usage while browsing',
          hasToggle: true,
          isToggled: saveData,
          onToggle: setSaveData,
          color: '#00BCD4',
        },
        {
          icon: 'translate',
          title: 'Language',
          subtitle: 'English (US)',
          color: '#3F51B5',
          onPress: () => console.log('Language'),
        },
      ],
    },
    {
      title: 'Data & Permissions',
      items: [
        {
          icon: 'database-sync',
          title: 'Sync Data',
          subtitle: 'Keep your data in sync across devices',
          hasToggle: true,
          isToggled: dataSync,
          onToggle: setDataSync,
          color: '#4CAF50',
        },
        {
          icon: 'map-marker',
          title: 'Location Services',
          subtitle: 'Allow app to access your location',
          hasToggle: true,
          isToggled: locationServices,
          onToggle: setLocationServices,
          color: '#FF5722',
        },
        {
          icon: 'download',
          title: 'Download My Data',
          subtitle: 'Get a copy of your data',
          color: '#009688',
          onPress: () => console.log('Download Data'),
        },
      ],
    },
    {
      title: 'Premium Features',
      items: [
        {
          icon: 'crown',
          title: 'Upgrade to Premium',
          subtitle: 'Get exclusive features and benefits',
          color: '#FFC107',
          onPress: () => console.log('Upgrade'),
          isPro: true,
        },
        {
          icon: 'incognito',
          title: 'Ghost Mode',
          subtitle: 'Browse without being seen',
          color: '#9C27B0',
          onPress: () => console.log('Ghost Mode'),
          isPro: true,
        },
        {
          icon: 'star',
          title: 'Advanced Analytics',
          subtitle: 'Detailed insights for your content',
          color: '#2196F3',
          onPress: () => console.log('Analytics'),
          isPro: true,
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'help-circle',
          title: 'Help Center',
          subtitle: 'Get assistance with your account',
          color: '#00BCD4',
          onPress: () => console.log('Help'),
        },
        {
          icon: 'bug',
          title: 'Report a Problem',
          subtitle: 'Let us know about any issues',
          color: '#FF5722',
          onPress: () => console.log('Report'),
        },
        {
          icon: 'information',
          title: 'About',
          subtitle: 'Version 2.1.0',
          color: '#795548',
          onPress: () => console.log('About'),
        },
      ],
    },
  ];

  const getContainerStyle = () => {
    return [
      styles.container,
      theme === 'light' && styles.lightContainer
    ];
  };

  return (
    <View style={getContainerStyle()}>
      <StatusBar
        backgroundColor="transparent"
        barStyle={theme === 'dark' ? "light-content" : "dark-content"}
        translucent
      />
      
      {theme === 'dark' ? (
        <LinearGradient
          colors={['#1a1a1a', '#121212']}
          style={styles.headerBackground}
        >
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="arrow-left" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Settings</Text>
            <TouchableOpacity style={styles.searchButton}>
              <Icon name="magnify" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      ) : (
        <View style={styles.lightHeaderBackground}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Icon name="arrow-left" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, styles.lightHeaderTitle]}>Settings</Text>
            <TouchableOpacity style={styles.searchButton}>
              <Icon name="magnify" size={24} color="#333" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileSection}>
          <View style={styles.profileInfo}>
            <Image
              source={{ uri: 'https://randomuser.me/api/portraits/men/32.jpg' }}
              style={styles.profileImage}
            />
            <View style={styles.profileDetails}>
              <Text style={[styles.profileName, theme === 'light' && styles.lightText]}>John Doe</Text>
              <Text style={[styles.profileUsername, theme === 'light' && styles.lightSubText]}>@johndoe</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={[styles.editProfileButton, theme === 'light' && styles.lightEditButton]}
            onPress={() => console.log('Edit Profile')}
          >
            <Text style={[styles.editProfileText, theme === 'light' && styles.lightEditText]}>View Profile</Text>
          </TouchableOpacity>
        </View>

        {sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <SectionHeader title={section.title} />
            {section.items.map((item, itemIndex) => (
              <SettingItem key={itemIndex} {...item} />
            ))}
          </View>
        ))}

        <TouchableOpacity
          style={[styles.logoutButton, theme === 'light' && styles.lightLogoutButton]}
          onPress={() => console.log('Logout')}
        >
          <Icon name="logout" size={24} color={theme === 'dark' ? "#FF5252" : "#D32F2F"} />
          <Text style={[styles.logoutText, theme === 'light' && styles.lightLogoutText]}>Logout</Text>
        </TouchableOpacity>
        
        <View style={styles.footer}>
          <Text style={[styles.footerText, theme === 'light' && styles.lightFooterText]}>
            © 2023 Social Hook. All rights reserved.
          </Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity>
              <Text style={[styles.footerLink, theme === 'light' && styles.lightFooterLink]}>Terms</Text>
            </TouchableOpacity>
            <Text style={[styles.footerDivider, theme === 'light' && styles.lightFooterText]}>•</Text>
            <TouchableOpacity>
              <Text style={[styles.footerLink, theme === 'light' && styles.lightFooterLink]}>Privacy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  lightContainer: {
    backgroundColor: '#F2F2F7',
  },
  headerBackground: {
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight,
  },
  lightHeaderBackground: {
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  lightHeaderTitle: {
    color: '#000',
  },
  searchButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  profileSection: {
    margin: 16,
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: width - 32,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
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
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
    marginBottom: 6,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    marginBottom: 8,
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
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingItemContent: {
    marginLeft: 12,
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginRight: 6,
  },
  settingItemSubtitle: {
    fontSize: 13,
    color: '#aaa',
    marginTop: 2,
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
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: 'rgba(255, 82, 82, 0.1)',
    borderRadius: 12,
  },
  logoutText: {
    color: '#FF5252',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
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
  // Light theme styles
  lightText: {
    color: '#000',
  },
  lightSubText: {
    color: '#666',
  },
  lightDivider: {
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  lightEditButton: {
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
  },
  lightEditText: {
    color: '#2196F3',
  },
  lightLogoutButton: {
    backgroundColor: 'rgba(211, 47, 47, 0.1)',
  },
  lightLogoutText: {
    color: '#D32F2F',
  },
  lightFooterText: {
    color: '#666',
  },
  lightFooterLink: {
    color: '#2196F3',
  },
});

export default SettingsScreen;
