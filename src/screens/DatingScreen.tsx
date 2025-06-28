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
      'https://images.unsplash.com/photo-1604004555497-015ab0d21b9b',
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
  const [_fromVideoChat, setFromVideoChat] = useState<boolean>(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(50)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const filterSheetAnim = useRef(new Animated.Value(height)).current;
  const filterBackdropAnim = useRef(new Animated.Value(0)).current;
  
  // Filter options with improved icons and labels
  const filterOptions = [
    { id: 'distance', label: 'Distance', icon: 'map-marker-radius' },
    { id: 'age', label: 'Age', icon: 'calendar-range' },
    { id: 'interests', label: 'Interests', icon: 'heart-multiple' },
    { id: 'online', label: 'Online Now', icon: 'circle-slice-8' },
    { id: 'verified', label: 'Verified', icon: 'check-decagram' }
  ];

  // Add filter state with default values
  const [filterValues, setFilterValues] = useState({
    distance: { min: 0, max: 50 },
    age: { min: 18, max: 45 },
    interests: [],
    online: false,
    verified: false
  });

  // Check if we came from video chat
  useEffect(() => {
    if (route?.params?.fromVideoChat) {
      setFromVideoChat(true);
    }
  }, [route]);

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
          
          // Apply filters if any are active
          let filteredProfiles = shuffled;
          
          if (activeFilters.length > 0) {
            filteredProfiles = shuffled.filter(profile => {
              // Apply each active filter
              return activeFilters.every(filterId => {
                switch (filterId) {
                  case 'distance':
                    return profile.distance <= filterValues.distance.max;
                  case 'age':
                    return profile.age >= filterValues.age.min && profile.age <= filterValues.age.max;
                  case 'online':
                    return profile.lastActive === 'Online now';
                  case 'verified':
                    return profile.verified;
                  case 'interests':
                    // If no specific interests selected, pass all
                    if (filterValues.interests.length === 0) return true;
                    // Otherwise check for at least one matching interest
                    return filterValues.interests.some(interest => 
                      profile.interests.includes(interest)
                    );
                  default:
                    return true;
                }
              });
            });
          }
          
          setProfiles(filteredProfiles);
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
  }, [fadeAnim, translateYAnim, activeFilters, filterValues]);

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
      
      // If this is the first time selecting this filter, show a small tutorial
      if (!activeFilters.includes(filterId) && filterId === 'distance') {
        setTimeout(() => {
          Alert.alert(
            'Filter Applied',
            'Showing profiles within ' + filterValues.distance.max + ' miles of your location.',
            [{ text: 'OK', onPress: () => {} }]
          );
        }, 500);
      }
    }
  };
  
  const handleHomePress = () => {
    navigation.navigate('HomeScreen');
  };

  const handleVideoChatPress = () => {
    navigation.navigate('RandomVideoChat', { fromDating: true });
  };
  
  const toggleFilterSheet = () => {
    if (showFilters) {
      // Close filter sheet
      Animated.parallel([
        Animated.timing(filterSheetAnim, {
          toValue: height,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(filterBackdropAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setShowFilters(false);
      });
    } else {
      // Open filter sheet
      setShowFilters(true);
      Animated.parallel([
        Animated.timing(filterSheetAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(filterBackdropAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };
  
  const renderFilterSheet = () => {
    return (
      <>
        {showFilters && (
          <Animated.View 
            style={[
              styles.filterBackdrop,
              { opacity: filterBackdropAnim }
            ]}
            onStartShouldSetResponder={() => true}
            onResponderRelease={toggleFilterSheet}
          />
        )}
        <Animated.View 
              style={[
            styles.filterBottomSheet,
            { transform: [{ translateY: filterSheetAnim }] }
          ]}
        >
          <View style={styles.filterSheetHandle} />
          <View style={styles.filterSheetHeader}>
            <Text style={styles.filterSheetTitle}>Filters</Text>
            <TouchableOpacity 
              style={styles.filterSheetClose}
              onPress={toggleFilterSheet}
            >
              <MaterialIcons name="close" size={22} color="#555" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionLabel}>Distance</Text>
            <View style={styles.filterChipsRow}>
              {[5, 10, 25, 50, 100].map((distance) => (
                <TouchableOpacity
                  key={`distance-${distance}`}
                  style={[
                    styles.filterPill,
                    filterValues.distance.max === distance && styles.activeFilterPill
                  ]}
                  onPress={() => {
                    setFilterValues({...filterValues, distance: {...filterValues.distance, max: distance}});
                    if (!activeFilters.includes('distance')) {
                      setActiveFilters([...activeFilters, 'distance']);
                    }
                  }}
                >
                  <Text style={[
                    styles.filterPillText,
                    filterValues.distance.max === distance && styles.activeFilterPillText
                  ]}>
                    {distance} mi
            </Text>
          </TouchableOpacity>
        ))}
      </View>
          </View>
          
          <View style={styles.filterSection}>
            <View style={styles.filterSectionLabelRow}>
              <Text style={styles.filterSectionLabel}>Age Range</Text>
              <Text style={styles.filterRangeValue}>
                {filterValues.age.min}-{filterValues.age.max} years
              </Text>
            </View>
            <View style={styles.ageFilterContainer}>
              <View style={styles.ageSliderContainer}>
                <View style={styles.ageSlider}>
                  <View style={styles.ageSliderFill} />
                  <View style={[styles.ageSliderHandle, {left: '20%'}]} />
                  <View style={[styles.ageSliderHandle, {left: '75%'}]} />
                </View>
              </View>
            </View>
          </View>
          
          <View style={styles.filterDivider} />
          
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionLabel}>Show Me</Text>
            <View style={styles.filterToggleGrid}>
              {filterOptions.slice(-2).map((option) => (
                <TouchableOpacity 
                  key={option.id}
                  style={styles.filterToggleContainer}
                  onPress={() => toggleFilter(option.id)}
                >
                  <View style={[
                    styles.toggleSwitch,
                    activeFilters.includes(option.id) && styles.toggleSwitchActive
                  ]}>
                    <View style={[
                      styles.toggleHandle,
                      activeFilters.includes(option.id) && styles.toggleHandleActive
                    ]} />
                  </View>
                  <Text style={styles.toggleLabel}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          <View style={styles.filterButtonsContainer}>
            <TouchableOpacity 
              style={styles.resetFiltersButton}
              onPress={() => {
                setActiveFilters([]);
                setFilterValues({
                  distance: { min: 0, max: 50 },
                  age: { min: 18, max: 45 },
                  interests: [],
                  online: false,
                  verified: false
                });
              }}
            >
              <Text style={styles.resetFiltersText}>Reset</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.applyFiltersButton}
              onPress={toggleFilterSheet}
            >
              <Text style={styles.applyFiltersText}>
                Apply{activeFilters.length > 0 ? ` (${activeFilters.length})` : ""}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </>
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
          <TouchableOpacity style={styles.homeButton} onPress={handleHomePress}>
            <MaterialIcons name="home" size={22} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Discover</Text>
          <View style={styles.headerRightContainer}>
            <TouchableOpacity 
              style={styles.filterButton} 
              onPress={toggleFilterSheet}
            >
              <MaterialIcons name="tune" size={22} color="white" />
              {activeFilters.length > 0 && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{activeFilters.length}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.videoButton} onPress={handleVideoChatPress}>
              <MaterialIcons name="videocam" size={22} color="white" />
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
      
      {/* Animation container for the card */}
      <Animated.View 
        style={[
          styles.cardContainer, 
          { 
            opacity: fadeAnim,
            transform: [{ translateY: translateYAnim }],
            paddingTop: insets.top > 0 ? 20 : 10
          }
        ]}
      >
        {profiles.length > 0 ? (
        <DatingCard
          profiles={profiles}
          onSwipeLeft={handleSwipeLeft}
          onSwipeRight={handleSwipeRight}
          onSelectLove={handleSelectLove}
          onSelectFriendship={handleSelectFriendship}
          cardContainerStyle={styles.enhancedCardContainer}
          theme="light"
        />
        ) : (
          <View style={styles.noProfilesContainer}>
            <MaterialIcons name="search-off" size={60} color="#FF4B77" />
            <Text style={styles.noProfilesTitle}>No Matches Found</Text>
            <Text style={styles.noProfilesText}>Try adjusting your filters to see more people</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={() => setActiveFilters([])}
            >
              <Text style={styles.retryButtonText}>Clear Filters</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>
      
      {/* Filter Bottom Sheet */}
      {renderFilterSheet()}
      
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
    elevation: 5,
  },
  headerGradient: {
    flex: 1,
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
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  homeButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  filterButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF8F00',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'white',
  },
  filterBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  videoButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  filterBackdrop: {
    position: 'absolute', 
    top: 0, 
    bottom: 0, 
    left: 0, 
    right: 0, 
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 100,
  },
  filterBottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    zIndex: 101,
    maxHeight: height * 0.7,
  },
  filterSheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#e0e0e0',
    alignSelf: 'center',
    borderRadius: 2,
    marginBottom: 12,
  },
  filterSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  filterSheetClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  filterSheetTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  filterSection: {
    marginBottom: 16,
  },
  filterSectionLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  filterSectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  filterRangeValue: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  filterDivider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 8,
  },
  ageSliderContainer: {
    height: 40,
    justifyContent: 'center',
  },
  ageSlider: {
    height: 4,
    backgroundColor: '#eee',
    borderRadius: 2,
    position: 'relative',
  },
  ageSliderFill: {
    position: 'absolute',
    left: '20%',
    right: '25%',
    height: '100%',
    backgroundColor: '#FF4B77',
    borderRadius: 2,
  },
  ageSliderHandle: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#FF4B77',
    top: -8,
    marginLeft: -10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  filterToggleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F2F2F2',
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  activeFilterPill: {
    backgroundColor: '#FF4B77',
    borderColor: '#FF4B77',
  },
  filterPillText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeFilterPillText: {
    color: 'white',
  },
  ageFilterContainer: {
    marginTop: 10,
  },
  filterToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  toggleSwitch: {
    width: 46,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E8E8E8',
    padding: 2,
  },
  toggleSwitchActive: {
    backgroundColor: '#FF4B77',
  },
  toggleHandle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'white',
  },
  toggleHandleActive: {
    transform: [{ translateX: 22 }],
  },
  toggleLabel: {
    fontSize: 15,
    color: '#444',
    marginLeft: 12,
    fontWeight: '500',
  },
  filterButtonsContainer: {
    flexDirection: 'row',
    marginTop: 8,
  },
  resetFiltersButton: {
    flex: 1,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetFiltersText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#555',
  },
  applyFiltersButton: {
    flex: 2,
    paddingVertical: 14,
    backgroundColor: '#FF4B77',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#FF4B77',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  applyFiltersText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: 'white',
  },
  filterChipsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginTop: Platform.OS === 'ios' ? 88 : 60,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  activeFilterChip: {
    backgroundColor: '#FF4B77',
    borderColor: '#FF4B77',
  },
  filterChipText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
  },
  activeFilterChipText: {
    color: 'white',
  },
  clearFiltersButton: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  clearFiltersText: {
    color: '#FF4B77',
    fontSize: 14,
    fontWeight: '500',
  },
  cardContainer: {
    flex: 1,
    paddingTop: 80, // Maintain space for the header
  },
  enhancedCardContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    width: width * 0.95, // Make cards wider to leave minimum space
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
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    paddingHorizontal: 20,
  },
  loadingIndicatorWrapper: {
    width: 84,
    height: 84,
    borderRadius: 42,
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
    fontWeight: '500',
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
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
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
    paddingHorizontal: 36,
    paddingVertical: 14,
    backgroundColor: '#FF4B77',
    borderRadius: 30,
    elevation: 4,
    shadowColor: '#FF4B77',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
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
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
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
    width: 10,
    height: 20,
    borderRadius: 5,
    opacity: 0.7,
  },
  matchTitle: {
    fontSize: 32,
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
    width: 110,
    height: 110,
    borderRadius: 55,
    marginRight: -20,
    borderWidth: 4,
    borderColor: 'white',
  },
  matchTheirImage: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginLeft: -20,
    borderWidth: 4,
    borderColor: 'white',
  },
  chatButton: {
    backgroundColor: 'white',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
    marginBottom: 16,
    width: '100%',
    alignItems: 'center',
    elevation: 4,
    shadowColor: 'rgba(0, 0, 0, 0.3)',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    zIndex: 1,
  },
  chatButtonText: {
    color: '#FF4B77',
    fontSize: 18,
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
  noProfilesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f8f8',
    borderRadius: 20,
    margin: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  noProfilesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  noProfilesText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
});

export default DatingScreen;