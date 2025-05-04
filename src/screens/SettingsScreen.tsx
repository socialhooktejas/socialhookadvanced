import React from 'react';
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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';

interface SettingItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  hasToggle?: boolean;
  isToggled?: boolean;
  onToggle?: (value: boolean) => void;
  color?: string;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  hasToggle,
  isToggled,
  onToggle,
  color = '#2196F3',
}) => {
  const scale = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.7}
    >
      <Animated.View
        style={[
          styles.settingItem,
          { transform: [{ scale }] },
        ]}
      >
        <View style={styles.settingItemLeft}>
          <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
            <Icon name={icon} size={24} color={color} />
          </View>
          <View style={styles.settingItemContent}>
            <Text style={styles.settingItemTitle}>{title}</Text>
            {subtitle && (
              <Text style={styles.settingItemSubtitle}>{subtitle}</Text>
            )}
          </View>
        </View>
        {hasToggle ? (
          <Switch
            value={isToggled}
            onValueChange={onToggle}
            trackColor={{ false: '#767577', true: `${color}50` }}
            thumbColor={isToggled ? color : '#f4f3f4'}
          />
        ) : (
          <Icon name="chevron-right" size={24} color="#999" />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const SettingsScreen = () => {
  const navigation = useNavigation();
  const [notifications, setNotifications] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(false);
  const [biometric, setBiometric] = React.useState(false);

  const sections = [
    {
      title: 'Account Settings',
      items: [
        {
          icon: 'account-circle',
          title: 'Edit Profile',
          subtitle: 'Change your profile information',
          color: '#2196F3',
        },
        {
          icon: 'email',
          title: 'Email Preferences',
          subtitle: 'Manage your email settings',
          color: '#4CAF50',
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          icon: 'shield-lock',
          title: 'Privacy Settings',
          subtitle: 'Control your privacy options',
          color: '#FF9800',
        },
        {
          icon: 'fingerprint',
          title: 'Biometric Lock',
          subtitle: 'Secure your account with biometrics',
          hasToggle: true,
          isToggled: biometric,
          onToggle: setBiometric,
          color: '#9C27B0',
        },
      ],
    },
    {
      title: 'Notifications',
      items: [
        {
          icon: 'bell',
          title: 'Push Notifications',
          subtitle: 'Manage your notifications',
          hasToggle: true,
          isToggled: notifications,
          onToggle: setNotifications,
          color: '#F44336',
        },
      ],
    },
    {
      title: 'Appearance',
      items: [
        {
          icon: 'theme-light-dark',
          title: 'Dark Mode',
          subtitle: 'Toggle dark mode theme',
          hasToggle: true,
          isToggled: darkMode,
          onToggle: setDarkMode,
          color: '#607D8B',
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'help-circle',
          title: 'Help Center',
          subtitle: 'Get help with your account',
          color: '#00BCD4',
        },
        {
          icon: 'information',
          title: 'About',
          subtitle: 'App version and information',
          color: '#795548',
        },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="transparent"
        barStyle="light-content"
        translucent
      />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {sections.map((section, index) => (
          <View key={index} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item, itemIndex) => (
              <SettingItem key={itemIndex} {...item} />
            ))}
          </View>
        ))}

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => console.log('Logout')}
        >
          <Icon name="logout" size={24} color="#FF5252" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 16,
    marginLeft: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingItemContent: {
    flex: 1,
  },
  settingItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  settingItemSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF5252',
    marginLeft: 8,
  },
});

export default SettingsScreen;
