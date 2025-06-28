import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StatusBar
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import * as ImagePicker from 'react-native-image-picker';

// Interface for the navigation prop
type MultiPostCreatorScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'MultiPostCreatorScreen'
>;

// Interface for the component props
interface MultiPostCreatorScreenProps {
  navigation: MultiPostCreatorScreenNavigationProp;
}

// Interface for quiz question
interface QuizQuestion {
  id: number;
  question: string;
  imageUri: string | null;
  options: Array<{
    id: string;
    text: string;
    isCorrect: boolean;
  }>;
}

const MultiPostCreatorScreen: React.FC<MultiPostCreatorScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  
  // State variables
  const [activeTab, setActiveTab] = useState<'3questions' | '5questions'>('3questions');
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDescription, setQuizDescription] = useState('');
  const [quizCoverImage, setQuizCoverImage] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([
    {
      id: 1,
      question: '',
      imageUri: null,
      options: [
        { id: 'A', text: '', isCorrect: false },
        { id: 'B', text: '', isCorrect: false },
        { id: 'C', text: '', isCorrect: false },
        { id: 'D', text: '', isCorrect: false }
      ]
    }
  ]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isMultipleAnswers, setIsMultipleAnswers] = useState(false);

  // Animation values
  const headerOpacity = useRef(new Animated.Value(1)).current;
  const publishButtonOpacity = useRef(new Animated.Value(1)).current;
  const animatedScale = useRef(new Animated.Value(1)).current;

  // Animation for button press
  const animateButtonPress = () => {
    Animated.sequence([
      Animated.timing(animatedScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true
      }),
      Animated.timing(animatedScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true
      })
    ]).start();
  };

  // Effects for keyboard visibility
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        Animated.parallel([
          Animated.timing(headerOpacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true
          }),
          Animated.timing(publishButtonOpacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true
          })
        ]).start();
      }
    );
    
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        Animated.parallel([
          Animated.timing(headerOpacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true
          }),
          Animated.timing(publishButtonOpacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true
          })
        ]).start();
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, [headerOpacity, publishButtonOpacity]);

  // Effect to update questions array when tab changes
  useEffect(() => {
    if (activeTab === '3questions' && questions.length > 3) {
      setQuestions(questions.slice(0, 3));
      if (currentQuestionIndex > 2) setCurrentQuestionIndex(2);
    } else if (activeTab === '5questions' && questions.length < 5) {
      const newQuestions = [...questions];
      while (newQuestions.length < 5) {
        newQuestions.push({
          id: newQuestions.length + 1,
          question: '',
          imageUri: null,
          options: [
            { id: 'A', text: '', isCorrect: false },
            { id: 'B', text: '', isCorrect: false },
            { id: 'C', text: '', isCorrect: false },
            { id: 'D', text: '', isCorrect: false }
          ]
        });
      }
      setQuestions(newQuestions);
    }
  }, [activeTab, questions, currentQuestionIndex]);

  // Handle cover image picker
  const handleSelectCoverImage = () => {
    const options: ImagePicker.ImageLibraryOptions = {
      mediaType: 'photo',
      quality: 1 as any,
      maxWidth: 1000,
      maxHeight: 1000
    };

    ImagePicker.launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
        Alert.alert('Error', 'Failed to pick image. Please try again.');
      } else if (response.assets && response.assets[0].uri) {
        setQuizCoverImage(response.assets[0].uri);
      }
    });
  };

  // Handle question image picker
  const handleSelectQuestionImage = () => {
    const options: ImagePicker.ImageLibraryOptions = {
      mediaType: 'photo',
      quality: 1 as any,
      maxWidth: 800,
      maxHeight: 800
    };

    ImagePicker.launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
        Alert.alert('Error', 'Failed to pick image. Please try again.');
      } else if (response.assets && response.assets[0].uri) {
        // Update the current question with the image
        const newQuestions = [...questions];
        newQuestions[currentQuestionIndex].imageUri = response.assets[0].uri;
        setQuestions(newQuestions);
      }
    });
  };

  // Handle question text change
  const handleQuestionTextChange = (text: string) => {
    const newQuestions = [...questions];
    newQuestions[currentQuestionIndex].question = text;
    setQuestions(newQuestions);
  };

  // Handle option text change
  const handleOptionTextChange = (text: string, optionIndex: number) => {
    const newQuestions = [...questions];
    newQuestions[currentQuestionIndex].options[optionIndex].text = text;
    setQuestions(newQuestions);
  };

  // Handle correct option selection
  const handleCorrectOptionToggle = (optionIndex: number) => {
    const newQuestions = [...questions];
    
    if (isMultipleAnswers) {
      // Toggle the current option
      newQuestions[currentQuestionIndex].options[optionIndex].isCorrect = 
        !newQuestions[currentQuestionIndex].options[optionIndex].isCorrect;
    } else {
      // Set all options to false then set the selected one to true
      newQuestions[currentQuestionIndex].options.forEach((option, index) => {
        option.isCorrect = index === optionIndex;
      });
    }
    
    setQuestions(newQuestions);
    animateButtonPress();
  };

  // Navigate to next question
  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      animateButtonPress();
    }
  };

  // Navigate to previous question
  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      animateButtonPress();
    }
  };

  // Handle publish quiz
  const handlePublishQuiz = () => {
    // Validate quiz data
    if (!quizTitle.trim()) {
      Alert.alert('Missing Information', 'Please enter a quiz title');
      return;
    }

    let isValid = true;
    let errorMessage = '';

    questions.forEach((question, index) => {
      if (!question.question.trim()) {
        isValid = false;
        errorMessage = `Question ${index + 1} is empty`;
      }

      // Check if options are filled
      question.options.forEach((option) => {
        if (!option.text.trim()) {
          isValid = false;
          errorMessage = `Option ${option.id} in Question ${index + 1} is empty`;
        }
      });

      // Check if at least one correct option is selected
      if (!question.options.some(option => option.isCorrect)) {
        isValid = false;
        errorMessage = `No correct option selected for Question ${index + 1}`;
      }
    });

    if (!isValid) {
      Alert.alert('Incomplete Quiz', errorMessage);
      return;
    }

    setIsPublishing(true);
    animateButtonPress();

    // Simulate publishing process
    setTimeout(() => {
      setIsPublishing(false);
      Alert.alert(
        'Success',
        'Your quiz has been published successfully!',
        [{ 
          text: 'OK', 
          onPress: () => navigation.navigate('Home' as any)
        }]
      );
    }, 1500);
  };

  // Render option item
  const renderOptionItem = (option: { id: string; text: string; isCorrect: boolean }, index: number) => {
    const optionGradients = [
      ['#FF9500', '#FF5E3A'],
      ['#52ACFF', '#0F5BFF'],
      ['#FF2D55', '#FF387C'],
      ['#5E5CE6', '#7A74EF']
    ];
    
    return (
      <View key={option.id} style={styles.optionContainer}>
        <LinearGradient
          colors={option.isCorrect ? ['#00C853', '#64DD17'] : optionGradients[index % optionGradients.length]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={styles.optionHeader}
        >
          <Text style={styles.optionLabel}>{option.id}</Text>
          <TouchableOpacity
            style={[
              styles.correctOptionIndicator,
              option.isCorrect && styles.correctOptionIndicatorSelected
            ]}
            onPress={() => handleCorrectOptionToggle(index)}
          >
            {option.isCorrect ? (
              <MaterialIcons name="check" size={20} color="#FFFFFF" />
            ) : (
              <Text style={styles.correctOptionText}>✓</Text>
            )}
          </TouchableOpacity>
        </LinearGradient>
        <TextInput
          style={styles.optionInput}
          placeholder={`Enter option ${option.id}...`}
          placeholderTextColor="#999999"
          value={option.text}
          onChangeText={(text) => handleOptionTextChange(text, index)}
          multiline
        />
      </View>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={['#121212', '#1E1E1E']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 100 + insets.top }}
      />
      <Animated.View style={[
        styles.header, 
        { paddingTop: insets.top + 10, opacity: headerOpacity }
      ]}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Quiz</Text>
        <TouchableOpacity
          style={styles.helpButton}
        >
          <MaterialIcons name="help-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </Animated.View>
      
      {/* Main Content */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Quiz Type Selection */}
        <View style={styles.quizTypeContainer}>
          <TouchableOpacity
            style={[
              styles.quizTypeTab,
              activeTab === '3questions' && styles.quizTypeTabActive
            ]}
            onPress={() => setActiveTab('3questions')}
          >
            <Text style={[
              styles.quizTypeText,
              activeTab === '3questions' && styles.quizTypeTextActive
            ]}>3 Questions</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.quizTypeTab,
              activeTab === '5questions' && styles.quizTypeTabActive
            ]}
            onPress={() => setActiveTab('5questions')}
          >
            <Text style={[
              styles.quizTypeText,
              activeTab === '5questions' && styles.quizTypeTextActive
            ]}>5 Questions</Text>
          </TouchableOpacity>
        </View>

        {/* Quiz Title and Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quiz Details</Text>
          <View style={styles.cardContainer}>
            <View style={styles.inputContainer}>
              <MaterialIcons name="title" size={20} color="#AAAAAA" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter quiz title..."
                placeholderTextColor="#999999"
                value={quizTitle}
                onChangeText={setQuizTitle}
              />
            </View>
            
            <View style={styles.inputContainer}>
              <MaterialIcons name="description" size={20} color="#AAAAAA" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter quiz description (optional)..."
                placeholderTextColor="#999999"
                value={quizDescription}
                onChangeText={setQuizDescription}
                multiline
              />
            </View>
          </View>
        </View>

        {/* Quiz Cover Image */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quiz Cover Image</Text>
          <TouchableOpacity
            style={styles.coverImageContainer}
            onPress={handleSelectCoverImage}
            activeOpacity={0.8}
          >
            {quizCoverImage ? (
              <>
                <Image 
                  source={{ uri: quizCoverImage }} 
                  style={styles.coverImage}
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={['rgba(0,0,0,0.3)', 'transparent', 'transparent', 'rgba(0,0,0,0.5)']}
                  style={styles.coverImageOverlay}
                >
                  <MaterialIcons name="edit" size={24} color="#FFFFFF" style={styles.editCoverIcon} />
                </LinearGradient>
              </>
            ) : (
              <View style={styles.coverImagePlaceholder}>
                <LinearGradient
                  colors={['#FF9500', '#FF5E3A']}
                  style={styles.coverImageIconContainer}
                >
                  <MaterialIcons name="add-photo-alternate" size={30} color="#FFFFFF" />
                </LinearGradient>
                <Text style={styles.coverImageText}>Add Cover Image</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Question Editor */}
        <View style={styles.section}>
          <View style={styles.progressBarContainer}>
            <View style={styles.progressTrack}>
              {questions.map((_, index) => (
                <View 
                  key={index} 
                  style={[
                    styles.progressIndicator, 
                    index === currentQuestionIndex && styles.progressIndicatorActive,
                    index < currentQuestionIndex && styles.progressIndicatorCompleted
                  ]}
                />
              ))}
            </View>
            <Text style={styles.progressText}>
              Question {currentQuestionIndex + 1} of {questions.length}
            </Text>
          </View>

          <View style={styles.questionHeaderContainer}>
            <Text style={styles.questionSectionTitle}>
              Question {currentQuestionIndex + 1}
            </Text>
            <View style={styles.multiAnswerContainer}>
              <Text style={styles.multiAnswerText}>Multiple answers</Text>
              <TouchableOpacity
                style={[styles.multiAnswerToggle, isMultipleAnswers && styles.multiAnswerToggleActive]}
                onPress={() => setIsMultipleAnswers(!isMultipleAnswers)}
              >
                {isMultipleAnswers && (
                  <View style={styles.multiAnswerToggleDot} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Question Card */}
          <View style={styles.questionCard}>
            {/* Question Text Input */}
            <View style={styles.questionInputContainer}>
              <TextInput
                style={styles.questionInput}
                placeholder="Enter your question..."
                placeholderTextColor="#999999"
                value={questions[currentQuestionIndex]?.question || ''}
                onChangeText={handleQuestionTextChange}
                multiline
              />
            </View>

            {/* Question Image */}
            <TouchableOpacity
              style={styles.questionImageContainer}
              onPress={handleSelectQuestionImage}
              activeOpacity={0.9}
            >
              {questions[currentQuestionIndex]?.imageUri ? (
                <>
                  <Image 
                    source={{ uri: questions[currentQuestionIndex].imageUri }}
                    style={styles.questionImage}
                    resizeMode="cover"
                  />
                  <TouchableOpacity 
                    style={styles.removeImageButton}
                    onPress={() => {
                      const newQuestions = [...questions];
                      newQuestions[currentQuestionIndex].imageUri = null;
                      setQuestions(newQuestions);
                    }}
                  >
                    <MaterialIcons name="close" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </>
              ) : (
                <LinearGradient
                  colors={['#2A2A2A', '#3A3A3A']}
                  style={styles.questionImagePlaceholder}
                >
                  <MaterialIcons name="add-photo-alternate" size={30} color="#AAAAAA" />
                  <Text style={styles.questionImageText}>Add Image (Optional)</Text>
                </LinearGradient>
              )}
            </TouchableOpacity>
          </View>

          {/* Answer Options */}
          <Text style={styles.optionsTitle}>Answer Options</Text>
          <View style={styles.optionsContainer}>
            {questions[currentQuestionIndex]?.options.map((option, index) => renderOptionItem(option, index))}
          </View>

          {/* Navigation Buttons */}
          <View style={styles.navigationButtonsContainer}>
            <Animated.View style={{ transform: [{ scale: animatedScale }] }}>
              <TouchableOpacity
                style={[styles.navButton, currentQuestionIndex === 0 && styles.navButtonDisabled]}
                onPress={handlePrevQuestion}
                disabled={currentQuestionIndex === 0}
                activeOpacity={0.8}
              >
                <MaterialIcons name="arrow-back" size={20} color={currentQuestionIndex === 0 ? "#999999" : "#FFFFFF"} />
                <Text style={[styles.navButtonText, currentQuestionIndex === 0 && styles.navButtonTextDisabled]}>Previous</Text>
              </TouchableOpacity>
            </Animated.View>
            
            <Animated.View style={{ transform: [{ scale: animatedScale }] }}>
              <TouchableOpacity
                style={[styles.navButton, currentQuestionIndex === questions.length - 1 && styles.navButtonDisabled]}
                onPress={handleNextQuestion}
                disabled={currentQuestionIndex === questions.length - 1}
                activeOpacity={0.8}
              >
                <Text style={[styles.navButtonText, currentQuestionIndex === questions.length - 1 && styles.navButtonTextDisabled]}>Next</Text>
                <MaterialIcons name="arrow-forward" size={20} color={currentQuestionIndex === questions.length - 1 ? "#999999" : "#FFFFFF"} />
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>

        {/* Bottom spacing for publish button */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Publish Button */}
      <Animated.View style={[
        styles.publishButtonContainer,
        { opacity: publishButtonOpacity, bottom: insets.bottom + 20 }
      ]}>
        <LinearGradient
          colors={['#FF427A', '#FF0053']} 
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={styles.publishGradient}
        >
          <TouchableOpacity
            style={styles.publishButton}
            onPress={handlePublishQuiz}
            disabled={isPublishing}
            activeOpacity={0.9}
          >
            {isPublishing ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <MaterialIcons name="publish" size={20} color="#FFFFFF" />
                <Text style={styles.publishButtonText}>Publish Quiz</Text>
              </>
            )}
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F0F',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#333333',
    backgroundColor: 'transparent',
    zIndex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
  },
  helpButton: {
    padding: 8,
    borderRadius: 20,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  quizTypeContainer: {
    flexDirection: 'row',
    marginTop: 20,
    marginBottom: 24,
    backgroundColor: '#212121',
    borderRadius: 12,
    padding: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  quizTypeTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  quizTypeTabActive: {
    backgroundColor: '#3470FF',
  },
  quizTypeText: {
    color: '#AAAAAA',
    fontWeight: '600',
    fontSize: 14,
  },
  quizTypeTextActive: {
    color: '#FFFFFF',
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  cardContainer: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  inputIcon: {
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    paddingVertical: 14,
    paddingRight: 12,
    fontSize: 16,
  },
  coverImageContainer: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverImageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 16,
  },
  editCoverIcon: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  coverImagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A',
  },
  coverImageIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImageText: {
    marginTop: 12,
    color: '#AAAAAA',
    fontSize: 15,
    fontWeight: '500',
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressTrack: {
    flexDirection: 'row',
    height: 4,
    backgroundColor: '#2A2A2A',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressIndicator: {
    flex: 1,
    height: 4,
    marginHorizontal: 2,
    borderRadius: 2,
    backgroundColor: '#3A3A3A',
  },
  progressIndicatorActive: {
    backgroundColor: '#3470FF',
  },
  progressIndicatorCompleted: {
    backgroundColor: '#64B5F6',
  },
  progressText: {
    fontSize: 14,
    color: '#AAAAAA',
    textAlign: 'center',
  },
  questionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  multiAnswerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  multiAnswerText: {
    fontSize: 14,
    color: '#AAAAAA',
    marginRight: 8,
    fontWeight: '500',
  },
  multiAnswerToggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  multiAnswerToggleActive: {
    backgroundColor: '#3470FF',
  },
  multiAnswerToggleDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-end',
  },
  questionCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  questionInputContainer: {
    backgroundColor: '#2A2A2A',
    padding: 16,
    minHeight: 80,
  },
  questionInput: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlignVertical: 'top',
    minHeight: 60,
  },
  questionImageContainer: {
    width: '100%',
    height: 150,
    overflow: 'hidden',
    position: 'relative',
  },
  questionImage: {
    width: '100%',
    height: '100%',
  },
  questionImagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionImageText: {
    marginTop: 8,
    color: '#AAAAAA',
    fontSize: 14,
    fontWeight: '500',
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 16,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  optionsContainer: {
    marginBottom: 24,
  },
  optionContainer: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  correctOptionIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  correctOptionIndicatorSelected: {
    backgroundColor: 'transparent',
  },
  correctOptionText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
    opacity: 0.6,
  },
  optionInput: {
    color: '#FFFFFF',
    padding: 16,
    fontSize: 15,
    minHeight: 40,
    backgroundColor: '#2A2A2A',
  },
  navigationButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#3470FF',
    minWidth: 130,
    justifyContent: 'center',
  },
  navButtonDisabled: {
    backgroundColor: '#2A2A2A',
  },
  navButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
    marginHorizontal: 6,
  },
  navButtonTextDisabled: {
    color: '#999999',
  },
  publishButtonContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  publishGradient: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  publishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  publishButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 17,
    marginLeft: 8,
    letterSpacing: 0.3,
  },
});

export default MultiPostCreatorScreen; 