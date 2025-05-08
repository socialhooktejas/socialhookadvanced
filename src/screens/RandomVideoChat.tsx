import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
  StatusBar,
  ScrollView,
  Platform,
  ImageBackground,
  ActivityIndicator,
  PanResponder,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';

// Define interface for user data
interface User {
  id: number;
  name: string;
  age: number;
  avatar: string;
  videoImage: string;
  interests: string[];
  location: string;
  premium: boolean;
  online: boolean;
  verified: boolean;
  connectionQuality: 'excellent' | 'good' | 'poor';
  liveVideo: string;
  ethnicity?: string;
  occupation?: string;
  education?: string;
  languages?: string[];
  lookingFor?: string;
}

// Demo videos for testing purposes - using realistic images
const DEMO_USERS: User[] = [
  {
    id: 1,
    name: 'Sarah Johnson',
    age: 24,
    location: 'New York, USA',
    videoImage: 'https://images.pexels.com/photos/2613260/pexels-photo-2613260.jpeg',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    interests: ['Photography', 'Travel', 'Art'],
    premium: true,
    online: true,
    verified: true,
    connectionQuality: 'excellent',
    liveVideo: 'https://assets.mixkit.co/videos/preview/mixkit-young-woman-talking-on-video-call-6020-large.mp4',
    ethnicity: 'Caucasian',
    occupation: 'Graphic Designer',
    education: 'Bachelor in Fine Arts',
    languages: ['English', 'Spanish'],
    lookingFor: 'Meaningful conversations',
  },
  {
    id: 2,
    name: 'Michael Chen',
    age: 27,
    location: 'Toronto, Canada',
    videoImage: 'https://images.pexels.com/photos/3771839/pexels-photo-3771839.jpeg',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    interests: ['Gaming', 'Music', 'Tech'],
    premium: false,
    online: true,
    verified: false,
    connectionQuality: 'good',
    liveVideo: 'https://assets.mixkit.co/videos/preview/mixkit-man-talking-on-video-call-31.mp4',
    ethnicity: 'Asian',
    occupation: 'Software Engineer',
    education: 'Master in Computer Science',
    languages: ['English', 'Mandarin'],
    lookingFor: 'Friends with similar interests',
  },
  {
    id: 3,
    name: 'Emma Taylor',
    age: 30,
    location: 'London, UK',
    videoImage: 'https://images.pexels.com/photos/4255391/pexels-photo-4255391.jpeg',
    avatar: 'https://randomuser.me/api/portraits/women/42.jpg',
    interests: ['Fashion', 'Cooking', 'Fitness'],
    premium: true,
    online: true,
    verified: true,
    connectionQuality: 'excellent',
    liveVideo: 'https://assets.mixkit.co/videos/preview/mixkit-laughing-woman-working-video-call-home-office-desk-a-laptop-9435-large.mp4',
    ethnicity: 'Caucasian',
    occupation: 'Fashion Consultant',
    education: 'Fashion Institute of Technology',
    languages: ['English', 'French'],
    lookingFor: 'Dating and new experiences',
  },
  {
    id: 4,
    name: 'James Wilson',
    age: 25,
    location: 'Sydney, Australia',
    videoImage: 'https://images.pexels.com/photos/1370719/pexels-photo-1370719.jpeg',
    avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
    interests: ['Surfing', 'Travel', 'Photography'],
    premium: false,
    online: true,
    verified: true,
    connectionQuality: 'good',
    liveVideo: 'https://assets.mixkit.co/videos/preview/mixkit-man-smiling-looking-to-the-screen-of-his-computer-2-large.mp4',
    ethnicity: 'Caucasian',
    occupation: 'Surf Instructor',
    education: 'Bachelor in Sports Science',
    languages: ['English'],
    lookingFor: 'Casual chats and friendship',
  },
  {
    id: 5,
    name: 'Olivia Garcia',
    age: 29,
    location: 'Barcelona, Spain',
    videoImage: 'https://images.pexels.com/photos/5384445/pexels-photo-5384445.jpeg',
    avatar: 'https://randomuser.me/api/portraits/women/89.jpg',
    interests: ['Dancing', 'Languages', 'Cooking'],
    premium: true,
    online: true,
    verified: false,
    connectionQuality: 'excellent',
    liveVideo: 'https://assets.mixkit.co/videos/preview/mixkit-young-woman-talking-on-a-video-call-5260-large.mp4',
    ethnicity: 'Hispanic',
    occupation: 'Language Teacher',
    education: 'Master in Linguistics',
    languages: ['English', 'Spanish', 'Catalan'],
    lookingFor: 'Cultural exchange and friendship',
  },
];

const { width, height } = Dimensions.get('window');

// Default avatar for local user
const DEFAULT_AVATAR = 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg';

const RandomVideoChat = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [_loading, setLoading] = useState(true);
  const [_connected, setConnected] = useState(false);
  const [mirrored, setMirrored] = useState(true);
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [_filters, _setFilters] = useState([]);
  const [showInterests, setShowInterests] = useState(false);
  const [connecting, setConnecting] = useState(true);
  const [_reportModalVisible, setReportModalVisible] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showHeader, setShowHeader] = useState(true);
  const [fromDating, setFromDating] = useState(false);
  const headerFadeAnim = useRef(new Animated.Value(1)).current;
  const [_connectionQuality, setConnectionQuality] = useState('excellent'); // 'poor', 'good', 'excellent'
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const connectingTextAnim = useRef(new Animated.Value(1)).current;
  
  // Profile card animation
  const [showProfileCard, setShowProfileCard] = useState(false);
  const profileCardAnimation = useRef(new Animated.Value(0)).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_event: any, gestureState: {dy: number}) => {
        // Allow swiping up to open, or swiping down to close if already open
        const currentVal = Number(JSON.stringify(profileCardAnimation));
        // Make the gesture more responsive by adjusting the sensitivity
        const newValue = currentVal - (gestureState.dy / 150);
        // Clamp the value between 0 and 1
        const clampedValue = Math.max(0, Math.min(1, newValue));
        profileCardAnimation.setValue(clampedValue);
      },
      onPanResponderRelease: (_event: any, gestureState: {dy: number, vy: number}) => {
        const currentVal = Number(JSON.stringify(profileCardAnimation));
        const threshold = 0.15; // Lower threshold to make it easier to trigger
        const velocityThreshold = 0.15; // Lower velocity threshold for more responsive gestures

        // Spring configuration for smoother animations
        const springConfig = {
          tension: 35, 
          friction: 6,
          useNativeDriver: true
        };

        if (gestureState.dy < -20 || (gestureState.vy < -velocityThreshold && currentVal > 0.05)) {
          // Swipe up: More sensitive threshold and smoother animation
          Animated.spring(profileCardAnimation, {
            toValue: 1,
            ...springConfig
          }).start(() => {
            setShowProfileCard(true);
          });
        } else if (gestureState.dy > 20 || (gestureState.vy > velocityThreshold && currentVal < 0.95)) {
          // Swipe down: More sensitive threshold
          Animated.spring(profileCardAnimation, {
            toValue: 0,
            ...springConfig
          }).start(() => {
            setShowProfileCard(false);
          });
        } else {
          // Snap to nearest state with improved animation
          const snapToValue = currentVal >= threshold ? 1 : 0;
          Animated.spring(profileCardAnimation, {
            toValue: snapToValue,
            ...springConfig
          }).start(() => {
            setShowProfileCard(snapToValue === 1);
          });
        }
      },
    })
  ).current;
  const controlsTimerRef = useRef<any>(null);
  
  // Simulate connecting to a random user
  const connectToRandomUser = () => {
    setLoading(true);
    setConnected(false);
    setConnecting(true);
    
    // Start animations
    startConnectingAnimation();
    
    // Simulate connection delay
    const timer = setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * DEMO_USERS.length);
      setCurrentUser(DEMO_USERS[randomIndex]);
      setConnectionQuality(DEMO_USERS[randomIndex].connectionQuality);
      setLoading(false);
      setConnected(true);
      setConnecting(false);
      
      // Show controls temporarily
      setShowControls(true);
      startControlsTimer();
      
      // Start connected animations
      startConnectedAnimation();
    }, 3000); // 3 seconds delay for more dramatic effect
    
    return () => clearTimeout(timer);
  };
  
  // Start animations when connecting to a random user
  const startConnectingAnimation = () => {
    // Reset animations
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.95);
    
    // Pulse animation for connecting indicator
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
    
    // Fade animation for connecting text
    Animated.loop(
      Animated.sequence([
        Animated.timing(connectingTextAnim, {
          toValue: 0.7,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(connectingTextAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };
  
  // Start animations when connected to a random user
  const startConnectedAnimation = () => {
    // Stop pulse animation
    pulseAnim.stopAnimation();
    connectingTextAnim.stopAnimation();
    
    // Fade in and scale up animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  };
  
  // Start controls and header hide timer
  const startControlsTimer = () => {
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    
    // Show header and controls
    setShowHeader(true);
    setShowControls(true);
    
    // Animate header fade in
    Animated.timing(headerFadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    
    const timer = setTimeout(() => {
      // Fade out header first
      Animated.timing(headerFadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        setShowHeader(false);
      });
      
      // Hide controls
      setShowControls(false);
    }, 4000); // Hide after 4 seconds of inactivity
    
    controlsTimerRef.current = timer;
  };
  
  // Handle touch anywhere to toggle controls
  const handleScreenTouch = () => {
    setShowControls(!showControls);
    if (showControls) {
      if (controlsTimerRef.current) {
        clearTimeout(controlsTimerRef.current);
      }
    } else {
      startControlsTimer();
    }
  };
  
  // Next button handler
  const handleNext = () => {
    connectToRandomUser();
  };
  
  // Toggle camera
  const toggleCamera = () => {
    setVideoOff(!videoOff);
  };
  
  // Toggle microphone
  const toggleMicrophone = () => {
    setMuted(!muted);
  };
  
  // Toggle mirrored mode
  const toggleMirror = () => {
    setMirrored(!mirrored);
  };
  
  // Toggle interests view
  const _toggleInterests = () => {
    setShowInterests(!showInterests);
  };
  
  // Show report modal
  const showReport = () => {
    setReportModalVisible(true);
  };
  
  // Handle back navigation
  const handleBack = () => {
    if (fromDating) {
      // @ts-ignore
      navigation.navigate('DatingScreen', { fromVideoChat: true });
    } else {
    navigation.goBack();
    }
  };
  
  // Handle navigate to dating
  const handleDatingPress = () => {
    // @ts-ignore
    navigation.navigate('DatingScreen', { fromVideoChat: true });
  };
  
  // Render connection quality indicator
  const renderConnectionQualityIndicator = () => {
    let color = '#4CAF50'; // Green for excellent
    let icon = 'signal-cellular-outline';
    let text = 'Excellent';
    
    if (currentUser?.connectionQuality === 'good') {
      color = '#FFC107'; // Yellow for good
      icon = 'signal-cellular-2';
      text = 'Good';
    } else if (currentUser?.connectionQuality === 'poor') {
      color = '#F44336'; // Red for poor
      icon = 'signal-cellular-1';
      text = 'Poor';
    }
    
    return (
      <View style={styles.connectionIndicator}>
        <MaterialCommunityIcons name={icon} size={16} color={color} />
        <Text style={[styles.connectionText, { color }]}>{text}</Text>
      </View>
    );
  };
  
  // Automatically connect when component mounts
  useEffect(() => {
    connectToRandomUser();
    // We're intentionally not including connectToRandomUser in the deps array
    // as we only want this to run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check if coming from Dating screen
  useEffect(() => {
    if (route.params && 'fromDating' in route.params) {
      setFromDating(true);
    }
  }, [route.params]);
  
  // Swipe-up gesture handling for profile card
  useEffect(() => {
    const handleSwipeUp = () => {
      if (currentUser && !showProfileCard) {
        Animated.spring(profileCardAnimation, {
          toValue: 1,
          tension: 35,
          friction: 6,
          useNativeDriver: true
        }).start(() => {
          setShowProfileCard(true);
        });
      }
    };

    // Add a tap gesture to the pull indicator to also trigger profile 
    const _pullIndicatorTap = () => {
      handleSwipeUp();
    };

    return () => {
      // Cleanup
    };
  }, [currentUser, showProfileCard, profileCardAnimation]);
  
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      
      {/* Animated background gradient */}
      <LinearGradient
        colors={['#1A237E', '#311B92', '#4A148C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBackground}
      >
        {/* Main content - Videos */}
        <TouchableOpacity 
          activeOpacity={1}
          style={styles.content}
          onPress={handleScreenTouch}
        >
          {/* Remote user's video (full screen) */}
          <View style={styles.remoteVideoContainer}>
            {connecting ? (
              // Connecting state UI
              <View style={styles.connectingContainer}>
                <Animated.View style={[styles.pulseCircle, { transform: [{ scale: pulseAnim }] }]}>
                  <Animated.View style={styles.pulseCircleInner} />
                </Animated.View>
                <Animated.Text style={[styles.connectingText, { opacity: connectingTextAnim }]}>
                  Finding your match...
                </Animated.Text>
              </View>
            ) : (
              // Connected state UI
              <Animated.View style={[styles.remoteVideo, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
                {/* This would be a real video in production */}
                <ImageBackground 
                  source={{ uri: currentUser?.videoImage }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                >
                  {videoOff && (
                    <View style={styles.videoPausedOverlay}>
                      <MaterialIcons name="videocam-off" size={40} color="#FFFFFF" />
                      <Text style={styles.videoPausedText}>Video Paused</Text>
                    </View>
                  )}
                  
                  {/* Premium badge if user is premium */}
                  {currentUser?.premium && (
                    <View style={styles.premiumBadge}>
                      <MaterialIcons name="verified" size={16} color="#FFD700" />
                      <Text style={styles.premiumText}>Premium</Text>
                    </View>
                  )}
                  
                  {/* Video quality indicator */}
                  <View style={styles.qualityIndicator}>
                    <Text style={styles.qualityText}>HD</Text>
                  </View>
                  
                  {/* Connection quality indicator */}
                  {renderConnectionQualityIndicator()}
                  
                  {/* Bottom gradient overlay for user info */}
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.userInfoGradient}
                  >
                    {/* User info */}
                    <View style={styles.userInfoContainer}>
                      <Image 
                        source={{ uri: currentUser?.avatar }}
                        style={styles.userAvatar}
                      />
                      <View style={styles.userTextInfo}>
                        <Text style={styles.userName}>{currentUser?.name}</Text>
                        <View style={styles.locationContainer}>
                          <Ionicons name="location-outline" size={14} color="#FFFFFF" />
                          <Text style={styles.userLocation}>{currentUser?.location}</Text>
                        </View>
                      </View>
                    </View>
                    
                    {/* User interests */}
                    <View style={styles.interestsContainer}>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {currentUser?.interests.map((interest: string, index: number) => (
                          <View key={index} style={styles.interestTag}>
                            <Text style={styles.interestText}>{interest}</Text>
                          </View>
                        ))}
                      </ScrollView>
                    </View>
                  </LinearGradient>
                </ImageBackground>
              </Animated.View>
            )}
          </View>
          
          {/* Local user's video (preview) */}
          <View style={[styles.localVideo, mirrored && styles.mirroredVideo]} pointerEvents="none">
            {/* This would be a real video preview in production */}
            <ImageBackground 
              source={{ uri: DEFAULT_AVATAR }}
              style={styles.previewImage}
              resizeMode="cover"
            >
              <View style={styles.previewOverlay} />
            </ImageBackground>
            
            {/* Muted indicator */}
            {muted && (
              <View style={styles.mutedIndicator}>
                <MaterialIcons name="mic-off" size={16} color="#FFFFFF" />
              </View>
            )}
          </View>
        </TouchableOpacity>
        
        {/* Header with back button, title, and options */}
        {showHeader && (
          <Animated.View style={[styles.header, { opacity: headerFadeAnim }]}>
            <TouchableOpacity 
              onPress={handleBack} 
              style={styles.backButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>Random Video Chat</Text>
              <View style={styles.onlineIndicator}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>75,432 Online</Text>
              </View>
            </View>

            <TouchableOpacity 
              onPress={handleDatingPress} 
              style={styles.headerIconButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons name="favorite" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </Animated.View>
        )}
        
        {/* Control bar */}
        {showControls && (
          <View style={styles.controlBar}>
            <View style={styles.controlsContainer}>
              <TouchableOpacity 
                style={[styles.controlButton, muted && styles.controlButtonActive]} 
                onPress={toggleMicrophone}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons 
                  name={muted ? "mic-off" : "mic"} 
                  size={28} 
                  color="#FFFFFF" 
                />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.controlButton, videoOff && styles.controlButtonActive]} 
                onPress={toggleCamera}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons 
                  name={videoOff ? "videocam-off" : "videocam"} 
                  size={28} 
                  color="#FFFFFF" 
                />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.controlButton} 
                onPress={toggleMirror}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="flip-camera-ios" size={28} color="#FFFFFF" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.controlButton}
                onPress={showReport}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="report" size={28} color="#FFFFFF" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.controlButton}
                onPress={handleNext}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="skip-next" size={28} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        
        {/* Visible Profile Button - New Addition */}
        {!showProfileCard && (
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => {
              // Animate profile card to open
              Animated.spring(profileCardAnimation, {
                toValue: 1,
                tension: 35,
                friction: 6,
                useNativeDriver: true
              }).start(() => {
                setShowProfileCard(true);
              });
            }}
            activeOpacity={0.7}
          >
            <View style={styles.profileButtonContent}>
              <MaterialIcons name="keyboard-arrow-up" size={28} color="#FFFFFF" />
              <Text style={styles.profileButtonText}>View Profile</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Swipe-up profile card */}
        <View style={styles.profileCardContainer} pointerEvents="box-none">
          {/* Pull indicator - use pan responder only on the handle */}
          <TouchableOpacity 
            style={styles.pullIndicator}
            onPress={() => {
              // Animate profile card to open when pull indicator is tapped
              if (!showProfileCard) {
                Animated.spring(profileCardAnimation, {
                  toValue: 1,
                  tension: 35,
                  friction: 6,
                  useNativeDriver: true
                }).start(() => {
                  setShowProfileCard(true);
                });
              }
            }}
            activeOpacity={0.9}
          >
            <View 
              style={styles.pullIndicatorBar} 
              {...panResponder.panHandlers} 
            />
          </TouchableOpacity>
          
          <Animated.View 
            style={[
              styles.profileCard,
              {
                transform: [
                  {
                    translateY: profileCardAnimation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [height, height * 0.1],
                    }),
                  },
                ],
              },
            ]}
          >
            {currentUser && (
              <ScrollView 
                style={styles.profileCardContent} 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.profileCardContentContainer}
                nestedScrollEnabled={true}
              >
                {/* Profile card header bar */}
                <View style={styles.profileCardHeaderBar}>
                  <Text style={styles.profileCardTitle}>Profile</Text>
                  <TouchableOpacity
                    onPress={() => {
                      // Close profile card
                      Animated.spring(profileCardAnimation, {
                        toValue: 0,
                        tension: 35,
                        friction: 6,
                        useNativeDriver: true,
                      }).start(() => {
                        setShowProfileCard(false);
                      });
                    }}
                    style={styles.closeProfileButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons name="close" size={24} color="#666" />
                  </TouchableOpacity>
                </View>
                
                {/* Profile header */}
                <View style={styles.profileHeader}>
                  <View style={styles.profileAvatarContainer}>
                    <Image 
                      source={{ uri: currentUser.avatar }}
                      style={styles.profileAvatar}
                    />
                    {currentUser.verified && (
                      <View style={styles.verifiedBadge}>
                        <MaterialIcons name="verified" size={16} color="#FFFFFF" />
                      </View>
                    )}
                  </View>
                  <View style={styles.profileInfo}>
                    <View style={styles.nameRow}>
                      <Text style={styles.profileName}>{currentUser.name}, {currentUser.age}</Text>
                      {currentUser.premium && (
                        <MaterialIcons name="star" size={18} color="#FFD700" style={styles.premiumStar} />
                      )}
                    </View>
                    <View style={styles.profileLocation}>
                      <Ionicons name="location-outline" size={14} color="#6E6E6E" />
                      <Text style={styles.profileLocationText}>{currentUser.location}</Text>
                    </View>
                    <View style={styles.connectionQualityBadge}>
                      <View style={[styles.connectionDot, { backgroundColor: currentUser.connectionQuality === 'excellent' ? '#4CAF50' : currentUser.connectionQuality === 'good' ? '#FFC107' : '#F44336' }]} />
                      <Text style={styles.connectionQualityText}>
                        {currentUser.connectionQuality === 'excellent' ? 'Excellent connection' : 
                         currentUser.connectionQuality === 'good' ? 'Good connection' : 'Poor connection'}
                      </Text>
                    </View>
                  </View>
                </View>
                
                {/* Profile photos */}
                <View style={styles.photoGrid}>
                  <View style={styles.mainPhotoContainer}>
                    <Image 
                      source={{ uri: currentUser.videoImage }}
                      style={styles.mainPhoto}
                    />
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.7)']}
                      style={styles.mainPhotoGradient}
                    >
                      <Text style={styles.mainPhotoCaption}>Tap to explore photos</Text>
                    </LinearGradient>
                  </View>
                  <View style={styles.smallPhotosContainer}>
                    <Image 
                      source={{ uri: `https://source.unsplash.com/featured/?${currentUser.interests[0].toLowerCase()}` }}
                      style={styles.smallPhoto}
                    />
                    <Image 
                      source={{ uri: `https://source.unsplash.com/featured/?${currentUser.interests[1].toLowerCase()}` }}
                      style={styles.smallPhoto}
                    />
                    <Image 
                      source={{ uri: `https://source.unsplash.com/featured/?portrait,${currentUser.name.split(' ')[0].toLowerCase()}` }}
                      style={styles.smallPhoto}
                    />
                  </View>
                </View>
                
                {/* Personal Information */}
                <View style={styles.infoSection}>
                  <Text style={styles.sectionTitle}>Personal Information</Text>
                  <View style={styles.infoGrid}>
                    <View style={styles.infoItem}>
                      <MaterialIcons name="person" size={18} color="#7C4DFF" />
                      <Text style={styles.infoLabel}>Age:</Text>
                      <Text style={styles.infoValue}>{currentUser.age}</Text>
                    </View>
                    
                    <View style={styles.infoItem}>
                      <MaterialIcons name="public" size={18} color="#7C4DFF" />
                      <Text style={styles.infoLabel}>Location:</Text>
                      <Text style={styles.infoValue}>{currentUser.location}</Text>
                    </View>
                    
                    {currentUser.ethnicity && (
                      <View style={styles.infoItem}>
                        <MaterialIcons name="people" size={18} color="#7C4DFF" />
                        <Text style={styles.infoLabel}>Ethnicity:</Text>
                        <Text style={styles.infoValue}>{currentUser.ethnicity}</Text>
                      </View>
                    )}
                    
                    {currentUser.occupation && (
                      <View style={styles.infoItem}>
                        <MaterialIcons name="work" size={18} color="#7C4DFF" />
                        <Text style={styles.infoLabel}>Occupation:</Text>
                        <Text style={styles.infoValue}>{currentUser.occupation}</Text>
                      </View>
                    )}
                    
                    {currentUser.education && (
                      <View style={styles.infoItem}>
                        <MaterialIcons name="school" size={18} color="#7C4DFF" />
                        <Text style={styles.infoLabel}>Education:</Text>
                        <Text style={styles.infoValue}>{currentUser.education}</Text>
                      </View>
                    )}
                    
                    {currentUser.languages && (
                      <View style={styles.infoItem}>
                        <MaterialIcons name="translate" size={18} color="#7C4DFF" />
                        <Text style={styles.infoLabel}>Languages:</Text>
                        <Text style={styles.infoValue}>{currentUser.languages.join(', ')}</Text>
                      </View>
                    )}
                    
                    {currentUser.lookingFor && (
                      <View style={styles.infoItem}>
                        <MaterialIcons name="favorite" size={18} color="#7C4DFF" />
                        <Text style={styles.infoLabel}>Looking for:</Text>
                        <Text style={styles.infoValue}>{currentUser.lookingFor}</Text>
                      </View>
                    )}
                  </View>
                </View>
                
                {/* Profile bio */}
                <View style={styles.bioContainer}>
                  <Text style={styles.bioTitle}>About {currentUser.name.split(' ')[0]}</Text>
                  <Text style={styles.bioText}>
                    Hi there! I'm passionate about {currentUser.interests[0].toLowerCase()} and {currentUser.interests[1].toLowerCase()}. 
                    Looking to connect with like-minded people for great conversations and fun experiences!
                  </Text>
                </View>
                
                {/* Interests */}
                <View style={styles.interestsSection}>
                  <Text style={styles.interestsTitle}>Interests</Text>
                  <View style={styles.interestsList}>
                    {currentUser.interests.map((interest: string, index: number) => (
                      <View key={index} style={styles.interestItem}>
                        <Text style={styles.interestItemText}>{interest}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                
                {/* Matching score */}
                <View style={styles.matchingScore}>
                  <Text style={styles.matchingScoreTitle}>Compatibility</Text>
                  <View style={styles.matchingScoreBar}>
                    <View style={[styles.matchingScoreProgress, { width: `${75 + Math.floor(Math.random() * 20)}%` }]} />
                  </View>
                  <Text style={styles.matchingScoreText}>You share similar interests!</Text>
                </View>
                
                {/* Action buttons */}
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.dislikeButton]}
                    onPress={() => {
                      // Close the card and skip to next user
                      Animated.spring(profileCardAnimation, {
                        toValue: 0,
                        tension: 35,
                        friction: 6,
                        useNativeDriver: true,
                      }).start(() => {
                        setShowProfileCard(false);
                        handleNext();
                      });
                    }}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons name="close" size={30} color="#FF5A5F" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.superLikeButton]}
                    onPress={() => {
                      // Show super like animation and close card
                      Animated.spring(profileCardAnimation, {
                        toValue: 0,
                        tension: 35,
                        friction: 6,
                        useNativeDriver: true,
                      }).start(() => {
                        setShowProfileCard(false);
                      });
                    }}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons name="star" size={30} color="#00B2FF" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.likeButton]}
                    onPress={() => {
                      // Show like animation and close card
                      Animated.spring(profileCardAnimation, {
                        toValue: 0,
                        tension: 35,
                        friction: 6,
                        useNativeDriver: true,
                      }).start(() => {
                        setShowProfileCard(false);
                        // Navigate to dating screen
                        handleDatingPress();
                      });
                    }}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons name="favorite" size={30} color="#4CAF50" />
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </Animated.View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  gradientBackground: {
    flex: 1,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    height: 50,
    position: 'absolute',
    top: Platform.OS === 'ios' ? 44 : StatusBar.currentHeight,
    left: 0,
    right: 0,
    zIndex: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  onlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 6,
  },
  onlineText: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
  },
  headerIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    position: 'relative',
  },
  remoteVideoContainer: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#000000',
    position: 'relative',
  },
  connectingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pulseCircleInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(124, 77, 255, 0.7)',
  },
  connectingText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  remoteVideo: {
    flex: 1,
    overflow: 'hidden',
  },
  videoPausedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPausedText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
  premiumBadge: {
    position: 'absolute',
    top: 15,
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  premiumText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  qualityIndicator: {
    position: 'absolute',
    top: 15,
    left: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  qualityText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  connectionIndicator: {
    position: 'absolute',
    top: 45,
    left: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  connectionText: {
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  userInfoGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    justifyContent: 'flex-end',
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userTextInfo: {
    marginLeft: 10,
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  userLocation: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.9,
    marginLeft: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  interestsContainer: {
    marginTop: 10,
  },
  interestTag: {
    backgroundColor: 'rgba(124, 77, 255, 0.7)',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  interestText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '500',
  },
  localVideo: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : 80,
    right: 16,
    width: 100,
    height: 140,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#000000',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  mirroredVideo: {
    transform: [{ scaleX: -1 }],
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  mutedIndicator: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlBar: {
    height: 70,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 40,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    height: '100%',
    paddingBottom: Platform.OS === 'ios' ? 16 : 0,
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  controlButtonActive: {
    backgroundColor: 'rgba(124, 77, 255, 0.4)',
    borderColor: 'rgba(124, 77, 255, 0.6)',
  },
  
  // Profile card styles
  profileCardContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height,
    zIndex: 60,
  },
  pullIndicator: {
    position: 'absolute',
    bottom: 70, // Position right above the control bar
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 70,
  },
  pullIndicatorBar: {
    width: 60,
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 8,
  },
  profileCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.9,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 20,
    overflow: 'hidden',
  },
  profileCardContent: {
    flex: 1,
  },
  profileCardContentContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  profileCardHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    position: 'relative',
    marginBottom: 16,
  },
  profileCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  closeProfileButton: {
    position: 'absolute',
    right: 10,
    top: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#7C4DFF',
  },
  profileInfo: {
    marginLeft: 15,
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212121',
  },
  profileLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  profileLocationText: {
    fontSize: 14,
    color: '#6E6E6E',
    marginLeft: 4,
  },
  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(124, 77, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  profileBadgeText: {
    fontSize: 12,
    color: '#7C4DFF',
    fontWeight: '600',
    marginLeft: 4,
  },
  photoGrid: {
    marginBottom: 24,
  },
  mainPhoto: {
    width: '100%',
    height: 220,
    borderRadius: 15,
  },
  smallPhotosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  smallPhoto: {
    width: '32%',
    height: 100,
    borderRadius: 10,
  },
  bioContainer: {
    marginBottom: 24,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
  },
  bioTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  bioText: {
    fontSize: 14,
    color: '#5E5E5E',
    lineHeight: 20,
  },
  interestsSection: {
    marginBottom: 24,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
  },
  interestsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 12,
  },
  interestsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  interestItem: {
    backgroundColor: 'rgba(124, 77, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  interestItemText: {
    color: '#7C4DFF',
    fontSize: 13,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    marginBottom: 24,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  dislikeButton: {
    borderWidth: 1,
    borderColor: '#FF5A5F',
  },
  superLikeButton: {
    borderWidth: 1,
    borderColor: '#00B2FF',
  },
  likeButton: {
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  
  // Swipe hint styles
  swipeUpHint: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
  },
  swipeUpIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  swipeUpText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  
  // Enhanced profile styles
  profileAvatarContainer: {
    position: 'relative',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#7C4DFF',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumStar: {
    marginLeft: 8,
  },
  connectionQualityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  connectionQualityText: {
    fontSize: 12,
    color: '#757575',
  },
  mainPhotoContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  mainPhotoGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    justifyContent: 'flex-end',
    paddingBottom: 8,
    paddingHorizontal: 12,
  },
  mainPhotoCaption: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  matchingScore: {
    marginBottom: 20,
  },
  matchingScoreTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  matchingScoreBar: {
    height: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  matchingScoreProgress: {
    height: '100%',
    backgroundColor: '#7C4DFF',
    borderRadius: 4,
  },
  matchingScoreText: {
    fontSize: 14,
    color: '#5E5E5E',
  },
  
  // NEW: Profile Button styles
  profileButton: {
    position: 'absolute',
    bottom: 95, // Position above control bar + 15px higher
    left: '50%',
    marginLeft: -75, // Half of width
    width: 150,
    height: 40,
    backgroundColor: 'rgba(124, 77, 255, 0.9)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  profileButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 5,
  },
  
  // NEW: Personal info section
  infoSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 12,
  },
  infoGrid: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
    marginLeft: 8,
    width: 90,
  },
  infoValue: {
    fontSize: 14,
    color: '#212121',
    flex: 1,
  },
});

export default RandomVideoChat;
