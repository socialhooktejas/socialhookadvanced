import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
  StatusBar,
  ImageBackground,
  Alert,
  FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '../utils/navigationCompatibility';
import { StackNavigationProp } from '@react-navigation/stack';

const { height } = Dimensions.get('window');

// Demo quiz questions with 50 questions
const QUIZ_QUESTIONS = [
  {
    id: '1',
    question: 'Which of these is the national animal of India?',
    options: [
      { id: 'A', text: 'Lion' },
      { id: 'B', text: 'Tiger' },
      { id: 'C', text: 'Elephant' },
      { id: 'D', text: 'Peacock' }
    ],
    correctAnswer: 'B',
    difficulty: 1,
    prizeAmount: '₹10,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.india
  },
  {
    id: '2',
    question: 'Which planet is known as the Red Planet?',
    options: [
      { id: 'A', text: 'Venus' },
      { id: 'B', text: 'Jupiter' },
      { id: 'C', text: 'Mars' },
      { id: 'D', text: 'Saturn' }
    ],
    correctAnswer: 'C',
    difficulty: 1,
    prizeAmount: '₹20,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.mars
  },
  {
    id: '3',
    question: 'Who painted the Mona Lisa?',
    options: [
      { id: 'A', text: 'Vincent Van Gogh' },
      { id: 'B', text: 'Pablo Picasso' },
      { id: 'C', text: 'Michelangelo' },
      { id: 'D', text: 'Leonardo da Vinci' }
    ],
    correctAnswer: 'D',
    difficulty: 2,
    prizeAmount: '₹40,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.monalisa
  },
  {
    id: '4',
    question: 'Which is the largest ocean on Earth?',
    options: [
      { id: 'A', text: 'Indian Ocean' },
      { id: 'B', text: 'Atlantic Ocean' },
      { id: 'C', text: 'Pacific Ocean' },
      { id: 'D', text: 'Arctic Ocean' }
    ],
    correctAnswer: 'C',
    difficulty: 2,
    prizeAmount: '₹80,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.ocean
  },
  {
    id: '5',
    question: 'Who is the author of "Harry Potter" series?',
    options: [
      { id: 'A', text: 'J.R.R. Tolkien' },
      { id: 'B', text: 'J.K. Rowling' },
      { id: 'C', text: 'George R.R. Martin' },
      { id: 'D', text: 'Stephen King' }
    ],
    correctAnswer: 'B',
    difficulty: 2,
    prizeAmount: '₹1,60,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.harrypotter
  },
  {
    id: '6',
    question: 'What is the chemical symbol for gold?',
    options: [
      { id: 'A', text: 'Go' },
      { id: 'B', text: 'Gd' },
      { id: 'C', text: 'Au' },
      { id: 'D', text: 'Ag' }
    ],
    correctAnswer: 'C',
    difficulty: 3,
    prizeAmount: '₹3,20,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.gold
  },
  {
    id: '7',
    question: 'Which country is known as the Land of the Rising Sun?',
    options: [
      { id: 'A', text: 'China' },
      { id: 'B', text: 'South Korea' },
      { id: 'C', text: 'Thailand' },
      { id: 'D', text: 'Japan' }
    ],
    correctAnswer: 'D',
    difficulty: 3,
    prizeAmount: '₹6,40,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.japan
  },
  {
    id: '8',
    question: 'Who founded Microsoft?',
    options: [
      { id: 'A', text: 'Steve Jobs' },
      { id: 'B', text: 'Bill Gates' },
      { id: 'C', text: 'Mark Zuckerberg' },
      { id: 'D', text: 'Jeff Bezos' }
    ],
    correctAnswer: 'B',
    difficulty: 3,
    prizeAmount: '₹12,50,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.microsoft
  },
  {
    id: '9',
    question: 'In which year did India gain independence?',
    options: [
      { id: 'A', text: '1945' },
      { id: 'B', text: '1947' },
      { id: 'C', text: '1950' },
      { id: 'D', text: '1942' }
    ],
    correctAnswer: 'B',
    difficulty: 4,
    prizeAmount: '₹25,00,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.independence
  },
  {
    id: '10',
    question: 'Which is the smallest prime number?',
    options: [
      { id: 'A', text: '0' },
      { id: 'B', text: '1' },
      { id: 'C', text: '2' },
      { id: 'D', text: '3' }
    ],
    correctAnswer: 'C',
    difficulty: 4,
    prizeAmount: '₹50,00,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.math
  },
  // More questions would continue here...
  {
    id: '11',
    question: 'Who was the first person to step on the moon?',
    options: [
      { id: 'A', text: 'Buzz Aldrin' },
      { id: 'B', text: 'Neil Armstrong' },
      { id: 'C', text: 'Yuri Gagarin' },
      { id: 'D', text: 'Michael Collins' }
    ],
    correctAnswer: 'B',
    difficulty: 4,
    prizeAmount: '₹75,00,000',
              image: require('../assets/placeholder/images/quiz/index.js').default.moon
  },
  {
    id: '12',
    question: 'Which of these is NOT a programming language?',
    options: [
      { id: 'A', text: 'Python' },
      { id: 'B', text: 'Java' },
      { id: 'C', text: 'Cobra' },
      { id: 'D', text: 'Ruby' }
    ],
    correctAnswer: 'C',
    difficulty: 5,
    prizeAmount: '₹1 CRORE',
              image: require('../assets/placeholder/images/quiz/index.js').default.programming
  },
];

const MegaQuizScreen = () => {
  const navigation = useNavigation<StackNavigationProp<any>>();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [liveParticipants, setLiveParticipants] = useState(5237891);
  const [totalParticipants, setTotalParticipants] = useState(5237891);
  const [isLifelineUsed, setIsLifelineUsed] = useState({
    fiftyFifty: false,
    audiencePoll: false,
    skipQuestion: false,
    doubleDip: false
  });
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [isDoubleDipActive, setIsDoubleDipActive] = useState(false);
  const [quizStatus, setQuizStatus] = useState<'welcome' | 'waiting' | 'active' | 'completed' | 'result' | 'leaderboard'>('welcome');
  const [welcomeCountdown, setWelcomeCountdown] = useState(10);
  const [isCorrect, setIsCorrect] = useState(false);
  const [adLoading, setAdLoading] = useState(false);
  const [resultTimer, setResultTimer] = useState(10);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [leaderboardData, setLeaderboardData] = useState<Array<{name: string, score: number, rank: number}>>([]);

  const timerAnimation = useRef(new Animated.Value(1)).current;
  const questionEntryAnim = useRef(new Animated.Value(0)).current;
  const welcomeScaleAnim = useRef(new Animated.Value(0.9)).current;
  const welcomeOpacityAnim = useRef(new Animated.Value(0)).current;
  const isInitialMount = useRef(true);

  const moveToNextQuestion = () => {
    // First show result screen
    setQuizStatus('result');
    
    // Simulate ad loading
    setAdLoading(true);
    setTimeout(() => {
      setAdLoading(false);
      
      // After ad is "shown", proceed to next question after 10 seconds
      setTimeout(() => {
        // Check if we've reached the end of the quiz
        if (currentQuestionIndex >= QUIZ_QUESTIONS.length - 1) {
          // Show leaderboard if all questions are answered
          generateLeaderboard();
          setQuizStatus('leaderboard');
        } else {
          // Move to next question
          setCurrentQuestionIndex(prev => prev + 1);
          setSelectedOption(null);
          setIsAnswerRevealed(false);
          setTimeLeft(15);
          setEliminatedOptions([]);
          setIsDoubleDipActive(false);
          setQuizStatus('active');
          
          // Reset timer animation
          timerAnimation.setValue(1);
          
          // Animate question entry
          questionEntryAnim.setValue(0);
          Animated.spring(questionEntryAnim, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true
          }).start();
        }
      }, 10000); // Wait 10 seconds after ad before showing next question
    }, 2000); // Simulate 2 second ad loading time
  };

  // Generate mock leaderboard data
  const generateLeaderboard = () => {
    // Update correct answers count
    const totalCorrect = isCorrect ? correctAnswers + 1 : correctAnswers;
    setCorrectAnswers(totalCorrect);
    
    // Generate random leaderboard entries
    const leaderboard = [];
    
    // Add some players with higher scores
    for (let i = 0; i < 5; i++) {
      const score = totalCorrect + Math.floor(Math.random() * 3) + 1; // Score higher than user
      leaderboard.push({
        name: `Player${1000 + i}`,
        score: Math.min(score, QUIZ_QUESTIONS.length), // Cap at max questions
        rank: i + 1
      });
    }
    
    // Add the user
    const newUserRank = 6; // User is 6th
    leaderboard.push({
      name: 'You',
      score: totalCorrect,
      rank: newUserRank
    });
    
    // Add some players with lower scores
    for (let i = 0; i < 15; i++) {
      const score = Math.max(0, totalCorrect - Math.floor(Math.random() * 4) - 1); // Score lower than user
      leaderboard.push({
        name: `Player${2000 + i}`,
        score,
        rank: newUserRank + i + 1
      });
    }
    
    setLeaderboardData(leaderboard);
  };

  const handleOptionSelect = (optionId: string) => {
    if (isAnswerRevealed || eliminatedOptions.includes(optionId)) return;
    
    setSelectedOption(optionId);
    
    // Check if answer is correct immediately
    const correctAnswer = QUIZ_QUESTIONS[currentQuestionIndex].correctAnswer;
    const isAnswerCorrect = optionId === correctAnswer;
    
    if (isDoubleDipActive) {
      if (!isAnswerCorrect) {
        setEliminatedOptions([...eliminatedOptions, optionId]);
        setSelectedOption(null);
        setIsDoubleDipActive(false);
      } else {
        // Set as correct answer
        setIsCorrect(true);
        setTimeout(() => {
          revealAnswer();
        }, 1000);
      }
    } else {
      // Normal option selection - set correct/incorrect status
      setIsCorrect(isAnswerCorrect);
      
      setTimeout(() => {
        revealAnswer();
      }, 1000);
    }
  };

  const revealAnswer = () => {
    setIsAnswerRevealed(true);
    
    // Double-check correctness based on selected option
    if (selectedOption) {
      const correctAnswer = QUIZ_QUESTIONS[currentQuestionIndex].correctAnswer;
      const isAnswerCorrect = selectedOption === correctAnswer;
      setIsCorrect(isAnswerCorrect);
      
      // Update correct answers count
      if (isAnswerCorrect) {
        setCorrectAnswers(prev => prev + 1);
      }
    }
    
    // Simulate participant elimination
    const eliminationRate = isCorrect ? 0.3 : 0.7; // 30% elimination if correct, 70% if wrong
    
    setTimeout(() => {
      const newParticipantCount = Math.floor(liveParticipants * (1 - eliminationRate));
      setLiveParticipants(newParticipantCount);
      
      // Move to next question after 3 seconds
      setTimeout(() => {
        if (currentQuestionIndex < QUIZ_QUESTIONS.length - 1) {
          moveToNextQuestion();
        } else {
          // Generate leaderboard and show completed screen
          generateLeaderboard();
          setQuizStatus('leaderboard');
        }
      }, 3000);
    }, 2000);
  };

  const handleTimeUp = () => {
    if (!selectedOption) {
      // Auto-select a wrong answer if time is up and no selection made
      revealAnswer();
    }
  };

  useEffect(() => {
    if (quizStatus === 'welcome' && welcomeCountdown > 0) {
      const timer = setTimeout(() => {
        setWelcomeCountdown(welcomeCountdown - 1);
      }, 1000);
      
      return () => clearTimeout(timer);
    } else if (quizStatus === 'welcome' && welcomeCountdown === 0) {
      // Automatically start the quiz when countdown reaches zero
      setQuizStatus('active');
    }
  }, [welcomeCountdown, quizStatus]);

  useEffect(() => {
    // Welcome screen animations
    if (quizStatus === 'welcome') {
      Animated.parallel([
        Animated.spring(welcomeScaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true
        }),
        Animated.timing(welcomeOpacityAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true
        })
      ]).start();
    }

    // Animate question entry
    if (quizStatus === 'active') {
      Animated.spring(questionEntryAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true
      }).start();

      // Start the quiz timer
      const timer = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(timer);
            handleTimeUp();
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);

      // Animate the timer
      Animated.timing(timerAnimation, {
        toValue: 0,
        duration: 15000,
        useNativeDriver: false
      }).start();

      return () => clearInterval(timer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex, quizStatus]);

  const useFiftyFifty = () => {
    if (isLifelineUsed.fiftyFifty || isAnswerRevealed) return;
    
    const correctAnswer = QUIZ_QUESTIONS[currentQuestionIndex].correctAnswer;
    const options = QUIZ_QUESTIONS[currentQuestionIndex].options.map(opt => opt.id);
    const incorrectOptions = options.filter(opt => opt !== correctAnswer);
    
    // Randomly select 2 incorrect options to eliminate
    const shuffled = incorrectOptions.sort(() => 0.5 - Math.random());
    const toEliminate = shuffled.slice(0, 2);
    
    setEliminatedOptions(toEliminate);
    setIsLifelineUsed({...isLifelineUsed, fiftyFifty: true});
  };

  const useAudiencePoll = () => {
    if (isLifelineUsed.audiencePoll || isAnswerRevealed) return;
    
    // Show audience poll animation
    // This would be implemented with actual UI
    
    setIsLifelineUsed({...isLifelineUsed, audiencePoll: true});
  };

  const useSkipQuestion = () => {
    if (isLifelineUsed.skipQuestion || isAnswerRevealed) return;
    
    moveToNextQuestion();
    setIsLifelineUsed({...isLifelineUsed, skipQuestion: true});
  };

  const useDoubleDip = () => {
    if (isLifelineUsed.doubleDip || isAnswerRevealed) return;
    
    setIsDoubleDipActive(true);
    setIsLifelineUsed({...isLifelineUsed, doubleDip: true});
  };

  const renderQuestion = () => {
    const currentQuestion = QUIZ_QUESTIONS[currentQuestionIndex];
    
    return (
      <Animated.View 
        style={[
          styles.questionContainer,
          {
            opacity: questionEntryAnim,
            transform: [
              { scale: questionEntryAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1]
                })
              }
            ]
          }
        ]}
      >
        <View style={styles.questionImageContainer}>
          <Image 
            source={currentQuestion.image} 
            style={styles.questionImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.9)']}
            style={styles.questionImageOverlay}
          />
          <View style={styles.questionCategory}>
            <Text style={styles.questionCategoryText}>
              {currentQuestionIndex < 4 ? 'GENERAL KNOWLEDGE' : 
               currentQuestionIndex < 8 ? 'SCIENCE & TECH' : 'CURRENT AFFAIRS'}
            </Text>
          </View>
          <View style={styles.questionNumber}>
            <Text style={styles.questionNumberText}>Q{currentQuestionIndex + 1}</Text>
          </View>
        </View>
        
        <View style={styles.questionTextContainer}>
          <Text style={styles.questionText}>{currentQuestion.question}</Text>
        </View>
      </Animated.View>
    );
  };

  const renderOptions = () => {
    const currentQuestion = QUIZ_QUESTIONS[currentQuestionIndex];
    
    return (
      <View style={styles.optionsContainer}>
        {currentQuestion.options.map((option, index) => {
          const isSelected = selectedOption === option.id;
          const isEliminated = eliminatedOptions.includes(option.id);
          
          let gradientColors = 
            index === 0 ? ['#4568DC', '#B06AB3'] : 
            index === 1 ? ['#009FFF', '#0084FF'] : 
            index === 2 ? ['#FF416C', '#FF4B2B'] : 
            ['#834D9B', '#D04ED6'];
          
          if (isEliminated) {
            gradientColors = ['#3A3A3A', '#2A2A2A'];
          } else if (isSelected) {
            gradientColors = ['#FFD700', '#FFA500']; // Golden gradient for selected option
          }
          
          return (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.modernQuizOption,
                isSelected && styles.selectedOption,
                isEliminated && styles.eliminatedOption
              ]}
              onPress={() => handleOptionSelect(option.id)}
              disabled={isAnswerRevealed || isEliminated}
            >
              <LinearGradient
                colors={gradientColors}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.modernOptionGradient}
              >
                <View style={styles.modernOptionContent}>
                  <View style={styles.optionIdContainer}>
                    <Text style={styles.optionId}>{option.id}</Text>
                  </View>
                  <Text style={styles.optionText}>{option.text}</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderLifelines = () => {
    return (
      <View style={styles.lifelinesContainer}>
        <TouchableOpacity 
          style={[styles.lifelineButton, isLifelineUsed.fiftyFifty && styles.lifelineUsed]} 
          onPress={useFiftyFifty}
          disabled={isLifelineUsed.fiftyFifty}
        >
          <LinearGradient
            colors={['#FF9800', '#F57C00']}
            style={styles.lifelineGradient}
          >
            <FontAwesome5 name="question" size={18} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.lifelineLabel}>50:50</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.lifelineButton, isLifelineUsed.audiencePoll && styles.lifelineUsed]} 
          onPress={useAudiencePoll}
          disabled={isLifelineUsed.audiencePoll}
        >
          <LinearGradient
            colors={['#2196F3', '#1976D2']}
            style={styles.lifelineGradient}
          >
            <FontAwesome5 name="users" size={18} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.lifelineLabel}>Poll</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.lifelineButton, isLifelineUsed.skipQuestion && styles.lifelineUsed]} 
          onPress={useSkipQuestion}
          disabled={isLifelineUsed.skipQuestion}
        >
          <LinearGradient
            colors={['#9C27B0', '#7B1FA2']}
            style={styles.lifelineGradient}
          >
            <FontAwesome5 name="forward" size={18} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.lifelineLabel}>Skip</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.lifelineButton, isLifelineUsed.doubleDip && styles.lifelineUsed]} 
          onPress={useDoubleDip}
          disabled={isLifelineUsed.doubleDip}
        >
          <LinearGradient
            colors={['#FF5722', '#E64A19']}
            style={styles.lifelineGradient}
          >
            <Text style={styles.lifelineText}>2×</Text>
          </LinearGradient>
          <Text style={styles.lifelineLabel}>Double</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderWelcomeScreen = () => {
    return (
      <View style={styles.welcomeFullScreenContainer}>
        <ImageBackground
          source={require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default}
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
                  colors={['#FFC107', '#FF9800']}
                  style={styles.welcomeLogoBadge}
                >
                  <FontAwesome5 name="trophy" size={24} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.welcomeLogoText}>QUIZVERSE</Text>
              </View>
              
              <View style={styles.welcomeLiveContainer}>
                <View style={styles.welcomeLiveDot} />
                <Text style={styles.welcomeLiveText}>LIVE</Text>
                <Text style={styles.welcomeLiveViewerCount}>50K watching</Text>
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
                        })
                      }
                    ]
                  } as any
                ]}
              >
                <View style={styles.welcomeBadge}>
                  <Text style={styles.welcomeSeasonTag}>SEASON 3</Text>
                </View>
                
                <Text style={styles.welcomeMainTitle}>NATIONAL</Text>
                <Text style={styles.welcomeTitle}>QUIZ CHAMPIONSHIP</Text>
                <View style={styles.welcomeTitleDecoration}>
                  <View style={styles.welcomeTitleLine} />
                  <FontAwesome5 name="star" size={14} color="#FFC107" />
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
                  } as any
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
                        colors={['#FFD54F', '#FFC107']}
                        style={styles.welcomeStatIconBg}
                      >
                        <FontAwesome5 name="coins" size={20} color="#000000" />
                      </LinearGradient>
                      <Text style={styles.welcomeStatValue}>₹1 CRORE</Text>
                      <Text style={styles.welcomeStatLabel}>PRIZE POOL</Text>
                    </View>
                    
                    <View style={styles.welcomeStatDivider} />
                    
                    <View style={styles.welcomeStatItem}>
                      <LinearGradient
                        colors={['#FFD54F', '#FFC107']}
                        style={styles.welcomeStatIconBg}
                      >
                        <FontAwesome5 name="users" size={20} color="#000000" />
                      </LinearGradient>
                      <Text style={styles.welcomeStatValue}>50 LAKH+</Text>
                      <Text style={styles.welcomeStatLabel}>PARTICIPANTS</Text>
                    </View>
                    
                    <View style={styles.welcomeStatDivider} />
                    
                    <View style={styles.welcomeStatItem}>
                      <LinearGradient
                        colors={['#FFD54F', '#FFC107']}
                        style={styles.welcomeStatIconBg}
                      >
                        <FontAwesome5 name="question-circle" size={20} color="#000000" />
                      </LinearGradient>
                      <Text style={styles.welcomeStatValue}>12</Text>
                      <Text style={styles.welcomeStatLabel}>QUESTIONS</Text>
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
                  } as any
                ]}
              >
                <Text style={styles.welcomeCountdownLabel}>STARTING IN</Text>
                <View style={styles.welcomeCountdownTimerContainer}>
                  <LinearGradient
                    colors={['rgba(255,193,7,0.7)', 'rgba(255,152,0,0.7)']}
                    style={styles.welcomeCountdownGradient}
                  >
                    <View style={styles.welcomeCountdownTimerBox}>
                      <Text style={styles.welcomeCountdownTimerText}>{welcomeCountdown}</Text>
                    </View>
                  </LinearGradient>
                </View>
              </Animated.View>
            </View>
            
            {/* Bottom section - Social media */}
            <View style={styles.welcomeBottomSection}>
              <View style={styles.welcomeSocialInfo}>
                <Text style={styles.welcomeHashtag}>#NationalQuizChampionship</Text>
                <View style={styles.welcomeSocialIcons}>
                  <FontAwesome5 name="facebook" size={16} color="#FFFFFF" style={styles.welcomeSocialIcon} />
                  <FontAwesome5 name="twitter" size={16} color="#FFFFFF" style={styles.welcomeSocialIcon} />
                  <FontAwesome5 name="instagram" size={16} color="#FFFFFF" style={styles.welcomeSocialIcon} />
                </View>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </View>
    );
  };

  const renderResultScreen = () => {
    const correctAnswer = QUIZ_QUESTIONS[currentQuestionIndex].correctAnswer;
    const correctOptionText = QUIZ_QUESTIONS[currentQuestionIndex].options.find(opt => opt.id === correctAnswer)?.text;
    const userSelectedOption = QUIZ_QUESTIONS[currentQuestionIndex].options.find(opt => opt.id === selectedOption)?.text;
    
    // Ensure isCorrect is properly set based on the selected option
    const actuallyCorrect = selectedOption === correctAnswer;
    
    return (
      <LinearGradient
        colors={['#1A237E', '#4A148C']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={styles.resultScreenOverlay}
      >
        <View style={styles.resultHeader}>
          <Text style={styles.resultTitle}>
            {actuallyCorrect ? 'CORRECT!' : 'INCORRECT!'}
          </Text>
        </View>
        
        <View style={styles.resultContent}>
          <View style={styles.resultIconContainer}>
            <LinearGradient
              colors={actuallyCorrect ? ['#4CAF50', '#2E7D32'] : ['#F44336', '#C62828']}
              style={styles.resultIconGradient}
            >
              <MaterialIcons 
                name={actuallyCorrect ? "check-circle" : "cancel"} 
                size={60} 
                color="#FFFFFF" 
              />
            </LinearGradient>
          </View>
          
          <Text style={styles.resultQuestionText}>
            {QUIZ_QUESTIONS[currentQuestionIndex].question}
          </Text>
          
          <View style={styles.resultAnswerContainer}>
            {!actuallyCorrect && (
              <View style={styles.resultYourAnswerSection}>
                <Text style={styles.resultAnswerLabel}>Your Answer:</Text>
                <Text style={styles.resultWrongAnswerText}>
                  {selectedOption}. {userSelectedOption}
                </Text>
              </View>
            )}
            <Text style={styles.resultAnswerLabel}>Correct Answer:</Text>
            <Text style={styles.resultAnswerText}>
              {correctAnswer}. {correctOptionText}
            </Text>
          </View>
          
          {/* Ad placement in the middle of content */}
          <View style={styles.adContainerPremium}>
            {adLoading ? (
              <View style={styles.adLoadingContent}>
                <MaterialIcons name="cached" size={24} color="#FFFFFF" style={{marginBottom: 8}} />
                <Text style={styles.adLoadingText}>Loading Advertisement</Text>
              </View>
            ) : (
              <LinearGradient
                colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0.8)']}
                style={styles.adGradient}
              >
                <View style={styles.adHeader}>
                  <MaterialIcons name="campaign" size={16} color="#FFFFFF" />
                  <Text style={styles.adHeaderText}>SPONSORED</Text>
                </View>
                
                <View style={styles.adContent}>
                  <View style={styles.adImagePlaceholder}>
                    <MaterialIcons name="shopping-bag" size={32} color="#FFFFFF" />
                  </View>
                  <View style={styles.adTextContent}>
                    <Text style={styles.adTitle}>Premium Quiz Pro</Text>
                    <Text style={styles.adDescription}>
                      Unlock unlimited quizzes and compete with friends!
                    </Text>
                    <TouchableOpacity style={styles.adButton}>
                      <Text style={styles.adButtonText}>INSTALL NOW</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </LinearGradient>
            )}
          </View>
          
          <View style={styles.resultStatsContainer}>
            <View style={styles.resultStatItem}>
              <Text style={styles.resultStatLabel}>Eliminated</Text>
              <Text style={styles.resultStatValue}>
                {((totalParticipants - liveParticipants) / 100000).toFixed(2)}L
              </Text>
            </View>
            <View style={styles.resultStatItem}>
              <Text style={styles.resultStatLabel}>Still Playing</Text>
              <Text style={styles.resultStatValue}>
                {(liveParticipants / 100000).toFixed(2)}L
              </Text>
            </View>
          </View>
        </View>
        
        <View style={styles.resultFooter}>
          <Text style={styles.nextQuestionText}>
            Next question in {resultTimer}s...
          </Text>
          <TouchableOpacity 
            style={styles.nextQuestionButton}
            onPress={() => {
              setQuizStatus('active');
              setCurrentQuestionIndex(prev => prev + 1);
              setSelectedOption(null);
              setIsAnswerRevealed(false);
              setTimeLeft(15);
              setEliminatedOptions([]);
              setIsDoubleDipActive(false);
              
              // Reset timer animation
              timerAnimation.setValue(1);
              
              // Animate question entry
              questionEntryAnim.setValue(0);
              Animated.spring(questionEntryAnim, {
                toValue: 1,
                tension: 50,
                friction: 7,
                useNativeDriver: true
              }).start();
            }}
          >
            <Text style={styles.nextQuestionButtonText}>NEXT QUESTION</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" style={{marginLeft: 8}} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  };

  const renderLeaderboardScreen = () => {
    return (
      <LinearGradient
        colors={['#1A237E', '#4A148C']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={styles.leaderboardScreenOverlay}
      >
        <View style={styles.leaderboardHeader}>
          <Text style={styles.leaderboardTitle}>QUIZ COMPLETED</Text>
          <View style={styles.leaderboardScoreContainer}>
            <Text style={styles.leaderboardScoreLabel}>Your Score</Text>
            <Text style={styles.leaderboardScoreValue}>{correctAnswers}/{QUIZ_QUESTIONS.length}</Text>
          </View>
        </View>
        
        <View style={styles.leaderboardContent}>
          <View style={styles.leaderboardTitleRow}>
            <Text style={styles.leaderboardColumnHeader}>RANK</Text>
            <Text style={[styles.leaderboardColumnHeader, { flex: 1 }]}>PLAYER</Text>
            <Text style={styles.leaderboardColumnHeader}>SCORE</Text>
          </View>
          
          <FlatList
            data={leaderboardData}
            keyExtractor={(item, index) => `leaderboard-${index}`}
            renderItem={({ item }) => (
              <View style={[
                styles.leaderboardRow,
                item.name === 'You' && styles.leaderboardYourRow
              ]}>
                <View style={styles.leaderboardRankContainer}>
                  <Text style={[
                    styles.leaderboardRankText,
                    item.rank <= 3 ? styles.leaderboardTopRank : null,
                    item.name === 'You' ? styles.leaderboardYourRank : null
                  ]}>
                    {item.rank}
                  </Text>
                </View>
                
                <View style={styles.leaderboardNameContainer}>
                  <Text style={[
                    styles.leaderboardNameText,
                    item.name === 'You' && styles.leaderboardYourName
                  ]}>
                    {item.name}
                    {item.name === 'You' && ' (You)'}
                  </Text>
                </View>
                
                <View style={styles.leaderboardScoreBox}>
                  <Text style={styles.leaderboardItemScore}>
                    {item.score}/{QUIZ_QUESTIONS.length}
                  </Text>
                </View>
              </View>
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.leaderboardList}
          />
        </View>
        
        <View style={styles.leaderboardFooter}>
          <TouchableOpacity 
            style={styles.leaderboardHomeButton}
            onPress={() => navigation.navigate('HomeScreen')}
          >
            <MaterialIcons name="home" size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Text style={styles.leaderboardHomeButtonText}>BACK TO HOME</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.leaderboardPlayAgainButton}
            onPress={() => {
              // Reset quiz state and start over
              setCurrentQuestionIndex(0);
              setSelectedOption(null);
              setIsAnswerRevealed(false);
              setTimeLeft(15);
              setLiveParticipants(5237891);
              setEliminatedOptions([]);
              setIsDoubleDipActive(false);
              setIsLifelineUsed({
                fiftyFifty: false,
                audiencePoll: false,
                skipQuestion: false,
                doubleDip: false
              });
              setCorrectAnswers(0);
              setQuizStatus('welcome');
              setWelcomeCountdown(10);
            }}
          >
            <MaterialIcons name="replay" size={20} color="#FFFFFF" style={{marginRight: 8}} />
            <Text style={styles.leaderboardPlayAgainButtonText}>PLAY AGAIN</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  };

  // Function to handle home button press with confirmation
  const handleHomePress = () => {
    Alert.alert(
      "Quit Quiz?",
      "Are you sure you want to quit the quiz? Your progress will be lost.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        { 
          text: "Quit", 
          onPress: () => navigation.navigate('HomeScreen'),
          style: "destructive"
        }
      ]
    );
  };
  
  // Function to simulate slight fluctuations in participant count
  useEffect(() => {
    const participantInterval = setInterval(() => {
      setLiveParticipants(prev => {
        // Random fluctuation between -2000 and +3000
        const change = Math.floor(Math.random() * 5000) - 2000;
        return prev + change;
      });
    }, 3000); // Update every 3 seconds
    
    return () => clearInterval(participantInterval);
  }, []);
  
  // Format participant count in lakhs with slash format and colors
  const formatParticipants = (current: number, total: number) => {
    const currentLakhs = (current / 100000).toFixed(2);
    const totalLakhs = (total / 100000).toFixed(2);
    return (
      <View style={styles.participantsTextContainer}>
        <Text style={styles.participantsTextGreen}>{currentLakhs}L</Text>
        <Text style={styles.participantsTextWhite}> / </Text>
        <Text style={styles.participantsTextRed}>{totalLakhs}L</Text>
      </View>
    );
  };

  // Set initial total participants only once on mount
  useEffect(() => {
    if (isInitialMount.current) {
      setTotalParticipants(liveParticipants);
      isInitialMount.current = false;
    }
  }, [liveParticipants]);

  // Reset result timer when showing result screen
  useEffect(() => {
    if (quizStatus === 'result') {
      setResultTimer(10);
      const timer = setInterval(() => {
        setResultTimer(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [quizStatus]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />
      
      {quizStatus === 'welcome' ? (
        renderWelcomeScreen()
      ) : quizStatus === 'result' ? (
        renderResultScreen()
      ) : quizStatus === 'leaderboard' ? (
        renderLeaderboardScreen()
      ) : (
        <LinearGradient
          colors={['#1A237E', '#4A148C']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.quizScreenOverlay}
        >
          {/* Modern Quiz Header */}
          <View style={styles.quizHeader}>
            <TouchableOpacity 
              style={styles.homeButton}
              onPress={handleHomePress}
            >
              <MaterialIcons name="home" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            
            <View style={styles.participantsContainer}>
              <FontAwesome5 name="users" size={16} color="#FFFFFF" />
              {formatParticipants(liveParticipants, totalParticipants)}
            </View>
            
            <View style={styles.timerBadge}>
              <MaterialIcons name="timer" size={16} color="#FFFFFF" />
              <Text style={styles.timerText}>{Math.ceil(timeLeft)}s</Text>
            </View>
          </View>
          
          {/* Main Quiz Content */}
          <View style={styles.quizContentContainer}>
            {renderQuestion()}
            {renderOptions()}
            {renderLifelines()}
          </View>
        </LinearGradient>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  quizScreenOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  quizHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  homeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  participantsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  participantsTextContainer: {
    flexDirection: 'row',
    marginLeft: 8,
  },
  participantsTextGreen: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
  },
  participantsTextRed: {
    color: '#F44336',
    fontSize: 14,
    fontWeight: 'bold',
  },
  participantsTextWhite: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  timerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  quizContentContainer: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  questionContainer: {
    marginBottom: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    height: height * 0.35, // Increased height for question container
  },
  questionImageContainer: {
    width: '100%',
    height: '70%', // Increased image height
    position: 'relative',
  },
  questionImage: {
    width: '100%',
    height: '100%',
  },
  questionImageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  questionCategory: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  questionCategoryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  questionNumber: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255,193,7,0.8)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  questionNumberText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: 'bold',
  },
  questionTextContainer: {
    padding: 16,
    height: '30%',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  questionText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    lineHeight: 24,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  optionsContainer: {
    marginBottom: 12,
  },
  modernQuizOption: {
    marginBottom: 10,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
  },
  modernOptionGradient: {
    width: '100%',
  },
  modernOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  optionIdContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  optionId: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  optionText: {
    color: '#FFFFFF',
    fontSize: 15,
    flex: 1,
    lineHeight: 20,
  },
  selectedOption: {
    borderWidth: 2,
    borderColor: '#FFD700', // Gold border for selected option
  },
  correctOption: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  incorrectOption: {
    borderWidth: 2,
    borderColor: '#F44336',
  },
  eliminatedOption: {
    opacity: 0.5,
  },
  lifelinesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 8,
  },
  lifelineButton: {
    alignItems: 'center',
    width: 60,
  },
  lifelineGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    elevation: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  lifelineText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  lifelineLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '500',
  },
  lifelineUsed: {
    opacity: 0.4,
  },
  hostContainer: {
    display: 'none', // Hide the old host container
  },
  answerFeedbackContainer: {
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 5,
  },
  answerFeedbackGradient: {
    borderRadius: 12,
    padding: 2,
  },
  answerFeedbackContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 10,
  },
  answerIcon: {
    marginRight: 12,
  },
  answerFeedbackText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  welcomeFullScreenContainer: {
    flex: 1,
  },
  welcomeBackgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  welcomeOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
    paddingTop: 40,
  },
  welcomeParticlesContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: 0,
  },
  welcomeParticle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  welcomeTopSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    zIndex: 1,
  },
  welcomeLogoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  welcomeLogoBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  welcomeLogoText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginLeft: 12,
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },
  welcomeLiveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,0,0,0.3)',
    elevation: 5,
  },
  welcomeLiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF0000',
    marginRight: 6,
  },
  welcomeLiveText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 6,
  },
  welcomeLiveViewerCount: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
  },
  welcomeMainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 1,
  },
  welcomeTitleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  welcomeBadge: {
    backgroundColor: '#FFC107',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FFC107',
    elevation: 5,
  },
  welcomeSeasonTag: {
    color: '#000000',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  welcomeMainTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFC107',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
    letterSpacing: 4,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginVertical: 8,
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
    letterSpacing: 2,
  },
  welcomeTitleDecoration: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '80%',
    marginTop: 16,
  },
  welcomeTitleLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#FFC107',
    marginHorizontal: 8,
  },
  welcomeStatsContainer: {
    width: '100%',
    marginBottom: 40,
  },
  welcomeStatsGradient: {
    borderRadius: 20,
    overflow: 'hidden',
    paddingVertical: 24,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  welcomeStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 16,
  },
  welcomeStatItem: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  welcomeStatIconBg: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  welcomeStatValue: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },
  welcomeStatLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.9,
    letterSpacing: 1,
    fontWeight: '500',
  },
  welcomeStatDivider: {
    width: 1,
    height: 70,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  welcomeCountdownContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  welcomeCountdownLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 12,
    letterSpacing: 4,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },
  welcomeCountdownTimerContainer: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 4,
    borderRadius: 20,
    elevation: 5,
  },
  welcomeCountdownGradient: {
    borderRadius: 16,
    padding: 4,
  },
  welcomeCountdownTimerBox: {
    backgroundColor: '#FFC107',
    padding: 20,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  welcomeCountdownTimerText: {
    color: '#000000',
    fontSize: 36,
    fontWeight: 'bold',
  },
  welcomeBottomSection: {
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    zIndex: 1,
    alignItems: 'center',
  },
  welcomeSocialInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  welcomeHashtag: {
    color: '#FFC107',
    fontSize: 16,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },
  welcomeSocialIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  welcomeSocialIcon: {
    marginLeft: 16,
  },
  resultScreenOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
  },
  resultHeader: {
    paddingTop: 50,
    paddingBottom: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  resultTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    letterSpacing: 2,
  },
  resultContent: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultIconContainer: {
    marginBottom: 20,
  },
  resultIconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  resultQuestionText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 26,
  },
  resultAnswerContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  resultAnswerLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginBottom: 4,
  },
  resultAnswerText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  adContainerPremium: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    elevation: 5,
  },
  adGradient: {
    flex: 1,
    padding: 12,
  },
  adHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  adHeaderText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 6,
    letterSpacing: 1,
  },
  adContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  adImagePlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  adTextContent: {
    flex: 1,
  },
  adTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  adDescription: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 10,
    lineHeight: 20,
  },
  adButton: {
    backgroundColor: '#FFC107',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  adButtonText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: 'bold',
  },
  adLoadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  adLoadingText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    fontWeight: '500',
  },
  resultStatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  resultStatItem: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    width: '48%',
  },
  resultStatLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginBottom: 4,
  },
  resultStatValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  resultFooter: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  nextQuestionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 12,
  },
  nextQuestionButton: {
    backgroundColor: 'rgba(33, 150, 243, 0.8)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  nextQuestionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  resultYourAnswerSection: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  resultWrongAnswerText: {
    color: '#F44336',
    fontSize: 18,
    fontWeight: 'bold',
  },
  leaderboardScreenOverlay: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
  },
  leaderboardHeader: {
    paddingTop: 50,
    paddingBottom: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  leaderboardTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    letterSpacing: 2,
    marginBottom: 12,
  },
  leaderboardScoreContainer: {
    backgroundColor: 'rgba(255,193,7,0.2)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,193,7,0.4)',
  },
  leaderboardScoreLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 4,
  },
  leaderboardScoreValue: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
  },
  leaderboardContent: {
    flex: 1,
    padding: 16,
  },
  leaderboardTitleRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    marginBottom: 1,
  },
  leaderboardColumnHeader: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    opacity: 0.8,
    width: 60,
    textAlign: 'center',
  },
  leaderboardList: {
    paddingBottom: 16,
  },
  leaderboardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginBottom: 1,
  },
  leaderboardYourRow: {
    backgroundColor: 'rgba(33,150,243,0.2)',
    borderLeftWidth: 3,
    borderLeftColor: '#2196F3',
  },
  leaderboardRankContainer: {
    width: 40,
    alignItems: 'center',
  },
  leaderboardRankText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  leaderboardTopRank: {
    color: '#FFC107',
  },
  leaderboardYourRank: {
    color: '#2196F3',
  },
  leaderboardNameContainer: {
    flex: 1,
    paddingHorizontal: 12,
  },
  leaderboardNameText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  leaderboardYourName: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  leaderboardScoreBox: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 60,
    alignItems: 'center',
  },
  leaderboardItemScore: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  leaderboardFooter: {
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  leaderboardHomeButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    flex: 1,
    marginRight: 10,
  },
  leaderboardHomeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  leaderboardPlayAgainButton: {
    backgroundColor: 'rgba(76,175,80,0.8)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(76,175,80,0.4)',
    flex: 1,
    marginLeft: 10,
  },
  leaderboardPlayAgainButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default MegaQuizScreen; 