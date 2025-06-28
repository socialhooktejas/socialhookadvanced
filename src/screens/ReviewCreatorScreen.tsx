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
  BackHandler,
  ActivityIndicator,
  StatusBar
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

// Navigation prop type
type ReviewCreatorScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ReviewCreatorScreen'
>;

// Props interface
interface ReviewCreatorScreenProps {
  navigation: ReviewCreatorScreenNavigationProp;
}

// Review type options
const REVIEW_TYPES = [
  'Product',
  'Movie',
  'Game',
  'App',
  'Book',
  'Service',
  'Other'
];

// Category/Tag suggestions based on review type
const CATEGORY_SUGGESTIONS = {
  'Product': ['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports', 'Gadgets'],
  'Movie': ['Action', 'Comedy', 'Drama', 'Sci-Fi', 'Horror', 'Thriller'],
  'Game': ['Action', 'RPG', 'Strategy', 'Adventure', 'Simulation', 'Sports'],
  'App': ['Productivity', 'Social', 'Entertainment', 'Utility', 'Education'],
  'Book': ['Fiction', 'Non-Fiction', 'Biography', 'Mystery', 'Romance'],
  'Service': ['Food', 'Delivery', 'Travel', 'Entertainment', 'Professional'],
  'Other': ['Lifestyle', 'Experience', 'Event', 'Location']
};

const ReviewCreatorScreen: React.FC<ReviewCreatorScreenProps> = ({ navigation }) => {
  // Form state
  const [reviewType, setReviewType] = useState<string>('Product');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [pros, setPros] = useState<string[]>(['']);
  const [cons, setCons] = useState<string[]>(['']);
  const [tags, setTags] = useState<string[]>([]);
  const [monetizationEnabled, setMonetizationEnabled] = useState(false);
  const [coinAmount, setCoinAmount] = useState('2');
  
  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [showReviewTypeModal, setShowReviewTypeModal] = useState(false);
  const [showTagsModal, setShowTagsModal] = useState(false);
  const [tagInput, setTagInput] = useState('');
  
  // Handle back button with useCallback
  const handleGoBack = useCallback(() => {
    Alert.alert(
      "Leave Review Creator?",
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
  
  // Handle review type selection
  const handleSelectReviewType = (type: string) => {
    setReviewType(type);
    setShowReviewTypeModal(false);
  };
  
  // Handle adding a pro
  const handleAddPro = () => {
    setPros([...pros, '']);
  };
  
  // Handle editing a pro
  const handleEditPro = (index: number, value: string) => {
    const newPros = [...pros];
    newPros[index] = value;
    setPros(newPros);
  };
  
  // Handle removing a pro
  const handleRemovePro = (index: number) => {
    if (pros.length > 1) {
      const newPros = [...pros];
      newPros.splice(index, 1);
      setPros(newPros);
    }
  };
  
  // Handle adding a con
  const handleAddCon = () => {
    setCons([...cons, '']);
  };
  
  // Handle editing a con
  const handleEditCon = (index: number, value: string) => {
    const newCons = [...cons];
    newCons[index] = value;
    setCons(newCons);
  };
  
  // Handle removing a con
  const handleRemoveCon = (index: number) => {
    if (cons.length > 1) {
      const newCons = [...cons];
      newCons.splice(index, 1);
      setCons(newCons);
    }
  };
  
  // Handle adding a tag
  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };
  
  // Handle removing a tag
  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };
  
  // Handle suggested tag selection
  const handleSelectSuggestedTag = (tag: string) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
    }
  };
  
  // Handle form submission
  const handleSubmit = () => {
    // Form validation
    if (!title) {
      Alert.alert('Missing Information', 'Please enter a title for your review.');
      return;
    }
    
    if (!summary) {
      Alert.alert('Missing Information', 'Please provide a short summary or headline.');
      return;
    }
    
    if (!reviewBody) {
      Alert.alert('Missing Content', 'Please write your review content.');
      return;
    }
    
    // Filter out empty pros and cons
    const filteredPros = pros.filter(pro => pro.trim() !== '');
    const filteredCons = cons.filter(con => con.trim() !== '');
    
    // Show loading state
    setIsLoading(true);
    
    // Prepare data for submission
    const reviewData = {
      reviewType,
      title,
      summary,
      reviewBody,
      pros: filteredPros,
      cons: filteredCons,
      tags,
      monetizationEnabled,
      coinAmount: monetizationEnabled ? parseInt(coinAmount, 10) : 0
    };
    
    // Simulate API call
    console.log('Submitting review data:', reviewData);
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert(
        'Review Published',
        'Your review has been published successfully!',
        [
          { 
            text: 'OK', 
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
    }, 1000);
  };
  
  // Render review type modal
  const renderReviewTypeModal = () => (
    <Modal
      visible={showReviewTypeModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowReviewTypeModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Review Type</Text>
            <TouchableOpacity onPress={() => setShowReviewTypeModal(false)}>
              <MaterialIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          {REVIEW_TYPES.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.modalOption,
                reviewType === type && styles.modalOptionSelected
              ]}
              onPress={() => handleSelectReviewType(type)}
            >
              <Text style={styles.modalOptionText}>{type}</Text>
              {reviewType === type && (
                <MaterialIcons name="check" size={24} color="#4CAF50" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
  
  // Render tags modal
  const renderTagsModal = () => (
    <Modal
      visible={showTagsModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowTagsModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Tags</Text>
            <TouchableOpacity onPress={() => setShowTagsModal(false)}>
              <MaterialIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.tagInputContainer}>
            <TextInput
              style={styles.tagInput}
              placeholder="Enter a tag..."
              placeholderTextColor="#888"
              value={tagInput}
              onChangeText={setTagInput}
              onSubmitEditing={handleAddTag}
            />
            <TouchableOpacity
              style={styles.addTagButton}
              onPress={handleAddTag}
            >
              <MaterialIcons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.suggestedTagsTitle}>Suggested Tags</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestedTagsContainer}>
            {CATEGORY_SUGGESTIONS[reviewType as keyof typeof CATEGORY_SUGGESTIONS]?.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[
                  styles.suggestedTag,
                  tags.includes(tag) && styles.suggestedTagSelected
                ]}
                onPress={() => handleSelectSuggestedTag(tag)}
              >
                <Text
                  style={[
                    styles.suggestedTagText,
                    tags.includes(tag) && styles.suggestedTagTextSelected
                  ]}
                >
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <Text style={styles.selectedTagsTitle}>Selected Tags ({tags.length})</Text>
          <View style={styles.selectedTagsContainer}>
            {tags.map((tag) => (
              <View key={tag} style={styles.selectedTag}>
                <Text style={styles.selectedTagText}>{tag}</Text>
                <TouchableOpacity onPress={() => handleRemoveTag(tag)}>
                  <MaterialIcons name="close" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
          
          <TouchableOpacity
            style={styles.doneButton}
            onPress={() => setShowTagsModal(false)}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
  
  // Loading overlay
  const renderLoading = () => {
    if (!isLoading) return null;
    
    return (
      <View style={styles.loadingOverlay}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>Publishing review...</Text>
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
          <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
        <MaterialIcons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Create Review</Text>
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>Post</Text>
      </TouchableOpacity>
    </View>
        
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
          contentContainerStyle={{paddingBottom: 80}}
      >
        {/* Review Type */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Review Type</Text>
          <TouchableOpacity
            style={styles.selector}
            onPress={() => setShowReviewTypeModal(true)}
          >
            <Text style={styles.selectorText}>{reviewType}</Text>
            <MaterialIcons name="keyboard-arrow-down" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        
        {/* Title */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Title of the Review</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. iPhone 15 Pro Review – Beast or Bust?"
            placeholderTextColor="#888"
            value={title}
            onChangeText={setTitle}
          />
        </View>
        
        {/* Short Summary */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Short Summary / Headline</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Write a brief summary of your review (max 200 characters)"
            placeholderTextColor="#888"
            value={summary}
            onChangeText={(text) => {
              if (text.length <= 200) {
                setSummary(text);
              }
            }}
            multiline
            numberOfLines={3}
          />
          <Text style={styles.characterCount}>{summary.length}/200</Text>
        </View>
        
        {/* Full Review Body */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Full Review Body</Text>
            <TextInput
              style={[styles.input, styles.reviewBodyInput]}
              placeholder="Write your detailed review here..."
              placeholderTextColor="#888"
              value={reviewBody}
              onChangeText={setReviewBody}
              multiline
              numberOfLines={8}
            />
        </View>
        
        {/* Pros Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Pros</Text>
          {pros.map((pro, index) => (
            <View key={`pro-${index}`} style={styles.proConItem}>
              <View style={[styles.proConBadge, styles.proBadge]}>
                <Text style={styles.proConBadgeText}>+</Text>
              </View>
              <TextInput
                style={styles.proConInput}
                placeholder="Add a positive point"
                placeholderTextColor="#888"
                value={pro}
                onChangeText={(text) => handleEditPro(index, text)}
              />
              <TouchableOpacity
                style={styles.proConRemove}
                onPress={() => handleRemovePro(index)}
                disabled={pros.length === 1 && !pro}
              >
                  <MaterialIcons 
                    name="remove-circle" 
                    size={24} 
                    color={pros.length === 1 && !pro ? "#444" : "#e57373"} 
                  />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity
            style={styles.addProConButton}
            onPress={handleAddPro}
          >
            <MaterialIcons name="add-circle" size={24} color="#4CAF50" />
            <Text style={styles.addProConButtonText}>Add Another Pro</Text>
          </TouchableOpacity>
        </View>
        
        {/* Cons Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Cons</Text>
          {cons.map((con, index) => (
            <View key={`con-${index}`} style={styles.proConItem}>
              <View style={[styles.proConBadge, styles.conBadge]}>
                <Text style={styles.proConBadgeText}>−</Text>
              </View>
              <TextInput
                style={styles.proConInput}
                placeholder="Add a negative point"
                placeholderTextColor="#888"
                value={con}
                onChangeText={(text) => handleEditCon(index, text)}
              />
              <TouchableOpacity
                style={styles.proConRemove}
                onPress={() => handleRemoveCon(index)}
                disabled={cons.length === 1 && !con}
              >
                  <MaterialIcons 
                    name="remove-circle" 
                    size={24} 
                    color={cons.length === 1 && !con ? "#444" : "#e57373"} 
                  />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity
            style={styles.addProConButton}
            onPress={handleAddCon}
          >
            <MaterialIcons name="add-circle" size={24} color="#e57373" />
            <Text style={styles.addProConButtonText}>Add Another Con</Text>
          </TouchableOpacity>
        </View>
        
        {/* Tags / Categories */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Tags / Categories</Text>
          <TouchableOpacity
            style={styles.selector}
            onPress={() => setShowTagsModal(true)}
          >
            <Text style={tags.length > 0 ? styles.selectorText : styles.selectorPlaceholder}>
              {tags.length > 0 ? `${tags.length} tags selected` : 'Add tags to help users find your review'}
            </Text>
            <MaterialIcons name="local-offer" size={24} color="#fff" />
          </TouchableOpacity>
          
          {tags.length > 0 && (
            <View style={styles.tagsPreview}>
              {tags.slice(0, 3).map((tag) => (
                <View key={tag} style={styles.tagPreview}>
                  <Text style={styles.tagPreviewText}>{tag}</Text>
                </View>
              ))}
              {tags.length > 3 && (
                <View style={styles.tagPreview}>
                  <Text style={styles.tagPreviewText}>+{tags.length - 3}</Text>
                </View>
              )}
            </View>
          )}
        </View>
        
        {/* Monetization */}
        <View style={styles.formSection}>
          <View style={styles.toggleContainer}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleTitle}>Enable Monetization</Text>
              <Text style={styles.toggleDescription}>Charge coins to view full review</Text>
            </View>
            <Switch
              trackColor={{ false: '#3e3e3e', true: '#4CAF50' }}
              thumbColor={monetizationEnabled ? '#fff' : '#f4f3f4'}
              ios_backgroundColor="#3e3e3e"
              onValueChange={() => setMonetizationEnabled(!monetizationEnabled)}
              value={monetizationEnabled}
            />
          </View>
          
          {monetizationEnabled && (
            <View style={styles.coinAmountContainer}>
              <Text style={styles.coinAmountLabel}>Coins to unlock:</Text>
              <TextInput
                style={styles.coinAmountInput}
                keyboardType="numeric"
                value={coinAmount}
                onChangeText={(text) => {
                  if (/^\d*$/.test(text)) {
                    setCoinAmount(text);
                  }
                }}
              />
            </View>
          )}
        </View>
        
          {/* Bottom padding */}
          <View style={{ height: 80 }} />
      </ScrollView>
        
        {/* Bottom Post Button */}
        <View style={styles.bottomButtonContainer}>
          <LinearGradient
            colors={['#D32F2F', '#B71C1C']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.postButtonGradient}
          >
            <TouchableOpacity 
              style={styles.postButton}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <MaterialIcons name="rate-review" size={24} color="#fff" />
                  <Text style={styles.postButtonText}>Post Review</Text>
                </>
              )}
            </TouchableOpacity>
          </LinearGradient>
        </View>
      
      {renderReviewTypeModal()}
      {renderTagsModal()}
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
    backgroundColor: '#1E1E1E',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    height: 56,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#D32F2F',
    borderRadius: 4,
  },
  submitButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  formSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#202020',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  reviewBodyInput: {
    minHeight: 160,
    textAlignVertical: 'top',
  },
  characterCount: {
    color: '#888',
    fontSize: 12,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  selector: {
    backgroundColor: '#202020',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectorText: {
    color: '#fff',
    fontSize: 16,
  },
  selectorPlaceholder: {
    color: '#888',
    fontSize: 16,
  },
  proConItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  proConBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  proBadge: {
    backgroundColor: '#4CAF50',
  },
  conBadge: {
    backgroundColor: '#e57373',
  },
  proConBadgeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  proConInput: {
    flex: 1,
    backgroundColor: '#202020',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
  },
  proConRemove: {
    padding: 8,
    marginLeft: 8,
  },
  addProConButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 8,
  },
  addProConButtonText: {
    color: '#ccc',
    marginLeft: 8,
    fontSize: 16,
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#202020',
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
    color: '#888',
    marginTop: 4,
  },
  coinAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 14,
    backgroundColor: '#202020',
    borderRadius: 8,
  },
  coinAmountLabel: {
    color: '#ccc',
    fontSize: 16,
    marginRight: 12,
  },
  coinAmountInput: {
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 10,
    width: 70,
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  tagsPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  tagPreview: {
    backgroundColor: '#333',
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginRight: 8,
    marginTop: 8,
  },
  tagPreviewText: {
    color: '#ccc',
    fontSize: 14,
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
    padding: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  modalOptionSelected: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#fff',
  },
  tagInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  tagInput: {
    flex: 1,
    backgroundColor: '#222',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    marginRight: 8,
  },
  addTagButton: {
    backgroundColor: '#4CAF50',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestedTagsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ccc',
    marginBottom: 12,
  },
  suggestedTagsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  suggestedTag: {
    backgroundColor: '#333',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  suggestedTagSelected: {
    backgroundColor: '#4CAF50',
  },
  suggestedTagText: {
    color: '#fff',
    fontSize: 14,
  },
  suggestedTagTextSelected: {
    fontWeight: '700',
  },
  selectedTagsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ccc',
    marginBottom: 12,
  },
  selectedTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  selectedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedTagText: {
    color: '#fff',
    fontSize: 14,
    marginRight: 6,
  },
  doneButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
  },
  bottomButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(18, 18, 18, 0.9)',
    borderTopWidth: 1,
    borderTopColor: '#333',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  postButtonGradient: {
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  postButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  postButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
});

export default ReviewCreatorScreen; 