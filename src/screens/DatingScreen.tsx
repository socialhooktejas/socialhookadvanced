// Example usage in your app:
// src/screens/DatingScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  StyleSheet, 
  SafeAreaView, 
  Alert, 
  ActivityIndicator, 
  Text, 
  TouchableOpacity, 
  Image, 
  Modal, 
  StatusBar,
  Animated,
  Dimensions,
  Platform
} from 'react-native';
import { DatingCard, UserProfile } from '../components/DatingCard';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Enhanced mock data for demonstration
const mockProfiles: UserProfile[] = [
  {
    id: '1',
    name: 'Jessica',
    age: 28,
    bio: 'Adventure-seeking photographer who loves exploring hidden trails and capturing breathtaking landscapes. Love deep conversations over coffee and spontaneous road trips.',
    location: 'New York, NY',
    distance: 2,
    compatibilityScore: 85,
    images: [
      'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330',
      'https://images.unsplash.com/photo-1524638431109-93d95c968f03'
    ],
    interests: ['Photography', 'Hiking', 'Coffee', 'Reading', 'Travel'],
    occupation: 'Photographer',
    education: 'Art Institute',
    lookingFor: 'relationship',
    verified: true,
    lastActive: 'Online now'
  },
  {
    id: '2',
    name: 'Michael',
    age: 31,
    bio: 'Tech enthusiast and fitness junkie. I split my time between coding innovative solutions and exploring beautiful trails. Always open to trying new cuisines and craft beers.',
    location: 'Brooklyn, NY',
    distance: 5,
    compatibilityScore: 78,
    images: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6',
      'https://images.unsplash.com/photo-1583864697784-a0efc8379f70',
      'https://images.unsplash.com/photo-1488161628813-04466f872be2'
    ],
    interests: ['Technology', 'Fitness', 'Coffee', 'Hiking', 'Craft Beer'],
    occupation: 'Software Engineer',
    education: 'MIT',
    lookingFor: 'casual',
    verified: true,
    lastActive: '1 hour ago'
  },
  {
    id: '3',
    name: 'Emma',
    age: 26,
    bio: 'Creative soul with a passion for music and artistry. Spend my days teaching piano and my evenings exploring local art galleries. Looking for someone to share these experiences with.',
    location: 'Manhattan, NY',
    distance: 3,
    compatibilityScore: 92,
    images: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518',
      'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91'
    ],
    interests: ['Music', 'Art', 'Cooking', 'Concerts', 'Wine Tasting'],
    occupation: 'Music Teacher',
    education: 'Juilliard',
    lookingFor: 'relationship',
    verified: false,
    lastActive: '2 hours ago'
  },
  {
    id: '4',
    name: 'James',
    age: 30,
    bio: 'Culinary adventurer with a flair for turning ordinary ingredients into extraordinary dishes. Travel enthusiast with a goal to experience cuisines across all continents.',
    location: 'Queens, NY',
    distance: 8,
    compatibilityScore: 75,
    images: [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7',
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce'
    ],
    interests: ['Cooking', 'Travel', 'Sports', 'Food', 'Hiking'],
    occupation: 'Chef',
    education: 'Culinary Institute',
    lookingFor: 'casual',
    verified: true,
    lastActive: 'Yesterday'
  },
  {
    id: '5',
    name: 'Sophia',
    age: 27,
    bio: 'Bibliophile and nature enthusiast. I find peace in quiet corners with good books and tranquil forest paths. Looking for a kindred spirit to share deep conversations and starry nights.',
    location: 'Jersey City, NJ',
    distance: 10,
    compatibilityScore: 88,
    images: [
      'https://images.unsplash.com/photo-1513732822839-24f03a92f633',
      'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e',
      'https://images.unsplash.com/photo-1525735765456-7f67273a9d93'
    ],
    interests: ['Reading', 'Nature', 'Hiking', 'Coffee', 'Stargazing'],
    occupation: 'Librarian',
    education: 'Columbia University',
    lookingFor: 'relationship',
    verified: true,
    lastActive: 'Online now'
  },
  {
    id: '6',
    name: 'Daniel',
    age: 29,
    bio: 'Startup founder with a passion for innovation and sustainable solutions. When not brainstorming the next big idea, I\'m rock climbing or experimenting with fusion cooking.',
    location: 'San Francisco, CA',
    distance: 15,
    compatibilityScore: 82,
    images: [
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e',
      'https://images.unsplash.com/photo-1586083702768-190ae093d34d',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e'
    ],
    interests: ['Entrepreneurship', 'Rock Climbing', 'Sustainability', 'Cooking', 'Innovation'],
    occupation: 'Entrepreneur',
    education: 'Stanford University',
    lookingFor: 'relationship',
    verified: true,
    lastActive: '3 hours ago'
  },
  {
    id: '7',
    name: 'Olivia',
    age: 25,
    bio: 'Design-obsessed creative with an eye for aesthetics. My world revolves around colors, typography, and innovative user experiences. Always seeking inspiration in galleries and avant-garde cinema.',
    location: 'Boston, MA',
    distance: 7,
    compatibilityScore: 90,
    images: [
      'https://images.unsplash.com/photo-1557555187-23d685287bc3',
      'https://images.unsplash.com/photo-1604004555489-723a93d6ce74',
      'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43'
    ],
    interests: ['Design', 'Art Films', 'Museums', 'Typography', 'Coffee'],
    occupation: 'UX Designer',
    education: 'RISD',
    lookingFor: 'casual',
    verified: true,
    lastActive: 'Online now'
  },
  {
    id: '8',
    name: 'Alex',
    age: 32,
    bio: 'Health and wellness coach promoting balanced living through mindful nutrition and functional training. Believe in cultivating strength—both physical and mental—to lead a fulfilled life.',
    location: 'Denver, CO',
    distance: 12,
    compatibilityScore: 79,
    images: [
      'https://images.unsplash.com/photo-1504257432389-52343af06ae3',
      'https://images.unsplash.com/photo-1499996860823-5214fcc65f8f',
      'https://images.unsplash.com/photo-1516637898393-5d5c6d11ad62'
    ],
    interests: ['Fitness', 'Nutrition', 'Outdoors', 'Mindfulness', 'Hiking'],
    occupation: 'Fitness Coach',
    education: 'Colorado State',
    lookingFor: 'relationship',
    verified: false,
    lastActive: '5 hours ago'
  },
  {
    id: '9',
    name: 'Natalie',
    age: 27,
    bio: 'Environmental scientist championing sustainability and conscious living. Deeply passionate about conservation efforts and educating others on eco-friendly practices. Always with my rescue dog, Luna.',
    location: 'Portland, OR',
    distance: 9,
    compatibilityScore: 86,
    images: [
      'https://images.unsplash.com/photo-1498551172505-8ee7ad69f235',
      'https://images.unsplash.com/photo-1605406575497-015ab0d21b9b',
      'https://images.unsplash.com/photo-1527203561188-dae1bc1a417f'
    ],
    interests: ['Environment', 'Sustainability', 'Dogs', 'Hiking', 'Veganism'],
    occupation: 'Environmental Scientist',
    education: 'Oregon State',
    lookingFor: 'relationship',
    verified: true,
    lastActive: 'Yesterday'
  },
  {
    id: '10',
    name: 'Marcus',
    age: 33,
    bio: 'Music producer by night, coffee connoisseur by day. Creating beats that move people while exploring the world\'s finest coffee beans. Always on the lookout for new sounds and flavors.',
    location: 'Chicago, IL',
    distance: 6,
    compatibilityScore: 84,
    images: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
      'https://images.unsplash.com/photo-1492447216082-4726bf04d1d1',
      'https://images.unsplash.com/photo-1463453091185-61582044d556'
    ],
    interests: ['Music Production', 'Coffee', 'Travel', 'Nightlife', 'Foodie'],
    occupation: 'Music Producer',
    education: 'Berklee',
    lookingFor: 'casual',
    verified: true,
    lastActive: '6 hours ago'
  }
];

interface DatingScreenProps {
  navigation: any;
  route?: any;
}

const DatingScreen: React.FC<DatingScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [matchModalVisible, setMatchModalVisible] = useState<boolean>(false);
  const [matchedProfile, setMatchedProfile] = useState<UserProfile | null>(null);
  const [matchType, setMatchType] = useState<'love' | 'friendship' | null>(null);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [fromVideoChat, setFromVideoChat] = useState<boolean>(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(50)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  
  // Filter options
  const filterOptions = [
    { id: 'distance', label: 'Distance', icon: 'map-marker-radius' },
    { id: 'age', label: 'Age', icon: 'calendar' },
    { id: 'interests', label: 'Interests', icon: 'heart' },
    { id: 'online', label: 'Online Now', icon: 'circle' },
    { id: 'verified', label: 'Verified', icon: 'check-decagram' }
  ];

  // Check if we came from video chat
  useEffect(() => {
    if (route?.params?.fromVideoChat) {
      setFromVideoChat(true);
    }
    
    // Animate header on scroll
    const scrollListener = Animated.event(
      [{ nativeEvent: { contentOffset: { y: headerAnim } } }],
      { useNativeDriver: false }
    );
    
    return () => {
      // Clean up animation listeners if needed
    };
  }, [route, headerAnim]);

  // Fetch profiles from API
  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        setLoading(true);
        
        // In a real app, replace this with your API call
        // const response = await fetch('https://your-api-endpoint.com/profiles');
        // const data = await response.json();
        // setProfiles(data);
        
        // Using mock data for demonstration
        setTimeout(() => {
          // Shuffle the mockProfiles array for variety
          const shuffled = [...mockProfiles].sort(() => 0.5 - Math.random());
          setProfiles(shuffled);
          setLoading(false);
          
          // Start entrance animations
          Animated.parallel([
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(translateYAnim, {
              toValue: 0,
              duration: 800,
              useNativeDriver: true,
            })
          ]).start();
          
        }, 1000);
        
      } catch (err) {
        setError('Failed to load profiles. Please try again.');
        setLoading(false);
        console.error('Error fetching profiles:', err);
      }
    };

    fetchProfiles();
  }, [fadeAnim, translateYAnim]);

  const handleSwipeLeft = (profile: UserProfile) => {
    console.log('Rejected profile:', profile.id);
    // In a real app, you might want to send this action to your backend
  };

  const handleSwipeRight = (profile: UserProfile) => {
    console.log('Liked profile:', profile.id);
    
    // Simulate a match with 30% probability
    if (Math.random() < 0.3) {
      // In a real app, this would come from your backend
      setMatchedProfile(profile);
      setMatchType('love');
      setMatchModalVisible(true);
    }
    
    // In a real app, send this action to your backend
  };

  const handleSelectLove = (profile: UserProfile) => {
    console.log('Selected Love for profile:', profile.id);
    
    // Simulate a match with 30% probability
    if (Math.random() < 0.3) {
      setMatchedProfile(profile);
      setMatchType('love');
      setMatchModalVisible(true);
    }
    
    // In a real app, send this action to your backend
  };

  const handleSelectFriendship = (profile: UserProfile) => {
    console.log('Selected Friendship for profile:', profile.id);
    
    // Simulate a match with 40% probability
    if (Math.random() < 0.4) {
      setMatchedProfile(profile);
      setMatchType('friendship');
      setMatchModalVisible(true);
    }
    
    // In a real app, send this action to your backend
  };

  const handleCloseMatchModal = () => {
    setMatchModalVisible(false);
    setMatchedProfile(null);
    setMatchType(null);
  };

  const handleChatNow = () => {
    // Navigate to chat screen with the matched user
    handleCloseMatchModal();
    
    // In a real app, navigate to chat screen
    // navigation.navigate('Chat', { userId: matchedProfile?.id });
    Alert.alert('Navigation', `Navigating to chat with ${matchedProfile?.name}`);
  };
  
  const toggleFilter = (filterId: string) => {
    if (activeFilters.includes(filterId)) {
      setActiveFilters(activeFilters.filter(id => id !== filterId));
    } else {
      setActiveFilters([...activeFilters, filterId]);
    }
  };
  
  const handleBackPress = () => {
    if (fromVideoChat) {
      navigation.navigate('RandomVideoChat');
    } else {
      navigation.goBack();
    }
  };

  const handleVideoChatPress = () => {
    navigation.navigate('RandomVideoChat', { fromDating: true });
  };
  
  const renderFilterChips = () => {
    return (
      <View style={styles.filterChipsContainer}>
        {filterOptions.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterChip,
              activeFilters.includes(filter.id) && styles.activeFilterChip
            ]}
            onPress={() => toggleFilter(filter.id)}
          >
            <MaterialCommunityIcons
              name={filter.icon as any}
              size={16}
              color={activeFilters.includes(filter.id) ? 'white' : '#555'}
            />
            <Text
              style={[
                styles.filterChipText,
                activeFilters.includes(filter.id) && styles.activeFilterChipText
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderMatchModal = () => {
    if (!matchedProfile) return null;
    
    return (
      <Modal
        visible={matchModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={handleCloseMatchModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.matchModalContainer}>
            <LinearGradient
              colors={matchType === 'love' ? ['#FF4B77', '#FF7E9D'] : ['#7B5CFF', '#9F85FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.matchGradient}
            >
              <View style={styles.matchConfetti}>
                {Array.from({length: 20}).map((_, i) => (
                  <View 
                    key={i}
                    style={[
                      styles.confettiPiece,
                      {
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        backgroundColor: ['#FF4B77', '#4A90E2', '#FFD700', '#50E3C2', '#FF9500'][Math.floor(Math.random() * 5)],
                        transform: [{ rotate: `${Math.random() * 360}deg` }]
                      }
                    ]}
                  />
                ))}
              </View>
            <Text style={styles.matchTitle}>
              {matchType === 'love' ? 'It\'s a Match!' : 'New Friend!'}
            </Text>
            
            <Text style={styles.matchSubtitle}>
              {matchType === 'love' 
                ? `You and ${matchedProfile.name} liked each other`
                : `You and ${matchedProfile.name} want to be friends`
              }
            </Text>
            
            <View style={styles.matchProfileImages}>
              <Image 
                source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde' }} 
                style={styles.matchYourImage} 
              />
              <Image 
                source={{ uri: matchedProfile.images[0] }} 
                style={styles.matchTheirImage} 
              />
            </View>
            
            <TouchableOpacity 
              style={styles.chatButton}
              onPress={handleChatNow}
                activeOpacity={0.9}
            >
              <Text style={styles.chatButtonText}>Chat Now</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.keepSwipingButton}
              onPress={handleCloseMatchModal}
                activeOpacity={0.7}
            >
              <Text style={styles.keepSwipingText}>Keep Swiping</Text>
            </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </Modal>
    );
  };

  const renderHeader = () => {
    const headerHeight = 60 + insets.top;
    const headerY = headerAnim.interpolate({
      inputRange: [0, 100],
      outputRange: [0, -headerHeight],
      extrapolate: 'clamp'
    });
    
    const headerOpacity = headerAnim.interpolate({
      inputRange: [0, 60],
      outputRange: [1, 0],
      extrapolate: 'clamp'
    });
    
    return (
      <Animated.View 
        style={[
          styles.headerContainer,
          {
            paddingTop: insets.top,
            height: headerHeight,
            transform: [{ translateY: headerY }],
            opacity: headerOpacity
          }
        ]}
      >
        <LinearGradient
          colors={['#FF4B77', '#FF7E9D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
            <MaterialIcons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Discover</Text>
          <View style={styles.headerRightContainer}>
            <TouchableOpacity 
              style={styles.filterButton} 
              onPress={() => setShowFilters(!showFilters)}
            >
              <MaterialIcons name="tune" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.videoButton} onPress={handleVideoChatPress}>
              <MaterialIcons name="videocam" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor="transparent" barStyle="light-content" translucent />
        
        {renderHeader()}
        
        <View style={styles.loadingContainer}>
          <View style={styles.loadingCard}>
            <View style={styles.loadingIndicatorWrapper}>
          <ActivityIndicator size="large" color="#FF4B77" />
            </View>
            <Text style={styles.loadingText}>Finding amazing people near you...</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor="transparent" barStyle="light-content" translucent />
        
        {renderHeader()}
        
        <View style={styles.errorContainer}>
          <View style={styles.errorCard}>
            <MaterialIcons name="error-outline" size={60} color="#FF4B77" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
              onPress={() => navigation.replace('DatingScreen')}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="transparent" barStyle="light-content" translucent />
      
      {/* Header with gradient background */}
      {renderHeader()}
      
      {/* Filters section - show when filters button is pressed */}
      {showFilters && renderFilterChips()}
      
      {/* Animation container for the card */}
      <Animated.View 
        style={[
          styles.cardContainer, 
          { 
            opacity: fadeAnim,
            transform: [{ translateY: translateYAnim }],
            paddingTop: insets.top > 0 ? 80 : 60
          }
        ]}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: headerAnim } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        <DatingCard
          profiles={profiles}
          onSwipeLeft={handleSwipeLeft}
          onSwipeRight={handleSwipeRight}
          onSelectLove={handleSelectLove}
          onSelectFriendship={handleSelectFriendship}
          cardContainerStyle={styles.enhancedCardContainer}
          theme="light"
        />
      </Animated.View>
      
      {/* Match modal */}
      {renderMatchModal()}
    </SafeAreaView>
  );
};

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  videoButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  filterChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginTop: Platform.OS === 'ios' ? 88 : 60,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#eaeaea',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  activeFilterChip: {
    backgroundColor: '#FF4B77',
    borderColor: '#FF4B77',
  },
  filterChipText: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '500',
    color: '#555',
  },
  activeFilterChipText: {
    color: 'white',
  },
  cardContainer: {
    flex: 1,
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  enhancedCardContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    paddingTop: 80,
  },
  loadingCard: {
    width: width * 0.85,
    aspectRatio: 0.7,
    backgroundColor: 'white',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    paddingHorizontal: 20,
  },
  loadingIndicatorWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,75,119,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    lineHeight: 24,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f8f8',
    paddingTop: 80,
  },
  errorCard: {
    width: width * 0.85,
    backgroundColor: 'white',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
    lineHeight: 24,
  },
  retryButton: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    backgroundColor: '#FF4B77',
    borderRadius: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  matchModalContainer: {
    width: width * 0.85,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  matchGradient: {
    padding: 30,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  matchConfetti: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: 0,
  },
  confettiPiece: {
    position: 'absolute',
    width: 8,
    height: 16,
    borderRadius: 4,
    opacity: 0.7,
  },
  matchTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    zIndex: 1,
  },
  matchSubtitle: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginBottom: 24,
    opacity: 0.9,
    zIndex: 1,
  },
  matchProfileImages: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    zIndex: 1,
  },
  matchYourImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginRight: -15,
    borderWidth: 3,
    borderColor: 'white',
  },
  matchTheirImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginLeft: -15,
    borderWidth: 3,
    borderColor: 'white',
  },
  chatButton: {
    backgroundColor: 'white',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 30,
    marginBottom: 16,
    width: '100%',
    alignItems: 'center',
    elevation: 2,
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    zIndex: 1,
  },
  chatButtonText: {
    color: '#FF4B77',
    fontSize: 16,
    fontWeight: 'bold',
  },
  keepSwipingButton: {
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
    zIndex: 1,
  },
  keepSwipingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DatingScreen;