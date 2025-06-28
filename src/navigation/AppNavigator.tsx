import React, { useRef } from 'react';
import { 
  NavigationContainer,
  createStackNavigator,
  createBottomTabNavigator
} from '../utils/navigationCompatibility';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, Image, Dimensions } from 'react-native';
import { colors } from '../utils/theme';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { setNavigationRef } from '../services/CallManager';

// Get screen dimensions
const { height } = Dimensions.get('window');

// Screens
import SplashScreen from '../screens/SplashScreen';
import AuthScreen from '../screens/AuthScreen';
import InterestsScreen from '../screens/InterestsScreen';

// Placeholder screens - will be replaced with actual screens later
import HomeScreen from '../screens/HomeScreen';
import ExploreScreen from '../screens/ExploreScreen';
import CreatePostScreen from '../screens/CreatePostScreen';
import CreateOptionsScreen from '../screens/CreateOptionsScreen';
import CreateOptionsNewScreen from '../screens/CreateOptionsNewScreen';
import ProfileScreen from '../screens/ProfileScreen';
import GroupScreen from '../screens/GroupScreen';
import DynamicGroupScreen from '../screens/DynamicGroupScreen';
import CommentsScreen from '../screens/CommentsScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import BlogScreen from '../screens/BlogScreen';
import BlogDetailsScreen from '../screens/BlogDetailsScreen';
import RedirectScreen from '../screens/RedirectScreen';
import UnifiedReelsStream from '../screens/UnifiedReelsStream';
import WithdrawScreen from '../screens/WithdrawScreen';
import NotificationScreen from '../screens/NotificationScreen';
import EarningsHubScreen from '../screens/EarningsHubScreen';
import FileShareScreen from '../screens/FileShareScreen';
import BrowserScreen from '../screens/BrowserScreen';
import VpnScreen from '../screens/VpnScreen';
import WebTorrentScreen from '../screens/WebTorrentScreen';
import VideoDownloaderScreen from '../screens/VideoDownloaderScreen';
import SecuritySuiteScreen from '../screens/SecuritySuiteScreen';
import ScraperScreen from '../screens/ScraperScreen';
import CallDemoScreen from '../screens/CallDemoScreen';
import AdvancedAnalyticsScreen from '../screens/AdvancedAnalyticsScreen';
import PointsScreen from '../screens/PointsScreen';
import SubscriptionScreen from '../screens/SubscriptionScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SuggestionsScreen from '../screens/SuggestionsScreen';
import RandomVideoChat from '../screens/RandomVideoChat';
import DatingScreen from '../screens/DatingScreen';
import LiveCricketDebateScreen from '../screens/LiveCricketDebateScreen';
import QuickReadsScreen from '../screens/ShortVideoScreen';
import CompetitionBattlesScreen from '../screens/CompetitionBattlesScreen';
import MediaPickerScreen from '../screens/MediaPickerScreen';
import ImageEditorScreen from '../screens/ImageEditorScreen';
import VideoEditorScreen from '../screens/VideoEditorScreen';
import CreateGroupScreen from '../screens/CreateGroupScreen';
import MultiPostCreatorScreen from '../screens/MultiPostCreatorScreen';
import BlogCreatorScreen from '../screens/BlogCreatorScreen';
import ComicCreatorScreen from '../screens/ComicCreatorScreen';
import SideNavigationScreen from '../screens/SideNavigationScreen';
import StoryCreatorScreen from '../screens/StoryCreatorScreen';
import ConfessionCreatorScreen from '../screens/ConfessionCreatorScreen';
import HotOrNotCreatorScreen from '../screens/HotOrNotCreatorScreen';
import ReviewCreatorScreen from '../screens/ReviewCreatorScreen';
import AnonymousCreatorScreen from '../screens/AnonymousCreatorScreen';
import StatusScreen from '../screens/StatusScreen';
import StatusExploreScreen from '../screens/StatusExploreScreen';
import StatusViewScreen from '../screens/StatusViewScreen';
import DMListScreen from '../screens/DMListScreen';
import DMChatScreen from '../screens/DMChatScreen';
import MegaQuizScreen from '../screens/MegaQuizScreen';
import MegaLudoScreen from '../screens/MegaLudoScreen';
import MegaChessScreen from '../screens/MegaChessScreen';
import IPLZoneScreen from '../screens/IPLZoneScreen';
import LudoGameScreen from '../screens/LudoGameScreen';
import ChessGameScreen from '../screens/ChessGameScreen';

// Import icons
const homeIcon = require('../assets/icons/homepage.png');
const exploreIcon = require('../assets/icons/compass.png');
const plusIcon = require('../assets/icons/plus.png');
const profileIcon = require('../assets/icons/user.png');

// Type definitions
export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Interests: undefined;
  Main: undefined;
  CreateOptionsScreen: undefined;
  CreateGroupScreen: { isDynamicGroup?: boolean };
  GroupScreen: { groupId: string; groupName?: string; debateTopic?: string; debateType?: 'vs' | 'poll' };
  DynamicGroupScreen: { groupId: string; groupName?: string; debateTopic?: string; debateType?: 'vs' | 'poll' };
  CommentsScreen: {
    commentCount?: number;
    postOwnerUsername?: string;
    postOwnerAvatar?: string;
    isPostOwnerVerified?: boolean;
    postCaption?: string;
  };
  LeaderboardScreen: undefined;
  BlogDetailsScreen: { blog: any };
  BlogCreatorScreen: undefined;
  RedirectScreen: { videoUrl?: string; title?: string };
  ExploreScreen: { focusSearch?: boolean };
  UnifiedReelsStream: undefined;
  WithdrawScreen: undefined;
  EarningsHubScreen: undefined;
  NotificationScreen: undefined;
  FileShareScreen: undefined;
  BrowserScreen: undefined;
  VpnScreen: undefined;
  WebTorrentScreen: undefined;
  VideoDownloaderScreen: undefined;
  SecuritySuiteScreen: undefined;
  ScraperScreen: { searchQuery?: string };
  CallDemoScreen: undefined;
  BlogScreen: undefined;
  AdvancedAnalyticsScreen: undefined;
  PointsScreen: undefined;
  SubscriptionScreen: undefined;
  SettingsScreen: undefined;
  SuggestionsScreen: undefined;
  RandomVideoChat: { fromDating?: boolean };
  DatingScreen: { fromVideoChat?: boolean };
  LiveCricketDebateScreen: undefined;
  ShortVideoScreen: undefined;
  CompetitionBattles: undefined;
  MediaPickerScreen: undefined;
  CreatePostScreen: {
    mediaType?: 'image' | 'video';
    mediaUri?: string;
    editedUri?: string;
  };
  ImageEditorScreen: { 
    imageUri: string;
    mediaType?: 'photo' | 'video';
    isVideo?: boolean;
  };
  VideoEditorScreen: {
    videoUri: string;
    duration?: number;
    thumbnail?: string;
  };
  MultiPostCreatorScreen: undefined;
  SideNavigationScreen: undefined;
  ComicCreatorScreen: undefined;
  StoryCreatorScreen: undefined;
  ConfessionCreatorScreen: undefined;
  AnonymousCreatorScreen: undefined;
  HotOrNotCreatorScreen: undefined;
  ReviewCreatorScreen: undefined;
  StatusScreen: undefined;
  StatusExploreScreen: undefined;
  StatusViewScreen: {
    status?: any;
    user?: any;
    initialStatusIndex?: number;
  };
  DMListScreen: undefined;
  DMChatScreen: {
    conversation?: any;
  };
  MegaQuizScreen: undefined;
  MegaLudoScreen: undefined;
  MegaChessScreen: undefined;
  IPLZoneScreen: undefined;
  LudoGameScreen: undefined;
  ChessGameScreen: undefined;
};

// Type definitions
export type MainTabParamList = {
  Home: undefined;
  Explore: { focusSearch?: boolean };
  CreateOptions: undefined;
  CreateOptionsNew: undefined;
  CreatePost: undefined;
  Blogs: undefined;
  Profile: undefined;
  GroupScreen: { groupId: string; groupName?: string; debateTopic?: string; debateType?: 'vs' | 'poll' };
};

// Create navigators
const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Custom Tab Bar Icons - using PNG icons
interface TabIconProps {
  focused: boolean;
}

const HomeIcon: React.FC<TabIconProps> = ({ focused }) => (
  <View style={styles.iconContainer}>
    <Image 
      source={homeIcon} 
      style={[
        styles.tabIconImage, 
        { tintColor: focused ? 'white' : 'rgba(255,255,255,0.7)' }
      ]} 
    />
    <Text 
      style={[styles.tabLabel, focused && styles.tabLabelActive]}
      numberOfLines={1}
    >
      Home
    </Text>
  </View>
);

const ExploreIcon: React.FC<TabIconProps> = ({ focused }) => (
  <View style={styles.iconContainer}>
    <Image 
      source={exploreIcon} 
      style={[
        styles.tabIconImage, 
        { tintColor: focused ? 'white' : 'rgba(255,255,255,0.7)' }
      ]} 
    />
    <Text 
      style={[
        styles.tabLabel, 
        focused && styles.tabLabelActive,
        { fontSize: 9 }
      ]}
      numberOfLines={1}
    >
      Explore
    </Text>
  </View>
);

const CreatePostIcon: React.FC = () => (
  <View style={styles.iconContainer}>
    <View style={styles.createPostContainer}>
      <Image 
        source={plusIcon} 
        style={[
          styles.createPostImage,
          { tintColor: 'white' }
        ]} 
      />
    </View>
  </View>
);

const BlogsIcon: React.FC<TabIconProps> = ({ focused }) => (
  <View style={styles.iconContainer}>
    <MaterialIcons 
      name="language" 
      size={24} 
      color={focused ? 'white' : 'rgba(255,255,255,0.7)'} 
    />
    <Text 
      style={[styles.tabLabel, focused && styles.tabLabelActive]}
      numberOfLines={1}
    >
      Browser
    </Text>
  </View>
);

const ProfileIcon: React.FC<TabIconProps> = ({ focused }) => (
  <View style={styles.iconContainer}>
    <Image 
      source={profileIcon} 
      style={[
        styles.tabIconImage, 
        { tintColor: focused ? 'white' : 'rgba(255,255,255,0.7)' }
      ]} 
    />
    <Text 
      style={[styles.tabLabel, focused && styles.tabLabelActive]}
      numberOfLines={1}
    >
      Profile
    </Text>
  </View>
);

// Main Tab Navigator
const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#8e8e8e',
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarItemStyle: {
          alignItems: 'center',
          justifyContent: 'center',
        },
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{
          tabBarIcon: ({ focused }) => <HomeIcon focused={focused} /> 
        }}
      />
      <Tab.Screen 
        name="Explore" 
        component={ExploreScreen} 
        options={{
          tabBarIcon: ({ focused }) => <ExploreIcon focused={focused} /> 
        }}
      />
      <Tab.Screen
        name="CreateOptions"
        component={CreateOptionsNewScreen}
        options={{ 
          tabBarIcon: () => <CreatePostIcon /> 
        }}
      />
      <Tab.Screen 
        name="CreatePost" 
        component={CreatePostScreen} 
        options={{
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' }
        }}
      />
      <Tab.Screen 
        name="Blogs"
        component={BrowserScreen}
        options={{
          tabBarIcon: ({ focused }) => <BlogsIcon focused={focused} /> 
        }}
      />
      <Tab.Screen 
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => <ProfileIcon focused={focused} /> 
        }}
      />
      <Tab.Screen 
        name="GroupScreen" 
        component={GroupScreen} 
        options={{
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' }
        }}
      />
    </Tab.Navigator>
  );
};

// Root Navigator
const AppNavigator = () => {
  const navigationRef = useRef(null);

  return (
    <SafeAreaProvider>
      <NavigationContainer 
        ref={(ref) => {
          // @ts-ignore - Set the navigation ref for the CallManager
          navigationRef.current = ref;
          setNavigationRef(ref);
        }}
      >
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Auth" component={AuthScreen} />
          <Stack.Screen name="Interests" component={InterestsScreen} />
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen name="CreatePostScreen" component={CreatePostScreen} />
          <Stack.Screen name="CreateOptionsScreen" component={CreateOptionsScreen} />
          <Stack.Screen name="CreateGroupScreen" component={CreateGroupScreen} />
          <Stack.Screen name="GroupScreen" component={GroupScreen} />
          <Stack.Screen name="DynamicGroupScreen" component={DynamicGroupScreen} />
          <Stack.Screen 
            name="CommentsScreen" 
            component={CommentsScreen} 
            options={{
              presentation: 'modal',
              cardStyle: { backgroundColor: 'transparent' },
              cardOverlayEnabled: true,
              cardStyleInterpolator: ({ current: { progress } }) => ({
                cardStyle: {
                  opacity: progress.interpolate({
                    inputRange: [0, 0.5, 0.9, 1],
                    outputRange: [0, 0.25, 0.7, 1],
                  }),
                  transform: [
                    {
                      translateY: progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [height, 0],
                      }),
                    },
                  ],
                },
                overlayStyle: {
                  opacity: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 0.5],
                  }),
                },
              }),
            }}
          />
          <Stack.Screen 
            name="LeaderboardScreen" 
            component={LeaderboardScreen} 
          />
          <Stack.Screen 
            name="BlogDetailsScreen" 
            component={BlogDetailsScreen} 
          />
          <Stack.Screen 
            name="BlogScreen" 
            component={BlogScreen} 
          />
          <Stack.Screen 
            name="BlogCreatorScreen" 
            component={BlogCreatorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="RedirectScreen" 
            component={RedirectScreen} 
          />
          <Stack.Screen 
            name="ExploreScreen" 
            component={ExploreScreen} 
          />
          <Stack.Screen name="UnifiedReelsStream" component={UnifiedReelsStream} />
          <Stack.Screen name="WithdrawScreen" component={WithdrawScreen} />
          <Stack.Screen name="EarningsHubScreen" component={EarningsHubScreen} />
          <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
          <Stack.Screen name="FileShareScreen" component={FileShareScreen} />
          <Stack.Screen name="BrowserScreen" component={BrowserScreen} />
          <Stack.Screen name="VpnScreen" component={VpnScreen} />
          <Stack.Screen name="WebTorrentScreen" component={WebTorrentScreen} />
          <Stack.Screen name="VideoDownloaderScreen" component={VideoDownloaderScreen} />
          <Stack.Screen name="SecuritySuiteScreen" component={SecuritySuiteScreen} />
          <Stack.Screen name="ScraperScreen" component={ScraperScreen} />
          <Stack.Screen name="CallDemoScreen" component={CallDemoScreen} options={{ headerShown: false }} />
          <Stack.Screen name="AdvancedAnalyticsScreen" component={AdvancedAnalyticsScreen} />
          <Stack.Screen name="PointsScreen" component={PointsScreen} />
          <Stack.Screen 
            name="SubscriptionScreen" 
            component={SubscriptionScreen} 
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen 
            name="SettingsScreen" 
            component={SettingsScreen} 
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen 
            name="SideNavigationScreen" 
            component={SideNavigationScreen} 
            options={{
              headerShown: false,
              presentation: 'modal',
            }}
          />
          <Stack.Screen 
            name="SuggestionsScreen" 
            component={SuggestionsScreen} 
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen 
            name="RandomVideoChat" 
            component={RandomVideoChat} 
            options={{
              headerShown: false,
              animation: 'fade',
            }}
          />
          <Stack.Screen 
            name="DatingScreen" 
            component={DatingScreen} 
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen 
            name="LiveCricketDebateScreen" 
            component={LiveCricketDebateScreen} 
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen name="ShortVideoScreen" component={QuickReadsScreen} />
          <Stack.Screen 
            name="CompetitionBattles" 
            component={CompetitionBattlesScreen} 
            options={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
          <Stack.Screen 
            name="MediaPickerScreen" 
            component={MediaPickerScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="ImageEditorScreen" 
            component={ImageEditorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="VideoEditorScreen" 
            component={VideoEditorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="MultiPostCreatorScreen" 
            component={MultiPostCreatorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="ComicCreatorScreen" 
            component={ComicCreatorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="StoryCreatorScreen" 
            component={StoryCreatorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="ConfessionCreatorScreen" 
            component={ConfessionCreatorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="HotOrNotCreatorScreen" 
            component={HotOrNotCreatorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="ReviewCreatorScreen" 
            component={ReviewCreatorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="AnonymousCreatorScreen" 
            component={AnonymousCreatorScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="StatusScreen" 
            component={StatusScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="StatusExploreScreen" 
            component={StatusExploreScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="StatusViewScreen" 
            component={StatusViewScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="DMListScreen" 
            component={DMListScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="DMChatScreen" 
            component={DMChatScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="MegaQuizScreen" 
            component={MegaQuizScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="MegaLudoScreen" 
            component={MegaLudoScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="MegaChessScreen" 
            component={MegaChessScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="IPLZoneScreen" 
            component={IPLZoneScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="LudoGameScreen" 
            component={LudoGameScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="ChessGameScreen" 
            component={ChessGameScreen}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    backgroundColor: '#000000',
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255,255,255,0.2)',
    elevation: 0,
    height: 50,
    paddingTop: 8,
    paddingBottom: 4,
    shadowColor: 'transparent',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    paddingTop: 0,
  },
  tabIconImage: {
    width: 22,
    height: 22,
    marginBottom: 4,
    resizeMode: 'contain',
  },
  tabLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    width: 50,
    marginTop: 2,
  },
  tabLabelActive: {
    color: 'white',
    fontWeight: '700',
  },
  createPostContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(20,20,20,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 0,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  createPostImage: {
    width: 26,
    height: 26,
    resizeMode: 'contain',
    tintColor: '#FFFFFF',
  },
});

export default AppNavigator;

