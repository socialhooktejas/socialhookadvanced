import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  Animated,
  TextInput,
  Platform,
  Alert,
  PanResponder,
  Easing,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

interface RouteParams {
  user?: {
    name?: string;
    avatar?: string;
    statuses: any[];
  };
  status?: any;
  initialStatusIndex?: number;
  allUsers?: Array<{
    id: string;
    name: string;
    avatar: string;
    statuses: any[];
  }>;
  initialUserIndex?: number;
}

const StatusViewScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { 
    user, 
    status, 
    initialStatusIndex = 0,
    allUsers = [],
    initialUserIndex = 0
  } = (route.params as RouteParams) || {};
  
  const [currentStatusIndex, setCurrentStatusIndex] = useState(initialStatusIndex);
  const [currentUserIndex, setCurrentUserIndex] = useState(initialUserIndex);
  const [replyText, setReplyText] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLongPress, setIsLongPress] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // Animation values
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  
  // Progress timer
  const progressTimer = useRef<NodeJS.Timeout | null>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const statusDuration = 5000; // 5 seconds per status
  
  // Get all users data for endless scrolling
  const usersData = useMemo(() => {
    if (allUsers && allUsers.length > 0) {
      return allUsers;
    } else if (user) {
      return [user];
    } else if (status) {
      return [{ id: 'current', name: 'Your Status', avatar: '', statuses: [status] }];
    }
    return [];
  }, [allUsers, user, status]);
  
  // Get the current status data
  const currentUser = usersData[currentUserIndex];
  const statuses = useMemo(() => currentUser ? currentUser.statuses : [status], [currentUser, status]);
  const currentStatus = statuses[currentStatusIndex];

  // Create pan responder for swipe gestures
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderGrant: () => {
        setIsPaused(true);
      },
      onPanResponderMove: (_, gestureState) => {
        if (Math.abs(gestureState.dx) > 10) {
          slideAnim.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 120) {
          // Swipe right - go to previous
          animateSlide('right', () => goToPreviousStatus());
        } else if (gestureState.dx < -120) {
          // Swipe left - go to next
          animateSlide('left', () => goToNextStatus());
        } else {
          // Reset position
          Animated.spring(slideAnim, {
            toValue: 0,
            useNativeDriver: true,
            friction: 5,
          }).start(() => {
            if (!isLongPress) {
              setIsPaused(false);
            }
          });
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          friction: 5,
        }).start();
        if (!isLongPress) {
          setIsPaused(false);
        }
      },
    })
  ).current;

  // Animate slide transition
  const animateSlide = useCallback((direction: 'left' | 'right', callback: () => void) => {
    setIsTransitioning(true);
    const toValue = direction === 'left' ? -width : width;
    
    Animated.timing(slideAnim, {
      toValue: toValue,
      duration: 250,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start(() => {
      slideAnim.setValue(0);
      callback();
      setIsTransitioning(false);
      setIsPaused(false);
    });
  }, [slideAnim]);
  
  // Go to next status or user with improved transition
  const goToNextStatus = useCallback(() => {
    if (isTransitioning) return;
    
    if (currentStatusIndex < statuses.length - 1) {
      // Go to next status of current user
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.7,
          duration: 100,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
          easing: Easing.in(Easing.cubic),
        })
      ]).start();
      
      setCurrentStatusIndex(currentStatusIndex + 1);
    } else if (currentUserIndex < usersData.length - 1) {
      // Go to next user's first status
      setIsTransitioning(true);
      
      Animated.sequence([
        // Fade out current status
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        // Slide out to left
        Animated.timing(slideAnim, {
          toValue: -width,
          duration: 200,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        })
      ]).start(() => {
        // Reset animations
        fadeAnim.setValue(0);
        slideAnim.setValue(width);
        
        // Change user
        setCurrentUserIndex(currentUserIndex + 1);
        setCurrentStatusIndex(0);
        
        // Animate new status in
        Animated.sequence([
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
            easing: Easing.out(Easing.cubic),
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
            easing: Easing.in(Easing.cubic),
          })
        ]).start(() => {
          setIsTransitioning(false);
        });
      });
    } else {
      // Loop back to the first user's first status for endless viewing
      setIsTransitioning(true);
      
      Animated.sequence([
        // Fade out current status
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        // Slide out to left
        Animated.timing(slideAnim, {
          toValue: -width,
          duration: 200,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        })
      ]).start(() => {
        // Reset animations
        fadeAnim.setValue(0);
        slideAnim.setValue(width);
        
        // Reset to first user
        setCurrentUserIndex(0);
        setCurrentStatusIndex(0);
        
        // Animate new status in
        Animated.sequence([
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
            easing: Easing.out(Easing.cubic),
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
            easing: Easing.in(Easing.cubic),
          })
        ]).start(() => {
          setIsTransitioning(false);
        });
      });
    }
  }, [currentStatusIndex, currentUserIndex, fadeAnim, slideAnim, statuses, usersData, isTransitioning]);
  
  // Start progress animation with smoother easing
  const startProgressAnimation = useCallback((isResume = false) => {
    let currentValue = 0;
    progressAnim.stopAnimation((value) => {
      currentValue = value;
    });
    
    progressAnim.setValue(isResume ? currentValue : 0);
    
    if (progressTimer.current) {
      clearTimeout(progressTimer.current);
    }
    
    const duration = isResume 
      ? (1 - currentValue) * statusDuration 
      : statusDuration;
    
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: duration,
      useNativeDriver: false,
      easing: Easing.linear,
    }).start(({ finished }) => {
      if (finished && !isPaused) {
        goToNextStatus();
      }
    });
    
    // Safety timeout in case animation callback doesn't fire
    progressTimer.current = setTimeout(() => {
      if (!isPaused) {
        goToNextStatus();
      }
    }, duration + 100);
  }, [goToNextStatus, isPaused, progressAnim, statusDuration]);
  
  // Handle pause/resume
  useEffect(() => {
    if (isPaused) {
      // Pause the animation
      progressAnim.stopAnimation();
      if (progressTimer.current) {
        clearTimeout(progressTimer.current);
      }
      
      // Scale effect when paused
      Animated.timing(scaleAnim, {
        toValue: 0.98,
        duration: 200,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }).start();
    } else {
      // Resume animation - start a new one with shorter duration
      startProgressAnimation(true);
      
      // Reset scale when resumed
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
      }).start();
    }
  }, [isPaused, progressAnim, scaleAnim, startProgressAnimation]);
  
  // Start animation when component mounts or status changes
  useEffect(() => {
    startProgressAnimation();
    
    return () => {
      if (progressTimer.current) {
        clearTimeout(progressTimer.current);
      }
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
      }
    };
  }, [currentStatusIndex, currentUserIndex, startProgressAnimation]);
  
  // Go to previous status or user with improved transition
  const goToPreviousStatus = useCallback(() => {
    if (isTransitioning) return;
    
    if (currentStatusIndex > 0) {
      // Go to previous status of current user
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.7,
          duration: 100,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
          easing: Easing.in(Easing.cubic),
        })
      ]).start();
      
      setCurrentStatusIndex(currentStatusIndex - 1);
    } else if (currentUserIndex > 0) {
      // Go to previous user's last status
      setIsTransitioning(true);
      
      Animated.sequence([
        // Fade out current status
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        // Slide out to right
        Animated.timing(slideAnim, {
          toValue: width,
          duration: 200,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        })
      ]).start(() => {
        // Reset animations
        fadeAnim.setValue(0);
        slideAnim.setValue(-width);
        
        // Change to previous user
        const previousUserIndex = currentUserIndex - 1;
        setCurrentUserIndex(previousUserIndex);
        const previousUserStatuses = usersData[previousUserIndex]?.statuses || [];
        setCurrentStatusIndex(Math.max(0, previousUserStatuses.length - 1));
        
        // Animate new status in
        Animated.sequence([
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
            easing: Easing.out(Easing.cubic),
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
            easing: Easing.in(Easing.cubic),
          })
        ]).start(() => {
          setIsTransitioning(false);
        });
      });
    } else {
      // Go to last user's last status for endless loop in reverse
      setIsTransitioning(true);
      
      Animated.sequence([
        // Fade out current status
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        }),
        // Slide out to right
        Animated.timing(slideAnim, {
          toValue: width,
          duration: 200,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic),
        })
      ]).start(() => {
        // Reset animations
        fadeAnim.setValue(0);
        slideAnim.setValue(-width);
        
        // Go to last user
        const lastUserIndex = Math.max(0, usersData.length - 1);
        setCurrentUserIndex(lastUserIndex);
        const lastUserStatuses = usersData[lastUserIndex]?.statuses || [];
        setCurrentStatusIndex(Math.max(0, lastUserStatuses.length - 1));
        
        // Animate new status in
        Animated.sequence([
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
            easing: Easing.out(Easing.cubic),
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
            easing: Easing.in(Easing.cubic),
          })
        ]).start(() => {
          setIsTransitioning(false);
        });
      });
    }
  }, [currentStatusIndex, currentUserIndex, fadeAnim, slideAnim, usersData, isTransitioning]);
  
  // Handle touch to navigate between statuses with long press for pause
  const handleTouchStart = useCallback((side: 'left' | 'right') => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
    
    // Set up long press timer for pause functionality
    longPressTimer.current = setTimeout(() => {
      setIsLongPress(true);
      setIsPaused(true);
      
      // Visual feedback for long press
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
        friction: 8,
      }).start();
    }, 200);
    
    // Immediate pause for better responsiveness
    setIsPaused(true);
    
    if (side === 'left') {
      goToPreviousStatus();
    } else if (side === 'right') {
      goToNextStatus();
    }
  }, [goToNextStatus, goToPreviousStatus, scaleAnim]);
  
  const handleTouchEnd = useCallback(() => {
    // Clear long press timer
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    
    // Reset long press state
    if (isLongPress) {
      setIsLongPress(false);
      
      // Animate scale back to normal
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
      }).start();
    }
    
    // Resume playback
    setIsPaused(false);
  }, [isLongPress, scaleAnim]);
  
  // Toggle fullscreen mode
  const toggleFullscreen = useCallback(() => {
    setIsFullscreen(!isFullscreen);
    setIsPaused(!isFullscreen); // Pause when entering fullscreen, resume when exiting
  }, [isFullscreen]);
  
  const handleClose = useCallback(() => {
    navigation.goBack();
  }, [navigation]);
  
  const handleReply = useCallback(() => {
    if (replyText.trim()) {
      // In a real app, this would send the reply
      Alert.alert('Reply sent', replyText);
      setReplyText('');
    }
  }, [replyText]);
  
  // Render progress bars with smoother animation
  const renderProgressBars = useCallback(() => {
    return statuses.map((_, index) => {
      const isActive = index === currentStatusIndex;
      const progressWidth = isActive
        ? progressAnim.interpolate({
            inputRange: [0, 1],
            outputRange: ['0%', '100%'],
          })
        : index < currentStatusIndex
        ? '100%'
        : '0%';
        
      return (
        <View key={index} style={styles.progressBarContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              isActive ? { width: progressWidth } : { width: progressWidth },
              isActive && styles.activeProgressBar
            ]}
          />
        </View>
      );
    });
  }, [currentStatusIndex, progressAnim, statuses]);
  
  // Render user indicators for endless scrolling
  const renderUserIndicators = useCallback(() => {
    return (
      <View style={styles.userIndicatorsContainer}>
        {usersData.map((_, index) => (
          <View 
            key={index} 
            style={[
              styles.userIndicator, 
              index === currentUserIndex && styles.activeUserIndicator
            ]} 
          />
        ))}
      </View>
    );
  }, [currentUserIndex, usersData]);
  
  return (
    <>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="rgba(0,0,0,0.5)" 
        translucent={true}
        hidden={isFullscreen}
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Status Content */}
          <Animated.View 
            style={[
              styles.statusContent,
              { 
                opacity: fadeAnim,
                transform: [
                  { scale: scaleAnim },
                  { translateX: slideAnim }
                ]
              }
            ]}
            {...panResponder.panHandlers}
          >
            {/* Status Header */}
            {!isFullscreen && (
              <View style={styles.statusHeader}>
                {/* Progress Bars */}
                <View style={styles.progressContainer}>
                  {renderProgressBars()}
                </View>
                
                <View style={styles.headerContent}>
                  <View style={styles.userInfo}>
                    <Image 
                      source={{ uri: currentUser?.avatar || 'https://randomuser.me/api/portraits/men/32.jpg' }} 
                      style={styles.avatar} 
                    />
                    <View style={styles.userDetails}>
                      <Text style={styles.userName}>
                        {currentUser?.name || 'Your Status'}
                      </Text>
                      <Text style={styles.timestamp}>
                        {currentStatus?.timestamp || 'Now'}
                        {isPaused && isLongPress && ' • Paused'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.headerButtons}>
                    <TouchableOpacity style={styles.headerButton} onPress={toggleFullscreen}>
                      <MaterialIcons 
                        name={isFullscreen ? "fullscreen-exit" : "fullscreen"} 
                        size={24} 
                        color="#FFFFFF" 
                      />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.headerButton} onPress={handleClose}>
                      <MaterialIcons name="close" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
                
                {/* User indicators for endless scrolling */}
                {usersData.length > 1 && renderUserIndicators()}
              </View>
            )}
            
            {/* Status Media */}
            <View style={[
              styles.statusMediaContainer,
              isFullscreen && styles.fullscreenMedia
            ]}>
              {currentStatus?.type === 'text' ? (
                <LinearGradient
                  colors={[currentStatus.backgroundColor || '#8E2DE2', '#4A00E0']}
                  style={styles.textStatusContainer}
                >
                  <Text style={styles.textStatus}>
                    {currentStatus.content || currentStatus.text}
                  </Text>
                </LinearGradient>
              ) : (
                <Image 
                  source={{ uri: currentStatus?.content || currentStatus?.image }} 
                  style={styles.imageStatus}
                  resizeMode="cover"
                />
              )}
              
              {/* Touch Areas for Navigation */}
              <TouchableOpacity 
                style={styles.touchAreaLeft}
                activeOpacity={1}
                onPressIn={() => handleTouchStart('left')}
                onPressOut={handleTouchEnd}
                onLongPress={() => {}} // Empty to prevent default long press behavior
              />
              <TouchableOpacity 
                style={styles.touchAreaCenter}
                activeOpacity={1}
                onPressIn={() => setIsPaused(true)}
                onPressOut={handleTouchEnd}
                onLongPress={() => {}} // Empty to prevent default long press behavior
              />
              <TouchableOpacity 
                style={styles.touchAreaRight}
                activeOpacity={1}
                onPressIn={() => handleTouchStart('right')}
                onPressOut={handleTouchEnd}
                onLongPress={() => {}} // Empty to prevent default long press behavior
              />
              
              {/* Pause indicator */}
              {isPaused && isLongPress && (
                <View style={styles.pauseIndicator}>
                  <MaterialIcons name="pause" size={32} color="#FFFFFF" />
                </View>
              )}
              
              {/* Fullscreen controls */}
              {isFullscreen && (
                <TouchableOpacity 
                  style={styles.fullscreenControl}
                  onPress={toggleFullscreen}
                >
                  <MaterialIcons name="fullscreen-exit" size={28} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>
            
            {/* Reply Input */}
            {!isFullscreen && (
              <View style={styles.replyContainer}>
                <TextInput
                  style={styles.replyInput}
                  placeholder="Reply to status..."
                  placeholderTextColor="#CCCCCC"
                  value={replyText}
                  onChangeText={setReplyText}
                  onFocus={() => setIsPaused(true)}
                  onBlur={() => setIsPaused(false)}
                />
                <TouchableOpacity 
                  style={[styles.replyButton, !replyText.trim() && styles.disabledReplyButton]}
                  disabled={!replyText.trim()}
                  onPress={handleReply}
                >
                  <MaterialIcons 
                    name="send" 
                    size={24} 
                    color={replyText.trim() ? "#FFFFFF" : "#999999"} 
                  />
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </View>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  statusContent: {
    flex: 1,
  },
  statusHeader: {
    paddingTop: Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0,
    paddingBottom: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  userDetails: {
    justifyContent: 'center',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  timestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
  closeButton: {
    padding: 8,
  },
  progressContainer: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  progressBarContainer: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 2,
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  activeProgressBar: {
    backgroundColor: '#8E2DE2',
  },
  userIndicatorsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  userIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 4,
  },
  activeUserIndicator: {
    backgroundColor: '#FFFFFF',
  },
  statusMediaContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenMedia: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
  },
  textStatusContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  textStatus: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 32,
  },
  imageStatus: {
    width: '100%',
    height: '100%',
  },
  touchAreaLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: width * 0.25,
  },
  touchAreaCenter: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: width * 0.25,
    width: width * 0.5,
  },
  touchAreaRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: width * 0.25,
  },
  pauseIndicator: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenControl: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  replyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  replyInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    marginRight: 8,
  },
  replyButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#8E2DE2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledReplyButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});

export default StatusViewScreen; 