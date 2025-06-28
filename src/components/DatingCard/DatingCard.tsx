// src/components/DatingCard/DatingCard.tsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  TouchableOpacity,
  ImageBackground,
  Platform
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { UserProfile } from './types';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface DatingCardProps {
  profiles: UserProfile[];
  onSwipeLeft: (profile: UserProfile) => void;
  onSwipeRight: (profile: UserProfile) => void;
  onSelectLove?: (profile: UserProfile) => void;
  onSelectFriendship?: (profile: UserProfile) => void;
  cardContainerStyle?: any;
  theme?: 'light' | 'dark';
}

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width * 0.88;
const CARD_HEIGHT = height * 0.7;
const SWIPE_THRESHOLD = width * 0.25;
const SCALE_DIFFERENCE = 0.08;

export const DatingCard: React.FC<DatingCardProps> = ({
  profiles,
  onSwipeLeft,
  onSwipeRight,
  onSelectLove: _onSelectLove,
  onSelectFriendship,
  cardContainerStyle,
  theme = 'light'
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState<Record<string, number>>({});
  const [likeOpacity] = useState(new Animated.Value(0));
  const [nopeOpacity] = useState(new Animated.Value(0));
  const [friendOpacity] = useState(new Animated.Value(0));
  const [showDetails, setShowDetails] = useState<Record<string, boolean>>({});
  const [cardLayout, setCardLayout] = useState({ width: 0, height: 0 });
  const [isImageTouched, setIsImageTouched] = useState(false);
  const autoRotateTimers = useRef<Record<string, NodeJS.Timeout>>({});
  
  const position = useRef(new Animated.ValueXY()).current;
  const rotation = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: ['-15deg', '0deg', '15deg'],
    extrapolate: 'clamp',
  });

  const secondCardScale = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: [1, 1 - SCALE_DIFFERENCE, 1],
    extrapolate: 'clamp',
  });

  const thirdCardScale = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: [1 - SCALE_DIFFERENCE, 1 - SCALE_DIFFERENCE * 2, 1 - SCALE_DIFFERENCE],
    extrapolate: 'clamp',
  });

  // Initialize currentImageIndex for each profile
  useEffect(() => {
    const initialImageIndices: Record<string, number> = {};
    const initialShowDetails: Record<string, boolean> = {};
    
    profiles.forEach(profile => {
      initialImageIndices[profile.id] = 0;
      initialShowDetails[profile.id] = false;
    });
    
    setCurrentImageIndex(initialImageIndices);
    setShowDetails(initialShowDetails);
  }, [profiles]);
  
  // Handle auto-rotation of images using useCallback to avoid dependency issues
  const startImageAutoRotateCallback = React.useCallback((profileId: string) => {
    // Clear existing timer if any
    if (autoRotateTimers.current[profileId]) {
      clearInterval(autoRotateTimers.current[profileId]);
    }
    
    // Skip auto-rotation if image is being touched
    if (isImageTouched) return;
    
    // Set a timer to advance the image every 4 seconds
    const profile = profiles.find(p => p.id === profileId);
    if (!profile || profile.images.length <= 1) return;
    
    autoRotateTimers.current[profileId] = setInterval(() => {
      setCurrentImageIndex(prev => ({
        ...prev,
        [profileId]: (prev[profileId] + 1) % profile.images.length
      }));
    }, 4000);
  }, [profiles, isImageTouched]);

  // Apply auto-rotation when profiles change or touch state changes
  useEffect(() => {
    // Start auto-rotation for profiles with multiple images
    profiles.forEach(profile => {
      if (profile.images.length > 1) {
        startImageAutoRotateCallback(profile.id);
      }
    });
    
    // Clean up timers on unmount
    return () => {
      Object.values(autoRotateTimers.current).forEach(timer => {
        clearInterval(timer);
      });
      autoRotateTimers.current = {};
    };
  }, [profiles, startImageAutoRotateCallback]);



  const handleImageTouch = (touching: boolean, profileId: string) => {
    setIsImageTouched(touching);
    
    // Pause auto-rotation when touching
    if (touching) {
      if (autoRotateTimers.current[profileId]) {
        clearInterval(autoRotateTimers.current[profileId]);
      }
    } else {
      // Resume auto-rotation when released
      startImageAutoRotateCallback(profileId);
    }
  };

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      friction: 5,
      useNativeDriver: true,
    }).start();
    Animated.timing(likeOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
    Animated.timing(nopeOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
    Animated.timing(friendOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const nextCard = () => {
    setCurrentIndex(prevIndex => prevIndex + 1);
    position.setValue({ x: 0, y: 0 });
    likeOpacity.setValue(0);
    nopeOpacity.setValue(0);
    friendOpacity.setValue(0);
  };

  const swipeLeft = () => {
    Animated.timing(nopeOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    
    Animated.timing(position, {
      toValue: { x: -width * 1.5, y: 0 },
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      onSwipeLeft(profiles[currentIndex]);
      nextCard();
    });
  };

  const swipeRight = () => {
    Animated.timing(likeOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    
    Animated.timing(position, {
      toValue: { x: width * 1.5, y: 0 },
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      onSwipeRight(profiles[currentIndex]);
      nextCard();
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (event, gesture) => {
        // Don't respond to pan if user is swiping on image dots
        if (
          event.nativeEvent.locationY > cardLayout.height - 80 &&
          event.nativeEvent.locationX > cardLayout.width / 2 - 50 &&
          event.nativeEvent.locationX < cardLayout.width / 2 + 50
        ) {
          return;
        }
        
        position.setValue({ x: gesture.dx, y: 0 });
        
        if (gesture.dx > 20) {
          Animated.timing(likeOpacity, {
            toValue: gesture.dx / SWIPE_THRESHOLD < 1 ? gesture.dx / SWIPE_THRESHOLD : 1,
            duration: 0,
            useNativeDriver: true,
          }).start();
        } else if (gesture.dx < -20) {
          Animated.timing(nopeOpacity, {
            toValue: -gesture.dx / SWIPE_THRESHOLD < 1 ? -gesture.dx / SWIPE_THRESHOLD : 1,
            duration: 0,
            useNativeDriver: true,
          }).start();
        }
        
        if (gesture.dy < -30) {
          Animated.timing(friendOpacity, {
            toValue: -gesture.dy / 100 < 1 ? -gesture.dy / 100 : 1,
            duration: 0,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderRelease: (event, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          swipeRight();
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          swipeLeft();
        } else if (gesture.dy < -100) {
          // Swipe up for friendship
          Animated.timing(friendOpacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }).start();
          
          Animated.timing(position, {
            toValue: { x: 0, y: -height },
            duration: 400,
            useNativeDriver: true,
          }).start(() => {
            if (onSelectFriendship) {
              onSelectFriendship(profiles[currentIndex]);
            }
            nextCard();
          });
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const handleNextImage = (profileId: string) => {
    const profile = profiles.find(p => p.id === profileId);
    if (!profile) return;
    
    setCurrentImageIndex(prev => ({
      ...prev,
      [profileId]: (prev[profileId] + 1) % profile.images.length
    }));
  };

  const handlePrevImage = (profileId: string) => {
    const profile = profiles.find(p => p.id === profileId);
    if (!profile) return;
    
    setCurrentImageIndex(prev => ({
      ...prev,
      [profileId]: prev[profileId] === 0 ? profile.images.length - 1 : prev[profileId] - 1
    }));
  };

  const toggleDetails = (profileId: string) => {
    setShowDetails(prev => ({
      ...prev,
      [profileId]: !prev[profileId]
    }));
  };
  
  const getCardStyle = (index: number) => {
    if (index === currentIndex) {
      return {
        transform: [
          { translateX: position.x },
          { rotateZ: rotation }
        ],
        zIndex: profiles.length - index,
      };
    } else if (index === currentIndex + 1) {
      return {
        transform: [
          { scale: secondCardScale },
          { translateY: 10 }
        ],
        zIndex: profiles.length - index,
      };
    } else if (index === currentIndex + 2) {
      return {
        transform: [
          { scale: thirdCardScale },
          { translateY: 20 }
        ],
        zIndex: profiles.length - index,
      };
    }
    return {
      zIndex: -index,
      opacity: 0,
    };
  };

  const renderImageDots = (profile: UserProfile, currentImgIndex: number) => {
    return (
      <View style={styles.imageDots}>
        {profile.images.map((_, index) => (
          <View 
            key={index} 
            style={[
              styles.imageDot,
              currentImgIndex === index ? styles.activeImageDot : null,
              theme === 'dark' ? styles.darkThemeDot : null
            ]} 
          />
        ))}
      </View>
    );
  };

  const renderNoMoreCards = () => {
    return (
      <View style={[styles.card, styles.noMoreCardsCard, cardContainerStyle]}>
        <View style={styles.noMoreCardsContent}>
          <MaterialCommunityIcons name="cards" size={80} color="#ddd" />
          <Text style={styles.noMoreCardsText}>No more profiles</Text>
          <Text style={styles.noMoreCardsSubText}>We're working on finding more people for you</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={() => setCurrentIndex(0)}
        >
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
      </View>
    );
  };

  const   renderCard = (profile: UserProfile, index: number) => {
    if (!profile) return null;
    
    const cardOpacity = position.x.interpolate({
      inputRange: [-width / 2, 0, width / 2],
      outputRange: [0.8, 1, 0.8],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View
        key={profile.id}
        onLayout={(event) => {
          if (index === currentIndex) {
            const { width, height } = event.nativeEvent.layout;
            setCardLayout({ width, height });
          }
        }}
        style={[
          styles.card,
          cardContainerStyle,
          getCardStyle(index),
          { opacity: index === currentIndex ? cardOpacity : 1 }
        ]}
        {...(index === currentIndex ? panResponder.panHandlers : {})}
      >
        <ImageBackground
          source={{ uri: profile.images[currentImageIndex[profile.id] || 0] }}
          style={styles.cardImage}
          imageStyle={{ borderRadius: 16 }}
          resizeMode="cover"
        >
          {/* Touch overlay to handle pause on touch */}
          {index === currentIndex && profile.images.length > 1 && (
            <TouchableOpacity 
              style={styles.imageTouchOverlay}
              activeOpacity={1}
              onPressIn={() => handleImageTouch(true, profile.id)}
              onPressOut={() => handleImageTouch(false, profile.id)}
            />
          )}
          
          {/* Auto-rotate indicator */}
          {index === currentIndex && profile.images.length > 1 && (
            <View style={styles.autoRotateIndicator}>
              <Text style={styles.autoRotateText}>
                {isImageTouched ? 'Paused' : 'Auto-rotating'}
              </Text>
            </View>
          )}

          {/* Profile actions buttons at top right */}
          {index === currentIndex && (
            <View style={styles.topRightActionContainer}>
              <TouchableOpacity 
                style={styles.profileActionButton}
                onPress={() => toggleDetails(profile.id)}
              >
                <MaterialCommunityIcons 
                  name="information-outline" 
                  size={22} 
                  color="white" 
                />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.profileActionButton, {marginLeft: 8}]}
                onPress={() => nextCard()}
              >
                <MaterialCommunityIcons 
                  name="close" 
                  size={22} 
                  color="white" 
                />
              </TouchableOpacity>
            </View>
          )}
        
          {/* Image navigation controls */}
          {index === currentIndex && profile.images.length > 1 && (
            <>
            <TouchableOpacity 
                style={[styles.imageNavButton, styles.prevImageButton]}
                onPress={() => handlePrevImage(profile.id)}
            >
                <MaterialIcons name="keyboard-arrow-left" size={28} color="white" />
            </TouchableOpacity>
            
            <TouchableOpacity 
                style={[styles.imageNavButton, styles.nextImageButton]}
                onPress={() => handleNextImage(profile.id)}
            >
                <MaterialIcons name="keyboard-arrow-right" size={28} color="white" />
            </TouchableOpacity>
            </>
          )}
          
          {/* Image indicator dots */}
          {profile.images.length > 1 && (
            renderImageDots(profile, currentImageIndex[profile.id] || 0)
          )}
          
          {/* Card overlay gradient at bottom */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.cardGradient}
          >
            <View style={styles.profileInfo}>
              <View style={styles.nameAgeContainer}>
                <Text style={styles.nameText}>{profile.name}, {profile.age}</Text>
                {profile.verified && (
                  <MaterialIcons name="verified" size={20} color="#3897f0" style={styles.verifiedIcon} />
                )}
              </View>

              <View style={styles.locationContainer}>
                <MaterialIcons name="place" size={16} color="white" />
                <Text style={styles.locationText}>
                  {profile.location} • {profile.distance} miles away
                </Text>
              </View>
            </View>
          </LinearGradient>
          
          {/* Card details section */}
          {showDetails[profile.id] && (
            <LinearGradient
              colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.95)']}
              style={styles.detailsContainer}
            >
              <View style={styles.compatibilityScore}>
                <MaterialCommunityIcons name="heart-pulse" size={16} color="#FF4B77" />
                <Text style={styles.compatibilityText}>
                  {profile.compatibilityScore}% Match
                </Text>
            </View>
            
              <Text style={styles.bioText}>{profile.bio}</Text>
              
              <View style={styles.divider} />
              
              <View style={styles.profileDetails}>
              {profile.occupation && (
                  <View style={styles.detailItem}>
                    <MaterialCommunityIcons name="briefcase" size={16} color="#FF4B77" />
                    <Text style={styles.detailText}>{profile.occupation}</Text>
                </View>
              )}
              
              {profile.education && (
                  <View style={styles.detailItem}>
                    <MaterialCommunityIcons name="school" size={16} color="#FF4B77" />
                    <Text style={styles.detailText}>{profile.education}</Text>
                </View>
              )}
              
                {profile.lookingFor && (
                  <View style={styles.detailItem}>
                    <MaterialCommunityIcons name="magnify" size={16} color="#FF4B77" />
                    <Text style={styles.detailText}>
                      Looking for: {profile.lookingFor === 'relationship' ? 'Relationship' : 'Casual dating'}
                  </Text>
                </View>
              )}
              
              {profile.lastActive && (
                  <View style={styles.detailItem}>
                    <MaterialCommunityIcons 
                      name={profile.lastActive === 'Online now' ? "circle" : "history"} 
                      size={16} 
                      color={profile.lastActive === 'Online now' ? "#4CAF50" : "#FF4B77"} 
                    />
                    <Text style={styles.detailText}>{profile.lastActive}</Text>
                </View>
              )}
              </View>
              
              <View style={styles.divider} />
              
              <Text style={styles.interestsTitle}>Interests</Text>
              <View style={styles.interestsContainer}>
                {profile.interests?.map((interest, i) => (
                  <View key={i} style={styles.interestBadge}>
                    <Text style={styles.interestText}>{interest}</Text>
                    </View>
                  ))}
                </View>
            </LinearGradient>
          )}
          
          {/* Action labels */}
          {index === currentIndex && (
            <>
              <Animated.View
                style={[
                  styles.actionLabel,
                  styles.likeLabel,
                  { opacity: likeOpacity }
                ]}
              >
                <MaterialCommunityIcons name="heart" size={40} color="white" />
                <Text style={styles.actionLabelText}>LIKE</Text>
              </Animated.View>
              
              <Animated.View
                style={[
                  styles.actionLabel,
                  styles.nopeLabel,
                  { opacity: nopeOpacity }
                ]}
              >
                <MaterialCommunityIcons name="close" size={40} color="white" />
                <Text style={styles.actionLabelText}>NOPE</Text>
              </Animated.View>
              
              <Animated.View
                style={[
                  styles.actionLabel,
                  styles.friendLabel,
                  { opacity: friendOpacity }
                ]}
              >
                <MaterialCommunityIcons name="account-multiple" size={40} color="white" />
                <Text style={styles.actionLabelText}>FRIEND</Text>
              </Animated.View>
            </>
          )}
        </ImageBackground>
      </Animated.View>
    );
  };

  const   renderActionButtons = () => {
    if (currentIndex >= profiles.length) return null;
    
    return (
      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.nopeButton]}
          onPress={swipeLeft}
        >
          <MaterialCommunityIcons name="close" size={30} color="white" />
        </TouchableOpacity>
              
        <TouchableOpacity 
          style={[styles.actionButton, styles.likeButton]}
          onPress={swipeRight}
        >
          <MaterialCommunityIcons name="heart" size={30} color="white" />
        </TouchableOpacity>
              
        <TouchableOpacity 
          style={[styles.actionButton, styles.friendButton]}
          onPress={() => {
            Animated.timing(friendOpacity, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }).start();
            
            Animated.timing(position, {
              toValue: { x: 0, y: -height },
              duration: 400,
              useNativeDriver: true,
            }).start(() => {
              if (onSelectFriendship) {
                onSelectFriendship(profiles[currentIndex]);
              }
              nextCard();
            });
          }}
        >
          <MaterialCommunityIcons name="account-multiple" size={26} color="white" />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {currentIndex < profiles.length ? (
        <>
          {profiles
            .slice(currentIndex, currentIndex + 3)
            .reverse()
            .map((profile, index, array) => 
              renderCard(profile, currentIndex + array.length - 1 - index)
            )}
          {renderActionButtons()}
        </>
      ) : (
        renderNoMoreCards()
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 16,
    backgroundColor: '#fff',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  cardImage: {
    flex: 1,
    width: null,
    height: null,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 160,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  profileInfo: {
    flex: 1,
  },
  nameAgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  nameText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  verifiedIcon: {
    marginLeft: 6,
    marginTop: 2,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginLeft: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  infoButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageNavButton: {
    position: 'absolute',
    top: '50%',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -20,
  },
  prevImageButton: {
    left: 8,
  },
  nextImageButton: {
    right: 8,
  },
  imageDots: {
    position: 'absolute',
    top: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  imageDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 3,
  },
  activeImageDot: {
    backgroundColor: 'white',
    width: 10,
    height: 6,
  },
  darkThemeDot: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  actionLabel: {
    position: 'absolute',
    top: 50,
    padding: 10,
    borderWidth: 4,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  likeLabel: {
    right: 40,
    borderColor: '#4CAF50',
    transform: [{ rotateZ: '15deg' }],
  },
  nopeLabel: {
    left: 40,
    borderColor: '#FF3B30',
    transform: [{ rotateZ: '-15deg' }],
  },
  friendLabel: {
    alignSelf: 'center',
    borderColor: '#44CAFF',
    transform: [{ rotateZ: '0deg' }],
  },
  actionLabelText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  actionButtonsContainer: {
    position: 'absolute',
    bottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  nopeButton: {
    backgroundColor: '#FF3B30',
  },
  likeButton: {
    backgroundColor: '#FF4B77',
    width: 74,
    height: 74,
    borderRadius: 37,
    elevation: 8,
    shadowColor: '#FF4B77',
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  friendButton: {
    backgroundColor: '#44CAFF',
  },
  topRightActionContainer: {
    position: 'absolute', 
    top: 16,
    right: 16,
    flexDirection: 'row',
    zIndex: 10,
  },
  profileActionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  detailsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  compatibilityScore: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  compatibilityText: {
    color: '#FF4B77',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  bioText: {
    color: 'white',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginVertical: 10,
  },
  profileDetails: {
    marginBottom: 10,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  detailText: {
    color: 'white',
    fontSize: 14,
    marginLeft: 8,
  },
  interestsTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  interestBadge: {
    backgroundColor: 'rgba(255, 75, 119, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FF4B77',
  },
  interestText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  noMoreCardsCard: {
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noMoreCardsContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noMoreCardsText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#555',
    marginTop: 20,
    marginBottom: 10,
  },
  noMoreCardsSubText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 30,
  },
  refreshButton: {
    backgroundColor: '#FF4B77',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 10,
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageTouchOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '70%', // Cover most of the image area but leave bottom controls accessible
    zIndex: 5,
  },
  autoRotateIndicator: {
    position: 'absolute',
    top: 70,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    opacity: 0.7,
  },
  autoRotateText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
});

export default DatingCard;
