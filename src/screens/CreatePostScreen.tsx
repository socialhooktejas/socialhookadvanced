import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  ScrollView,
  StatusBar,
  Switch,
  Platform,
  Animated,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
  Alert,
  Dimensions,
  FlatList,
  Keyboard
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../utils/theme';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import Video from 'react-native-video';
import { BlurView } from '@react-native-community/blur';
import LinearGradient from 'react-native-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Interface for the route params
interface RouteParams {
  mediaType?: 'image' | 'video';
  mediaUri?: string;
  editedUri?: string;
}

// Navigation type
type NavigationProp = {
  navigate: (screen: string, params?: any) => void;
  goBack: () => void;
};

// Visibility options
interface VisibilityOption {
  id: string;
  label: string;
  icon: string;
  description: string;
  color: string;
}

const CreatePostScreen = () => {
  const navigation = useNavigation() as NavigationProp;
  const route = useRoute();
  const params = route.params as RouteParams;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const videoRef = useRef<any>(null);
  const captionInputRef = useRef<TextInput>(null);
  
  // State variables
  const [caption, setCaption] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video' | undefined>(params?.mediaType);
  const [mediaUri, setMediaUri] = useState<string | undefined>(params?.editedUri || params?.mediaUri);
  const [allowComments, setAllowComments] = useState(true);
  const [isNSFW, setIsNSFW] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [captionHeight, setCaptionHeight] = useState(100);
  
  // Visibility state
  const [visibilityModalVisible, setVisibilityModalVisible] = useState(false);
  const [selectedVisibility, setSelectedVisibility] = useState<VisibilityOption>({
    id: 'public',
    label: 'Everyone',
    icon: 'public',
    description: 'Anyone on SocialHook',
    color: '#4CAF50'
  });
  
  // Hashtag and mention suggestions
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionType, setSuggestionType] = useState<'hashtag' | 'mention' | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [cursorPosition, setCursorPosition] = useState(0);
  
  // Sample suggestions data
  const hashtagSuggestions = [
    'trending', 'viral', 'love', 'instagood', 'photooftheday', 
    'fashion', 'beautiful', 'happy', 'cute', 'tbt', 'like4like',
    'followme', 'picoftheday', 'follow', 'me', 'selfie', 'summer',
    'art', 'instadaily', 'friends', 'repost', 'nature', 'girl'
  ];
  
  const mentionSuggestions = [
    'john_doe', 'jane_smith', 'alex_wilson', 'emma_brown', 'michael_jones',
    'sarah_davis', 'chris_miller', 'jessica_garcia', 'david_rodriguez', 'lisa_martinez'
  ];
  
  // Visibility options
  const visibilityOptions: VisibilityOption[] = [
    { 
      id: 'public', 
      label: 'Everyone', 
      icon: 'public',
      description: 'Anyone on SocialHook',
      color: '#4CAF50'
    },
    { 
      id: 'followers', 
      label: 'Followers', 
      icon: 'people',
      description: 'People who follow you',
      color: '#2196F3'
    },
    { 
      id: 'friends', 
      label: 'Friends', 
      icon: 'group',
      description: 'Your friends only',
      color: '#FF9800'
    },
    { 
      id: 'private', 
      label: 'Only me', 
      icon: 'lock',
      description: 'Save as draft',
      color: '#9E9E9E'
    }
  ];
  
  // Effect to animate entry
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      }),
      Animated.spring(slideAnim, {
        toValue: 1,
        tension: 20,
        friction: 7,
        useNativeDriver: true
      })
    ]).start();
  }, []);
  
  // Handle caption change with hashtag/mention detection
  const handleCaptionChange = (text: string, cursorPos?: number) => {
    setCaption(text);
    
    // Get the word being typed at cursor position
    const pos = cursorPos ?? cursorPosition;
    const words = text.substring(0, pos).split(/\s/);
    const currentWord = words[words.length - 1];
    
    if (currentWord.startsWith('#') && currentWord.length > 1) {
      const searchTerm = currentWord.substring(1).toLowerCase();
      const filtered = hashtagSuggestions.filter(tag => 
        tag.toLowerCase().startsWith(searchTerm)
      );
      setSuggestions(filtered);
      setSuggestionType('hashtag');
      setShowSuggestions(filtered.length > 0);
    } else if (currentWord.startsWith('@') && currentWord.length > 1) {
      const searchTerm = currentWord.substring(1).toLowerCase();
      const filtered = mentionSuggestions.filter(user => 
        user.toLowerCase().startsWith(searchTerm)
      );
      setSuggestions(filtered);
      setSuggestionType('mention');
      setShowSuggestions(filtered.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };
  
  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: string) => {
    const words = caption.substring(0, cursorPosition).split(/\s/);
    const lastWordIndex = caption.lastIndexOf(words[words.length - 1]);
    
    const prefix = suggestionType === 'hashtag' ? '#' : '@';
    const newCaption = 
      caption.substring(0, lastWordIndex) + 
      prefix + suggestion + ' ' + 
      caption.substring(cursorPosition);
    
    setCaption(newCaption);
    setShowSuggestions(false);
    captionInputRef.current?.focus();
  };
  
  // Handle post submission
  const handlePost = async () => {
    if (!mediaUri) {
      Alert.alert('No Media', 'Please select an image or video to post.');
      return;
    }
    
    setIsPosting(true);
    
    // Simulate posting
    setTimeout(() => {
      setIsPosting(false);
      Alert.alert(
        '🎉 Posted Successfully!',
        'Your post is now live and visible to your audience.',
        [
          { 
            text: 'View Post', 
            onPress: () => navigation.goBack(),
            style: 'default'
          },
          { 
            text: 'Done', 
            onPress: () => navigation.goBack()
          }
        ]
      );
    }, 2000);
  };
  
  // Handle back navigation
  const handleGoBack = () => {
    if (caption || mediaUri) {
      Alert.alert(
        'Discard Post?',
        'You have unsaved changes. Are you sure you want to leave?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() }
        ]
      );
    } else {
      navigation.goBack();
    }
  };
  
  // Render header
  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={handleGoBack} style={styles.headerButton}>
        <Ionicons name="close" size={24} color="#333" />
      </TouchableOpacity>
      
      <Text style={styles.headerTitle}>New Post</Text>
      
      <TouchableOpacity 
        style={[styles.postButton, (!mediaUri || isPosting) && styles.postButtonDisabled]}
        onPress={() => {}}
        disabled={!mediaUri || isPosting}
      >
        <Text style={[styles.postButtonText, (!mediaUri) && styles.postButtonTextDisabled]}>
          Post
        </Text>
      </TouchableOpacity>
    </View>
  );
  
  // Render media preview
  const renderMediaPreview = () => {
    if (!mediaUri) {
      return (
        <View style={styles.noMediaContainer}>
          <MaterialIcons name="add-photo-alternate" size={48} color="#999" />
          <Text style={styles.noMediaText}>No media selected</Text>
        </View>
      );
    }
    
    return (
      <Animated.View 
        style={[
          styles.mediaContainer,
          {
            opacity: fadeAnim,
            transform: [{
              scale: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.9, 1]
              })
            }]
          }
        ]}
      >
        {mediaType === 'image' ? (
          <Image source={{ uri: mediaUri }} style={styles.mediaPreview} resizeMode="cover" />
        ) : (
          <Video
            ref={videoRef}
            source={{ uri: mediaUri }}
            style={styles.mediaPreview}
            resizeMode="cover"
            repeat
            paused={false}
            muted={true}
          />
        )}
      </Animated.View>
    );
  };
  
  // Render caption input
  const renderCaptionInput = () => (
        <View style={styles.captionContainer}>
          <TextInput
        ref={captionInputRef}
        style={[styles.captionInput, { height: Math.max(100, captionHeight) }]}
        placeholder="Write a caption..."
        placeholderTextColor="#999"
            multiline
            value={caption}
        onChangeText={handleCaptionChange}
        onSelectionChange={(e) => setCursorPosition(e.nativeEvent.selection.start)}
        onContentSizeChange={(e) => setCaptionHeight(e.nativeEvent.contentSize.height)}
        maxLength={2200}
      />
      
      <View style={styles.captionFooter}>
        <TouchableOpacity style={styles.captionOption}>
          <Text style={styles.captionOptionIcon}>#</Text>
          <Text style={styles.captionOptionText}>Hashtags</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.captionOption}>
          <Text style={styles.captionOptionIcon}>@</Text>
          <Text style={styles.captionOptionText}>Mention</Text>
        </TouchableOpacity>
        
        <Text style={styles.characterCount}>{caption.length}/2200</Text>
          </View>
      
      {/* Suggestions */}
      {showSuggestions && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={suggestions}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.suggestionItem}
                onPress={() => handleSuggestionSelect(item)}
              >
                <Text style={styles.suggestionText}>
                  {suggestionType === 'hashtag' ? '#' : '@'}{item}
                </Text>
          </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
        
  // Render post options
  const renderPostOptions = () => (
    <View style={styles.optionsContainer}>
        {/* Visibility */}
      <TouchableOpacity 
        style={styles.optionRow}
        onPress={() => setVisibilityModalVisible(true)}
      >
        <View style={styles.optionLeft}>
          <MaterialIcons name={selectedVisibility.icon} size={24} color={selectedVisibility.color} />
          <View style={styles.optionTextContainer}>
            <Text style={styles.optionTitle}>Visibility</Text>
            <Text style={styles.optionSubtitle}>{selectedVisibility.description}</Text>
          </View>
        </View>
        <View style={styles.optionRight}>
          <Text style={[styles.optionValue, { color: selectedVisibility.color }]}>
            {selectedVisibility.label}
          </Text>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
          </View>
        </TouchableOpacity>
        
      {/* Comments */}
      <View style={styles.optionRow}>
        <View style={styles.optionLeft}>
          <MaterialIcons name="comment" size={24} color="#666" />
          <View style={styles.optionTextContainer}>
            <Text style={styles.optionTitle}>Comments</Text>
            <Text style={styles.optionSubtitle}>
              {allowComments ? 'Everyone can comment' : 'Comments are disabled'}
            </Text>
          </View>
          </View>
          <Switch
          value={allowComments}
          onValueChange={setAllowComments}
          trackColor={{ false: '#E0E0E0', true: '#81C784' }}
          thumbColor={allowComments ? '#4CAF50' : '#f4f3f4'}
          ios_backgroundColor="#E0E0E0"
          />
        </View>
        
      {/* NSFW Tag */}
      <View style={styles.optionRow}>
        <View style={styles.optionLeft}>
          <MaterialIcons name="warning" size={24} color={isNSFW ? '#F44336' : '#666'} />
          <View style={styles.optionTextContainer}>
            <Text style={styles.optionTitle}>Adult Content</Text>
            <Text style={styles.optionSubtitle}>
              {isNSFW ? 'Marked as sensitive content' : 'Safe for all audiences'}
            </Text>
          </View>
        </View>
        <Switch
          value={isNSFW}
          onValueChange={setIsNSFW}
          trackColor={{ false: '#E0E0E0', true: '#EF9A9A' }}
          thumbColor={isNSFW ? '#F44336' : '#f4f3f4'}
          ios_backgroundColor="#E0E0E0"
        />
      </View>
    </View>
  );
      
  // Render visibility modal
  const renderVisibilityModal = () => (
      <Modal
      visible={visibilityModalVisible}
      transparent
      animationType="slide"
      onRequestClose={() => setVisibilityModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
        onPress={() => setVisibilityModalVisible(false)}
        >
        <View style={styles.visibilityModalContent}>
            <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Who can see this post?</Text>
            <TouchableOpacity onPress={() => setVisibilityModalVisible(false)}>
              <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
          {visibilityOptions.map((option) => (
                <TouchableOpacity
              key={option.id}
                  style={[
                styles.visibilityOption,
                selectedVisibility.id === option.id && styles.visibilityOptionSelected
              ]}
              onPress={() => {
                setSelectedVisibility(option);
                setVisibilityModalVisible(false);
              }}
            >
              <View style={[styles.visibilityIcon, { backgroundColor: option.color + '20' }]}>
                <MaterialIcons name={option.icon} size={28} color={option.color} />
              </View>
              
              <View style={styles.visibilityInfo}>
                <Text style={styles.visibilityLabel}>{option.label}</Text>
                <Text style={styles.visibilityDescription}>{option.description}</Text>
              </View>
              
              {selectedVisibility.id === option.id && (
                <Ionicons name="checkmark-circle" size={24} color={option.color} />
              )}
                </TouchableOpacity>
              ))}
            </View>
      </TouchableOpacity>
    </Modal>
  );
  
  // Render uploading overlay
  const renderUploadingOverlay = () => {
    if (!isPosting) return null;
    
    return (
      <View style={styles.uploadingOverlay}>
        <BlurView
          style={StyleSheet.absoluteFillObject}
          blurType="light"
          blurAmount={10}
        />
        <View style={styles.uploadingContent}>
          <View style={styles.uploadingAnimation}>
            <ActivityIndicator size="large" color="#007AFF" />
          </View>
          <Text style={styles.uploadingText}>Sharing your moment...</Text>
          <Text style={styles.uploadingSubtext}>This won't take long</Text>
        </View>
      </View>
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {renderHeader()}
        
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {renderMediaPreview()}
          {renderCaptionInput()}
          {renderPostOptions()}
          
          <View style={styles.bottomPadding} />
        </ScrollView>
        
        {/* Bottom Upload Button */}
        <View style={styles.bottomButtonContainer}>
          <TouchableOpacity 
            style={[styles.uploadButton, (!mediaUri || isPosting) && styles.uploadButtonDisabled]}
            onPress={handlePost}
            disabled={!mediaUri || isPosting}
            activeOpacity={0.8}
          >
            {isPosting ? (
              <View style={styles.uploadButtonContent}>
                <ActivityIndicator size="small" color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.uploadButtonText}>Uploading...</Text>
              </View>
            ) : (
              <Text style={styles.uploadButtonText}>Upload Post</Text>
            )}
        </TouchableOpacity>
        </View>
        
        {renderVisibilityModal()}
        {renderUploadingOverlay()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
    backgroundColor: '#FFF',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 1,
    height: 50,
  },
  headerButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000',
    flex: 1,
    textAlign: 'center',
  },
  postButton: {
    backgroundColor: '#FF4757',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 60,
    alignItems: 'center',
  },
  postButtonDisabled: {
    backgroundColor: '#FFB3B8',
  },
  postButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  postButtonTextDisabled: {
    color: '#FFF',
    opacity: 0.7,
  },
  mediaContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 1.2,
    backgroundColor: '#F5F5F5',
  },
  mediaPreview: {
    width: '100%',
    height: '100%',
  },
  noMediaContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noMediaText: {
    marginTop: 12,
    fontSize: 16,
    color: '#999',
  },
  captionContainer: {
    backgroundColor: '#FFF',
    marginTop: 1,
    borderTopWidth: 0.5,
    borderTopColor: '#E0E0E0',
  },
  captionInput: {
    fontSize: 16,
    lineHeight: 22,
    color: '#000',
    padding: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  captionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
  },
  captionOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  captionOptionIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    marginRight: 4,
  },
  captionOptionText: {
    fontSize: 14,
    color: '#007AFF',
  },
  characterCount: {
    fontSize: 12,
    color: '#999',
    marginLeft: 'auto',
  },
  suggestionsContainer: {
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 8,
  },
  suggestionItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
  },
  suggestionText: {
    fontSize: 14,
    color: '#007AFF',
  },
  optionsContainer: {
    backgroundColor: '#FFF',
    marginTop: 1,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionTextContainer: {
    marginLeft: 16,
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginBottom: 2,
  },
  optionSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionValue: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  visibilityModalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  visibilityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  visibilityOptionSelected: {
    backgroundColor: '#F5F5F5',
  },
  visibilityIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  visibilityInfo: {
    flex: 1,
  },
  visibilityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  visibilityDescription: {
    fontSize: 14,
    color: '#666',
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  uploadingContent: {
    backgroundColor: '#FFF',
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  uploadingAnimation: {
    marginBottom: 20,
  },
  uploadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  uploadingSubtext: {
    fontSize: 14,
    color: '#666',
  },
  bottomPadding: {
    height: 20,
  },
  bottomButtonContainer: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    borderTopWidth: 0.5,
    borderTopColor: '#E0E0E0',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  uploadButton: {
    backgroundColor: '#FF4757',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#FF4757',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  uploadButtonDisabled: {
    backgroundColor: '#FFB3B8',
    elevation: 0,
    shadowOpacity: 0.1,
  },
  uploadButtonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  uploadButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default CreatePostScreen; 