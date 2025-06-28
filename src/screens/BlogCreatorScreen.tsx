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
  StatusBar,
  Dimensions,
  Modal,
  SafeAreaView,
  Switch
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { WebView } from 'react-native-webview';
import * as ImagePicker from 'react-native-image-crop-picker';

// Get screen dimensions
const { height } = Dimensions.get('window');

// Interface for the navigation prop
type BlogCreatorScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'BlogCreatorScreen'
>;

// Interface for the component props
interface BlogCreatorScreenProps {
  navigation: BlogCreatorScreenNavigationProp;
}

// Blog categories
const BLOG_CATEGORIES = [
  { id: 'technology', name: 'Technology' },
  { id: 'lifestyle', name: 'Lifestyle' },
  { id: 'health', name: 'Health' },
  { id: 'business', name: 'Business' },
  { id: 'entertainment', name: 'Entertainment' },
  { id: 'travel', name: 'Travel' },
  { id: 'food', name: 'Food' },
  { id: 'fashion', name: 'Fashion' },
  { id: 'fitness', name: 'Fitness' },
  { id: 'education', name: 'Education' },
  { id: 'other', name: 'Other' }
];

const BlogCreatorScreen: React.FC<BlogCreatorScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);
  const webViewRef = useRef<WebView>(null);
  
  // State variables
  const [blogTitle, setBlogTitle] = useState('');
  const [blogDescription, setBlogDescription] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [editorReady, setEditorReady] = useState(false);
  const [visibility, setVisibility] = useState<'public' | 'followers' | 'private' | 'link-only'>('public');
  const [showVisibilityModal, setShowVisibilityModal] = useState(false);
  const [blogType, setBlogType] = useState<'free' | 'premium'>('free');
  const [unlockCoins, setUnlockCoins] = useState<number>(5);
  const [redirectEnabled, setRedirectEnabled] = useState<boolean>(false);
  const [redirectTimer, setRedirectTimer] = useState<number>(10);
  const [redirectLink, setRedirectLink] = useState<string>('');
  const [redirectOptions, setRedirectOptions] = useState<number>(1);
  const [showLinkModal, setShowLinkModal] = useState<boolean>(false);
  const [linkUrl, setLinkUrl] = useState<string>('https://');
  const [validationErrors, setValidationErrors] = useState<{
    title?: string;
    content?: string;
    coverImage?: string;
    category?: string;
  }>({});
  
  // Animation values
  const headerOpacity = useRef(new Animated.Value(1)).current;
  const publishButtonOpacity = useRef(new Animated.Value(1)).current;

  // Simple direct editor implementation
  const tinyMCEHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link href="https://cdn.tiny.cloud/1/no-api-key/tinymce/6/tinymce.min.css" rel="stylesheet">
      <script src="https://cdn.tiny.cloud/1/no-api-key/tinymce/6/tinymce.min.js"></script>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        html, body {
          margin: 0;
          padding: 0;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #121212;
          color: white;
          height: 100%;
        }
        
        #editor-container {
          display: flex;
          flex-direction: column;
          height: 100%;
          position: relative;
          border-radius: 8px;
          overflow: hidden;
        }
        
        #editor {
          height: 350px;
          color: #eee;
          font-size: 16px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          background-color: #121212;
          border: 1px solid #333;
          padding: 8px;
        }
        
        .fr-box.fr-dark {
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #333;
        }
        
        .fr-box.fr-basic.fr-dark .fr-wrapper {
          background: #1a1a1a;
          border: none;
        }
        
        .fr-box.fr-basic.fr-dark .fr-toolbar {
          background: #252525;
          border: none;
          border-bottom: 1px solid #333;
          padding: 8px 4px;
        }
        
        .fr-box.fr-basic .fr-element {
          color: #eee;
          padding: 20px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          line-height: 1.6;
          font-size: 16px;
        }
        
        .fr-toolbar .fr-command.fr-btn,
        .fr-popup .fr-command.fr-btn {
          color: #eee;
          width: 36px;
          height: 36px;
          margin: 2px;
        }
        
        .fr-toolbar .fr-command.fr-btn.fr-active,
        .fr-popup .fr-command.fr-btn.fr-active {
          color: #0095f6;
          background: rgba(0, 149, 246, 0.15);
          border-radius: 6px;
        }
        
        .fr-toolbar .fr-command.fr-btn:hover,
        .fr-popup .fr-command.fr-btn:hover {
          background: #333;
          border-radius: 6px;
        }
        
        .fr-toolbar .fr-command.fr-btn i,
        .fr-popup .fr-command.fr-btn i {
          color: #eee;
          font-size: 14px;
        }
        
        .fr-toolbar .fr-command.fr-btn.fr-active i,
        .fr-popup .fr-command.fr-btn.fr-active i {
          color: #0095f6;
        }
        
        .fr-separator {
          background: #333;
          height: 28px;
          margin: 4px 6px;
        }
        
        .fr-second-toolbar {
          background: #252525;
          border: none;
          border-top: 1px solid #333;
          padding: 8px;
        }
        
        .fr-element p {
          margin-bottom: 16px;
          font-size: 16px;
        }
        
        .fr-element h1, .fr-element h2, .fr-element h3 {
          color: #fff;
          margin-top: 28px;
          margin-bottom: 16px;
          font-weight: 600;
          letter-spacing: -0.02em;
        }
        
        .fr-element h1 {
          font-size: 26px;
          border-bottom: 1px solid #333;
          padding-bottom: 10px;
        }
        
        .fr-element h2 {
          font-size: 22px;
        }
        
        .fr-element h3 {
          font-size: 18px;
        }
        
        .fr-element a {
          color: #0095f6;
          text-decoration: none;
        }
        
        .fr-element blockquote {
          border-left: 3px solid #0095f6;
          margin-left: 0;
          padding-left: 16px;
          color: #bbb;
          font-style: italic;
        }
        
        .fr-element ul, .fr-element ol {
          padding-left: 24px;
          margin-bottom: 16px;
        }
        
        .fr-element li {
          margin-bottom: 6px;
        }
        
        .fr-element img {
          max-width: 100%;
          margin: 12px 0;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        }
        
        .fr-placeholder {
          color: #777;
          font-style: normal;
          font-family: 'Inter', sans-serif;
        }
        
        .fr-popup {
          background: #252525;
          border-color: #333;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }
        
        .fr-popup .fr-input-line input, 
        .fr-popup .fr-input-line textarea {
          color: #eee;
          border-color: #444;
          background: #1a1a1a;
          border-radius: 4px;
          padding: 8px 12px;
          font-family: 'Inter', sans-serif;
        }
        
        .fr-popup .fr-color-hex-layer .fr-color-set > span {
          border-radius: 4px;
        }
        
        .fr-popup .fr-action-buttons button {
          background: #0095f6;
          color: white;
          border-radius: 4px;
          padding: 8px 16px;
          font-weight: 500;
          font-family: 'Inter', sans-serif;
          border: none;
        }
        
        .fr-popup .fr-action-buttons button:hover {
          background: #007ad6;
        }
        
        .fr-toolbar .fr-btn-grp {
          margin: 0 4px;
        }
        
        .fr-popup .fr-buttons {
          border-bottom: 1px solid #333;
          padding: 8px;
        }
        
        .fr-dropdown-menu {
          background: #252525;
          border-color: #333;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        }
        
        .fr-dropdown-menu li a {
          color: #eee;
        }
        
        .fr-dropdown-menu li a:hover {
          background: #333;
        }
        
        .fr-dropdown-menu li.fr-active a {
          color: #0095f6;
          background: rgba(0, 149, 246, 0.15);
        }
        
        .fr-toolbar .fr-newline {
          margin: 6px 0;
        }
      </style>
    </head>
    <body>
      <div id="editor-container">
        <textarea id="editor"></textarea>
      </div>
      
      <script>
        document.addEventListener('DOMContentLoaded', function() {
          // Initialize TinyMCE editor
          tinymce.init({
            selector: '#editor',
            plugins: 'link image lists table code',
            toolbar: 'undo redo | blocks | bold italic | alignleft aligncenter alignright | indent outdent | bullist numlist | link image | table | code',
            skin: 'oxide-dark',
            content_css: 'dark',
            menubar: false,
            statusbar: false,
            height: 350,
            placeholder: 'Write your blog content here...',
            setup: function(editor) {
              editor.on('init', function() {
                // Notify React Native that the editor is ready
                setTimeout(() => {
                  window.ReactNativeWebView.postMessage(JSON.stringify({type: 'editor-ready'}));
                }, 500);
              });
              
              editor.on('change', function() {
                // Send content to React Native
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'content-change',
                  content: editor.getContent()
                }));
              });
            }
          });
        });
      </script>
    </body>
    </html>
  `;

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

  // Handle WebView messages
  const handleWebViewMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'editor-ready') {
        setEditorReady(true);
      } else if (data.type === 'content-change') {
        setBlogContent(data.content);
      }
    } catch (error) {
      console.error('Failed to parse WebView message:', error);
    }
  };

  // Handle cover image picker
  const handleSelectCoverImage = () => {
    ImagePicker.openPicker({
      width: 1200,
      height: 800,
      cropping: true,
      includeBase64: true,
      mediaType: 'photo',
    }).then((image: any) => {
      if (image.data) {
        const base64Image = `data:${image.mime};base64,${image.data}`;
        setCoverImage(base64Image);
      }
    }).catch(_error => {
      console.log('Cover image selection cancelled or failed');
    });
  };

  // Handle adding a new tag
  const handleAddTag = () => {
    if (newTag && !tags.includes(newTag) && tags.length < 5) {
      setTags([...tags, newTag]);
      setNewTag('');
    } else if (tags.length >= 5) {
      Alert.alert('Limit Reached', 'You can add a maximum of 5 tags.');
    }
  };

  // Handle removing a tag
  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  // Handle publishing blog
  const handlePublishBlog = () => {
    // Validate blog data
    const errors: {
      title?: string;
      content?: string;
      coverImage?: string;
      category?: string;
    } = {};
    
    // Title is mandatory
    if (!blogTitle.trim()) {
      errors.title = 'Blog title is required (mandatory)';
    }
    
    // Content is required
    if (!blogContent.trim()) {
      errors.content = 'Blog content is required';
    }
    
    // Cover image is mandatory
    if (!coverImage) {
      errors.coverImage = 'Cover image is required (mandatory)';
    }
    
    // Category is mandatory
    if (!selectedCategory) {
      errors.category = 'Please select a category (mandatory)';
    }
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      
      // Scroll to the first error
      if (errors.title) {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      } else if (errors.coverImage) {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }
      
      return;
    }
    
    // Clear validation errors
    setValidationErrors({});
    setIsUploading(true);

    // Blog data to be sent to backend
    const blogData = {
      title: blogTitle,
      description: blogDescription,
      content: blogContent,
      coverImage,
      category: selectedCategory,
      tags,
      visibility,
      blogType,
      unlockCoins: blogType === 'premium' ? unlockCoins : 0,
      redirectEnabled,
      redirectOptions: redirectEnabled ? redirectOptions : 0,
      redirectTimer: redirectEnabled ? redirectTimer : 0,
      redirectLink: redirectEnabled ? redirectLink : '',
      createdAt: new Date().toISOString(),
    };
    
    console.log('Publishing blog:', blogData);

    // Simulate upload process
    setTimeout(() => {
      setIsUploading(false);
      Alert.alert(
        'Blog Published',
        `Your blog has been published successfully as ${visibility}!`,
        [
          { 
            text: 'OK', 
            onPress: () => navigation.navigate('BlogScreen') 
          }
        ]
      );
    }, 2000);

    // In a real app, here you would send the blog data to your backend
  };

  const handleSelectImage = () => {
    // Function to handle image selection for the editor
    ImagePicker.openPicker({
      width: 800,
      height: 600,
      cropping: true,
      includeBase64: true,
      mediaType: 'photo',
    }).then((image: any) => {
      if (image.data) {
        const base64Image = `data:${image.mime};base64,${image.data}`;
        webViewRef.current?.injectJavaScript(`
          if (tinymce.activeEditor) {
            tinymce.activeEditor.execCommand('mceInsertContent', false, '<img src="${base64Image}" style="max-width: 100%; height: auto;" />');
          }
          true;
        `);
      }
    }).catch(_error => {
      console.log('Image selection cancelled or failed');
    });
  };

  // Render header section
  const renderHeader = () => {
    return (
      <View 
        style={[
          styles.header,
          { paddingTop: insets.top }
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            Alert.alert(
              'Discard Changes?',
              'If you go back now, your blog draft will be lost.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() }
              ]
            );
          }}
        >
          <MaterialIcons name="arrow-back" size={22} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Blog</Text>
        <TouchableOpacity
          style={styles.doneButton}
          onPress={handlePublishBlog}
          disabled={isUploading}
        >
          {isUploading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={styles.publishText}>Publish</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  // Render categories modal
  const renderCategoriesModal = () => {
    return (
      <Modal
        visible={showCategories}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategories(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategories(false)}>
                <MaterialIcons name="close" size={24} color="white" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.categoriesList}>
              {BLOG_CATEGORIES.map(category => (
                <TouchableOpacity
                  key={category.id}
                  style={styles.categoryItem}
                  onPress={() => {
                    setSelectedCategory(category.id);
                    setValidationErrors(prev => ({...prev, category: undefined}));
                    setShowCategories(false);
                  }}
                >
                  <Text style={styles.categoryText}>{category.name}</Text>
                  {selectedCategory === category.id && (
                    <MaterialIcons name="check" size={20} color="#0095f6" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };
  
  // Render visibility selector modal
  const renderVisibilityModal = () => {
    const visibilityOptions = [
      { id: 'public', name: 'Public', icon: 'earth', description: 'Anyone can see this blog post' },
      { id: 'followers', name: 'Followers', icon: 'people', description: 'Only your followers can see this blog post' },
      { id: 'private', name: 'Private', icon: 'lock-closed', description: 'Only you can see this blog post' },
      { id: 'link-only', name: 'Link Only', icon: 'link', description: 'Only people with the link can see this blog post' },
    ];
    
    return (
      <Modal
        visible={showVisibilityModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowVisibilityModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Post Visibility</Text>
              <TouchableOpacity onPress={() => setShowVisibilityModal(false)}>
                <MaterialIcons name="close" size={24} color="white" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.visibilityOptions}>
              {visibilityOptions.map(option => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.visibilityOption,
                    visibility === option.id && styles.selectedVisibilityOption
                  ]}
                  onPress={() => {
                    setVisibility(option.id as 'public' | 'followers' | 'private' | 'link-only');
                    setShowVisibilityModal(false);
                  }}
                >
                  <View style={styles.visibilityIconContainer}>
                    <Ionicons name={option.icon} size={24} color={visibility === option.id ? "#0095f6" : "white"} />
                  </View>
                  
                  <View style={styles.visibilityTextContainer}>
                    <Text style={styles.visibilityName}>{option.name}</Text>
                    <Text style={styles.visibilityDescription}>{option.description}</Text>
                  </View>
                  
                  {visibility === option.id && (
                    <MaterialIcons name="check" size={24} color="#0095f6" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {renderHeader()}
      
      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView 
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Cover Image */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cover Image <Text style={styles.requiredMark}>*</Text></Text>
          <TouchableOpacity 
              style={[styles.coverImageContainer, validationErrors.coverImage && styles.errorBorder]}
            onPress={handleSelectCoverImage}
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
          {validationErrors.coverImage && !coverImage && (
              <Text style={styles.errorText}>{validationErrors.coverImage}</Text>
          )}
          </View>
          
          {/* Blog Title */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Blog Title <Text style={styles.requiredMark}>*</Text></Text>
            <View style={[styles.inputContainer, !blogTitle && validationErrors.title && styles.errorBorder]}>
              <MaterialIcons name="title" size={20} color="#0095f6" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.inputWithIcon]}
                placeholder="Enter your blog title"
                placeholderTextColor="#777"
                value={blogTitle}
                onChangeText={(text) => {
                  setBlogTitle(text);
                  setValidationErrors(prev => ({...prev, title: undefined}));
                }}
                maxLength={100}
              />
            </View>
            {validationErrors.title && !blogTitle && (
              <Text style={styles.errorText}>{validationErrors.title}</Text>
            )}
          </View>
          
          {/* Short Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Short Description</Text>
            <View style={styles.textAreaContainer}>
            <TextInput
                style={styles.textArea}
                placeholder="Add a short description for your blog"
                placeholderTextColor="#666"
              value={blogDescription}
              onChangeText={setBlogDescription}
                multiline
              maxLength={200}
                textAlignVertical="top"
            />
              <Text style={styles.charCount}>{blogDescription.length}/200</Text>
            </View>
          </View>
          
          {/* Category & Visibility Row */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category <Text style={styles.requiredMark}>*</Text></Text>
              <TouchableOpacity 
              style={[styles.dropdownSelector, !selectedCategory && validationErrors.category && styles.errorBorder]}
                onPress={() => setShowCategories(true)}
              activeOpacity={0.7}
            >
              <View style={styles.dropdownHeader}>
                <View style={styles.dropdownIconTextContainer}>
                  <View style={styles.privacyIconContainer}>
                    <MaterialIcons 
                      name="category" 
                      size={20} 
                      color="#0095f6" 
                    />
                  </View>
                  <View style={styles.dropdownTextContainer}>
                    <Text style={styles.dropdownSelectedText}>
                  {selectedCategory ? 
                    BLOG_CATEGORIES.find(cat => cat.id === selectedCategory)?.name : 
                    'Select Category'
                  }
                </Text>
                    <Text style={styles.dropdownSubtext}>
                      What type of content is this blog
                    </Text>
                  </View>
                </View>
                <MaterialIcons
                  name="keyboard-arrow-down"
                  size={24}
                  color="#888"
                />
              </View>
              </TouchableOpacity>
              {validationErrors.category && !selectedCategory && (
                <Text style={styles.errorText}>{validationErrors.category}</Text>
              )}
            </View>
            
          {/* Visibility */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Visibility</Text>
              <TouchableOpacity 
              style={styles.dropdownSelector}
                onPress={() => setShowVisibilityModal(true)}
              activeOpacity={0.7}
            >
              <View style={styles.dropdownHeader}>
                <View style={styles.dropdownIconTextContainer}>
                  <View style={styles.privacyIconContainer}>
                    <MaterialIcons 
                      name="visibility" 
                      size={20} 
                      color="#0095f6" 
                    />
                  </View>
                  <View style={styles.dropdownTextContainer}>
                    <Text style={styles.dropdownSelectedText}>
                  {visibility === 'public' ? 'Public' : 
                   visibility === 'followers' ? 'Followers' : 
                   visibility === 'private' ? 'Private' : 'Link Only'}
                </Text>
                    <Text style={styles.dropdownSubtext}>
                      Who can see this blog post
                    </Text>
            </View>
          </View>
                <MaterialIcons
                  name="keyboard-arrow-down"
                  size={24}
                  color="#888"
                />
              </View>
              </TouchableOpacity>
            </View>
            
          {/* Blog Type Row (Free/Premium) */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Blog Type</Text>
            <View style={styles.blogTypeContainer}>
              <TouchableOpacity
                style={[
                  styles.blogTypeCard, 
                  blogType === 'free' && styles.blogTypeCardActive
                ]}
                onPress={() => setBlogType('free')}
                activeOpacity={0.7}
              >
                <View style={styles.blogTypeHeader}>
                  <View style={[styles.blogTypeIconContainer, blogType === 'free' && styles.blogTypeIconContainerActive]}>
                <MaterialIcons 
                  name="public" 
                      size={24} 
                  color={blogType === 'free' ? '#fff' : '#999'} 
                />
                  </View>
                  <View style={styles.blogTypeBadge}>
                    <Text style={styles.blogTypeBadgeText}>Free</Text>
                  </View>
                </View>
                <Text style={styles.blogTypeDescription}>
                  Available to everyone without any cost
                </Text>
                {blogType === 'free' && (
                  <View style={styles.blogTypeSelectedIndicator} />
                )}
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.blogTypeCard, 
                  blogType === 'premium' && styles.blogTypeCardActive
                ]}
                onPress={() => setBlogType('premium')}
                activeOpacity={0.7}
              >
                <View style={styles.blogTypeHeader}>
                  <View style={[styles.blogTypeIconContainer, blogType === 'premium' && styles.blogTypeIconContainerActive]}>
                <MaterialIcons 
                  name="stars" 
                      size={24} 
                  color={blogType === 'premium' ? '#fff' : '#999'} 
                />
                  </View>
                  <View style={[styles.blogTypeBadge, styles.premiumBadge]}>
                    <Text style={styles.blogTypeBadgeText}>Premium</Text>
                  </View>
                </View>
                <Text style={styles.blogTypeDescription}>
                  Readers need coins to unlock content
                </Text>
                {blogType === 'premium' && (
                  <View style={styles.blogTypeSelectedIndicator} />
                )}
              </TouchableOpacity>
            </View>
            
            {blogType === 'premium' && (
              <View style={styles.premiumOptionsContainer}>
                <Text style={styles.premiumOptionLabel}>Coins to Unlock</Text>
              <View style={styles.coinSelectorContainer}>
                  <TouchableOpacity
                    style={[styles.coinButton, unlockCoins === 1 && styles.coinButtonDisabled]}
                    onPress={() => setUnlockCoins(Math.max(1, unlockCoins - 1))}
                    disabled={unlockCoins === 1}
                  >
                    <MaterialIcons name="remove" size={18} color={unlockCoins === 1 ? "#555" : "white"} />
                  </TouchableOpacity>
                  
                  <View style={styles.coinValueContainer}>
                    <MaterialIcons name="monetization-on" size={18} color="#FFD700" />
                    <Text style={styles.coinValue}>{unlockCoins}</Text>
                  </View>
                  
                  <TouchableOpacity
                    style={[styles.coinButton, unlockCoins === 100 && styles.coinButtonDisabled]}
                    onPress={() => setUnlockCoins(Math.min(100, unlockCoins + 1))}
                    disabled={unlockCoins === 100}
                  >
                    <MaterialIcons name="add" size={18} color={unlockCoins === 100 ? "#555" : "white"} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* Redirect Options */}
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Redirect Page System</Text>
              <TouchableOpacity 
                style={styles.infoButton}
                onPress={() => Alert.alert('Redirect System', 'Create a custom page that shows options before redirecting users to your external link.')}
              >
                <MaterialIcons name="info-outline" size={16} color="#999" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.toggleContainer}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleTitle}>Enable redirect system</Text>
                <Text style={styles.toggleDescription}>Create a custom redirect page</Text>
                </View>
              <Switch
                trackColor={{ false: '#3e3e3e', true: '#0095f6' }}
                thumbColor={redirectEnabled ? '#fff' : '#f4f3f4'}
                ios_backgroundColor="#3e3e3e"
                onValueChange={() => setRedirectEnabled(!redirectEnabled)}
                value={redirectEnabled}
              />
            </View>
            
            {redirectEnabled && (
              <View style={styles.redirectSettingsContainer}>
                <View style={styles.redirectSettingItem}>
                  <Text style={styles.redirectSettingLabel}>Number of Options</Text>
                  <View style={styles.optionsNumberSelector}>
                    {[1, 2, 3].map(num => (
                      <TouchableOpacity
                        key={num}
                        style={[
                          styles.optionNumberButton,
                          redirectOptions === num && styles.optionNumberButtonActive
                        ]}
                        onPress={() => setRedirectOptions(num)}
                      >
                        <Text style={[
                          styles.optionNumberText,
                          redirectOptions === num && styles.optionNumberTextActive
                        ]}>{num}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                
                <View style={styles.redirectSettingItem}>
                  <Text style={styles.redirectSettingLabel}>Timer Duration <Text style={styles.requiredMark}>*</Text></Text>
                  <View style={styles.timerSelectorContainer}>
                    <TouchableOpacity
                      style={styles.timerButton}
                      onPress={() => setRedirectTimer(Math.max(5, redirectTimer - 1))}
                    >
                      <MaterialIcons name="remove" size={18} color="white" />
                    </TouchableOpacity>
                    
                    <View style={styles.timerValueContainer}>
                      <MaterialIcons name="timer" size={18} color="#0095f6" style={{marginRight: 8}} />
                      <Text style={styles.timerValue}>{redirectTimer} seconds</Text>
                    </View>
                    
                    <TouchableOpacity
                      style={styles.timerButton}
                      onPress={() => setRedirectTimer(Math.min(20, redirectTimer + 1))}
                    >
                      <MaterialIcons name="add" size={18} color="white" />
                    </TouchableOpacity>
                  </View>
                </View>
                
                <View style={styles.redirectSettingItem}>
                  <Text style={styles.redirectSettingLabel}>Destination URL <Text style={styles.requiredMark}>*</Text></Text>
                  <View style={styles.inputContainer}>
                    <MaterialIcons name="link" size={20} color="#0095f6" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, styles.inputWithIcon]}
                      placeholder="https://example.com"
                      placeholderTextColor="#777"
                      value={redirectLink}
                      onChangeText={setRedirectLink}
                      keyboardType="url"
                      autoCapitalize="none"
                    />
                  </View>
                  {!redirectLink.trim() && (
                    <Text style={styles.errorText}>Destination URL is required</Text>
                  )}
                </View>
              </View>
            )}
          </View>

          {/* Tags Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tags <Text style={styles.optionalText}>(Optional - Max 5)</Text></Text>
            <View style={styles.tagInputContainer}>
              <View style={styles.inputContainer}>
                <MaterialIcons name="local-offer" size={20} color="#0095f6" style={styles.inputIcon} />
              <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                placeholder="Add tag and press Enter"
                  placeholderTextColor="#777"
                value={newTag}
                onChangeText={setNewTag}
                onSubmitEditing={handleAddTag}
                returnKeyType="done"
                maxLength={20}
              />
              <TouchableOpacity
                  style={[styles.addButton, (!newTag.trim() || tags.length >= 5) && styles.addButtonDisabled]}
                onPress={handleAddTag}
                disabled={!newTag.trim() || tags.length >= 5}
              >
                  <MaterialIcons name="add" size={20} color="white" />
              </TouchableOpacity>
              </View>
            </View>

            {tags.length > 0 && (
              <View style={styles.tagsWrapper}>
                {tags.map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>#{tag}</Text>
                    <TouchableOpacity
                      style={styles.removeTagButton}
                      onPress={() => handleRemoveTag(tag)}
                    >
                      <MaterialIcons name="close" size={16} color="white" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Editor Container */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Content <Text style={styles.requiredMark}>*</Text></Text>
            <View style={styles.editorContainer}>
              {/* Editor Toolbar */}
            <View style={styles.editorToolbar}>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.editorToolbarContent}
                >
                <TouchableOpacity style={styles.editorToolButton} onPress={() => {
                  webViewRef.current?.injectJavaScript(`
                    if (tinymce.activeEditor) {
                      tinymce.activeEditor.execCommand('Bold');
                    }
                    true;
                  `);
                }}>
                  <MaterialIcons name="format-bold" size={20} color="white" />
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.editorToolButton} onPress={() => {
                  webViewRef.current?.injectJavaScript(`
                    if (tinymce.activeEditor) {
                      tinymce.activeEditor.execCommand('Italic');
                    }
                    true;
                  `);
                }}>
                  <MaterialIcons name="format-italic" size={20} color="white" />
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.editorToolButton} onPress={() => {
                  webViewRef.current?.injectJavaScript(`
                    if (tinymce.activeEditor) {
                      tinymce.activeEditor.execCommand('Underline');
                    }
                    true;
                  `);
                }}>
                  <MaterialIcons name="format-underlined" size={20} color="white" />
                </TouchableOpacity>
                
                <View style={styles.toolbarDivider} />
                
                <TouchableOpacity style={styles.editorToolButton} onPress={() => {
                  webViewRef.current?.injectJavaScript(`
                    if (tinymce.activeEditor) {
                      tinymce.activeEditor.execCommand('JustifyLeft');
                    }
                    true;
                  `);
                }}>
                  <MaterialIcons name="format-align-left" size={20} color="white" />
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.editorToolButton} onPress={() => {
                  webViewRef.current?.injectJavaScript(`
                    if (tinymce.activeEditor) {
                      tinymce.activeEditor.execCommand('JustifyCenter');
                    }
                    true;
                  `);
                }}>
                  <MaterialIcons name="format-align-center" size={20} color="white" />
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.editorToolButton} onPress={() => {
                  webViewRef.current?.injectJavaScript(`
                    if (tinymce.activeEditor) {
                      tinymce.activeEditor.execCommand('JustifyRight');
                    }
                    true;
                  `);
                }}>
                  <MaterialIcons name="format-align-right" size={20} color="white" />
                </TouchableOpacity>
                
                <View style={styles.toolbarDivider} />
                
                <TouchableOpacity style={styles.editorToolButton} onPress={() => {
                  webViewRef.current?.injectJavaScript(`
                    if (tinymce.activeEditor) {
                      tinymce.activeEditor.execCommand('InsertUnorderedList');
                    }
                    true;
                  `);
                }}>
                  <MaterialIcons name="format-list-bulleted" size={20} color="white" />
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.editorToolButton} onPress={() => {
                  webViewRef.current?.injectJavaScript(`
                    if (tinymce.activeEditor) {
                      tinymce.activeEditor.execCommand('InsertOrderedList');
                    }
                    true;
                  `);
                }}>
                  <MaterialIcons name="format-list-numbered" size={20} color="white" />
                </TouchableOpacity>
                
                <View style={styles.toolbarDivider} />
                
                <TouchableOpacity style={styles.editorToolButton} onPress={() => {
                  setLinkUrl('https://');
                  setShowLinkModal(true);
                }}>
                  <MaterialIcons name="insert-link" size={20} color="white" />
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.editorToolButton} onPress={handleSelectImage}>
                  <MaterialIcons name="insert-photo" size={20} color="white" />
                </TouchableOpacity>
              </ScrollView>
            </View>
            
              <View style={styles.webViewContainer}>
            <WebView
              ref={webViewRef}
              source={{ html: tinyMCEHTML }}
              style={styles.webview}
              originWhitelist={['*']}
              onMessage={handleWebViewMessage}
              scrollEnabled={true}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              startInLoadingState={true}
              injectedJavaScript={`
                // Force editor initialization if needed
                if (typeof tinymce !== 'undefined' && !tinymce.activeEditor) {
                  tinymce.init({
                    selector: '#editor',
                    plugins: 'link image lists table code autoresize',
                    toolbar: false,
                    skin: 'oxide-dark',
                    content_css: 'dark',
                    menubar: false,
                    statusbar: false,
                    min_height: 350,
                    autoresize_bottom_margin: 50,
                    placeholder: 'Write your blog content here...',
                    setup: function(editor) {
                      editor.on('init', function() {
                        window.ReactNativeWebView.postMessage(JSON.stringify({type: 'editor-ready'}));
                      });
                      editor.on('change', function() {
                        window.ReactNativeWebView.postMessage(JSON.stringify({
                          type: 'content-change',
                          content: editor.getContent()
                        }));
                      });
                    }
                  });
                }
                true;
              `}
              onLoadEnd={() => {
                // Set a timeout to ensure editor is ready
                setTimeout(() => {
                  if (!editorReady) {
                    setEditorReady(true);
                  }
                }, 1500);
              }}
            />
            
            {!editorReady && (
              <View style={styles.editorLoading}>
                <ActivityIndicator size="large" color="#0095f6" />
                <Text style={styles.editorLoadingText}>Loading editor...</Text>
              </View>
            )}
              </View>
            
            {validationErrors.content && (
              <Text style={styles.errorText}>{validationErrors.content}</Text>
            )}
            </View>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </KeyboardAvoidingView>
      
      {/* Publish Button */}
      <Animated.View 
        style={[
          styles.publishButtonContainer,
          { 
            bottom: insets.bottom + 20,
            opacity: publishButtonOpacity 
          }
        ]}
      >
        <TouchableOpacity 
          style={styles.publishButton}
          onPress={handlePublishBlog}
          disabled={isUploading}
        >
          {isUploading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <>
              <MaterialIcons name="publish" size={22} color="white" style={styles.publishButtonIcon} />
              <Text style={styles.publishButtonText}>Publish Blog</Text>
            </>
          )}
        </TouchableOpacity>
      </Animated.View>
      
      {/* Categories Modal */}
      {renderCategoriesModal()}
      
      {/* Visibility Modal */}
      {renderVisibilityModal()}
      
      {/* Link Insertion Modal */}
      <Modal
        visible={showLinkModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLinkModal(false)}
      >
        <View style={styles.linkModalOverlay}>
          <View style={styles.linkModalContent}>
            <Text style={styles.linkModalTitle}>Insert Link</Text>
            
            <TextInput
              style={styles.linkModalInput}
              value={linkUrl}
              onChangeText={setLinkUrl}
              placeholder="https://"
              placeholderTextColor="#999"
              autoCapitalize="none"
              keyboardType="url"
              autoFocus
            />
            
            <View style={styles.linkModalButtons}>
              <TouchableOpacity 
                style={styles.linkModalButton}
                onPress={() => setShowLinkModal(false)}
              >
                <Text style={styles.linkModalButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.linkModalButton, styles.linkModalButtonPrimary]}
                onPress={() => {
                  if (linkUrl) {
                    webViewRef.current?.injectJavaScript(`
                      if (tinymce.activeEditor) {
                        tinymce.activeEditor.execCommand('mceInsertLink', false, '${linkUrl}');
                      }
                      true;
                    `);
                  }
                  setShowLinkModal(false);
                }}
              >
                <Text style={[styles.linkModalButtonText, styles.linkModalButtonTextPrimary]}>Insert</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  keyboardAvoidingContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
    backgroundColor: '#000',
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
  backButton: {
    padding: 10,
    borderRadius: 20,
  },
  doneButton: {
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#0095f6',
  },
  publishText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  coverImageContainer: {
    width: '100%',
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
  },
  charCount: {
    color: '#777',
    fontSize: 11,
    fontWeight: '400',
  },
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
  privacyIconContainer: {
    marginRight: 10,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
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
  blogTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
    gap: 10,
  },
  blogTypeCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#121212',
    position: 'relative',
    overflow: 'hidden',
  },
  blogTypeCardActive: {
    borderColor: '#0095f6',
    backgroundColor: 'rgba(0, 149, 246, 0.08)',
  },
  blogTypeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  blogTypeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  blogTypeIconContainerActive: {
    backgroundColor: 'rgba(0, 149, 246, 0.2)',
  },
  blogTypeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#333',
    borderRadius: 12,
  },
  premiumBadge: {
    backgroundColor: '#FFD700',
  },
  blogTypeBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  blogTypeDescription: {
    fontSize: 14,
    color: '#999',
    lineHeight: 20,
  },
  blogTypeSelectedIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 4,
    height: '100%',
    backgroundColor: '#0095f6',
  },
  premiumOptionsContainer: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    marginTop: 16,
    backgroundColor: 'rgba(0, 149, 246, 0.05)',
  },
  premiumOptionLabel: {
    fontSize: 14,
    color: '#0095f6',
    marginBottom: 12,
    fontWeight: '500',
  },
  coinSelectorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  coinButton: {
    backgroundColor: '#333',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coinButtonDisabled: {
    backgroundColor: '#222',
    opacity: 0.5,
  },
  coinValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 80,
    justifyContent: 'center',
    gap: 8,
  },
  coinValue: {
    fontSize: 18,
    color: 'white',
    fontWeight: '600',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoButton: {
    padding: 4,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
  },
  toggleInfo: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 15,
    color: 'white',
    fontWeight: '500',
  },
  toggleDescription: {
    fontSize: 13,
    color: '#999',
  },
  redirectSettingsContainer: {
    marginTop: 10,
  },
  redirectSettingItem: {
    marginBottom: 16,
  },
  redirectSettingLabel: {
    fontSize: 14,
    color: '#0095f6',
    marginBottom: 8,
    fontWeight: '500',
  },
  optionsNumberSelector: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 4,
  },
  optionNumberButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  optionNumberButtonActive: {
    backgroundColor: '#0095f6',
    borderColor: '#0095f6',
  },
  optionNumberText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
  optionNumberTextActive: {
    color: 'white',
  },
  timerSelectorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  timerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0c0c0c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 100,
    justifyContent: 'center',
  },
  timerValue: {
    fontSize: 14,
    color: 'white',
    fontWeight: '500',
    marginLeft: 6,
  },
  linkModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkModalContent: {
    backgroundColor: '#121212',
    borderRadius: 12,
    padding: 20,
    width: '80%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  linkModalTitle: {
    fontSize: 18,
    color: 'white',
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  linkModalInput: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 12,
    color: 'white',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 20,
    width: '100%',
  },
  linkModalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  linkModalButton: {
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 6,
    alignItems: 'center',
  },
  linkModalButtonPrimary: {
    backgroundColor: '#0095f6',
  },
  linkModalButtonText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '600',
  },
  linkModalButtonTextPrimary: {
    color: 'white',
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
  errorBorder: {
    borderColor: '#FF4444',
    borderWidth: 1,
  },
  errorText: {
    color: '#FF4444',
    fontSize: 13,
    marginTop: 5,
    marginLeft: 4,
  },
  inputErrorContainer: {
    borderLeftWidth: 3,
    borderLeftColor: '#ff3b30',
    paddingLeft: 8,
  },
  tagsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  tagsLabel: {
    fontSize: 15,
    color: '#0095f6',
    marginLeft: 6,
    fontWeight: '500',
  },
  tagInputContainer: {
    marginBottom: 10,
  },
  tagsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0095f6',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    color: 'white',
    marginRight: 6,
    fontSize: 14,
    fontWeight: '500',
  },
  removeTagButton: {
    padding: 2,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0095f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
  },
  addButtonDisabled: {
    backgroundColor: '#333',
  },
  editorContainer: {
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#121212',
  },
  editorToolbar: {
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    padding: 8,
  },
  editorToolbarContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editorToolButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    marginHorizontal: 2,
  },
  toolbarDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#333',
    marginHorizontal: 8,
  },
  webViewContainer: {
    height: 350,
    position: 'relative',
  },
  webview: {
    backgroundColor: 'transparent',
    height: '100%',
  },
  editorLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(18, 18, 18, 0.95)',
    zIndex: 10,
  },
  editorLoadingText: {
    color: 'white',
    marginTop: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 100,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#121212',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: height * 0.7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    paddingBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    letterSpacing: -0.3,
  },
  categoriesList: {
    maxHeight: height * 0.5,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    marginHorizontal: 4,
  },
  categoryText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  visibilityOptions: {
    paddingHorizontal: 16,
  },
  visibilityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    marginHorizontal: 4,
    borderRadius: 8,
  },
  selectedVisibilityOption: {
    backgroundColor: 'rgba(0, 149, 246, 0.15)',
  },
  visibilityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  visibilityTextContainer: {
    flex: 1,
  },
  visibilityName: {
    fontSize: 16,
    color: 'white',
    fontWeight: '500',
    marginBottom: 2,
  },
  visibilityDescription: {
    fontSize: 14,
    color: '#999',
  },
  requiredMark: {
    color: '#ff3b30',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  optionIconLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  optionLabel: {
    fontSize: 14,
    color: '#0095f6',
    marginLeft: 4,
    fontWeight: '600',
  },
  inputError: {
    borderColor: '#ff3b30',
  },
  optionalText: {
    color: '#999',
    fontSize: 13,
    fontWeight: '400',
  },
  publishButtonContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: 16,
  },
  publishButton: {
    backgroundColor: '#0095f6',
    borderRadius: 12,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  publishButtonIcon: {
    marginRight: 10,
  },
  publishButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: -0.3,
  },
});

export default BlogCreatorScreen;