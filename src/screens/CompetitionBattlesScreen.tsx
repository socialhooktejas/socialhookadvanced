import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Animated,
  Alert,
  BackHandler,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import WebView from 'react-native-webview';
import { useFocusEffect } from '@react-navigation/native';

// Types for our game state
type Player = {
  id: string;
  name: string;
  score: number;
  avatar: string;
  isUser?: boolean;
};

type GameState = 'waiting' | 'playing' | 'completed' | 'web_game' | 'countdown';

const CompetitionBattlesScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [gameState, setGameState] = useState<GameState>('waiting');
  const [players, setPlayers] = useState<Player[]>([]);
  const [userScore, setUserScore] = useState(0);
  const [currentBall, setCurrentBall] = useState(0);
  const [totalBalls] = useState(30); // 5 overs
  const [_battingPower, setBattingPower] = useState(50); // 0-100
  const [powerMeter] = useState(new Animated.Value(0));
  const [_isPowerCharging, setIsPowerCharging] = useState(false);
  const [prizeAmount, setPrizeAmount] = useState(0);
  const [participantCount, setParticipantCount] = useState(0);
  const [isUserWinner, setIsUserWinner] = useState(false);
  const powerAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const [showWebGame, setShowWebGame] = useState(false);
  const webViewRef = useRef<WebView>(null);
  const [countdownValue, setCountdownValue] = useState(5);
  const countdownScale = useRef(new Animated.Value(1)).current;
  
  // Handle back button when web game is showing
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (showWebGame) {
          setShowWebGame(false);
          return true; // Prevent default behavior (exit app)
        }
        return false; // Let default behavior happen (go back)
      };
      
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      
      return () => {
        subscription.remove();
      };
    }, [showWebGame])
  );
  
  const handleBack = () => {
    if (showWebGame) {
      setShowWebGame(false);
      return;
    }
    
    if (gameState === 'playing') {
      Alert.alert(
        'Leave Game?',
        'If you leave now, your progress will be lost.',
        [
          { text: 'Stay', style: 'cancel' },
          { text: 'Leave', style: 'destructive', onPress: () => navigation.goBack() },
        ]
      );
    } else {
      navigation.goBack();
    }
  };
  
  // Start countdown timer and then automatically launch the game
  const startCountdown = React.useCallback(() => {
    setGameState('countdown');
    const interval = setInterval(() => {
      setCountdownValue(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setShowWebGame(true);
          return 5;
        }
        // Animate the scale for each tick
        Animated.sequence([
          Animated.timing(countdownScale, {
            toValue: 1.5,
            duration: 300,
            useNativeDriver: true
          }),
          Animated.timing(countdownScale, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true
          })
        ]).start();
        return prev - 1;
      });
    }, 1000);
  }, [countdownScale]);
  
  // Generate random number of participants between 100-500
  useEffect(() => {
    const randomParticipants = Math.floor(Math.random() * 401) + 100; // 100-500
    setParticipantCount(randomParticipants);
    
    // Calculate prize based on participants
    const calculatedPrize = Math.floor((randomParticipants / 100) * 10) + 5; // $5 minimum + $10 per 100 participants
    setPrizeAmount(calculatedPrize);
    
    // Generate random players
    generatePlayers(randomParticipants);

    // Start the game countdown after 2 seconds
    const timer = setTimeout(() => {
      startCountdown();
    }, 2000);

    return () => clearTimeout(timer);
  }, [startCountdown]);
  
  // Generate random players
  const generatePlayers = (count: number) => {
    const names = [
      'Virat', 'Rohit', 'Dhoni', 'Smith', 'Root', 'Kane', 'Babar', 'Stokes',
      'Maxwell', 'Warner', 'Rashid', 'Bumrah', 'Rabada', 'Shakib', 'Buttler',
      'Morgan', 'Williamson', 'Kohli', 'Sharma', 'Rahul', 'Pant', 'Jadeja'
    ];
    
    const newPlayers: Player[] = [];
    
    // Add user as a player
    newPlayers.push({
      id: 'user',
      name: 'You',
      score: 0,
      avatar: '',
      isUser: true
    });
    
    // Generate random players
    for (let i = 1; i < count; i++) {
      const randomName = names[Math.floor(Math.random() * names.length)];
      const lastName = names[Math.floor(Math.random() * names.length)];
      const fullName = `${randomName} ${lastName.charAt(0)}.`;
      
      newPlayers.push({
        id: `player-${i}`,
        name: fullName,
        score: 0, // Will be populated later
        avatar: ''
      });
    }
    
    setPlayers(newPlayers);
  };
  
  // This is kept for potential future use with game options

  // Handle power meter for batting
  const startChargingPower = () => {
    setIsPowerCharging(true);
    powerAnimation.current = Animated.timing(powerMeter, {
      toValue: 100,
      duration: 1500,
      useNativeDriver: false,
    });
    powerAnimation.current.start();
  };
  
  const releaseBat = () => {
    if (powerAnimation.current) {
      powerAnimation.current.stop();
    }
    setIsPowerCharging(false);
    const currentPower = parseInt(JSON.stringify(powerMeter), 10);
    setBattingPower(currentPower);
    playShot(currentPower);
  };
  
  // Play cricket shot based on power
  const playShot = (power: number) => {
    let runs = 0;
    
    // Calculate runs based on power and some randomness
    if (power < 20) {
      runs = Math.random() < 0.7 ? 0 : 1; // Mostly dot balls or singles
    } else if (power < 40) {
      runs = Math.floor(Math.random() * 3); // 0, 1, or 2 runs
    } else if (power < 60) {
      runs = Math.floor(Math.random() * 4); // 0, 1, 2, or 3 runs
    } else if (power < 80) {
      runs = Math.random() < 0.6 ? 4 : Math.floor(Math.random() * 3); // Good chance of 4, otherwise 0-2
    } else {
      // High power
      if (Math.random() < 0.4) {
        runs = 6; // 40% chance of six
      } else if (Math.random() < 0.3) {
        runs = 4; // 30% chance of four
      } else if (Math.random() < 0.2) {
        runs = 0; // 20% chance of out/dot ball (high risk, high reward)
      } else {
        runs = Math.floor(Math.random() * 3) + 1; // 1-3 runs
      }
    }
    
    // Update user score
    setUserScore(prevScore => prevScore + runs);
    
    // Update current ball
    setCurrentBall(prevBall => {
      const newBall = prevBall + 1;
      if (newBall >= totalBalls) {
        // End of innings
        endGame();
      }
      return newBall;
    });
    
    // Reset power meter
    powerMeter.setValue(0);
  };
  
  // End the game and calculate results
  const endGame = () => {
    // Generate random scores for other players
    const updatedPlayers = players.map(player => {
      if (player.isUser) {
        return { ...player, score: userScore };
      }
      // Generate random score for AI players
      const randomScore = Math.floor(Math.random() * 120) + 10; // 10-130 runs
      return { ...player, score: randomScore };
    });
    
    // Sort by score (highest first)
    const sortedPlayers = [...updatedPlayers].sort((a, b) => b.score - a.score);
    
    // Find user rank
    const userRank = sortedPlayers.findIndex(player => player.isUser) + 1;
    
    // Check if user is winner (rank 1)
    setIsUserWinner(userRank === 1);
    
    // Update players state with scores
    setPlayers(sortedPlayers);
    
    // Change game state to completed
    setGameState('completed');
  };
  
  // Render the online cricket game using WebView
  const renderWebGame = () => (
    <View style={styles.webGameContainer}>
      <WebView
        ref={webViewRef}
        source={{ uri: 'https://www.crazygames.com/embed/cricket-world-cup' }}
        style={styles.webView}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        allowsFullscreenVideo={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading Cricket World Cup...</Text>
          </View>
        )}
      />
      <TouchableOpacity 
        style={styles.closeWebGameButton}
        onPress={() => setShowWebGame(false)}
      >
        <MaterialIcons name="close" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
  
  // Render the waiting screen with Duolingo-inspired design
  const renderWaitingScreen = () => (
    <LinearGradient
      colors={['#58CC02', '#2B901D']}
      style={styles.duolingoContainer}
    >
      <View style={styles.duolingoContent}>
        <View style={styles.cricketLogoContainer}>
          <MaterialIcons name="sports-cricket" size={80} color="#fff" style={styles.cricketIcon} />
          <View style={styles.logoCircle} />
        </View>
        
        <Text style={styles.welcomeTitle}>Cricket World Cup</Text>
        <Text style={styles.welcomeSubtitle}>Ready to play?</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <MaterialIcons name="people" size={24} color="#fff" />
            <Text style={styles.statValue}>{participantCount}</Text>
            <Text style={styles.statLabel}>Players</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <MaterialIcons name="emoji-events" size={24} color="#FFD700" />
            <Text style={styles.statValue}>${prizeAmount}</Text>
            <Text style={styles.statLabel}>Prize Pool</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.playNowButton} 
          onPress={startCountdown}
          activeOpacity={0.8}
        >
          <Text style={styles.playNowText}>PLAY NOW</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.cricketBallDecoration1} />
      <View style={styles.cricketBallDecoration2} />
      <View style={styles.cricketBallDecoration3} />
    </LinearGradient>
  );

  // Render the countdown screen
  const renderCountdownScreen = () => (
    <LinearGradient
      colors={['#58CC02', '#2B901D']}
      style={styles.duolingoContainer}
    >
      <View style={styles.countdownContent}>
        <Text style={styles.countdownText}>Game starts in</Text>
        <Animated.Text 
          style={[
            styles.countdownNumber,
            { transform: [{ scale: countdownScale }] }
          ]}
        >
          {countdownValue}
        </Animated.Text>
        <Text style={styles.countdownHint}>Get ready to play!</Text>
      </View>
    </LinearGradient>
  );
  
  // Render the cricket game screen
  const renderGameScreen = () => {
    const ballsRemaining = totalBalls - currentBall;
    const overs = Math.floor(currentBall / 6) + (currentBall % 6) / 10;
    
    return (
      <View style={styles.gameContainer}>
        <View style={styles.scoreboardContainer}>
          <View style={styles.scoreSection}>
            <Text style={styles.scoreLabel}>SCORE</Text>
            <Text style={styles.scoreValue}>{userScore}</Text>
          </View>
          
          <View style={styles.scoreSection}>
            <Text style={styles.scoreLabel}>OVERS</Text>
            <Text style={styles.scoreValue}>{overs.toFixed(1)}</Text>
          </View>
          
          <View style={styles.scoreSection}>
            <Text style={styles.scoreLabel}>BALLS LEFT</Text>
            <Text style={styles.scoreValue}>{ballsRemaining}</Text>
          </View>
        </View>
        
        <View style={styles.pitchContainer}>
          <View style={styles.pitchGraphic}>
            <View style={styles.pitchStrip} />
            <View style={styles.wickets}>
              <MaterialIcons name="sports-cricket" size={40} color="#fff" />
            </View>
            <View style={styles.bowlerEnd}>
              <MaterialIcons name="sports-cricket" size={40} color="#fff" />
            </View>
          </View>
        </View>
        
        <View style={styles.controlsContainer}>
          <Text style={styles.instructionText}>Hold to charge shot, release to bat</Text>
          
          <View style={styles.powerMeterContainer}>
            <Animated.View 
              style={[
                styles.powerMeterFill,
                {
                  width: powerMeter.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%']
                  })
                }
              ]}
            />
          </View>
          
          <TouchableOpacity 
            style={styles.batButton}
            onPressIn={startChargingPower}
            onPressOut={releaseBat}
            activeOpacity={0.7}
          >
            <Text style={styles.batButtonText}>BAT!</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  
  // Render the results screen
  const renderResultsScreen = () => {
    // Find user rank
    const userRank = players.findIndex(player => player.isUser) + 1;
    
    return (
      <View style={styles.resultsContainer}>
        <View style={styles.resultsHeader}>
          <MaterialIcons 
            name={isUserWinner ? "emoji-events" : "sentiment-satisfied-alt"} 
            size={60} 
            color={isUserWinner ? "#FFD700" : "#64B5F6"} 
          />
          <Text style={styles.resultsTitle}>
            {isUserWinner ? "Congratulations!" : "Good Effort!"}
          </Text>
          <Text style={styles.resultsSubtitle}>
            {isUserWinner 
              ? `You won $${prizeAmount}!` 
              : `You placed #${userRank} out of ${participantCount}`}
          </Text>
        </View>
        
        <View style={styles.leaderboardContainer}>
          <Text style={styles.leaderboardTitle}>LEADERBOARD</Text>
          
          <FlatList
            data={players.slice(0, 10)} // Top 10 players
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <View style={[
                styles.leaderboardItem,
                item.isUser && styles.userLeaderboardItem
              ]}>
                <Text style={styles.rankText}>{index + 1}</Text>
                <View style={[styles.playerAvatar, { backgroundColor: item.isUser ? '#0D8ABC' : '#' + Math.floor(Math.random() * 16777215).toString(16) }]}>
                  <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
                </View>
                <Text style={[styles.playerName, item.isUser && styles.userPlayerName]}>
                  {item.name}
                </Text>
                <Text style={styles.playerScore}>{item.score}</Text>
              </View>
            )}
          />
        </View>
        
        <TouchableOpacity 
          style={styles.playAgainButton} 
          onPress={() => {
            startCountdown();
          }}
        >
          <LinearGradient
            colors={['#58CC02', '#2B901D']}
            style={styles.gradientButton}
          >
            <Text style={styles.buttonText}>PLAY AGAIN</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  };
  
  // If showing web game, render that instead of normal content
  if (showWebGame) {
    return renderWebGame();
  }
  
  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <SafeAreaView style={styles.safeAreaContainer}>
        {/* Header - only show if not in waiting or countdown state */}
        {gameState !== 'waiting' && gameState !== 'countdown' && (
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
            >
              <MaterialIcons name="arrow-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Cricket Battle</Text>
            <View style={styles.headerRight}>
              <MaterialIcons name="people" size={24} color="#fff" />
              <Text style={styles.participantCount}>{participantCount}</Text>
            </View>
          </View>
        )}
        
        {/* Content based on game state */}
        {gameState === 'waiting' && renderWaitingScreen()}
        {gameState === 'countdown' && renderCountdownScreen()}
        {gameState === 'playing' && renderGameScreen()}
        {gameState === 'completed' && renderResultsScreen()}
      </SafeAreaView>
    </View>
  );
};

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1117',
  },
  safeAreaContainer: {
    flex: 1,
    paddingTop: StatusBar.currentHeight || 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    width: 70,
  },
  participantCount: {
    color: '#fff',
    marginLeft: 5,
    fontWeight: 'bold',
  },
  // Duolingo-inspired welcome screen
  duolingoContainer: {
    flex: 1,
    padding: 20,
  },
  duolingoContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cricketLogoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    position: 'relative',
  },
  logoCircle: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  cricketIcon: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
    textAlign: 'center',
  },
  welcomeSubtitle: {
    fontSize: 20,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 40,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 30,
    marginBottom: 40,
    width: '100%',
    justifyContent: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 20,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 5,
  },
  playNowButton: {
    backgroundColor: 'white',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 40,
    width: '80%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  playNowText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#58CC02',
  },
  cricketBallDecoration1: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    top: 100,
    left: 30,
  },
  cricketBallDecoration2: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    bottom: 80,
    right: 40,
  },
  cricketBallDecoration3: {
    position: 'absolute',
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    top: '40%',
    right: 60,
  },
  // Countdown screen
  countdownContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: {
    fontSize: 24,
    color: 'white',
    marginBottom: 20,
  },
  countdownNumber: {
    fontSize: 120,
    fontWeight: 'bold',
    color: 'white',
    marginVertical: 20,
  },
  countdownHint: {
    fontSize: 20,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  trophyIcon: {
    marginBottom: 20,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  description: {
    color: '#ccc',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
    maxWidth: 300,
  },
  prizeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  prizeText: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 18,
    marginLeft: 5,
  },
  startButton: {
    width: width * 0.7,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    marginTop: 20,
  },
  onlineGameButton: {
    width: width * 0.7,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    marginTop: 15,
  },
  gradientButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  gameContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  scoreboardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 10,
    marginHorizontal: 10,
  },
  scoreSection: {
    alignItems: 'center',
  },
  scoreLabel: {
    color: '#ccc',
    fontSize: 12,
    marginBottom: 5,
  },
  scoreValue: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  pitchContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pitchGraphic: {
    width: width * 0.9,
    height: height * 0.3,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  pitchStrip: {
    width: width * 0.7,
    height: 80,
    backgroundColor: '#8D6E63',
    borderRadius: 5,
  },
  wickets: {
    position: 'absolute',
    bottom: 20,
    alignItems: 'center',
  },
  bowlerEnd: {
    position: 'absolute',
    top: 20,
    alignItems: 'center',
  },
  controlsContainer: {
    padding: 15,
    alignItems: 'center',
  },
  instructionText: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 15,
  },
  powerMeterContainer: {
    width: width * 0.8,
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 20,
  },
  powerMeterFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 10,
  },
  batButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E53935',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#E53935',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  batButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  resultsContainer: {
    flex: 1,
    padding: 15,
  },
  resultsHeader: {
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 15,
  },
  resultsTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  resultsSubtitle: {
    color: '#FFD700',
    fontSize: 18,
    marginTop: 5,
  },
  leaderboardContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  leaderboardTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  userLeaderboardItem: {
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
    borderRadius: 5,
  },
  rankText: {
    width: 30,
    color: '#ccc',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  playerAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  playerName: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
  },
  userPlayerName: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  playerScore: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
    width: 50,
    textAlign: 'right',
  },
  playAgainButton: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    marginTop: 10,
  },
  // Web game specific styles
  webGameContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  webView: {
    flex: 1,
  },
  closeWebGameButton: {
    position: 'absolute',
    top: 40,
    left: 15,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0D1117',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  }
});

export default CompetitionBattlesScreen;
