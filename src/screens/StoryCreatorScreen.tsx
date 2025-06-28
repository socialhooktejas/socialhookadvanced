import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
  SafeAreaView,
  ActivityIndicator,
  BackHandler,
  StatusBar,
  Image
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

type StoryCreatorScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'StoryCreatorScreen'
>;

interface StoryCreatorScreenProps {
  navigation: StoryCreatorScreenNavigationProp;
}

// Available genres/tags for stories
const AVAILABLE_TAGS = [
  'Romance', 'Fantasy', 'Sci-Fi', 'Mystery', 'Thriller', 
  'Horror', 'Adventure', 'Drama', 'Comedy', 'Action',
  'Historical', 'Dystopian', 'Young Adult', 'Children', 'Poetry',
  'Love', 'Motivation', 'Personal', 'NSFW'
];

// Visibility options
const VISIBILITY_OPTIONS = [
  { label: 'Public', value: 'public', icon: 'public' },
  { label: 'Followers Only', value: 'followers', icon: 'people' },
  { label: 'Private', value: 'private', icon: 'lock' }
];

const StoryCreatorScreen: React.FC<StoryCreatorScreenProps> = ({ navigation }) => {
  // Form state
  const [title, setTitle] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [storyContent, setStoryContent] = useState('');
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isNSFW, setIsNSFW] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [price, setPrice] = useState('');
  const [visibility, setVisibility] = useState('public');
  
  // UI state
  const [isTagsDropdownOpen, setIsTagsDropdownOpen] = useState(false);
  const [isVisibilityDropdownOpen, setIsVisibilityDropdownOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const totalSteps = 3;

  const handleGoBack = useCallback(() => {
    Alert.alert(
      "Leave Story Creator?",
      "Are you sure you want to leave? Your progress will be lost.",
      [
        {
          text: "Stay",
          style: "cancel"
        },
        {
          text: "Leave",
          onPress: () => {
            try {
              navigation.goBack();
            } catch (err) {
              console.error('Error navigating back:', err);
              // Fallback navigation
              navigation.navigate('Main');
            }
          }
        }
      ]
    );
  }, [navigation]);

  // Handle back button press
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      handleGoBack();
      return true;
    });
    
    return () => backHandler.remove();
  }, [handleGoBack]);

  // Handle tag selection
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // Handle visibility selection
  const setStoryVisibility = (value: string) => {
    setVisibility(value);
    setIsVisibilityDropdownOpen(false);
  };

  // Handle cover image selection
  const handleSelectCoverImage = () => {
    Alert.alert(
      'Select Cover Image',
      'This would open an image picker in a real app',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Select Image', 
          onPress: () => {
            // Mock image selection
            setCoverImage('https://via.placeholder.com/800x400/8E2DE2/FFFFFF?text=Story+Cover+Image');
          }
        }
      ]
    );
  };

  // Handle form submission
  const handleSubmit = (publishAsDraft: boolean) => {
    // Validate required fields
    if (!title) {
      Alert.alert('Missing Information', 'Please enter a title for your story.');
      return;
    }
    
    if (!storyContent) {
      Alert.alert('Missing Content', 'Please write some content for your story.');
      return;
    }
    
    if (isPaid && (!price || isNaN(Number(price)) || Number(price) <= 0)) {
      Alert.alert('Invalid Price', 'Please enter a valid price for your story.');
      return;
    }
    
    // Show loading indicator
    setIsLoading(true);
    
    // Prepare data for submission
    const storyData = {
      title,
      synopsis,
      storyContent,
      tags: selectedTags,
      isNSFW,
      isPaid,
      price: isPaid ? Number(price) : 0,
      isDraft: publishAsDraft,
      visibility
    };
    
    // For demo purposes, just log the data and show success message
    console.log('Story data to submit:', storyData);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert(
        publishAsDraft ? 'Draft Saved' : 'Story Published',
        publishAsDraft 
          ? 'Your story has been saved as a draft.' 
          : 'Your story has been published successfully!',
        [{ 
          text: 'OK', 
          onPress: () => {
            try {
              navigation.goBack();
            } catch (err) {
              console.error('Error navigating back:', err);
              navigation.navigate('Main');
            }
          }
        }]
      );
    }, 1000);
  };


  // Loading overlay
  const renderLoading = () => {
    if (!isLoading) return null;
    
    return (
      <View style={styles.loadingOverlay}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>
          {currentStep === 3 ? "Publishing story..." : "Saving..."}
        </Text>
      </View>
    );
  };

  // Render different steps
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Create Your Story</Text>
            <Text style={styles.stepSubtitle}>Start with the basics</Text>

            {/* Title Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Title <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your story title"
                placeholderTextColor="#9E9E9E"
                value={title}
                onChangeText={setTitle}
                maxLength={70}
              />
              <Text style={styles.charCount}>
                {title.length}/70 characters
              </Text>
            </View>

            {/* Synopsis Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Synopsis</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Write a short summary of your story"
                placeholderTextColor="#9E9E9E"
                value={synopsis}
                onChangeText={setSynopsis}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* Cover Image */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Cover Image</Text>
              <TouchableOpacity
                style={styles.coverImageContainer}
                onPress={handleSelectCoverImage}
              >
                {coverImage ? (
                  <Image 
                    source={{ uri: coverImage }} 
                    style={styles.coverImage} 
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.coverImagePlaceholder}>
                    <MaterialIcons name="add-photo-alternate" size={32} color="#8E2DE2" />
                    <Text style={styles.coverImageText}>Add a cover image</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        );
      
      case 2:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Write Your Story</Text>
            <Text style={styles.stepSubtitle}>Express your creativity</Text>
            
            {/* Story Content */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Story Content <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={[styles.input, styles.storyInput]}
                  placeholder="Once upon a time..."
                placeholderTextColor="#9E9E9E"
                value={storyContent}
                onChangeText={setStoryContent}
                multiline
                numberOfLines={12}
                textAlignVertical="top"
              />
              <Text style={styles.helperText}>
                Write your story here. You can format it later if needed.
              </Text>
            </View>
          </View>
        );
      
      case 3:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Finalize Your Story</Text>
            <Text style={styles.stepSubtitle}>Add tags and publishing options</Text>
            
            {/* Tags/Genre Selection */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tags/Genre</Text>
              <TouchableOpacity 
                style={styles.dropdownButton}
                onPress={() => setIsTagsDropdownOpen(!isTagsDropdownOpen)}
              >
                <Text style={styles.dropdownButtonText}>
                  {selectedTags.length > 0 
                    ? `${selectedTags.length} tags selected` 
                    : 'Select tags'}
                </Text>
                <MaterialIcons 
                  name={isTagsDropdownOpen ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
                  size={24} 
                  color="#9E9E9E" 
                />
              </TouchableOpacity>
              
              {isTagsDropdownOpen && (
                <View style={styles.tagsContainer}>
                  {AVAILABLE_TAGS.map(tag => (
                    <TouchableOpacity
                      key={tag}
                      style={[
                        styles.tagItem,
                        selectedTags.includes(tag) && styles.tagItemSelected
                      ]}
                      onPress={() => toggleTag(tag)}
                    >
                      <Text 
                        style={[
                          styles.tagText,
                          selectedTags.includes(tag) && styles.tagTextSelected
                        ]}
                      >
                        {tag}
                      </Text>
                      {selectedTags.includes(tag) && (
                        <MaterialIcons name="check" size={16} color="#fff" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Visibility Options */}
            <View style={styles.settingCard}>
              <View style={styles.settingHeader}>
                <MaterialIcons name="visibility" size={24} color="#4A90E2" />
                <Text style={styles.settingTitle}>Visibility</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.dropdownButton}
                onPress={() => setIsVisibilityDropdownOpen(!isVisibilityDropdownOpen)}
              >
                <View style={styles.visibilityOption}>
                  <MaterialIcons 
                    name={
                      visibility === 'public' ? 'public' : 
                      visibility === 'followers' ? 'people' : 'lock'
                    } 
                    size={20} 
                    color="#424242" 
                  />
                  <Text style={styles.visibilityText}>
                    {visibility === 'public' ? 'Public' : 
                     visibility === 'followers' ? 'Followers Only' : 'Private'}
                  </Text>
                </View>
                <MaterialIcons 
                  name={isVisibilityDropdownOpen ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
                  size={24} 
                  color="#9E9E9E" 
                />
              </TouchableOpacity>
              
              {isVisibilityDropdownOpen && (
                <View style={styles.visibilityDropdown}>
                  {VISIBILITY_OPTIONS.map(option => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.visibilityItem,
                        visibility === option.value && styles.visibilityItemSelected
                      ]}
                      onPress={() => setStoryVisibility(option.value)}
                    >
                      <MaterialIcons name={option.icon} size={20} color={visibility === option.value ? "#fff" : "#424242"} />
                      <Text 
                        style={[
                          styles.visibilityItemText,
                          visibility === option.value && styles.visibilityItemTextSelected
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* NSFW Flag */}
            <View style={styles.settingCard}>
              <View style={styles.settingHeader}>
                <MaterialIcons name="warning" size={24} color="#FF9800" />
                <Text style={styles.settingTitle}>Mature Content</Text>
              </View>
              <View style={styles.switchContainer}>
                <Text style={styles.settingDescription}>
                  This story contains mature content (NSFW)
                </Text>
                <Switch
                  value={isNSFW}
                  onValueChange={setIsNSFW}
                  trackColor={{ false: '#E0E0E0', true: '#8E2DE2' }}
                  thumbColor={isNSFW ? '#4A00E0' : '#f4f3f4'}
                />
              </View>
              {isNSFW && (
                <Text style={styles.warningText}>
                  NSFW content will be age-restricted and not shown in general feeds.
                </Text>
              )}
            </View>
            
            {/* Monetization Options */}
            <View style={styles.settingCard}>
              <View style={styles.settingHeader}>
                <MaterialIcons name="attach-money" size={24} color="#4CAF50" />
                <Text style={styles.settingTitle}>Monetization</Text>
              </View>
              <View style={styles.switchContainer}>
                <Text style={styles.settingDescription}>
                  Make this story paid content
                </Text>
                <Switch
                  value={isPaid}
                  onValueChange={setIsPaid}
                  trackColor={{ false: '#E0E0E0', true: '#8E2DE2' }}
                  thumbColor={isPaid ? '#4A00E0' : '#f4f3f4'}
                />
              </View>
              
              {isPaid && (
                <View style={styles.priceInputContainer}>
                  <View style={styles.currencyContainer}>
                    <MaterialIcons name="monetization-on" size={24} color="#FFD700" />
                  </View>
                  <TextInput
                    style={styles.priceInput}
                    placeholder="Price in coins"
                    placeholderTextColor="#9E9E9E"
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="numeric"
                  />
                </View>
              )}
            </View>
            
            {/* Publish Buttons */}
            <View style={styles.actionButtonsContainer}>
                <TouchableOpacity 
                  style={styles.draftButton}
                  onPress={() => handleSubmit(true)}
                  disabled={isLoading}
                >
                      <MaterialIcons name="save" size={20} color="#fff" />
                      <Text style={styles.buttonText}>Save Draft</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.publishButton}
                  onPress={() => handleSubmit(false)}
                disabled={isLoading || !title || !storyContent}
                >
                      <MaterialIcons name="publish" size={20} color="#fff" />
                      <Text style={styles.buttonText}>Publish</Text>
                </TouchableOpacity>
            </View>
          </View>
        );
      
      default:
        return null;
    }
  };

  return (
    <>
      <StatusBar backgroundColor="#8E2DE2" barStyle="light-content" translucent />
      <View style={styles.statusBarPlaceholder} />
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <LinearGradient
          colors={['#8E2DE2', '#4A00E0']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={styles.header}
        >
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={handleGoBack}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Story</Text>
          <View style={styles.headerRight} />
        </LinearGradient>

        {/* Progress indicator */}
        <View style={styles.progressContainer}>
          {Array.from({ length: totalSteps }).map((_, index) => (
            <View key={index} style={styles.progressStepContainer}>
              <View 
                style={[
                  styles.progressDot,
                  currentStep === index + 1 ? styles.activeDot : {}
                ]}
              />
              {index < totalSteps - 1 && (
                <View 
                  style={[
                    styles.progressLine,
                    currentStep > index + 1 ? styles.activeProgressLine : {}
                  ]} 
                />
              )}
            </View>
          ))}
        </View>

        <ScrollView 
          style={styles.formContainer} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.formContentContainer}
        >
          {renderStep()}
        </ScrollView>

        {/* Navigation buttons */}
        <View style={styles.navigationContainer}>
          {currentStep > 1 ? (
            <TouchableOpacity 
              style={styles.navButton} 
              onPress={() => setCurrentStep(currentStep - 1)}
            >
              <MaterialIcons name="arrow-back" size={24} color="#8E2DE2" />
              <Text style={styles.navButtonText}>Back</Text>
            </TouchableOpacity>
          ) : (
            <View style={{width: 100}} />
          )}
          
          {currentStep < totalSteps && (
            <LinearGradient
              colors={['#8E2DE2', '#4A00E0']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.nextButtonGradient}
            >
            <TouchableOpacity 
                style={styles.nextButton} 
              onPress={() => {
                if (currentStep === 1 && !title) {
                    Alert.alert('Missing Title', 'Please add a title before continuing.');
                  return;
                }
                  setCurrentStep(currentStep + 1);
                }}
              >
                <Text style={styles.nextButtonText}>Continue</Text>
              <MaterialIcons name="arrow-forward" size={24} color="white" />
            </TouchableOpacity>
            </LinearGradient>
          )}
        </View>
        
        {renderLoading()}
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  statusBarPlaceholder: {
    height: 30,
    backgroundColor: '#8E2DE2',
  },
  safeAreaTop: {
    flex: 0,
    backgroundColor: '#8E2DE2',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    height: 56,
    zIndex: 10,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerRight: {
    width: 40,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#EAEAEA',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  progressStepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: '#F0F0F0',
  },
  activeDot: {
    backgroundColor: '#8E2DE2',
    borderColor: 'rgba(142, 45, 226, 0.2)',
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  progressLine: {
    height: 2,
    width: 30,
    backgroundColor: '#E0E0E0',
  },
  activeProgressLine: {
    backgroundColor: '#8E2DE2',
  },
  formContainer: {
    flex: 1,
  },
  formContentContainer: {
    padding: 24,
    paddingBottom: 100,
  },
  stepContainer: {
    width: '100%',
  },
  stepTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#757575',
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 28,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  required: {
    color: '#8E2DE2',
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#212121',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  storyInput: {
    minHeight: 300,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 8,
    textAlign: 'right',
  },
  helperText: {
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 8,
  },
  coverImageContainer: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  coverImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  coverImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverImageText: {
    marginTop: 8,
    fontSize: 16,
    color: '#757575',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#212121',
  },
  tagsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flexDirection: 'row',
    flexWrap: 'wrap',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    margin: 4,
  },
  tagItemSelected: {
    backgroundColor: '#8E2DE2',
  },
  tagText: {
    fontSize: 14,
    color: '#424242',
    marginRight: 4,
  },
  tagTextSelected: {
    color: '#fff',
  },
  settingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  settingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#424242',
    marginLeft: 12,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingDescription: {
    fontSize: 14,
    color: '#757575',
    flex: 1,
    marginRight: 8,
  },
  warningText: {
    fontSize: 12,
    color: '#FF9800',
    marginTop: 8,
    fontStyle: 'italic',
  },
  visibilityOption: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  visibilityText: {
    fontSize: 16,
    color: '#212121',
    marginLeft: 8,
  },
  visibilityDropdown: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  visibilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  visibilityItemSelected: {
    backgroundColor: '#8E2DE2',
  },
  visibilityItemText: {
    fontSize: 14,
    color: '#424242',
    marginLeft: 8,
  },
  visibilityItemTextSelected: {
    color: '#fff',
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  currencyContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  priceInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginLeft: 8,
    fontSize: 16,
    color: '#212121',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
  },
  draftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#757575',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginRight: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  publishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8E2DE2',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginLeft: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#EAEAEA',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  navButtonText: {
    fontSize: 16,
    color: '#8E2DE2',
    marginLeft: 4,
    fontWeight: '500',
  },
  nextButtonGradient: {
    borderRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginRight: 8,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 12,
    fontWeight: '500',
  }
});

export default StoryCreatorScreen;