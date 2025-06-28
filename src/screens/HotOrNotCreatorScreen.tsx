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
  Image,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';

// Navigation prop type
type HotOrNotCreatorScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'HotOrNotCreatorScreen'
>;

// Props interface
interface HotOrNotCreatorScreenProps {
  navigation: HotOrNotCreatorScreenNavigationProp;
}

// Category tags available for selection
const CATEGORY_TAGS = [
  'Fashion', 'Face Battle', 'Humor', 'Fitness', 'Food',
  'Technology', 'Art', 'Pets', 'Travel', 'Sports', 'Music'
];

// Voting type options
const VOTING_TYPES = [
  { id: 'hotOrNot', label: '🔥 Hot / ❌ Not' },
  { id: 'yesOrNo', label: '✅ Yes / ❌ No' },
  { id: 'aOrB', label: '❤️ A / 💔 B' }
];

// Time limit options
const TIME_LIMITS = [
  { id: 'none', label: 'No time limit' },
  { id: '1hr', label: '1 hour' },
  { id: '1day', label: '1 day' },
  { id: '3days', label: '3 days' }
];

const HotOrNotCreatorScreen: React.FC<HotOrNotCreatorScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  
  // Media state
  const [mediaA, setMediaA] = useState<string | null>(null);
  const [mediaB, setMediaB] = useState<string | null>(null);
  
  // Form fields state
  const [labelA, setLabelA] = useState('');
  const [labelB, setLabelB] = useState('');
  const [caption, setCaption] = useState('');
  const [selectedVotingType, setSelectedVotingType] = useState(VOTING_TYPES[0].id);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isNSFW, setIsNSFW] = useState(false);
  const [selectedTimeLimit, setSelectedTimeLimit] = useState('none');
  const [monetizationEnabled, setMonetizationEnabled] = useState(false);
  const [coinAmount, setCoinAmount] = useState('1');
  
  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);
  const [showVotingTypeModal, setShowVotingTypeModal] = useState(false);
  const [showTimeLimitModal, setShowTimeLimitModal] = useState(false);
  
  // Handle media selection for side A
  const handleSelectMediaA = () => {
    // Simulate media picker - would use real media picker in production
    Alert.alert(
      'Select Media for Side A',
      'Choose an image or video',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Select Image', 
          onPress: () => {
            // Mock selection
            setMediaA('https://via.placeholder.com/400x400/444/fff?text=Side+A');
          }
        },
        { 
          text: 'Take Photo', 
          onPress: () => {
            // Mock selection
            setMediaA('https://via.placeholder.com/400x400/444/fff?text=Side+A+Photo');
          }
        }
      ]
    );
  };
  
  // Handle media selection for side B
  const handleSelectMediaB = () => {
    // Simulate media picker - would use real media picker in production
    Alert.alert(
      'Select Media for Side B',
      'Choose an image or video',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Select Image', 
          onPress: () => {
            // Mock selection
            setMediaB('https://via.placeholder.com/400x400/444/fff?text=Side+B');
          }
        },
        { 
          text: 'Take Photo', 
          onPress: () => {
            // Mock selection
            setMediaB('https://via.placeholder.com/400x400/444/fff?text=Side+B+Photo');
          }
        }
      ]
    );
  };
  
  // Toggle category selection
  const toggleCategorySelection = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter(c => c !== category));
    } else {
      if (selectedCategories.length < 3) {
        setSelectedCategories([...selectedCategories, category]);
      } else {
        Alert.alert('Maximum Categories', 'You can select up to 3 categories.');
      }
    }
  };
  
  // Set voting type
  const setVotingType = (typeId: string) => {
    setSelectedVotingType(typeId);
    setShowVotingTypeModal(false);
  };
  
  // Set time limit
  const setTimeLimit = (limitId: string) => {
    setSelectedTimeLimit(limitId);
    setShowTimeLimitModal(false);
  };
  
  // Handle form submission
  const handleSubmit = (isDraft: boolean) => {
    // Validation
    if (!mediaA || !mediaB) {
      Alert.alert('Missing Media', 'Please upload media for both sides.');
      return;
    }
    
    if (!caption) {
      Alert.alert('Missing Caption', 'Please add a caption or question.');
      return;
    }
    
    if (selectedCategories.length === 0) {
      Alert.alert('Missing Category', 'Please select at least one category.');
      return;
    }
    
    // Show loading
    setIsLoading(true);
    
    // Construct data object
    const hotOrNotData = {
      mediaA,
      mediaB,
      labelA,
      labelB,
      caption,
      votingType: selectedVotingType,
      isAnonymous,
      categories: selectedCategories,
      isNSFW,
      timeLimit: selectedTimeLimit,
      monetizationEnabled,
      coinAmount: monetizationEnabled ? parseInt(coinAmount, 10) : 0,
      isDraft
    };
    
    // Simulate API call
    console.log('Submitting Hot or Not data:', hotOrNotData);
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert(
        isDraft ? 'Draft Saved' : 'Post Created',
        isDraft 
          ? 'Your post has been saved as a draft.'
          : 'Your Hot or Not post is now live!',
        [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]
      );
    }, 1500);
  };
  
  // Render category selection modal
  const renderCategoriesModal = () => (
    <Modal
      visible={showCategoriesModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowCategoriesModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Categories</Text>
            <TouchableOpacity onPress={() => setShowCategoriesModal(false)}>
              <MaterialIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.modalSubtitle}>Select up to 3 categories</Text>
          
          <FlatList
            data={CATEGORY_TAGS}
            numColumns={2}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.categoryItem,
                  selectedCategories.includes(item) && styles.categoryItemSelected
                ]}
                onPress={() => toggleCategorySelection(item)}
              >
                <Text 
                  style={[
                    styles.categoryItemText,
                    selectedCategories.includes(item) && styles.categoryItemTextSelected
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.categoriesList}
          />
          
          <TouchableOpacity 
            style={styles.modalDoneButton}
            onPress={() => setShowCategoriesModal(false)}
          >
            <Text style={styles.modalDoneButtonText}>
              Done ({selectedCategories.length}/3)
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
  
  // Render voting type modal
  const renderVotingTypeModal = () => (
    <Modal
      visible={showVotingTypeModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowVotingTypeModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Voting Type</Text>
            <TouchableOpacity onPress={() => setShowVotingTypeModal(false)}>
              <MaterialIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          {VOTING_TYPES.map(type => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.modalOption,
                selectedVotingType === type.id && styles.modalOptionSelected
              ]}
              onPress={() => setVotingType(type.id)}
            >
              <Text 
                style={[
                  styles.modalOptionText,
                  selectedVotingType === type.id && styles.modalOptionTextSelected
                ]}
              >
                {type.label}
              </Text>
              {selectedVotingType === type.id && (
                <MaterialIcons name="check" size={24} color="#FF8E53" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
  
  // Render time limit modal
  const renderTimeLimitModal = () => (
    <Modal
      visible={showTimeLimitModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowTimeLimitModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Time Limit</Text>
            <TouchableOpacity onPress={() => setShowTimeLimitModal(false)}>
              <MaterialIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          {TIME_LIMITS.map(limit => (
            <TouchableOpacity
              key={limit.id}
              style={[
                styles.modalOption,
                selectedTimeLimit === limit.id && styles.modalOptionSelected
              ]}
              onPress={() => setTimeLimit(limit.id)}
            >
              <Text 
                style={[
                  styles.modalOptionText,
                  selectedTimeLimit === limit.id && styles.modalOptionTextSelected
                ]}
              >
                {limit.label}
              </Text>
              {selectedTimeLimit === limit.id && (
                <MaterialIcons name="check" size={24} color="#FF8E53" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <LinearGradient
          colors={['#FF6B6B', '#FF8E53']}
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
          <Text style={styles.headerTitle}>Create Hot or Not</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>
        
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Media Upload */}
          <View style={styles.mediaSection}>
            <Text style={styles.sectionTitle}>Upload Media</Text>
            <Text style={styles.sectionDescription}>
              Upload 1 or 2 images/videos to compare
            </Text>
            
            <View style={styles.mediaSides}>
              {/* Side A */}
              <View style={styles.mediaSide}>
                <Text style={styles.mediaSideLabel}>Side A</Text>
                {mediaA ? (
                  <View style={styles.mediaPreviewContainer}>
                    <Image
                      source={{ uri: mediaA }}
                      style={styles.mediaPreview}
                    />
                    <TouchableOpacity 
                      style={styles.mediaRemoveButton}
                      onPress={() => setMediaA(null)}
                    >
                      <MaterialIcons name="close" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.mediaUploadButton}
                    onPress={handleSelectMediaA}
                  >
                    <MaterialIcons name="add-photo-alternate" size={30} color="#FF6B6B" />
                    <Text style={styles.mediaUploadText}>Add Media</Text>
                  </TouchableOpacity>
                )}
              </View>
              
              {/* Side B */}
              <View style={styles.mediaSide}>
                <Text style={styles.mediaSideLabel}>Side B</Text>
                {mediaB ? (
                  <View style={styles.mediaPreviewContainer}>
                    <Image
                      source={{ uri: mediaB }}
                      style={styles.mediaPreview}
                    />
                    <TouchableOpacity 
                      style={styles.mediaRemoveButton}
                      onPress={() => setMediaB(null)}
                    >
                      <MaterialIcons name="close" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.mediaUploadButton}
                    onPress={handleSelectMediaB}
                  >
                    <MaterialIcons name="add-photo-alternate" size={30} color="#FF6B6B" />
                    <Text style={styles.mediaUploadText}>Add Media</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
          
          {/* Labels */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Labels (Optional)</Text>
            <View style={styles.labelInputs}>
              <View style={styles.labelInput}>
                <Text style={styles.labelText}>Side A</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Option A"
                  placeholderTextColor="#888"
                  value={labelA}
                  onChangeText={setLabelA}
                />
              </View>
              
              <View style={styles.labelInput}>
                <Text style={styles.labelText}>Side B</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Option B"
                  placeholderTextColor="#888"
                  value={labelB}
                  onChangeText={setLabelB}
                />
              </View>
            </View>
          </View>
          
          {/* Caption/Question */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Caption / Question</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="e.g. Who looks better? Rate this fit!"
              placeholderTextColor="#888"
              multiline
              numberOfLines={3}
              value={caption}
              onChangeText={setCaption}
            />
          </View>
          
          {/* Voting Type */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Voting Type</Text>
            <TouchableOpacity 
              style={styles.selector}
              onPress={() => setShowVotingTypeModal(true)}
            >
              <Text style={styles.selectorText}>
                {VOTING_TYPES.find(t => t.id === selectedVotingType)?.label || 'Select voting type'}
              </Text>
              <MaterialIcons name="keyboard-arrow-down" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          {/* Anonymous Toggle */}
          <View style={styles.formSection}>
            <View style={styles.toggleContainer}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleTitle}>Anonymous Creator</Text>
                <Text style={styles.toggleDescription}>Hide your identity from viewers</Text>
              </View>
              <Switch
                trackColor={{ false: '#3e3e3e', true: '#FF6B6B' }}
                thumbColor={isAnonymous ? '#fff' : '#f4f3f4'}
                ios_backgroundColor="#3e3e3e"
                onValueChange={() => setIsAnonymous(!isAnonymous)}
                value={isAnonymous}
              />
            </View>
          </View>
          
          {/* Categories */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <TouchableOpacity 
              style={styles.selector}
              onPress={() => setShowCategoriesModal(true)}
            >
              <Text style={styles.selectorText}>
                {selectedCategories.length > 0
                  ? `${selectedCategories.join(', ')}`
                  : 'Select categories'}
              </Text>
              <MaterialIcons name="keyboard-arrow-down" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          {/* NSFW Toggle */}
          <View style={styles.formSection}>
            <View style={styles.toggleContainer}>
              <View style={styles.toggleInfo}>
                <Text style={[styles.toggleTitle, { color: '#FF5252' }]}>NSFW / Age Restricted</Text>
                <Text style={styles.toggleDescription}>Mark content as mature or sensitive</Text>
              </View>
              <Switch
                trackColor={{ false: '#3e3e3e', true: '#FF5252' }}
                thumbColor={isNSFW ? '#fff' : '#f4f3f4'}
                ios_backgroundColor="#3e3e3e"
                onValueChange={() => setIsNSFW(!isNSFW)}
                value={isNSFW}
              />
            </View>
          </View>
          
          {/* Time Limit */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Time Limit (Optional)</Text>
            <TouchableOpacity 
              style={styles.selector}
              onPress={() => setShowTimeLimitModal(true)}
            >
              <Text style={styles.selectorText}>
                {TIME_LIMITS.find(t => t.id === selectedTimeLimit)?.label || 'No time limit'}
              </Text>
              <MaterialIcons name="keyboard-arrow-down" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.helperText}>
              Results will be hidden until the voting period ends
            </Text>
          </View>
          
          {/* Monetization */}
          <View style={styles.formSection}>
            <View style={styles.toggleContainer}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleTitle}>Monetization</Text>
                <Text style={styles.toggleDescription}>
                  Charge coins for voting or viewing results
                </Text>
              </View>
              <Switch
                trackColor={{ false: '#3e3e3e', true: '#FFAB40' }}
                thumbColor={monetizationEnabled ? '#fff' : '#f4f3f4'}
                ios_backgroundColor="#3e3e3e"
                onValueChange={() => setMonetizationEnabled(!monetizationEnabled)}
                value={monetizationEnabled}
              />
            </View>
            
            {monetizationEnabled && (
              <View style={styles.coinAmountContainer}>
                <Text style={styles.coinAmountLabel}>Coins to charge:</Text>
                <TextInput
                  style={styles.coinAmountInput}
                  keyboardType="numeric"
                  value={coinAmount}
                  onChangeText={text => {
                    // Only allow numbers
                    if (/^\d*$/.test(text)) {
                      setCoinAmount(text);
                    }
                  }}
                />
              </View>
            )}
          </View>
          
          {/* Submit Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.draftButton]}
              onPress={() => handleSubmit(true)}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Save Draft</Text>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.postButton]}
              onPress={() => handleSubmit(false)}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Post Now</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
      
      {/* Modals */}
      {renderCategoriesModal()}
      {renderVotingTypeModal()}
      {renderTimeLimitModal()}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#BBBBBB',
    marginBottom: 16,
  },
  mediaSection: {
    marginBottom: 24,
  },
  mediaSides: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mediaSide: {
    width: '48%',
  },
  mediaSideLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DDDDDD',
    marginBottom: 8,
    textAlign: 'center',
  },
  mediaUploadButton: {
    height: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderStyle: 'dashed',
  },
  mediaUploadText: {
    color: '#DDDDDD',
    marginTop: 8,
  },
  mediaPreviewContainer: {
    position: 'relative',
    height: 150,
    borderRadius: 8,
    overflow: 'hidden',
  },
  mediaPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  mediaRemoveButton: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formSection: {
    marginBottom: 24,
  },
  labelInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  labelInput: {
    width: '48%',
  },
  labelText: {
    fontSize: 14,
    color: '#BBBBBB',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  selector: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectorText: {
    fontSize: 16,
    color: '#fff',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 14,
  },
  toggleInfo: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  toggleDescription: {
    fontSize: 13,
    color: '#BBBBBB',
    marginTop: 4,
  },
  helperText: {
    fontSize: 13,
    color: '#BBBBBB',
    marginTop: 8,
    fontStyle: 'italic',
  },
  coinAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
  },
  coinAmountLabel: {
    fontSize: 15,
    color: '#DDDDDD',
    marginRight: 12,
  },
  coinAmountInput: {
    backgroundColor: '#3A3A3A',
    borderRadius: 6,
    padding: 8,
    color: '#fff',
    width: 60,
    fontSize: 16,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  draftButton: {
    backgroundColor: '#424242',
    marginRight: 8,
  },
  postButton: {
    backgroundColor: '#FF6B6B',
    marginLeft: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#BBBBBB',
    marginVertical: 12,
  },
  categoriesList: {
    paddingVertical: 8,
  },
  categoryItem: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    margin: 6,
    flex: 1,
  },
  categoryItemSelected: {
    backgroundColor: 'rgba(255, 107, 107, 0.25)',
    borderColor: '#FF6B6B',
    borderWidth: 1,
  },
  categoryItemText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
  },
  categoryItemTextSelected: {
    fontWeight: '700',
    color: '#FF6B6B',
  },
  modalDoneButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  modalDoneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  modalOptionSelected: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#fff',
  },
  modalOptionTextSelected: {
    color: '#FF8E53',
    fontWeight: '700',
  },
});

export default HotOrNotCreatorScreen; 