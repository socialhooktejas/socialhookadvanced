import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Platform,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';

type ComicCreatorScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ComicCreatorScreen'
>;

interface ComicCreatorScreenProps {
  navigation: ComicCreatorScreenNavigationProp;
}

// Available genres/tags for comics
const AVAILABLE_TAGS = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 
  'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Superhero', 
  'Thriller', 'Historical', 'Supernatural', 'Western'
];

const ComicCreatorScreen: React.FC<ComicCreatorScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    size: number;
    uri: string;
    type: string;
  } | null>(null);
  const [coverImage, setCoverImage] = useState<{
    name: string;
    size: number;
    uri: string;
    type: string;
  } | null>(null);
  const [isNSFW, setIsNSFW] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [price, setPrice] = useState('');
  const [isTagsDropdownOpen, setIsTagsDropdownOpen] = useState(false);
  const [_isDraft, setIsDraft] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  // Handle file upload
  const handleFileUpload = async () => {
    // Show a mock alert instead of using document picker
    Alert.alert(
      'Select File',
      'This would open a file picker in a real app.',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Mock PDF Selection',
          onPress: () => {
            // Simulate a successful file selection
            setUploadedFile({
              name: 'sample-comic.pdf',
              size: 2500000, // 2.5MB
              uri: 'file:///mock/path/sample-comic.pdf',
              type: 'application/pdf',
            });
          }
        }
      ]
    );
  };

  // Handle cover image upload
  const handleCoverImageUpload = async () => {
    // Show a mock alert instead of using document picker
    Alert.alert(
      'Select Cover Image',
      'This would open an image picker in a real app.',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Mock Image Selection',
          onPress: () => {
            // Simulate a successful image selection
            setCoverImage({
              name: 'cover-image.jpg',
              size: 1200000, // 1.2MB
              uri: 'file:///mock/path/cover-image.jpg',
              type: 'image/jpeg',
            });
          }
        }
      ]
    );
  };

  // Handle tag selection
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // Handle form submission
  const handleSubmit = (publishAsDraft: boolean) => {
    setIsDraft(publishAsDraft);
    
    // Validate required fields
    if (!title) {
      Alert.alert('Missing Information', 'Please enter a title for your comic.');
      return;
    }
    
    // Upload file is no longer mandatory
    
    if (isPaid && (!price || isNaN(Number(price)) || Number(price) <= 0)) {
      Alert.alert('Invalid Price', 'Please enter a valid price for your comic.');
      return;
    }
    
    // Prepare data for submission
    const comicData = {
      title,
      description,
      tags: selectedTags,
      file: uploadedFile,
      coverImage,
      isNSFW,
      isPaid,
      price: isPaid ? Number(price) : 0,
      isDraft: publishAsDraft,
    };
    
    // For demo purposes, just log the data and show success message
    console.log('Comic data to submit:', comicData);
    
    Alert.alert(
      publishAsDraft ? 'Draft Saved' : 'Comic Published',
      publishAsDraft 
        ? 'Your comic has been saved as a draft.' 
        : 'Your comic has been published successfully!',
      [{ 
        text: 'OK', 
        onPress: () => navigation.goBack() 
      }]
    );
  };

  // Preview comic function
  const handlePreview = () => {
    if (!title) {
      Alert.alert('Cannot Preview', 'Please add a title for your comic first.');
      return;
    }
    
    // In a real app, this would navigate to a preview screen
    Alert.alert('Preview', 'This would show a preview of your comic.');
  };

  // Navigation between steps
  const nextStep = () => {
    if (currentStep === 1 && !title) {
      Alert.alert('Missing Title', 'Please enter a title for your comic before continuing.');
      return;
    }
    
    // Upload file is no longer a blocker for step 2
    
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Render progress dots
  const renderProgressDots = () => {
    return (
      <View style={styles.progressContainer}>
        {Array.from({ length: totalSteps }).map((_, index) => (
          <View 
            key={index} 
            style={[
              styles.progressDot,
              currentStep === index + 1 ? styles.activeDot : {}
            ]}
          />
        ))}
      </View>
    );
  };

  // Render different steps
  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Let's start with the basics</Text>
            <Text style={styles.stepSubtitle}>Tell us about your comic</Text>
            
            {/* Title Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Title <Text style={styles.required}>*</Text></Text>
              <TextInput
                style={styles.input}
                placeholder="Enter an eye-catching title"
                placeholderTextColor="#9E9E9E"
                value={title}
                onChangeText={setTitle}
                maxLength={100}
              />
            </View>

            {/* Cover Image Upload */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Cover Image</Text>
              <TouchableOpacity 
                style={styles.uploadButton}
                onPress={handleCoverImageUpload}
              >
                {coverImage ? (
                  <View style={styles.fileInfoContainer}>
                    <LinearGradient
                      colors={['#8E2DE2', '#4A00E0']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.fileIconContainer}
                    >
                      <MaterialCommunityIcons name="image" size={24} color="#fff" />
                    </LinearGradient>
                    <View style={styles.fileDetails}>
                      <Text style={styles.fileName} numberOfLines={1}>{coverImage.name}</Text>
                      <Text style={styles.fileSize}>
                        {(coverImage.size / (1024 * 1024)).toFixed(2)} MB
                      </Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.removeFileButton}
                      onPress={() => setCoverImage(null)}
                    >
                      <MaterialIcons name="close" size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.uploadPlaceholder}>
                    <View style={styles.uploadIconContainer}>
                      <MaterialIcons name="add-photo-alternate" size={32} color="#8E2DE2" />
                    </View>
                    <Text style={styles.uploadText}>Add a cover image</Text>
                    <Text style={styles.uploadSubtext}>Supported formats: JPG, PNG</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Description Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe your comic (supports markdown)"
                placeholderTextColor="#9E9E9E"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>
        );
      
      case 2:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Upload your masterpiece</Text>
            <Text style={styles.stepSubtitle}>Share your comic with the world</Text>
            
            {/* Upload Pages - Now non-mandatory */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Upload Pages</Text>
              <TouchableOpacity 
                style={styles.uploadButton}
                onPress={handleFileUpload}
              >
                {uploadedFile ? (
                  <View style={styles.fileInfoContainer}>
                    <LinearGradient
                      colors={['#8E2DE2', '#4A00E0']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.fileIconContainer}
                    >
                      <MaterialCommunityIcons name="file-pdf-box" size={24} color="#fff" />
                    </LinearGradient>
                    <View style={styles.fileDetails}>
                      <Text style={styles.fileName} numberOfLines={1}>{uploadedFile.name}</Text>
                      <Text style={styles.fileSize}>
                        {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.removeFileButton}
                      onPress={() => setUploadedFile(null)}
                    >
                      <MaterialIcons name="close" size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.uploadPlaceholder}>
                    <View style={styles.uploadIconContainer}>
                      <MaterialIcons name="cloud-upload" size={32} color="#8E2DE2" />
                    </View>
                    <Text style={styles.uploadText}>Tap to upload PDF or Image Files</Text>
                    <Text style={styles.uploadSubtext}>Supported formats: PDF, JPG, PNG</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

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
          </View>
        );
      
      case 3:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Almost there!</Text>
            <Text style={styles.stepSubtitle}>Configure publishing options</Text>
            
            {/* NSFW Flag */}
            <View style={styles.settingCard}>
              <View style={styles.settingHeader}>
                <MaterialIcons name="warning" size={24} color="#FF9800" />
                <Text style={styles.settingTitle}>Mature Content</Text>
              </View>
              <View style={styles.switchContainer}>
                <Text style={styles.settingDescription}>
                  This comic contains mature content (NSFW)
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
                  Make this comic paid content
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
            
            {/* Preview & Publish Buttons */}
            <View style={styles.actionButtonsContainer}>
              <TouchableOpacity 
                style={styles.previewButton}
                onPress={handlePreview}
              >
                <MaterialIcons name="visibility" size={20} color="#fff" />
                <Text style={styles.buttonText}>Preview</Text>
              </TouchableOpacity>

              <View style={styles.publishButtonsContainer}>
                <TouchableOpacity 
                  style={styles.draftButton}
                  onPress={() => handleSubmit(true)}
                >
                  <MaterialIcons name="save" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Save Draft</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.publishButton}
                  onPress={() => handleSubmit(false)}
                >
                  <MaterialIcons name="publish" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Publish</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        );
      
      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <LinearGradient
          colors={['#8E2DE2', '#4A00E0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Comic</Text>
          <View style={styles.headerRight} />
        </LinearGradient>

        {/* Progress indicator */}
        {renderProgressDots()}

        <ScrollView 
          style={styles.formContainer} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.formContentContainer}
        >
          {renderStep()}
        </ScrollView>

        {/* Navigation buttons */}
        <View style={styles.navigationContainer}>
          {currentStep > 1 && (
            <TouchableOpacity 
              style={styles.navButton} 
              onPress={prevStep}
            >
              <MaterialIcons name="arrow-back" size={24} color="#8E2DE2" />
              <Text style={styles.navButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          
          {currentStep < totalSteps ? (
            <TouchableOpacity 
              style={[styles.navButton, styles.navButtonNext]} 
              onPress={nextStep}
            >
              <Text style={styles.navButtonTextNext}>Next</Text>
              <MaterialIcons name="arrow-forward" size={24} color="#fff" />
            </TouchableOpacity>
          ) : (
            <View style={{ width: 100 }} />
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  backButton: {
    padding: 6,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitle: {
    fontSize: 18,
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
    borderBottomColor: '#F0F0F0',
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 6,
  },
  activeDot: {
    backgroundColor: '#8E2DE2',
    width: 12,
    height: 12,
    borderRadius: 6,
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#757575',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  required: {
    color: '#FF5252',
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    color: '#212121',
    fontSize: 16,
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
  },
  dropdownButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  dropdownButtonText: {
    color: '#212121',
    fontSize: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  tagItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    margin: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tagItemSelected: {
    backgroundColor: '#8E2DE2',
  },
  tagText: {
    color: '#616161',
    fontSize: 14,
    fontWeight: '500',
  },
  tagTextSelected: {
    color: '#fff',
    marginRight: 4,
  },
  uploadButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E0E0E0',
  },
  uploadIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(142, 45, 226, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  uploadText: {
    color: '#212121',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  uploadSubtext: {
    color: '#9E9E9E',
    fontSize: 14,
  },
  fileInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  fileIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileDetails: {
    flex: 1,
    marginLeft: 16,
  },
  fileName: {
    color: '#212121',
    fontSize: 16,
    fontWeight: '500',
  },
  fileSize: {
    color: '#757575',
    fontSize: 14,
    marginTop: 4,
  },
  removeFileButton: {
    backgroundColor: '#FF5252',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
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
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 12,
  },
  settingDescription: {
    fontSize: 16,
    color: '#424242',
    flex: 1,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  warningText: {
    color: '#FF9800',
    fontSize: 14,
    marginTop: 12,
    fontStyle: 'italic',
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  currencyContainer: {
    padding: 16,
    backgroundColor: 'rgba(142, 45, 226, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceInput: {
    flex: 1,
    color: '#212121',
    fontSize: 16,
    padding: 16,
  },
  actionButtonsContainer: {
    marginTop: 24,
  },
  previewButton: {
    backgroundColor: '#673AB7',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  publishButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  draftButton: {
    backgroundColor: '#78909C',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    flex: 1,
    marginRight: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  publishButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    flex: 1,
    marginLeft: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8E2DE2',
  },
  navButtonNext: {
    backgroundColor: '#8E2DE2',
    borderColor: '#8E2DE2',
  },
  navButtonText: {
    color: '#8E2DE2',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  navButtonTextNext: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
});

export default ComicCreatorScreen; 