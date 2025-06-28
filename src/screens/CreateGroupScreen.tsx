import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  StatusBar,
  Alert,
  ActivityIndicator,
  Animated,
  Modal,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
//import LinearGradient from 'react-native-linear-gradient';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

// Get screen dimensions for responsive UI
Dimensions.get('window');

type CreateGroupScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CreateGroupScreen'>;
type CreateGroupScreenRouteProp = RouteProp<RootStackParamList, 'CreateGroupScreen'>;

interface CreateGroupScreenProps {
  navigation: CreateGroupScreenNavigationProp;
  route: CreateGroupScreenRouteProp;
}

type PrivacyType = 'public' | 'private' | 'invite-only';
type GroupType = 'standard' | 'dynamic';
type DurationOption = '30min' | '1hr' | '4hr' | '1day' | '7days';
type CategoryOption = 'discussion' | 'debate' | 'competition' | 'event';

interface Tag {
  id: string;
  name: string;
}

const SUGGESTED_TAGS: Tag[] = [
  { id: '1', name: 'Technology' },
  { id: '2', name: 'Sports' },
  { id: '3', name: 'Music' },
  { id: '4', name: 'Gaming' },
  { id: '5', name: 'Art' },
  { id: '6', name: 'Photography' },
  { id: '7', name: 'Travel' },
  { id: '8', name: 'Food' },
  { id: '9', name: 'Fitness' },
  { id: '10', name: 'Education' },
  { id: '11', name: 'Business' },
  { id: '12', name: 'Entertainment' },
];

const DURATIONS: { value: DurationOption; label: string }[] = [
  { value: '30min', label: '30 min' },
  { value: '1hr', label: '1 hour' },
  { value: '4hr', label: '4 hours' },
  { value: '1day', label: '1 day' },
  { value: '7days', label: '7 days' },
];

const CATEGORIES: { value: CategoryOption; label: string; icon: string }[] = [
  { value: 'discussion', label: 'Discussion', icon: 'chat' },
  { value: 'debate', label: 'Debate', icon: 'gavel' },
  { value: 'competition', label: 'Competition', icon: 'emoji-events' },
  { value: 'event', label: 'Event', icon: 'event' },
];

const CreateGroupScreen: React.FC<CreateGroupScreenProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  // Determine if we're creating a dynamic group from route params
  const isDynamicGroup = route.params?.isDynamicGroup === true;

  // Group type is determined by route param and cannot be changed
  const groupType: GroupType = isDynamicGroup ? 'dynamic' : 'standard';

  // Standard group form states
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState<PrivacyType>('public');
  const [showPrivacyDropdown, setShowPrivacyDropdown] = useState(false);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [maxMembers, setMaxMembers] = useState('');
  const [customTagInput, setCustomTagInput] = useState('');

  // Dynamic group form states
  const [duration, setDuration] = useState<DurationOption>('1hr');
  const [showDurationDropdown, setShowDurationDropdown] = useState(false);
  const [category, setCategory] = useState<CategoryOption>('discussion');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [coinsToJoin, setCoinsToJoin] = useState('0');

  // UI states
  const [isCreating, setIsCreating] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Animation on mount
  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 30,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  const handleImagePicker = (type: 'camera' | 'gallery') => {
    const options = {
      mediaType: 'photo' as const,
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
      quality: 0.8 as any,
    };

    const callback = (response: any) => {
      if (response.didCancel || response.errorMessage) {
        return;
      }
      if (response.assets && response.assets[0]) {
        setCoverImage(response.assets[0].uri || null);
        setErrors({ ...errors, coverImage: '' });
      }
    };

    if (type === 'camera') {
      launchCamera(options, callback);
    } else {
      launchImageLibrary(options, callback);
    }
    setShowImagePicker(false);
  };

  const toggleTag = (tag: Tag) => {
    if (selectedTags.find(t => t.id === tag.id)) {
      setSelectedTags(selectedTags.filter(t => t.id !== tag.id));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!groupName.trim()) {
      newErrors.groupName = 'Group name is required';
    }
    if (!coverImage) {
      newErrors.coverImage = 'Cover image is required';
    }
    
    if (groupType === 'standard') {
      if (maxMembers && (isNaN(Number(maxMembers)) || Number(maxMembers) < 2)) {
        newErrors.maxMembers = 'Max members must be at least 2';
      }
    } else {
      if (coinsToJoin && isNaN(Number(coinsToJoin))) {
        newErrors.coinsToJoin = 'Coins must be a number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateGroup = async () => {
    if (!validateForm()) {
      // Scroll to first error
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    setIsCreating(true);

    // Simulate API call
    setTimeout(() => {
      setIsCreating(false);
      
      const successMessage = groupType === 'standard' 
        ? 'Your group has been created successfully.' 
        : 'Your dynamic group has been created successfully.';
      
      Alert.alert(
        'Success!',
        successMessage,
        [
          {
            text: 'View Group',
            onPress: () => {
              if (groupType === 'standard') {
                navigation.navigate('GroupScreen', { groupId: 'new-group-id' });
              } else {
                navigation.navigate('DynamicGroupScreen', { groupId: 'new-dynamic-id' });
              }
            },
          },
        ]
      );
    }, 2000);
  };

  // Removed renderPrivacyOption as we're now using a dropdown

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialIcons name="arrow-back-ios" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {groupType === 'dynamic' ? 'Dynamic Group' : 'Group'}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.headerCreateButton, { backgroundColor: groupType === 'dynamic' ? '#FF9500' : '#0095F6' }]}
          onPress={handleCreateGroup}
          disabled={isCreating}
        >
          {isCreating ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.headerCreateButtonText}>Create</Text>
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
                      <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            }}
          >
            {/* Group Name */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Group Name <Text style={styles.required}>*</Text>
              </Text>
              <View style={[styles.inputContainer, errors.groupName && styles.errorBorder]}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter group name"
                  placeholderTextColor="#666"
                  value={groupName}
                  onChangeText={(text) => {
                    setGroupName(text);
                    setErrors({ ...errors, groupName: '' });
                  }}
                  maxLength={50}
                />
                <Text style={styles.charCount}>{groupName.length}/50</Text>
              </View>
              {errors.groupName && <Text style={styles.errorText}>{errors.groupName}</Text>}
            </View>

            {/* Cover Image Upload */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Cover Image <Text style={styles.required}>*</Text>
              </Text>
              <TouchableOpacity
                style={[styles.coverImageContainer, errors.coverImage && styles.errorBorder]}
                onPress={() => setShowImagePicker(true)}
                activeOpacity={0.8}
              >
                {coverImage ? (
                  <>
                    <Image source={{ uri: coverImage }} style={styles.coverImage} />
                    <View style={styles.coverImageOverlay}>
                      <MaterialIcons name="edit" size={24} color="#fff" />
                      <Text style={styles.changeImageText}>Change Image</Text>
                    </View>
                  </>
                ) : (
                  <View style={styles.uploadPlaceholder}>
                    <MaterialIcons name="add-photo-alternate" size={48} color="#666" />
                    <Text style={styles.uploadText}>Add Cover Image</Text>
                    <Text style={styles.uploadSubtext}>Tap to upload</Text>
                  </View>
                )}
              </TouchableOpacity>
              {errors.coverImage && <Text style={styles.errorText}>{errors.coverImage}</Text>}
            </View>

            {/* Dynamic Group Options */}
            {groupType === 'dynamic' && (
              <>
                                  {/* Duration Selection as Dropdown */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Duration</Text>
                    <TouchableOpacity
                      style={styles.dropdownSelector}
                      onPress={() => setShowDurationDropdown(!showDurationDropdown)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.dropdownHeader}>
                        <View style={styles.dropdownIconTextContainer}>
                          <View style={styles.privacyIconContainer}>
                            <MaterialIcons 
                              name="access-time" 
                              size={20} 
                              color="#FF9500" 
                            />
                          </View>
                          <View style={styles.dropdownTextContainer}>
                            <Text style={styles.dropdownSelectedText}>
                              {DURATIONS.find(item => item.value === duration)?.label || '1 hour'}
                            </Text>
                            <Text style={styles.dropdownSubtext}>
                              Group will be active for this duration
                            </Text>
                          </View>
                        </View>
                        <MaterialIcons
                          name={showDurationDropdown ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                          size={24}
                          color="#888"
                        />
                      </View>
                      
                      {showDurationDropdown && (
                        <View style={styles.dropdownContent}>
                          {DURATIONS.map((item) => (
                            <TouchableOpacity
                              key={item.value}
                              style={[
                                styles.dropdownOption,
                                duration === item.value && styles.dropdownOptionSelected
                              ]}
                              onPress={() => {
                                setDuration(item.value);
                                setShowDurationDropdown(false);
                              }}
                            >
                              <View style={styles.privacyIconContainer}>
                                <MaterialIcons name="access-time" size={20} color={duration === item.value ? '#FF9500' : '#666'} />
                              </View>
                              <View style={styles.dropdownTextContainer}>
                                <Text style={[
                                  styles.dropdownOptionText,
                                  duration === item.value && { color: '#FF9500' }
                                ]}>
                                  {item.label}
                                </Text>
                              </View>
                              {duration === item.value && (
                                <MaterialIcons name="check" size={20} color="#FF9500" />
                              )}
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>

                                  {/* Category Selection as Dropdown */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Category</Text>
                    <TouchableOpacity
                      style={styles.dropdownSelector}
                      onPress={() => setShowCategoryDropdown(!showCategoryDropdown)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.dropdownHeader}>
                        <View style={styles.dropdownIconTextContainer}>
                          <View style={styles.privacyIconContainer}>
                            <MaterialIcons 
                              name={CATEGORIES.find(item => item.value === category)?.icon || 'chat'} 
                              size={20} 
                              color="#FF9500" 
                            />
                          </View>
                          <View style={styles.dropdownTextContainer}>
                            <Text style={styles.dropdownSelectedText}>
                              {CATEGORIES.find(item => item.value === category)?.label || 'Discussion'}
                            </Text>
                            <Text style={styles.dropdownSubtext}>
                              Type of dynamic group
                            </Text>
                          </View>
                        </View>
                        <MaterialIcons
                          name={showCategoryDropdown ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                          size={24}
                          color="#888"
                        />
                      </View>
                      
                      {showCategoryDropdown && (
                        <View style={styles.dropdownContent}>
                          {CATEGORIES.map((item) => (
                            <TouchableOpacity
                              key={item.value}
                              style={[
                                styles.dropdownOption,
                                category === item.value && styles.dropdownOptionSelected
                              ]}
                              onPress={() => {
                                setCategory(item.value);
                                setShowCategoryDropdown(false);
                              }}
                            >
                              <View style={styles.privacyIconContainer}>
                                <MaterialIcons name={item.icon} size={20} color={category === item.value ? '#FF9500' : '#666'} />
                              </View>
                              <View style={styles.dropdownTextContainer}>
                                <Text style={[
                                  styles.dropdownOptionText,
                                  category === item.value && { color: '#FF9500' }
                                ]}>
                                  {item.label}
                                </Text>
                              </View>
                              {category === item.value && (
                                <MaterialIcons name="check" size={20} color="#FF9500" />
                              )}
                            </TouchableOpacity>
                          ))}
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>

                                  {/* Coins to Join */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Coins to Join</Text>
                    <View style={[styles.inputContainer, errors.coinsToJoin && styles.errorBorder]}>
                      <MaterialIcons name="monetization-on" size={20} color="#FF9500" style={styles.inputIcon} />
                      <TextInput
                        style={[styles.input, styles.inputWithIcon]}
                        placeholder="0 (free)"
                        placeholderTextColor="#777"
                        value={coinsToJoin}
                        onChangeText={(text) => {
                          setCoinsToJoin(text.replace(/[^0-9]/g, ''));
                          setErrors({ ...errors, coinsToJoin: '' });
                        }}
                        keyboardType="numeric"
                      />
                    </View>
                    {errors.coinsToJoin && <Text style={styles.errorText}>{errors.coinsToJoin}</Text>}
                  </View>
                  
                  {/* Description */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Description</Text>
                    <View style={styles.textAreaContainer}>
                      <TextInput
                        style={styles.textArea}
                        placeholder="What's your group about?"
                        placeholderTextColor="#666"
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        maxLength={200}
                        textAlignVertical="top"
                      />
                      <Text style={styles.charCount}>{description.length}/200</Text>
                    </View>
                  </View>
              </>
            )}

            {/* Standard Group Options */}
            {groupType === 'standard' && (
              <>
                                  {/* Privacy Settings as Dropdown */}
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Privacy</Text>
                    <TouchableOpacity
                      style={styles.dropdownSelector}
                      onPress={() => setShowPrivacyDropdown(!showPrivacyDropdown)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.dropdownHeader}>
                        <View style={styles.dropdownIconTextContainer}>
                          <View style={styles.privacyIconContainer}>
                            <MaterialIcons 
                              name={
                                privacy === 'public' ? 'public' : 
                                privacy === 'private' ? 'lock' : 'mail'
                              } 
                              size={20} 
                              color="#0095F6" 
                            />
                          </View>
                          <View style={styles.dropdownTextContainer}>
                            <Text style={styles.dropdownSelectedText}>
                              {privacy === 'public' ? 'Public' : 
                               privacy === 'private' ? 'Private' : 'Invite-only'}
                            </Text>
                            <Text style={styles.dropdownSubtext}>
                              {privacy === 'public' ? 'Anyone can find and join' : 
                               privacy === 'private' ? 'Only members can see content' : 'Join by invitation only'}
                            </Text>
                          </View>
                        </View>
                        <MaterialIcons
                          name={showPrivacyDropdown ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                          size={24}
                          color="#888"
                        />
                      </View>
                      
                      {showPrivacyDropdown && (
                        <View style={styles.dropdownContent}>
                          <TouchableOpacity
                            style={[
                              styles.dropdownOption,
                              privacy === 'public' && styles.dropdownOptionSelected
                            ]}
                            onPress={() => {
                              setPrivacy('public');
                              setShowPrivacyDropdown(false);
                            }}
                          >
                            <View style={styles.privacyIconContainer}>
                              <MaterialIcons name="public" size={20} color={privacy === 'public' ? '#0095F6' : '#666'} />
                            </View>
                            <View style={styles.dropdownTextContainer}>
                              <Text style={[
                                styles.dropdownOptionText,
                                privacy === 'public' && styles.dropdownOptionTextSelected
                              ]}>
                                Public
                              </Text>
                              <Text style={styles.dropdownOptionSubtext}>
                                Anyone can find and join
                              </Text>
                            </View>
                            {privacy === 'public' && (
                              <MaterialIcons name="check" size={20} color="#0095F6" />
                            )}
                          </TouchableOpacity>
                          
                          <TouchableOpacity
                            style={[
                              styles.dropdownOption,
                              privacy === 'private' && styles.dropdownOptionSelected
                            ]}
                            onPress={() => {
                              setPrivacy('private');
                              setShowPrivacyDropdown(false);
                            }}
                          >
                            <View style={styles.privacyIconContainer}>
                              <MaterialIcons name="lock" size={20} color={privacy === 'private' ? '#0095F6' : '#666'} />
                            </View>
                            <View style={styles.dropdownTextContainer}>
                              <Text style={[
                                styles.dropdownOptionText,
                                privacy === 'private' && styles.dropdownOptionTextSelected
                              ]}>
                                Private
                              </Text>
                              <Text style={styles.dropdownOptionSubtext}>
                                Only members can see content
                              </Text>
                            </View>
                            {privacy === 'private' && (
                              <MaterialIcons name="check" size={20} color="#0095F6" />
                            )}
                          </TouchableOpacity>
                          
                          <TouchableOpacity
                            style={[
                              styles.dropdownOption,
                              privacy === 'invite-only' && styles.dropdownOptionSelected
                            ]}
                            onPress={() => {
                              setPrivacy('invite-only');
                              setShowPrivacyDropdown(false);
                            }}
                          >
                            <View style={styles.privacyIconContainer}>
                              <MaterialIcons name="mail" size={20} color={privacy === 'invite-only' ? '#0095F6' : '#666'} />
                            </View>
                            <View style={styles.dropdownTextContainer}>
                              <Text style={[
                                styles.dropdownOptionText,
                                privacy === 'invite-only' && styles.dropdownOptionTextSelected
                              ]}>
                                Invite-only
                              </Text>
                              <Text style={styles.dropdownOptionSubtext}>
                                Join by invitation only
                              </Text>
                            </View>
                            {privacy === 'invite-only' && (
                              <MaterialIcons name="check" size={20} color="#0095F6" />
                            )}
                          </TouchableOpacity>
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>

                {/* Tags */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Tags</Text>
                  <Text style={styles.sectionSubtitle}>Help people discover your group (max 5 tags)</Text>
                  
                  {/* Selected Tags */}
                  <View style={styles.selectedTagsContainer}>
                    {selectedTags.map((tag) => (
                      <View key={tag.id} style={styles.selectedTag}>
                        <Text style={styles.selectedTagText}>{tag.name}</Text>
                        <TouchableOpacity 
                          onPress={() => toggleTag(tag)}
                          hitSlop={{top: 10, right: 10, bottom: 10, left: 10}}
                        >
                          <MaterialIcons name="close" size={16} color="#0095F6" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                  
                  {/* Custom Tag Input */}
                  {selectedTags.length < 5 && (
                    <View style={styles.customTagContainer}>
                      <TextInput
                        style={styles.customTagInput}
                        placeholder="Add a custom tag..."
                        placeholderTextColor="#666"
                        value={customTagInput}
                        onChangeText={setCustomTagInput}
                        onSubmitEditing={() => {
                          const tagName = customTagInput.trim();
                          if (tagName && !selectedTags.find(t => t.name.toLowerCase() === tagName.toLowerCase())) {
                            const newTag = { id: `custom-${Date.now()}`, name: tagName };
                            setSelectedTags([...selectedTags, newTag]);
                            setCustomTagInput('');
                          }
                        }}
                        maxLength={20}
                        returnKeyType="done"
                      />
                    </View>
                  )}
                  
                  {/* Suggested Tags */}
                  <Text style={[styles.sectionSubtitle, {marginTop: 16}]}>Suggested tags</Text>
                  <View style={styles.tagsContainer}>
                    {SUGGESTED_TAGS.map((tag) => {
                      const isSelected = selectedTags.find(t => t.id === tag.id);
                      if (isSelected || selectedTags.length >= 5) return null;
                      return (
                        <TouchableOpacity
                          key={tag.id}
                          style={[styles.tag, isSelected && styles.tagSelected]}
                          onPress={() => toggleTag(tag)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.tagText, isSelected && styles.tagTextSelected]}>
                            {tag.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Max Members */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Max Members</Text>
                  <View style={[styles.inputContainer, errors.maxMembers && styles.errorBorder]}>
                    <MaterialCommunityIcons name="account-group" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, styles.inputWithIcon]}
                      placeholder="No limit"
                      placeholderTextColor="#666"
                      value={maxMembers}
                      onChangeText={(text) => {
                        setMaxMembers(text.replace(/[^0-9]/g, ''));
                        setErrors({ ...errors, maxMembers: '' });
                      }}
                      keyboardType="numeric"
                    />
                  </View>
                  {errors.maxMembers && <Text style={styles.errorText}>{errors.maxMembers}</Text>}
                </View>
                
                {/* Description */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Description</Text>
                  <View style={styles.textAreaContainer}>
                    <TextInput
                      style={styles.textArea}
                      placeholder="What's your group about?"
                      placeholderTextColor="#666"
                      value={description}
                      onChangeText={setDescription}
                      multiline
                      maxLength={200}
                      textAlignVertical="top"
                    />
                    <Text style={styles.charCount}>{description.length}/200</Text>
                  </View>
                </View>
              </>
            )}

            {/* Single Group Button */}
            <View style={styles.buttonsContainer}>
              {groupType === 'dynamic' ? (
                <TouchableOpacity
                  style={[styles.createButton, { backgroundColor: '#FF9500' }]}
                  onPress={handleCreateGroup}
                  disabled={isCreating}
                  activeOpacity={0.8}
                >
                  {isCreating ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.createButtonText}>Create Dynamic Group</Text>
                  )}
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.createButton, { backgroundColor: '#0095F6' }]}
                  onPress={handleCreateGroup}
                  disabled={isCreating}
                  activeOpacity={0.8}
                >
                  {isCreating ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.createButtonText}>Create Standard Group</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Image Picker Modal */}
      <Modal
        visible={showImagePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowImagePicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowImagePicker(false)}
        >
          <View style={styles.imagePickerModal}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Choose Image</Text>
            
            <TouchableOpacity
              style={styles.imagePickerOption}
              onPress={() => handleImagePicker('camera')}
            >
              <View style={styles.imagePickerIconContainer}>
                <MaterialIcons name="camera-alt" size={24} color="#4A90E2" />
              </View>
              <Text style={styles.imagePickerText}>Take Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.imagePickerOption}
              onPress={() => handleImagePicker('gallery')}
            >
              <View style={styles.imagePickerIconContainer}>
                <MaterialIcons name="photo-library" size={24} color="#4A90E2" />
              </View>
              <Text style={styles.imagePickerText}>Choose from Gallery</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowImagePicker(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#222',
    backgroundColor: '#0D0D0D',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  headerCreateButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCreateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 80,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#fff',
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#777',
    marginBottom: 10,
    marginLeft: 4,
  },
  required: {
    color: '#FF4444',
  },
  // Additional section styles
  sectionDivider: {
    height: 1,
    backgroundColor: '#222',
    marginVertical: 20,
    marginHorizontal: 16,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9500',
    marginBottom: 16,
    marginLeft: 4,
  },
  standardSectionHeader: {
    color: '#0095F6',
  },
  // Dropdown styles
  dropdownSelector: {
    backgroundColor: '#121212',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    overflow: 'hidden',
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  dropdownIconTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dropdownTextContainer: {
    flex: 1,
  },
  dropdownSelectedText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 3,
  },
  dropdownSubtext: {
    fontSize: 13,
    color: '#888',
  },
  dropdownContent: {
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: '#121212',
  },
  dropdownOptionSelected: {
    backgroundColor: 'rgba(0, 149, 246, 0.05)',
  },
  dropdownOptionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#fff',
    marginBottom: 3,
  },
  dropdownOptionTextSelected: {
    color: '#0095F6',
    fontWeight: '600',
  },
  dropdownOptionSubtext: {
    fontSize: 13,
    color: '#777',
  },
  coverImageContainer: {
    height: 180,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: '#333',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverImageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  changeImageText: {
    color: '#fff',
    marginTop: 8,
    fontSize: 13,
    fontWeight: '500',
  },
  uploadPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadText: {
    color: '#fff',
    fontSize: 15,
    marginTop: 10,
    fontWeight: '500',
  },
  uploadSubtext: {
    color: '#777',
    fontSize: 13,
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121212',
    borderRadius: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#333',
    height: 48,
  },
  input: {
    flex: 1,
    height: 46,
    color: '#fff',
    fontSize: 15,
    fontWeight: '400',
  },
  inputWithIcon: {
    marginLeft: 10,
  },
  inputIcon: {
    marginRight: 8,
    opacity: 0.7,
  },
  charCount: {
    color: '#777',
    fontSize: 11,
    fontWeight: '400',
  },
  textAreaContainer: {
    backgroundColor: '#121212',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  textArea: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '400',
    minHeight: 100,
    maxHeight: 140,
    lineHeight: 20,
  },
  // Note: We've removed duration, category container styles and toggles as we're using dropdowns now
  // Keep only the privacy icon container style that's used in the dropdown
  privacyIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#222',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  selectedTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginVertical: 10,
  },
  selectedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 149, 246, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 149, 246, 0.3)',
    marginBottom: 6,
  },
  selectedTagText: {
    color: '#0095F6',
    fontSize: 13,
    fontWeight: '600',
    marginRight: 8,
  },
  customTagContainer: {
    marginTop: 10,
    marginBottom: 12,
  },
  customTagInput: {
    backgroundColor: '#121212',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 14,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 8,
  },
  tagSelected: {
    backgroundColor: '#121212',
    borderColor: '#0095F6',
  },
  tagText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '500',
  },
  tagTextSelected: {
    fontWeight: '600',
    color: '#0095F6',
  },
  // Buttons styles
  buttonsContainer: {
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 40,
  },
  createButton: {
    backgroundColor: '#0095F6',
    borderRadius: 8,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  errorBorder: {
    borderColor: '#FF4444',
  },
  errorText: {
    color: '#FF4444',
    fontSize: 12,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  imagePickerModal: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#666',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 24,
  },
  imagePickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  imagePickerIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  imagePickerText: {
    fontSize: 16,
    color: '#fff',
  },
  cancelButton: {
    marginTop: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
});

export default CreateGroupScreen; 