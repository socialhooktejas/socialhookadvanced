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
  PanResponder,
  Modal,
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

const { height } = Dimensions.get('window');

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
  const [_showInterests, _setShowInterests] = useState(false); // Unused state
  const [connecting, setConnecting] = useState(true);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showHeader, setShowHeader] = useState(true);
  const [fromDating, setFromDating] = useState(false);
  const [showCameraOptions, setShowCameraOptions] = useState(false);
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
  
  // Toggle camera options modal
  const toggleCameraOptions = () => {
    setShowCameraOptions(!showCameraOptions);
  };
  
  // Toggle interests view - currently unused
  // const toggleInterests = () => {
  //   setShowInterests(!showInterests);
  // };
  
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
  
  // Render connection quality indicator - currently unused
  // const renderConnectionQualityIndicator = () => {
  //   let color = '#4CAF50'; // Green for excellent
  //   let icon = 'signal-cellular-outline';
  //   let text = 'Excellent';
  //   
  //   if (currentUser?.connectionQuality === 'good') {
  //     color = '#FFC107'; // Yellow for good
  //     icon = 'signal-cellular-2';
  //     text = 'Good';
  //   } else if (currentUser?.connectionQuality === 'poor') {
  //     color = '#F44336'; // Red for poor
  //     icon = 'signal-cellular-1';
  //     text = 'Poor';
  //   }
  //   
  //   return (
  //     <View style={styles.connectionIndicator}>
  //       <MaterialCommunityIcons name={icon} size={16} color={color} />
  //       <Text style={[styles.connectionText, { color }]}>{text}</Text>
  //     </View>
  //   );
  // };
  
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
    // Swipe up functionality is now handled directly in the TouchableOpacity component

    // Add a tap gesture to the pull indicator to also trigger profile - handled directly in JSX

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
            {/* Connecting state UI */}
            {connecting ? (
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
                  
                  {/* Bottom gradient overlay for user info */}
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={[styles.userInfoGradient, { paddingBottom: 65 }]}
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
              {/* Multi-select camera options button with Microsoft-like icon */}
              <TouchableOpacity 
                style={styles.controlButton} 
                onPress={toggleCameraOptions}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <View style={styles.microsoftIcon}>
                  <View style={[styles.microsoftTile, { backgroundColor: '#F25022' }]} />
                  <View style={[styles.microsoftTile, { backgroundColor: '#7FBA00' }]} />
                  <View style={[styles.microsoftTile, { backgroundColor: '#00A4EF' }]} />
                  <View style={[styles.microsoftTile, { backgroundColor: '#FFB900' }]} />
                </View>
              </TouchableOpacity>
              
              {/* Profile button */}
              <TouchableOpacity 
                style={styles.controlButton} 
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
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="person" size={28} color="#FFFFFF" />
              </TouchableOpacity>
              
              {/* Report button */}
              <TouchableOpacity 
                style={styles.controlButton}
                onPress={showReport}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="report" size={28} color="#FFFFFF" />
              </TouchableOpacity>
              
              {/* Next button (now red) */}
              <TouchableOpacity 
                style={[styles.controlButton, styles.nextButton]} 
                onPress={handleNext}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="skip-next" size={28} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        
        {/* Camera Options Modal as Bottom Sheet */}
        <Modal
          visible={showCameraOptions}
          transparent={true}
          animationType="slide"
          onRequestClose={toggleCameraOptions}
        >
          <TouchableOpacity
            style={styles.modalOverlay} 
            activeOpacity={1}
            onPress={toggleCameraOptions}
          >
            <View style={styles.cameraControlsContainer}>
              <View style={styles.bottomSheetHandle} />
              
              <View style={styles.cameraControlsHeader}>
                <MaterialIcons name="settings" size={24} color="#FF4081" />
                <Text style={styles.cameraControlsTitle}>Camera Controls</Text>
              </View>
              
              <View style={styles.cameraControlsGrid}>
                {/* Microphone Toggle */}
                <TouchableOpacity 
                  style={styles.cameraControlOption}
                  onPress={toggleMicrophone}
                >
                  <LinearGradient
                    colors={muted ? ['#F44336', '#D32F2F'] : ['#FFFFFF', '#F5F5F5']}
                    style={styles.cameraControlIconCircle}
              >
                <MaterialIcons 
                  name={muted ? "mic-off" : "mic"} 
                  size={28} 
                      color={muted ? "#FFFFFF" : "#333333"} 
                />
                  </LinearGradient>
                  <Text style={[styles.cameraControlText, muted && styles.cameraControlActiveText]}>
                    {muted ? "Unmute" : "Mute"}
                  </Text>
              </TouchableOpacity>
              
                {/* Camera Toggle */}
              <TouchableOpacity 
                  style={styles.cameraControlOption}
                onPress={toggleCamera}
                >
                  <LinearGradient
                    colors={videoOff ? ['#F44336', '#D32F2F'] : ['#FFFFFF', '#F5F5F5']}
                    style={styles.cameraControlIconCircle}
              >
                <MaterialIcons 
                  name={videoOff ? "videocam-off" : "videocam"} 
                  size={28} 
                      color={videoOff ? "#FFFFFF" : "#333333"} 
                />
                  </LinearGradient>
                  <Text style={[styles.cameraControlText, videoOff && styles.cameraControlActiveText]}>
                    {videoOff ? "Show Video" : "Hide Video"}
                  </Text>
              </TouchableOpacity>
              
                {/* Flip Camera */}
              <TouchableOpacity 
                  style={styles.cameraControlOption}
                onPress={toggleMirror}
                >
                  <LinearGradient
                    colors={['#FFFFFF', '#F5F5F5']}
                    style={styles.cameraControlIconCircle}
                  >
                    <MaterialIcons 
                      name="flip-camera-ios" 
                      size={28} 
                      color="#333333" 
                    />
                  </LinearGradient>
                  <Text style={styles.cameraControlText}>
                    Flip Camera
                  </Text>
              </TouchableOpacity>
              
                {/* Effects Button */}
              <TouchableOpacity 
                  style={styles.cameraControlOption}
                  onPress={() => {
                    // Add effects functionality here
                    toggleCameraOptions();
                  }}
                >
                  <LinearGradient
                    colors={['#FFFFFF', '#F5F5F5']}
                    style={styles.cameraControlIconCircle}
                  >
                    <MaterialIcons 
                      name="auto-fix-high" 
                      size={28} 
                      color="#333333" 
                    />
                  </LinearGradient>
                  <Text style={styles.cameraControlText}>
                    Effects
                  </Text>
              </TouchableOpacity>
              </View>
              

              
              <TouchableOpacity 
                style={styles.cameraControlsDoneButton}
                onPress={toggleCameraOptions}
              >
                <LinearGradient
                  colors={['#FF4081', '#C2185B']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.cameraControlsGradientButton}
                >
                  <Text style={styles.cameraControlsDoneText}>Done</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
        
        {/* Report Modal with improved UI */}
        <Modal
          visible={reportModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setReportModalVisible(false)}
        >
          <TouchableOpacity 
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setReportModalVisible(false)}
          >
            <View style={styles.bottomSheetContainer}>
              <View style={styles.bottomSheetHandle} />
              
              <View style={styles.reportHeader}>
                <MaterialIcons name="report-problem" size={28} color="#F44336" style={styles.reportIcon} />
                <Text style={styles.bottomSheetTitle}>Report User</Text>
          </View>
              
              <Text style={styles.reportDescription}>
                Please select the reason for reporting this user. Your report will be reviewed by our moderation team.
              </Text>
              
              <ScrollView style={styles.reportOptions} showsVerticalScrollIndicator={false}>
                <TouchableOpacity style={styles.reportOption}>
                  <MaterialIcons name="warning" size={22} color="#F44336" style={styles.reportOptionIcon} />
                  <Text style={styles.reportOptionText}>Inappropriate Content</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.reportOption}>
                  <MaterialIcons name="person-off" size={22} color="#F44336" style={styles.reportOptionIcon} />
                  <Text style={styles.reportOptionText}>Harassment</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.reportOption}>
                  <MaterialIcons name="mail" size={22} color="#F44336" style={styles.reportOptionIcon} />
                  <Text style={styles.reportOptionText}>Spam</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.reportOption}>
                  <MaterialIcons name="face" size={22} color="#F44336" style={styles.reportOptionIcon} />
                  <Text style={styles.reportOptionText}>Fake Profile</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.reportOption}>
                  <MaterialIcons name="child-care" size={22} color="#F44336" style={styles.reportOptionIcon} />
                  <Text style={styles.reportOptionText}>Underage User</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.reportOption}>
                  <MaterialIcons name="more-horiz" size={22} color="#F44336" style={styles.reportOptionIcon} />
                  <Text style={styles.reportOptionText}>Other</Text>
                </TouchableOpacity>
              </ScrollView>
              
              <View style={styles.reportButtonsContainer}>
          <TouchableOpacity
                  style={styles.reportCancelButton}
                  onPress={() => setReportModalVisible(false)}
                >
                  <Text style={styles.reportCancelText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.reportSubmitButton}
            onPress={() => {
                    // Submit report logic here
                    setReportModalVisible(false);
                  }}
                >
                  <LinearGradient
                    colors={['#F44336', '#D32F2F']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.gradientButton}
                  >
                    <Text style={styles.reportSubmitText}>Submit</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Swipe-up profile card with improved UI */}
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
          
          {/* Profile card with improved UI */}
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
                {/* Profile card header with close button */}
                <View style={styles.profileCardHeader}>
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
                    <MaterialIcons name="keyboard-arrow-down" size={28} color="#FFF" />
                  </TouchableOpacity>
                </View>
                
                {/* Enhanced main profile image with gradient overlay and status indicators */}
                <View style={styles.profileImageContainer}>
                    <Image 
                    source={{ uri: currentUser.videoImage }}
                    style={styles.profileMainImage}
                    resizeMode="cover"
                  />
                  
                  {/* Status badges */}
                  <View style={styles.profileBadgesContainer}>
                    {currentUser.premium && (
                      <View style={styles.profileBadge}>
                        <LinearGradient
                          colors={['#FFD700', '#FFA000']}
                          start={{x: 0, y: 0}}
                          end={{x: 1, y: 0}}
                          style={styles.profileBadgeGradient}
                        >
                          <MaterialCommunityIcons name="crown" size={14} color="#FFFFFF" />
                          <Text style={styles.profileBadgeText}>Premium</Text>
                        </LinearGradient>
                      </View>
                    )}
                    
                    {currentUser.online && (
                      <View style={styles.profileBadge}>
                        <LinearGradient
                          colors={['#4CAF50', '#388E3C']}
                          start={{x: 0, y: 0}}
                          end={{x: 1, y: 0}}
                          style={styles.profileBadgeGradient}
                        >
                          <View style={styles.onlineDotIndicator} />
                          <Text style={styles.profileBadgeText}>Online</Text>
                        </LinearGradient>
                  </View>
                      )}
                    </View>
                  
                  {/* Bottom gradient with user info */}
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    start={{x: 0, y: 0.3}}
                    end={{x: 0, y: 1}}
                    style={styles.profileImageGradient}
                  >
                    <View style={styles.profileBasicInfo}>
                      <View style={styles.nameVerifiedContainer}>
                        <Text style={styles.profileNameText}>{currentUser.name}, {currentUser.age}</Text>
                        {currentUser.verified && (
                          <MaterialIcons name="verified" size={24} color="#2196F3" style={styles.verifiedIcon} />
                        )}
                      </View>
                      
                      <View style={styles.profileLocationRow}>
                        <MaterialIcons name="place" size={18} color="#FFFFFF" />
                      <Text style={styles.profileLocationText}>{currentUser.location}</Text>
                    </View>
                      
                      {currentUser.occupation && (
                        <View style={styles.profileOccupationRow}>
                          <MaterialIcons name="work" size={18} color="#FFFFFF" />
                          <Text style={styles.profileOccupationText}>{currentUser.occupation}</Text>
                    </View>
                      )}
                      
                      {/* Activity status */}
                      <View style={styles.activityStatusContainer}>
                        <MaterialCommunityIcons name="clock-time-four-outline" size={16} color="#FFFFFF" />
                        <Text style={styles.activityStatusText}>Active recently</Text>
                  </View>
                </View>
                    </LinearGradient>
                  
                  {/* Image navigation dots */}
                  <View style={styles.imageDotContainer}>
                    <View style={[styles.imageDot, styles.imageDotActive]} />
                    <View style={styles.imageDot} />
                    <View style={styles.imageDot} />
                    <View style={styles.imageDot} />
                  </View>
                </View>
                
                {/* Connection quality badge */}
                <View style={styles.connectionBadgeContainer}>
                  <View style={[styles.connectionBadge, 
                    currentUser.connectionQuality === 'excellent' ? styles.connectionExcellent : 
                    currentUser.connectionQuality === 'good' ? styles.connectionGood : 
                    styles.connectionPoor
                  ]}>
                    <MaterialIcons 
                      name={
                        currentUser.connectionQuality === 'excellent' ? 'network-wifi' : 
                        currentUser.connectionQuality === 'good' ? 'network-cell' : 
                        'signal-cellular-connected-no-internet-4-bar'
                      } 
                      size={16} 
                      color="#FFFFFF" 
                    />
                    <Text style={styles.connectionBadgeText}>
                      {currentUser.connectionQuality === 'excellent' ? 'Excellent Connection' : 
                       currentUser.connectionQuality === 'good' ? 'Good Connection' : 
                       'Poor Connection'}
                    </Text>
                  </View>
                </View>
                
                {/* About section */}
                <View style={styles.profileSection}>
                  <View style={styles.sectionHeaderRow}>
                    <MaterialIcons name="person" size={22} color="#FF4081" />
                    <Text style={styles.sectionTitle}>About Me</Text>
                  </View>
                  <Text style={styles.aboutMeText}>
                    Hi there! I'm passionate about {currentUser.interests[0].toLowerCase()} and {currentUser.interests[1].toLowerCase()}. 
                    Looking to connect with like-minded people for great conversations and fun experiences!
                  </Text>
                    </View>
                    
                {/* Personal details section */}
                <View style={styles.profileSection}>
                  <View style={styles.sectionHeaderRow}>
                    <MaterialIcons name="info" size={22} color="#FF4081" />
                    <Text style={styles.sectionTitle}>Personal Details</Text>
                    </View>
                    
                  <View style={styles.detailsGrid}>
                    {currentUser.ethnicity && (
                      <View style={styles.detailItem}>
                        <MaterialIcons name="people" size={20} color="#7C4DFF" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Ethnicity</Text>
                          <Text style={styles.detailValue}>{currentUser.ethnicity}</Text>
                      </View>
                      </View>
                    )}
                    
                    {currentUser.education && (
                      <View style={styles.detailItem}>
                        <MaterialIcons name="school" size={20} color="#7C4DFF" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Education</Text>
                          <Text style={styles.detailValue}>{currentUser.education}</Text>
                        </View>
                      </View>
                    )}
                    
                    {currentUser.lookingFor && (
                      <View style={styles.detailItem}>
                        <MaterialIcons name="favorite" size={20} color="#7C4DFF" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Looking for</Text>
                          <Text style={styles.detailValue}>{currentUser.lookingFor}</Text>
                        </View>
                      </View>
                    )}
                    
                    {currentUser.languages && (
                      <View style={styles.detailItem}>
                        <MaterialIcons name="translate" size={20} color="#7C4DFF" />
                        <View style={styles.detailTextContainer}>
                          <Text style={styles.detailLabel}>Languages</Text>
                          <Text style={styles.detailValue}>{currentUser.languages.join(', ')}</Text>
                        </View>
                      </View>
                    )}
                  </View>
                </View>
                
                {/* Interests section */}
                <View style={styles.profileSection}>
                  <View style={styles.sectionHeaderRow}>
                    <MaterialIcons name="local-activity" size={22} color="#FF4081" />
                    <Text style={styles.sectionTitle}>Interests</Text>
                </View>
                
                  <View style={styles.interestsGrid}>
                    {currentUser.interests.map((interest: string, index: number) => (
                      <View key={index} style={styles.interestBubble}>
                        <Text style={styles.interestBubbleText}>{interest}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                

                
                {/* Compatibility section */}
                <View style={styles.profileSection}>
                  <View style={styles.sectionHeaderRow}>
                    <MaterialIcons name="favorite" size={22} color="#FF4081" />
                    <Text style={styles.sectionTitle}>Compatibility</Text>
                  </View>
                  
                  <View style={styles.compatibilityContainer}>
                    <View style={styles.compatibilityBar}>
                      <View 
                        style={[
                          styles.compatibilityFill, 
                          { width: `${75 + Math.floor(Math.random() * 20)}%` }
                        ]} 
                      />
                    </View>
                    <Text style={styles.compatibilityText}>
                      You share similar interests and preferences!
                    </Text>
                  </View>
                </View>
                
                {/* Dating Card Action Buttons */}
                <View style={styles.datingActionContainer}>
                  {/* Dislike Button */}
                  <TouchableOpacity 
                    style={styles.actionCircleButton}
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
                  >
                    <View style={[styles.actionButtonCircle, styles.dislikeButton]}>
                      <MaterialCommunityIcons name="close" size={34} color="#F44336" />
                    </View>
                  </TouchableOpacity>
                  
                  {/* Friend Button */}
                  <TouchableOpacity 
                    style={styles.actionCircleButton}
                    onPress={() => {
                      // Show friends animation and close card
                      Animated.spring(profileCardAnimation, {
                        toValue: 0,
                        tension: 35,
                        friction: 6,
                        useNativeDriver: true,
                      }).start(() => {
                        setShowProfileCard(false);
                      });
                    }}
                  >
                    <View style={[styles.actionButtonCircle, styles.friendButton]}>
                      <MaterialCommunityIcons name="handshake" size={30} color="#2196F3" />
                    </View>
                  </TouchableOpacity>
                  
                  {/* Love Button */}
                  <TouchableOpacity 
                    style={styles.actionCircleButton}
                    onPress={() => {
                      // Show love animation and close card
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
                  >
                    <View style={[styles.actionButtonCircle, styles.loveButton]}>
                      <MaterialCommunityIcons name="heart" size={32} color="#FF4081" />
                    </View>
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
    height: 140,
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
  nextButton: {
    backgroundColor: 'rgba(255, 0, 0, 0.6)',
    borderColor: 'rgba(255, 0, 0, 0.8)',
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
    paddingBottom: 40,
  },
  
  // Profile card header
  profileCardHeader: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  closeProfileButton: {
    position: 'absolute',
    right: 16,
    top: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  
  // Profile image section
  profileImageContainer: {
    width: '100%',
    height: 500,
    position: 'relative',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    overflow: 'hidden',
  },
  profileMainImage: {
    width: '100%',
    height: '100%',
  },
  profileBadgesContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  profileBadge: {
    marginBottom: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
  profileBadgeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  profileBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  onlineDotIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginRight: 4,
  },
  profileImageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    justifyContent: 'flex-end',
    padding: 20,
    paddingBottom: 40, // Increased padding to move content up further
  },
  profileBasicInfo: {
    marginBottom: 25, // Increased margin to move content up
  },
  nameVerifiedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  profileNameText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  verifiedIcon: {
    marginTop: 2,
  },
  profileLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  profileLocationText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  profileOccupationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  profileOccupationText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  activityStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  activityStatusText: {
    fontSize: 12,
    color: '#FFFFFF',
    marginLeft: 4,
    opacity: 0.9,
  },
  imageDotContainer: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  imageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  imageDotActive: {
    backgroundColor: '#FFFFFF',
    width: 16,
  },
  
  // Connection badge
  connectionBadgeContainer: {
    paddingHorizontal: 20,
    marginTop: -45, // Increased negative margin to move content up
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  connectionExcellent: {
    backgroundColor: '#4CAF50',
  },
  connectionGood: {
    backgroundColor: '#FFC107',
  },
  connectionPoor: {
    backgroundColor: '#F44336',
  },
  connectionBadgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 6,
  },
  
  // Profile sections
  profileSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    marginTop: -25, // Increased negative margin to move content up
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 8,
  },
  aboutMeText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#424242',
  },
  
  // Details grid
  detailsGrid: {
    marginTop: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  detailTextContainer: {
    marginLeft: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#757575',
  },
  detailValue: {
    fontSize: 16,
    color: '#212121',
    fontWeight: '500',
  },
  
  // Interests grid
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  interestBubble: {
    backgroundColor: 'rgba(124, 77, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(124, 77, 255, 0.3)',
  },
  interestBubbleText: {
    color: '#7C4DFF',
    fontSize: 14,
    fontWeight: '500',
  },
  
  // Photo gallery
  photoGallery: {
    marginTop: 12,
    marginBottom: 8,
  },
  galleryPhoto: {
    width: 150,
    height: 200,
    borderRadius: 12,
    marginRight: 12,
  },
  
  // Compatibility section
  compatibilityContainer: {
    marginTop: 0,
  },
  compatibilityBar: {
    height: 8,
    backgroundColor: '#EEEEEE',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  compatibilityFill: {
    height: '100%',
    backgroundColor: '#FF4081',
    borderRadius: 4,
  },
  compatibilityText: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
  },
  
  // Action buttons
  datingActionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingVertical: 30,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    marginTop: -5,
    paddingBottom: 50, // Extra padding to ensure buttons aren't cut off
  },
  actionCircleButton: {
    alignItems: 'center',
    marginHorizontal: 10,
  },
  actionButtonCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  dislikeButton: {
    borderWidth: 0,
    backgroundColor: '#FFF5F5',
  },
  friendButton: {
    borderWidth: 0,
    backgroundColor: '#F0F8FF',
  },
  loveButton: {
    borderWidth: 0,
    backgroundColor: '#FFF0F7',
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
  
  // Microsoft-like icon
  microsoftIcon: {
    width: 28,
    height: 28,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
  },
  microsoftTile: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  
  // Bottom sheet styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  bottomSheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 20,
  },
  bottomSheetHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    marginBottom: 15,
  },
  bottomSheetTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 20,
  },
  
  // Camera Controls Bottom Sheet
  cameraControlsContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 20,
  },
  cameraControlsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  cameraControlsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 10,
  },
  cameraControlsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 24,
  },
  cameraControlOption: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
  },
  cameraControlIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
    marginBottom: 10,
  },
  cameraControlText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
  },
  cameraControlActiveText: {
    color: '#F44336',
  },
  cameraFiltersSection: {
    width: '100%',
    marginBottom: 24,
  },
  cameraFiltersSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 16,
  },
  cameraFiltersScroll: {
    flexDirection: 'row',
  },
  cameraFilterOption: {
    marginRight: 16,
    alignItems: 'center',
  },
  cameraFilterCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  cameraFilterText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  cameraFilterNone: {
    backgroundColor: '#9E9E9E',
  },
  cameraFilterWarm: {
    backgroundColor: '#FF9800',
  },
  cameraFilterCool: {
    backgroundColor: '#2196F3',
  },
  cameraFilterVintage: {
    backgroundColor: '#795548',
  },
  cameraControlsDoneButton: {
    width: '100%',
    marginTop: 10,
  },
  cameraControlsGradientButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cameraControlsDoneText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  
  // Legacy bottom sheet styles - kept for report modal
  optionButtonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  optionButton: {
    width: '48%',
    backgroundColor: '#F5F5F5',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  optionButtonActive: {
    backgroundColor: '#7C4DFF',
  },
  optionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  optionIconContainerActive: {
    backgroundColor: '#5E35B1',
  },
  optionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333333',
  },
  optionButtonTextActive: {
    color: '#FFFFFF',
  },
  closeBottomSheetButton: {
    width: '100%',
    marginTop: 10,
  },
  gradientButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeBottomSheetText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  
  // Report modal styles
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  reportIcon: {
    marginRight: 10,
  },
  reportDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  reportOptions: {
    width: '100%',
    maxHeight: 300,
  },
  reportOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: '#F9F9F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  reportOptionIcon: {
    marginRight: 15,
  },
  reportOptionText: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '500',
  },
  reportButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
  },
  reportCancelButton: {
    width: '48%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
  },
  reportCancelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  reportSubmitButton: {
    width: '48%',
  },
  reportSubmitText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default RandomVideoChat;
