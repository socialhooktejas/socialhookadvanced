import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Animated,
  StatusBar,
  ImageBackground,
  BackHandler,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '../utils/navigationCompatibility';
import WebView from 'react-native-webview';
import { useFocusEffect } from '@react-navigation/native';

const MegaChessScreen = () => {
  const navigation = useNavigation();
  const [showGame, setShowGame] = useState(false);
  const [welcomeCountdown, setWelcomeCountdown] = useState(10);
  
  const welcomeScaleAnim = useRef(new Animated.Value(0.9)).current;
  const welcomeOpacityAnim = useRef(new Animated.Value(0)).current;
  const webViewRef = useRef<WebView>(null);
  
  // Handle back button
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (showGame) {
          setShowGame(false);
          return true; // Prevent default behavior
        }
        return false; // Let default behavior happen (go back)
      };
      
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      
      return () => {
        subscription.remove();
      };
    }, [showGame])
  );
  
  useEffect(() => {
    if (!showGame) {
      // Animate welcome screen elements
      Animated.parallel([
        Animated.timing(welcomeOpacityAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true
        }),
        Animated.spring(welcomeScaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true
        })
      ]).start();
      
      // Countdown and transition to game screen
      const countdownInterval = setInterval(() => {
        setWelcomeCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(countdownInterval);
            setShowGame(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(countdownInterval);
    }
  }, [welcomeOpacityAnim, welcomeScaleAnim, showGame]);
  
  const handleSkip = () => {
    setShowGame(true);
  };

  const renderGameScreen = () => {
    return (
      <View style={styles.gameContainer}>
        <WebView
          ref={webViewRef}
          source={{ uri: 'https://www.crazygames.com/embed/sparkchess' }}
          style={styles.webView}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          allowsFullscreenVideo={true}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <LinearGradient
                colors={['#3F51B5', '#303F9F']}
                style={styles.loadingGradient}
              >
                <Text style={styles.loadingText}>Loading SparkChess...</Text>
                <FontAwesome5 name="chess-knight" size={40} color="#FFFFFF" style={styles.loadingIcon} />
              </LinearGradient>
            </View>
          )}
        />
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => setShowGame(false)}
        >
          <LinearGradient
            colors={['#3F51B5', '#303F9F']}
            style={styles.backButtonGradient}
          >
            <FontAwesome5 name="arrow-left" size={20} color="#FFFFFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  };

  if (showGame) {
    return renderGameScreen();
  }

  const renderWelcomeScreen = () => {
    return (
      <View style={styles.welcomeFullScreenContainer}>
        <ImageBackground
          source={require('../assets/placeholder/images/chess-bg-placeholder.png.js').default}
          style={styles.welcomeBackgroundImage}
          resizeMode="cover"
          blurRadius={3}
        >
          <LinearGradient
            colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.9)']}
            style={styles.welcomeOverlay}
          >
            {/* Animated particles background effect */}
            <View style={styles.welcomeParticlesContainer}>
              {Array(12).fill(0).map((_, i) => (
                <Animated.View 
                  key={i}
                  style={[
                    styles.welcomeParticle,
                    {
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                      opacity: welcomeOpacityAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 0.3 + Math.random() * 0.4]
                      }),
                      transform: [
                        { scale: welcomeScaleAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 0.5 + Math.random() * 1.5]
                        })}
                      ]
                    }
                  ]}
                />
              ))}
            </View>
            
            {/* Top section with logo and live indicator */}
            <View style={styles.welcomeTopSection}>
              <View style={styles.welcomeLogoContainer}>
                <LinearGradient
                  colors={['#3F51B5', '#303F9F']}
                  style={styles.welcomeLogoBadge}
                >
                  <FontAwesome5 name="chess-knight" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.welcomeLogoText}>MEGA CHESS</Text>
              </View>
              
              <View style={styles.welcomeLiveContainer}>
                <View style={styles.welcomeLiveDot} />
                <Text style={styles.welcomeLiveText}>LIVE</Text>
                <Text style={styles.welcomeLiveViewerCount}>32K watching</Text>
              </View>
            </View>
            
            {/* Main content */}
            <View style={styles.welcomeMainContent}>
              <Animated.View 
                style={[
                  styles.welcomeTitleContainer,
                  {
                    opacity: welcomeOpacityAnim,
                    transform: [
                      { scale: welcomeScaleAnim },
                      { translateY: welcomeOpacityAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [50, 0]
                      })}
                    ]
                  }
                ]}
              >
                <View style={styles.welcomeBadge}>
                  <Text style={styles.welcomeSeasonTag}>SEASON 3</Text>
                </View>
                
                <Text style={styles.welcomeMainTitle}>NATIONAL</Text>
                <Text style={styles.welcomeTitle}>CHESS CHAMPIONSHIP</Text>
                <View style={styles.welcomeTitleDecoration}>
                  <View style={styles.welcomeTitleLine} />
                  <FontAwesome5 name="chess" size={14} color="#3F51B5" />
                  <View style={styles.welcomeTitleLine} />
                </View>
              </Animated.View>
              
              <Animated.View 
                style={[
                  styles.welcomeStatsContainer,
                  {
                    opacity: welcomeOpacityAnim,
                    transform: [
                      { translateY: welcomeOpacityAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [30, 0]
                        })
                      }
                    ]
                  }
                ]}
              >
                <LinearGradient
                  colors={['rgba(0,0,0,0.7)', 'rgba(0,0,0,0.5)']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 0}}
                  style={styles.welcomeStatsGradient}
                >
                  <View style={styles.welcomeStatsRow}>
                    <View style={styles.welcomeStatItem}>
                      <LinearGradient
                        colors={['#3F51B5', '#303F9F']}
                        style={styles.welcomeStatIconBg}
                      >
                        <FontAwesome5 name="coins" size={20} color="#FFFFFF" />
                      </LinearGradient>
                      <Text style={styles.welcomeStatValue}>₹5 LAKH</Text>
                      <Text style={styles.welcomeStatLabel}>PRIZE POOL</Text>
                    </View>
                    
                    <View style={styles.welcomeStatDivider} />
                    
                    <View style={styles.welcomeStatItem}>
                      <LinearGradient
                        colors={['#3F51B5', '#303F9F']}
                        style={styles.welcomeStatIconBg}
                      >
                        <FontAwesome5 name="users" size={20} color="#FFFFFF" />
                      </LinearGradient>
                      <Text style={styles.welcomeStatValue}>4000+</Text>
                      <Text style={styles.welcomeStatLabel}>PARTICIPANTS</Text>
                    </View>
                    
                    <View style={styles.welcomeStatDivider} />
                    
                    <View style={styles.welcomeStatItem}>
                      <LinearGradient
                        colors={['#3F51B5', '#303F9F']}
                        style={styles.welcomeStatIconBg}
                      >
                        <FontAwesome5 name="trophy" size={20} color="#FFFFFF" />
                      </LinearGradient>
                      <Text style={styles.welcomeStatValue}>1</Text>
                      <Text style={styles.welcomeStatLabel}>CHAMPION</Text>
                    </View>
                  </View>
                </LinearGradient>
              </Animated.View>
              
              <Animated.View 
                style={[
                  styles.welcomeCountdownContainer,
                  {
                    opacity: welcomeOpacityAnim,
                    transform: [
                      { translateY: welcomeOpacityAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [20, 0]
                        })
                      }
                    ]
                  }
                ]}
              >
                <Text style={styles.welcomeStartingText}>GAME STARTING IN</Text>
                
                <View style={styles.welcomeCountdownTimerContainer}>
                  <LinearGradient
                    colors={['rgba(0,0,0,0.7)', 'rgba(0,0,0,0.4)']}
                    style={styles.welcomeCountdownGradient}
                  >
                    <Text style={styles.welcomeCountdownText}>{welcomeCountdown}</Text>
                  </LinearGradient>
                </View>
                
                <TouchableOpacity 
                  style={styles.welcomeSkipButton}
                  onPress={handleSkip}
                >
                  <Text style={styles.welcomeSkipText}>PLAY NOW</Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
            
            {/* Host image at the bottom */}
            <Animated.View 
              style={[
                styles.welcomeHostContainer,
                {
                  opacity: welcomeOpacityAnim,
                  transform: [
                    { translateY: welcomeOpacityAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [40, 0]
                      })
                    }
                  ]
                }
              ]}
            >
              <Image 
                source={require('../assets/placeholder/images/avatar-placeholder.png.js').default}
                style={styles.welcomeHostImage}
                resizeMode="contain"
              />
            </Animated.View>
            
            {/* Bottom floating chess elements */}
            <View style={styles.welcomeFloatingElementsContainer}>
              <Animated.View 
                style={[
                  styles.welcomeFloatingElement,
                  styles.welcomeFloatingPiece1,
                  {
                    opacity: welcomeOpacityAnim,
                    transform: [
                      { rotate: '15deg' },
                      { scale: welcomeScaleAnim }
                    ]
                  }
                ]}
              >
                <FontAwesome5 name="chess-knight" size={40} color="#3F51B5" />
              </Animated.View>
              
              <Animated.View 
                style={[
                  styles.welcomeFloatingElement,
                  styles.welcomeFloatingPiece2,
                  {
                    opacity: welcomeOpacityAnim,
                    transform: [
                      { rotate: '-10deg' },
                      { scale: welcomeScaleAnim }
                    ]
                  }
                ]}
              >
                <FontAwesome5 name="chess-queen" size={50} color="#303F9F" />
              </Animated.View>
              
              <Animated.View 
                style={[
                  styles.welcomeFloatingElement,
                  styles.welcomeFloatingPiece3,
                  {
                    opacity: welcomeOpacityAnim,
                    transform: [
                      { rotate: '25deg' },
                      { scale: welcomeScaleAnim }
                    ]
                  }
                ]}
              >
                <FontAwesome5 name="chess-rook" size={35} color="#3F51B5" />
              </Animated.View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />
      {renderWelcomeScreen()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  // Game screen styles
  gameContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  webView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingGradient: {
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  loadingIcon: {
    marginTop: 10,
  },
  backButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    zIndex: 10,
  },
  backButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Welcome screen styles
  welcomeFullScreenContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  welcomeBackgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  welcomeOverlay: {
    flex: 1,
    paddingTop: 50,
    paddingBottom: 20,
  },
  welcomeParticlesContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  welcomeParticle: {
    position: 'absolute',
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#3F51B5',
  },
  welcomeTopSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  welcomeLogoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  welcomeLogoBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  welcomeLogoText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
  },
  welcomeLiveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(63, 81, 181, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  welcomeLiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginRight: 5,
  },
  welcomeLiveText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 5,
  },
  welcomeLiveViewerCount: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  welcomeMainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginTop: 20,
  },
  welcomeTitleContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  welcomeBadge: {
    backgroundColor: '#3F51B5',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    marginBottom: 10,
  },
  welcomeSeasonTag: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  welcomeMainTitle: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
  },
  welcomeTitle: {
    color: '#3F51B5',
    fontSize: 40,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
  },
  welcomeTitleDecoration: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  welcomeTitleLine: {
    width: 70,
    height: 1,
    backgroundColor: '#3F51B5',
    marginHorizontal: 10,
  },
  welcomeStatsContainer: {
    width: '100%',
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 30,
  },
  welcomeStatsGradient: {
    padding: 15,
  },
  welcomeStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  welcomeStatIconBg: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  welcomeStatValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  welcomeStatLabel: {
    color: '#BBBBBB',
    fontSize: 12,
    marginTop: 2,
  },
  welcomeStatDivider: {
    width: 1,
    height: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  welcomeCountdownContainer: {
    alignItems: 'center',
  },
  welcomeStartingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 10,
  },
  welcomeCountdownTimerContainer: {
    borderRadius: 30,
    overflow: 'hidden',
    marginBottom: 20,
  },
  welcomeCountdownGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3F51B5',
  },
  welcomeCountdownText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: 'bold',
  },
  welcomeSkipButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  welcomeSkipText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  welcomeHostContainer: {
    alignItems: 'center',
    marginBottom: -30, // Overlapping with bottom
  },
  welcomeHostImage: {
    width: 200,
    height: 200,
  },
  welcomeFloatingElementsContainer: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  welcomeFloatingElement: {
    position: 'absolute',
  },
  welcomeFloatingPiece1: {
    top: '25%',
    left: '10%',
  },
  welcomeFloatingPiece2: {
    top: '40%',
    right: '10%',
  },
  welcomeFloatingPiece3: {
    bottom: '35%',
    left: '15%',
  },
});

export default MegaChessScreen; 