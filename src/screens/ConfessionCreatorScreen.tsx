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
  Modal,
  ActivityIndicator,
  BackHandler,
  StatusBar,
  Image
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

type ConfessionCreatorScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ConfessionCreatorScreen'
>;

interface ConfessionCreatorScreenProps {
  navigation: ConfessionCreatorScreenNavigationProp;
}

// Available categories for confessions
const AVAILABLE_CATEGORIES = [
  '18+', 'Relationship', 'Crime', 'Regret', 'Revenge', 'Dark Secrets',
  'Family', 'Work', 'School', 'Friendship', 'Money', 'Health'
];

// Anonymity level options
const ANONYMITY_LEVELS = [
  { label: 'Public', value: 'public', icon: 'public', description: 'Share with your identity visible to everyone' },
  { label: 'Friends Only', value: 'friends', icon: 'people', description: 'Only your friends can see your identity' },
  { label: 'Completely Anonymous', value: 'anonymous', icon: 'person-outline', description: 'No one will know your identity' }
];

// Tone options
const TONE_OPTIONS = [
  { emoji: '🔥', label: 'Hot', value: 'hot', color: '#FF5722' },
  { emoji: '🧊', label: 'Cold', value: 'cold', color: '#2196F3' },
  { emoji: '😭', label: 'Sad', value: 'sad', color: '#9C27B0' },
  { emoji: '😡', label: 'Angry', value: 'angry', color: '#F44336' },
  { emoji: '🤢', label: 'Disturbing', value: 'disturbing', color: '#4CAF50' },
  { emoji: '☠️', label: 'Toxic', value: 'toxic', color: '#795548' },
  { emoji: '😱', label: 'Shocking', value: 'shocking', color: '#FF9800' },
  { emoji: '🤫', label: 'Secret', value: 'secret', color: '#607D8B' }
];

// Timed confession options
const AUTO_DELETE_OPTIONS = [
  { label: '30 Minutes', value: '30m', icon: 'timer' },
  { label: '24 Hours', value: '24h', icon: 'schedule' },
  { label: '3 Days', value: '3d', icon: 'calendar-today' },
  { label: '7 Days', value: '7d', icon: 'date-range' }
];

const ConfessionCreatorScreen: React.FC<ConfessionCreatorScreenProps> = ({ navigation }) => {
  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [confessionText, setConfessionText] = useState('');
  const [selectedTone, setSelectedTone] = useState<string>('hot');
  const [anonymityLevel, setAnonymityLevel] = useState('anonymous');
  const [isNSFW, setIsNSFW] = useState(false);
  const [autoDeleteOption, setAutoDeleteOption] = useState<string>('24h');
  const [image, _setImage] = useState<string | null>(null);

  // UI state
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isAnonymityModalOpen, setIsAnonymityModalOpen] = useState(false);
  const [isAutoDeleteModalOpen, setIsAutoDeleteModalOpen] = useState(false);
  const [isToneModalOpen, setIsToneModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Handle back button with useCallback
  const handleGoBack = useCallback(() => {
    // Use CommonActions to navigate back to avoid issues
            try {
      navigation.goBack();
            } catch (err) {
              console.error('Error navigating back:', err);
      // Fallback navigation
      navigation.navigate('Main');
            }
  }, [navigation]);

  // Handle back button press
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      handleGoBack();
      return true;
    });
    
    return () => backHandler.remove();
  }, [handleGoBack]);

  // Handle category selection
  const selectCategory = (selectedCategory: string) => {
    setCategory(selectedCategory);
    setIsCategoryDropdownOpen(false);
  };

  // Handle anonymity level selection
  const selectAnonymityLevel = (level: string) => {
    setAnonymityLevel(level);
    setIsAnonymityModalOpen(false);
  };

  // Handle auto-delete option selection
  const selectAutoDeleteOption = (option: string) => {
    setAutoDeleteOption(option);
    setIsAutoDeleteModalOpen(false);
  };

  // Handle tone selection
  const selectTone = (tone: string) => {
    setSelectedTone(tone);
    setIsToneModalOpen(false);
  };

  // Handle form submission
  const handleSubmit = (isDraft: boolean) => {
    // Validate required fields
    if (!title) {
      Alert.alert('Missing Information', 'Please enter a title for your confession.');
      return;
    }
    
    if (!confessionText) {
      Alert.alert('Missing Content', 'Please write your confession.');
      return;
    }
    
    if (!category) {
      Alert.alert('Missing Category', 'Please select a category for your confession.');
      return;
    }
    
    // Show loading indicator
    setIsLoading(true);
    
    // Prepare data for submission
    const confessionData = {
      title,
      category,
      confessionText,
      tone: selectedTone,
      anonymityLevel,
      isDraft,
      isNSFW,
      autoDeleteOption
    };
    
    // For demo purposes, just log the data and show success message
    console.log('Confession data to submit:', confessionData);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert(
        isDraft ? 'Draft Saved' : 'Confession Shared',
        isDraft 
          ? 'Your confession has been saved as a draft.' 
          : 'Your confession has been shared successfully!',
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

  // Render categories dropdown
  const renderCategoriesDropdown = () => {
    return (
      <Modal
        visible={isCategoryDropdownOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsCategoryDropdownOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsCategoryDropdownOpen(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <ScrollView style={styles.modalScrollView}>
              {AVAILABLE_CATEGORIES.map((categoryItem) => (
                <TouchableOpacity
                  key={categoryItem}
                  style={[
                    styles.categoryItem,
                    category === categoryItem && styles.selectedCategoryItem
                  ]}
                  onPress={() => selectCategory(categoryItem)}
                >
                  <Text 
                    style={[
                      styles.categoryItemText,
                      category === categoryItem && styles.selectedCategoryItemText
                    ]}
                  >
                    {categoryItem}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  };

  // Render anonymity level modal
  const renderAnonymityModal = () => {
    return (
      <Modal
        visible={isAnonymityModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsAnonymityModalOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsAnonymityModalOpen(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Anonymity Level</Text>
            <ScrollView style={styles.modalScrollView}>
              {ANONYMITY_LEVELS.map((level) => (
                <TouchableOpacity
                  key={level.value}
                  style={[
                    styles.anonymityItem,
                    anonymityLevel === level.value && styles.selectedAnonymityItem
                  ]}
                  onPress={() => selectAnonymityLevel(level.value)}
                >
                  <MaterialIcons name={level.icon} size={24} color={anonymityLevel === level.value ? '#8E2DE2' : '#777'} />
                  <View style={styles.anonymityTextContainer}>
                    <Text 
                      style={[
                        styles.anonymityItemText,
                        anonymityLevel === level.value && styles.selectedAnonymityItemText
                      ]}
                    >
                      {level.label}
                    </Text>
                    <Text style={styles.anonymityDescription}>{level.description}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  };

  // Render auto-delete options modal
  const renderAutoDeleteModal = () => {
    return (
      <Modal
        visible={isAutoDeleteModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsAutoDeleteModalOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsAutoDeleteModalOpen(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Auto-Delete Options</Text>
            <ScrollView style={styles.modalScrollView}>
              {AUTO_DELETE_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.anonymityItem,
                    autoDeleteOption === option.value && styles.selectedAnonymityItem
                  ]}
                  onPress={() => selectAutoDeleteOption(option.value)}
                >
                  <MaterialIcons name={option.icon} size={24} color={autoDeleteOption === option.value ? '#8E2DE2' : '#777'} />
                  <View style={styles.anonymityTextContainer}>
                    <Text 
                      style={[
                        styles.anonymityItemText,
                        autoDeleteOption === option.value && styles.selectedAnonymityItemText
                      ]}
                    >
                      {option.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  };

  // Render tone options modal
  const renderToneModal = () => {
    return (
      <Modal
        visible={isToneModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsToneModalOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsToneModalOpen(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Tone</Text>
            <ScrollView style={styles.modalScrollView}>
              {TONE_OPTIONS.map((tone) => (
                <TouchableOpacity
                  key={tone.value}
                  style={[
                    styles.anonymityItem,
                    selectedTone === tone.value && styles.selectedAnonymityItem
                  ]}
                  onPress={() => selectTone(tone.value)}
                >
                  <Text style={styles.toneEmoji}>{tone.emoji}</Text>
                  <View style={styles.anonymityTextContainer}>
                    <Text 
                      style={[
                        styles.anonymityItemText,
                        selectedTone === tone.value && styles.selectedAnonymityItemText,
                        { color: selectedTone === tone.value ? tone.color : '#ccc' }
                      ]}
                    >
                      {tone.label}
                    </Text>
                  </View>
            </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
            </TouchableOpacity>
      </Modal>
    );
  };

  // Loading overlay
  const renderLoading = () => {
    if (!isLoading) return null;
    
    return (
      <View style={styles.loadingOverlay}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>Submitting confession...</Text>
          </View>
    );
  };

  return (
    <>
      <StatusBar backgroundColor="#1E1E1E" barStyle="light-content" translucent />
      <View style={styles.statusBarPlaceholder} />
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
      <TouchableOpacity 
        style={styles.backButton} 
            onPress={() => {
              try {
                navigation.goBack();
              } catch (e) {
                console.error('Navigation error:', e);
                navigation.navigate('Main');
              }
            }}
            activeOpacity={0.7}
      >
        <MaterialIcons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Create Confession</Text>
      <TouchableOpacity 
            style={styles.helpButton}
            onPress={() => Alert.alert('Confession Posts', 'Share your thoughts without revealing your identity. Your post will be completely anonymous.')}
      >
            <MaterialIcons name="help-outline" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
        
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Title Input */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Confession Title</Text>
          <TextInput
              style={styles.titleInput}
            placeholder="Enter a title for your confession"
            placeholderTextColor="#777"
            value={title}
            onChangeText={setTitle}
            />
        </View>

        {/* Category Selection */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Category/Zone</Text>
          <TouchableOpacity
            style={styles.categorySelector}
            onPress={() => setIsCategoryDropdownOpen(true)}
          >
            <Text style={category ? styles.selectedCategoryText : styles.placeholderText}>
              {category || 'Select a category'}
            </Text>
            <MaterialIcons name="arrow-drop-down" size={24} color="#fff" />
          </TouchableOpacity>
          {renderCategoriesDropdown()}
        </View>

          {/* Confession Text */}
        <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Confession Text</Text>
            <TextInput
              style={styles.confessionInput}
              placeholder="Write your confession here..."
              placeholderTextColor="#777"
              value={confessionText}
              onChangeText={setConfessionText}
              multiline
              numberOfLines={8}
              textAlignVertical="top"
            />
          </View>

          {/* Image Placeholder */}
          <View style={styles.formSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Add Image (Optional)</Text>
                <TouchableOpacity 
                onPress={() => Alert.alert('Image Tips', 'Adding a relevant image can increase engagement with your confession post.')}
                style={styles.infoButton}
                >
                <MaterialIcons name="info-outline" size={18} color="rgba(255,255,255,0.6)" />
                </TouchableOpacity>
            </View>
                <TouchableOpacity 
              style={styles.imagePickerContainer}
              activeOpacity={0.8}
              onPress={() => Alert.alert('Coming Soon', 'Image upload functionality will be available soon.')}
            >
              {image ? (
                <Image source={{ uri: image }} style={styles.selectedImage} />
          ) : (
                <View style={styles.imagePlaceholder}>
                  <LinearGradient
                    colors={['#333333', '#222222']}
                    style={styles.gradientBackground}
            >
                    <MaterialIcons name="add-photo-alternate" size={40} color="rgba(255,255,255,0.7)" />
                    <Text style={styles.imagePlaceholderText}>Tap to add an image</Text>
                    <Text style={styles.imagePlaceholderSubtext}>Enhance your confession with a visual</Text>
                  </LinearGradient>
                </View>
              )}
            </TouchableOpacity>
        </View>

          {/* NSFW Filter */}
        <View style={styles.formSection}>
          <View style={styles.nsfwContainer}>
            <View style={styles.nsfwTextContainer}>
              <Text style={styles.nsfwTitle}>NSFW Content</Text>
              <Text style={styles.nsfwDescription}>Mark this confession as Not Safe For Work</Text>
            </View>
            <Switch
              trackColor={{ false: '#3e3e3e', true: '#E53935' }}
              thumbColor={isNSFW ? '#fff' : '#f4f3f4'}
              ios_backgroundColor="#3e3e3e"
              onValueChange={() => setIsNSFW(!isNSFW)}
              value={isNSFW}
            />
          </View>
        </View>

          {/* Timed Confession */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Auto-Delete Timer</Text>
          <TouchableOpacity
            style={styles.categorySelector}
            onPress={() => setIsAutoDeleteModalOpen(true)}
          >
            <View style={styles.autoDeleteSelector}>
              <MaterialIcons 
                name={AUTO_DELETE_OPTIONS.find(option => option.value === autoDeleteOption)?.icon || 'schedule'} 
                size={24} 
                color="#fff" 
              />
              <Text style={styles.selectedCategoryText}>
                  {AUTO_DELETE_OPTIONS.find(option => option.value === autoDeleteOption)?.label || '24 Hours'}
              </Text>
            </View>
            <MaterialIcons name="arrow-drop-down" size={24} color="#fff" />
          </TouchableOpacity>
          {renderAutoDeleteModal()}
        </View>

        {/* Tone Picker */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Tone</Text>
            <TouchableOpacity
              style={styles.categorySelector}
              onPress={() => setIsToneModalOpen(true)}
            >
              <View style={styles.autoDeleteSelector}>
                <Text style={[styles.toneEmoji, { marginRight: 10 }]}>
                  {TONE_OPTIONS.find(tone => tone.value === selectedTone)?.emoji}
                </Text>
                <Text style={[
                  styles.selectedCategoryText,
                  { color: TONE_OPTIONS.find(tone => tone.value === selectedTone)?.color || '#fff' }
                ]}>
                  {TONE_OPTIONS.find(tone => tone.value === selectedTone)?.label || 'Hot'}
                </Text>
              </View>
              <MaterialIcons name="arrow-drop-down" size={24} color="#fff" />
            </TouchableOpacity>
            {renderToneModal()}
        </View>

        {/* Anonymity Level */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Anonymity Level</Text>
          <TouchableOpacity
            style={styles.anonymitySelector}
            onPress={() => setIsAnonymityModalOpen(true)}
          >
              <MaterialIcons 
                name={ANONYMITY_LEVELS.find(level => level.value === anonymityLevel)?.icon || 'person-outline'} 
              size={24} 
              color="#fff" 
              style={styles.anonymityIcon}
            />
            <Text style={styles.selectedAnonymityText}>
              {ANONYMITY_LEVELS.find(level => level.value === anonymityLevel)?.label || 'Select anonymity level'}
            </Text>
            <MaterialIcons name="arrow-drop-down" size={24} color="#fff" />
          </TouchableOpacity>
          {renderAnonymityModal()}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.draftButton, isLoading && styles.disabledButton]}
            onPress={() => handleSubmit(true)}
            disabled={isLoading}
          >
            <Text style={styles.draftButtonText}>Save as Draft</Text>
          </TouchableOpacity>
          <TouchableOpacity
              style={[styles.shareButton, ((!title || !confessionText || !category) ? styles.disabledButton : null), isLoading && styles.disabledButton]}
            onPress={() => handleSubmit(false)}
              disabled={(!title || !confessionText || !category) || isLoading}
          >
              <Text style={styles.shareButtonText}>Share Confession</Text>
          </TouchableOpacity>
        </View>
          
          {/* Bottom padding */}
          <View style={{ height: 40 }} />
      </ScrollView>
      
        {renderLoading()}
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  statusBarPlaceholder: {
    height: 30,
    backgroundColor: '#1E1E1E',
  },
  safeAreaTop: {
    flex: 0,
    backgroundColor: '#1E1E1E',
  },
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#121212',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoButton: {
    padding: 4,
  },
  imagePickerContainer: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  gradientBackground: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    color: 'rgba(255,255,255,0.7)',
    marginTop: 8,
    fontSize: 14,
    fontWeight: 'bold',
  },
  imagePlaceholderSubtext: {
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
    fontSize: 12,
  },
  selectedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  formSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  titleInput: {
    backgroundColor: '#202020',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  categorySelector: {
    backgroundColor: '#202020',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedCategoryText: {
    color: '#fff',
    fontSize: 16,
  },
  placeholderText: {
    color: '#777',
    fontSize: 16,
  },
  confessionInput: {
    backgroundColor: '#202020',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    minHeight: 160,
  },
  nsfwContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#202020',
    borderRadius: 8,
    padding: 12,
  },
  nsfwTextContainer: {
    flex: 1,
  },
  nsfwTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  nsfwDescription: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  autoDeleteSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tonePickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 16,
  },
  toneOption: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#202020',
    borderWidth: 2,
    borderColor: 'transparent',
    width: '18%',
  },
  selectedToneOption: {
    backgroundColor: '#2A2A2A',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  toneEmoji: {
    fontSize: 22,
    marginBottom: 4,
  },
  toneLabel: {
    color: '#ccc',
    fontSize: 12,
    textAlign: 'center',
  },
  selectedToneLabel: {
    fontWeight: 'bold',
  },
  anonymitySelector: {
    backgroundColor: '#202020',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  anonymityIcon: {
    marginRight: 8,
  },
  selectedAnonymityText: {
    color: '#fff',
    fontSize: 16,
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 16,
  },
  draftButton: {
    flex: 1,
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  draftButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  shareButton: {
    flex: 2,
    backgroundColor: '#8E2DE2',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  shareButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
  },
  modalScrollView: {
    maxHeight: 400,
  },
  categoryItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  selectedCategoryItem: {
    backgroundColor: 'rgba(142, 45, 226, 0.1)',
  },
  categoryItemText: {
    color: '#fff',
    fontSize: 16,
  },
  selectedCategoryItemText: {
    color: '#8E2DE2',
    fontWeight: '600',
  },
  anonymityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  selectedAnonymityItem: {
    backgroundColor: 'rgba(142, 45, 226, 0.1)',
  },
  anonymityTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  anonymityItemText: {
    color: '#fff',
    fontSize: 16,
  },
  selectedAnonymityItemText: {
    color: '#8E2DE2',
    fontWeight: '600',
  },
  anonymityDescription: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 12,
  }
});

export default ConfessionCreatorScreen; 