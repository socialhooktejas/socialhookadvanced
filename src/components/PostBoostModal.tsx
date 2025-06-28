import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  TextInput,
  Animated,
  Dimensions,
  ScrollView,
  PanResponder,
  ImageBackground,
  StatusBar
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import LinearGradient from 'react-native-linear-gradient';

const { height, width } = Dimensions.get('window');

const COIN_OPTIONS = [
  { value: 100, image: require('../assets/icons/coin.png') },
  { value: 500, image: require('../assets/icons/coin.png') },
  { value: 1000, image: require('../assets/icons/coin.png') },
  { value: 5000, image: require('../assets/icons/coin.png') },
];

interface PostBoostModalProps {
  visible: boolean;
  onClose: () => void;
  onBoost: (amount: number, ownershipType?: string) => void;
  postOwner: string;
  postImage?: string;
}

const PostBoostModal: React.FC<PostBoostModalProps> = ({
  visible,
  onClose,
  onBoost,
  postOwner,
  postImage
}) => {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [selectedOwnershipType, setSelectedOwnershipType] = useState<string | null>(null);
  
  // Animation values for bottom sheet
  const translateY = useRef(new Animated.Value(height)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const adTranslateY = useRef(new Animated.Value(-100)).current;
  const adOpacity = useRef(new Animated.Value(0)).current;
  
  // Animation values for ownership options
  const ownershipScaleAnim = useRef(new Animated.Value(1)).current;
  
  // Define animation functions with useCallback to avoid dependency issues
  const openBottomSheet = useCallback(() => {
    // Reset state when opening
    setSelectedAmount(null);
    setCustomAmount('');
    setSelectedOwnershipType(null);
    
    // Start animations
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 70,
        friction: 12
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 14
      }),
      Animated.timing(adTranslateY, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true
      }),
      Animated.timing(adOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true
      })
    ]).start();
  }, [translateY, backdropOpacity, scaleAnim, adTranslateY, adOpacity]);
  
  const closeBottomSheet = useCallback((animated = true) => {
    if (animated) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: height,
          duration: 300,
          useNativeDriver: true
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true
        }),
        Animated.spring(scaleAnim, {
          toValue: 0.9,
          useNativeDriver: true,
          tension: 80,
          friction: 14
        }),
        Animated.timing(adTranslateY, {
          toValue: -100,
          duration: 300,
          useNativeDriver: true
        }),
        Animated.timing(adOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true
        })
      ]).start(() => {
        onClose();
      });
    } else {
      translateY.setValue(height);
      backdropOpacity.setValue(0);
      scaleAnim.setValue(0.9);
      adTranslateY.setValue(-100);
      adOpacity.setValue(0);
    }
  }, [translateY, backdropOpacity, scaleAnim, adTranslateY, adOpacity, onClose]);
  
  // Pan responder for swipe down to close
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) { // Only allow downward swipes
          translateY.setValue(gestureState.dy);
          // Also scale down as it's dragged
          const scale = 1 - (gestureState.dy / height) * 0.1;
          scaleAnim.setValue(Math.max(0.9, scale));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 100) { // If dragged down more than 100px, close the sheet
          closeBottomSheet();
        } else {
          // Otherwise, snap back to open position
          Animated.parallel([
            Animated.spring(translateY, {
              toValue: 0,
              useNativeDriver: true,
              tension: 100,
              friction: 12
            }),
            Animated.spring(scaleAnim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 100,
              friction: 12
            })
          ]).start();
        }
      }
    })
  ).current;

  useEffect(() => {
    if (visible) {
      openBottomSheet();
    } else {
      closeBottomSheet(false);
    }
  }, [visible, openBottomSheet, closeBottomSheet]);

  const handleCustomAmountChange = (text: string) => {
    // Only allow numbers
    if (/^\d*$/.test(text)) {
      setCustomAmount(text);
      if (text) {
        setSelectedAmount(parseInt(text, 10));
      } else {
        setSelectedAmount(null);
      }
    }
  };

  const handleBoost = () => {
    if (selectedAmount && selectedOwnershipType) {
      onBoost(selectedAmount, selectedOwnershipType);
      closeBottomSheet();
    }
  };

  const getEstimatedReach = () => {
    if (!selectedAmount) return '0';
    // Rough estimate: 10 coins = ~100 views
    const estimatedViews = selectedAmount * 10;
    return estimatedViews >= 1000 
      ? `${(estimatedViews / 1000).toFixed(1)}K` 
      : estimatedViews.toString();
  };

  const bottomSheetHeight = height * 0.65; // 65% of screen height

  // Define ownership options
  const OWNERSHIP_OPTIONS = [
    {
      id: 'repost',
      title: 'Repost this post',
      description: 'You earned + 50% of the earnings from this post',
      icon: 'repeat',
      color: '#5851DB'
    },
    {
      id: 'purchase',
      title: 'Purchase this post',
      description: 'You\'ll be the owner and get 100% earnings and engagement (views, comments)',
      icon: 'shopping-cart',
      color: '#C13584'
    },
    {
      id: 'co-own',
      title: 'Co-own this post',
      description: 'Earnings distributed among all owners top to bottom respectively',
      icon: 'group',
      color: '#E1306C'
    }
  ];

  // Handle ownership option selection with animation
  const handleOwnershipSelect = (optionId: string) => {
    // Animate the scale
    Animated.sequence([
      Animated.timing(ownershipScaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(ownershipScaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      })
    ]).start();
    
    setSelectedOwnershipType(optionId);
  };

  return (
    <Modal
      transparent={true}
      animationType="none"
      visible={visible}
      onRequestClose={() => closeBottomSheet()}
      statusBarTranslucent
    >
      <View style={styles.modalContainer}>
        <StatusBar translucent backgroundColor="rgba(0,0,0,0.5)" />
        
        {/* Backdrop */}
        <Animated.View 
          style={[
            styles.backdrop, 
            { opacity: backdropOpacity }
          ]}
          onTouchStart={() => closeBottomSheet()}
        />
        
        {/* Ad above the bottom sheet */}
        <Animated.View
          style={[
            styles.adContainer,
            {
              opacity: adOpacity,
              transform: [{ translateY: adTranslateY }]
            }
          ]}
        >
          <View style={styles.adContent}>
            <View style={styles.adLabelContainer}>
              <Text style={styles.adLabel}>SPONSORED</Text>
            </View>
            <Image 
              source={{uri: 'https://picsum.photos/400/200'}} 
              style={styles.adImage}
              resizeMode="cover"
            />
            <View style={styles.adInfoContainer}>
              <Text style={styles.adTitle}>Boost your reach with Premium</Text>
              <TouchableOpacity style={styles.adButton}>
                <Text style={styles.adButtonText}>Learn More</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
        
        {/* Bottom Sheet */}
        <Animated.View
          style={[
            styles.bottomSheetContainer,
            {
              height: bottomSheetHeight,
              transform: [
                { translateY: translateY },
                { scale: scaleAnim }
              ]
            }
          ]}
        >
          {/* Handle for dragging */}
          <View {...panResponder.panHandlers} style={styles.dragHandle}>
            <View style={styles.dragIndicator} />
          </View>
          
          {/* Header with gradient */}
          <LinearGradient
            colors={['#5851DB', '#833AB4', '#C13584']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.header}
          >
            <Text style={styles.title}>Boost Post</Text>
            <TouchableOpacity style={styles.closeButton} onPress={() => closeBottomSheet()}>
              <MaterialIcons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </LinearGradient>

          {/* Scrollable content */}
          <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Post Preview */}
            {postImage && (
              <View style={styles.postPreviewContainer}>
                <ImageBackground 
                  source={{ uri: postImage }} 
                  style={styles.postImageBackground}
                  blurRadius={8}
                >
                  <View style={styles.postImageOverlay}>
                    <Image 
                      source={{ uri: postImage }} 
                      style={styles.postImage}
                      resizeMode="cover"
                    />
                    <View style={styles.postInfoContainer}>
                      <Text style={styles.postOwnerText}>
                        Boost <Text style={styles.postOwnerHighlight}>{postOwner}'s</Text> post
                      </Text>
                      <View style={styles.postStatsContainer}>
                        <View style={styles.postStatItem}>
                          <MaterialIcons name="visibility" size={16} color="#FFFFFF" />
                          <Text style={styles.postStatText}>Reach more viewers</Text>
                        </View>
                        <View style={styles.postStatItem}>
                          <MaterialIcons name="trending-up" size={16} color="#FFFFFF" />
                          <Text style={styles.postStatText}>Increase engagement</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </ImageBackground>
              </View>
            )}

            {/* Ownership Options - New Section */}
            <View style={styles.sectionContainer}>
              <View style={styles.sectionTitleContainer}>
                <Text style={styles.sectionTitle}>Choose Ownership Type</Text>
                <View style={styles.paginationIndicator}>
                  {OWNERSHIP_OPTIONS.map((_, index) => (
                    <View 
                      key={index}
                      style={[
                        styles.paginationDot,
                        selectedOwnershipType === OWNERSHIP_OPTIONS[index].id && styles.activePaginationDot
                      ]}
                    />
                  ))}
                </View>
              </View>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.ownershipOptionsScrollContainer}
                decelerationRate="fast"
                snapToInterval={width * 0.75 + 12}
                snapToAlignment="center"
                pagingEnabled
              >
                {OWNERSHIP_OPTIONS.map((option) => (
                  <Animated.View
                    key={option.id}
                    style={[
                      { transform: [{ scale: selectedOwnershipType === option.id ? ownershipScaleAnim : 1 }] }
                    ]}
                  >
                    <TouchableOpacity
                      style={[
                        styles.ownershipOptionCard,
                        selectedOwnershipType === option.id && styles.selectedOwnershipOptionCard
                      ]}
                      onPress={() => handleOwnershipSelect(option.id)}
                      activeOpacity={0.9}
                    >
                      <LinearGradient
                        colors={[option.color, shadeColor(option.color, -20)]}
                        start={{x: 0, y: 0}}
                        end={{x: 1, y: 1}}
                        style={styles.ownershipGradient}
                      >
                        <View style={[
                          styles.ownershipIconContainer,
                          {backgroundColor: selectedOwnershipType === option.id ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}
                        ]}>
                          <MaterialIcons name={option.icon} size={24} color="#FFFFFF" />
                        </View>
                        <View style={styles.ownershipContent}>
                          <Text style={styles.ownershipTitle}>{option.title}</Text>
                          <Text style={styles.ownershipDescription}>
                            {option.id === 'repost' && (
                              <>
                                <Text style={styles.highlightText}>50% earnings of this post you earned</Text>
                              </>
                            )}
                            {option.id === 'purchase' && (
                              <>
                                <Text style={styles.highlightText}>You'll be the owner</Text> and get 100% earnings and{' '}
                                <Text style={styles.highlightText}>engagement</Text> (views, comments)
                              </>
                            )}
                            {option.id === 'co-own' && (
                              <>
                                <Text style={styles.highlightText}>Earnings distributed</Text> among all owners top to bottom respectively
                              </>
                            )}
                          </Text>
                        </View>
                        {selectedOwnershipType === option.id && (
                          <View style={styles.selectedCheckmark}>
                            <MaterialIcons name="check-circle" size={20} color="#FFFFFF" />
                          </View>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </Animated.View>
                ))}
              </ScrollView>
            </View>

            {/* Coin Selection */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Select Boost Amount</Text>
              <View style={styles.coinOptionsContainer}>
                {COIN_OPTIONS.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.coinOption,
                      selectedAmount === option.value && styles.selectedCoinOption,
                    ]}
                    onPress={() => setSelectedAmount(option.value)}
                  >
                    <LinearGradient
                      colors={selectedAmount === option.value 
                        ? ['#5851DB', '#833AB4', '#C13584'] 
                        : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
                      style={styles.coinGradient}
                    >
                      <Image source={option.image} style={styles.coinImage} />
                      <Text style={styles.coinValue}>{option.value}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>
              
              {/* Custom Amount Input */}
              <View style={styles.customAmountContainer}>
                <Text style={styles.customAmountLabel}>Or enter custom amount:</Text>
                <View style={styles.customInputContainer}>
                  <Image source={require('../assets/icons/coin.png')} style={styles.customCoinImage} />
                  <TextInput
                    style={styles.customInput}
                    value={customAmount}
                    onChangeText={handleCustomAmountChange}
                    keyboardType="number-pad"
                    placeholder="Enter amount"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    maxLength={5}
                  />
                </View>
              </View>
            </View>
            
            {/* Boost Impact */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Boost Impact</Text>
              <LinearGradient
                colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
                style={styles.impactCard}
              >
                <View style={styles.impactHeader}>
                  <MaterialIcons name="trending-up" size={24} color="#FFFFFF" />
                  <Text style={styles.impactTitle}>Estimated Reach</Text>
                </View>
                <View style={styles.impactContent}>
                  <Text style={styles.impactValue}>{getEstimatedReach()}</Text>
                  <Text style={styles.impactLabel}>additional views</Text>
                </View>
                
                <View style={styles.impactProgress}>
                  <View style={styles.progressBarContainer}>
                    <View 
                      style={[
                        styles.progressBar, 
                        { width: selectedAmount ? `${Math.min(100, selectedAmount / 50)}%` : '0%' }
                      ]} 
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {selectedAmount ? Math.min(100, Math.round(selectedAmount / 50)) : 0}% boost
                  </Text>
                </View>
              </LinearGradient>
            </View>
            
            {/* Benefits */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Boost Benefits</Text>
              <View style={styles.benefitsContainer}>
                <View style={styles.benefitItem}>
                  <LinearGradient
                    colors={['#5851DB', '#833AB4']}
                    style={styles.benefitIcon}
                  >
                    <MaterialIcons name="visibility" size={20} color="#FFFFFF" />
                  </LinearGradient>
                  <View style={styles.benefitContent}>
                    <Text style={styles.benefitTitle}>Increased Visibility</Text>
                    <Text style={styles.benefitDescription}>Your post will be shown to more users in their feed</Text>
                  </View>
                </View>
                
                <View style={styles.benefitItem}>
                  <LinearGradient
                    colors={['#833AB4', '#C13584']}
                    style={styles.benefitIcon}
                  >
                    <MaterialIcons name="trending-up" size={20} color="#FFFFFF" />
                  </LinearGradient>
                  <View style={styles.benefitContent}>
                    <Text style={styles.benefitTitle}>Higher Engagement</Text>
                    <Text style={styles.benefitDescription}>More likes, comments, and shares on your content</Text>
                  </View>
                </View>
                
                <View style={styles.benefitItem}>
                  <LinearGradient
                    colors={['#C13584', '#E1306C']}
                    style={styles.benefitIcon}
                  >
                    <MaterialIcons name="people" size={20} color="#FFFFFF" />
                  </LinearGradient>
                  <View style={styles.benefitContent}>
                    <Text style={styles.benefitTitle}>Follower Growth</Text>
                    <Text style={styles.benefitDescription}>Reach new audiences and gain more followers</Text>
                  </View>
                </View>
              </View>
            </View>
            
            {/* Add padding for the fixed footer */}
            <View style={{ height: 80 }} />
          </ScrollView>

          {/* Footer with Boost Button */}
          <View style={styles.footer}>
            <TouchableOpacity 
              style={[
                styles.boostButton,
                (!selectedAmount || !selectedOwnershipType) && styles.disabledButton
              ]}
              disabled={!selectedAmount || !selectedOwnershipType}
              onPress={handleBoost}
            >
              <LinearGradient
                colors={['#5851DB', '#833AB4', '#C13584']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.boostButtonGradient}
              >
                <View style={styles.boostButtonContent}>
                  <FontAwesome name="rocket" size={20} color="#FFFFFF" />
                  <Text style={styles.boostButtonText}>
                    {selectedOwnershipType === 'purchase' ? 'Purchase & Get 100% Earnings' : 
                     selectedOwnershipType === 'co-own' ? 'Co-own & Share Earnings' : 
                     selectedOwnershipType === 'repost' ? 'Repost & Earn 50%' : 'Boost'} for {selectedAmount || 0} Coins
                  </Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

// Helper function to darken colors for gradients
const shadeColor = (color: string, percent: number) => {
  let R = parseInt(color.substring(1,3),16);
  let G = parseInt(color.substring(3,5),16);
  let B = parseInt(color.substring(5,7),16);

  R = Math.floor(R * (100 + percent) / 100);
  G = Math.floor(G * (100 + percent) / 100);
  B = Math.floor(B * (100 + percent) / 100);

  R = (R < 255) ? R : 255;  
  G = (G < 255) ? G : 255;  
  B = (B < 255) ? B : 255;  

  const RR = ((R.toString(16).length === 1) ? "0" + R.toString(16) : R.toString(16));
  const GG = ((G.toString(16).length === 1) ? "0" + G.toString(16) : G.toString(16));
  const BB = ((B.toString(16).length === 1) ? "0" + B.toString(16) : B.toString(16));

  return "#"+RR+GG+BB;
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  adContainer: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  adContent: {
    width: '90%',
    height: 180,
    backgroundColor: '#222',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  adLabelContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 1,
  },
  adLabel: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  adImage: {
    width: '100%',
    height: 120,
  },
  adInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  adTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    flex: 1,
  },
  adButton: {
    backgroundColor: '#5851DB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  adButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bottomSheetContainer: {
    backgroundColor: '#121212',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 20,
  },
  dragHandle: {
    width: '100%',
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  dragIndicator: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    flex: 1,
  },
  postPreviewContainer: {
    width: '100%',
    height: 120,
    overflow: 'hidden',
  },
  postImageBackground: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  postImageOverlay: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  postImage: {
    width: 80,
    height: 80,
    borderRadius: 6,
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  postInfoContainer: {
    flex: 1,
  },
  postOwnerText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    marginBottom: 4,
  },
  postOwnerHighlight: {
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  postStatsContainer: {
    marginTop: 4,
  },
  postStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  postStatText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginLeft: 6,
  },
  sectionContainer: {
    marginTop: 16,
    paddingHorizontal: 20,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  paginationIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    marginHorizontal: 4,
  },
  activePaginationDot: {
    backgroundColor: '#FFFFFF',
  },
  coinOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  coinOption: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  coinGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
  },
  selectedCoinOption: {
    shadowColor: '#5851DB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  coinImage: {
    width: 24,
    height: 24,
    marginBottom: 2,
  },
  coinValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  customAmountContainer: {
    marginTop: 16,
  },
  customAmountLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    marginBottom: 6,
  },
  customInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  customCoinImage: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  customInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    padding: 0,
  },
  impactCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  impactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  impactTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  impactContent: {
    marginBottom: 12,
  },
  impactValue: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  impactLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
  impactProgress: {
    marginTop: 6,
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    marginBottom: 6,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#C13584',
    borderRadius: 2,
  },
  progressText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 10,
    textAlign: 'right',
  },
  benefitsContainer: {
    marginTop: 6,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  benefitIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  benefitDescription: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    lineHeight: 16,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(18, 18, 18, 0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  boostButton: {
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
  },
  boostButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  boostButtonContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  boostButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  // New styles for ownership options
  ownershipOptionsScrollContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  ownershipOptionCard: {
    width: width * 0.75,
    height: 80,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  selectedOwnershipOptionCard: {
    shadowColor: '#5851DB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  ownershipGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    height: '100%',
  },
  ownershipIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  ownershipContent: {
    flex: 1,
  },
  ownershipTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  ownershipDescription: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11,
    lineHeight: 14,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
    flexWrap: 'wrap',
    width: '100%',
  },
  selectedCheckmark: {
    marginLeft: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  highlightText: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontSize: 11,
  },
});

export default PostBoostModal; 