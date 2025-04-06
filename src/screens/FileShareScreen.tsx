import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  StatusBar,
  SafeAreaView,
  TextInput,
  FlatList,
  Modal,
  ActivityIndicator,
  useColorScheme,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Animated, { 
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  Easing
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

// Sample data for the file sharing screen
const FILE_DATA = {
  id: '1',
  fileName: 'Nature.jpg',
  fileType: 'image',
  fileSize: '5.2 MB',
  uploadDate: '2023-10-15',
  uploadedBy: 'John Doe',
  expiryDate: '2023-11-15',
  url: 'https://i.imgur.com/KQpMuli.jpg',
  views: 1245,
  downloads: 372,
  comments: [
    { id: '1', username: 'user1', text: 'Amazing content! Thanks for sharing.', timestamp: '2023-10-16 14:30' },
    { id: '2', username: 'photo_lover', text: 'The quality is incredible. Where was this taken?', timestamp: '2023-10-16 15:45' },
    { id: '3', username: 'download_master', text: 'Already downloaded. Keep sharing great content!', timestamp: '2023-10-17 09:20' },
  ],
};

// Sample related content
const RELATED_FILES = [
  { id: '2', fileName: 'Demo.mp4', fileType: 'video', thumbnail: 'https://i.imgur.com/bkSG1x2.jpg', uploadedBy: 'Jane Smith' },
  { id: '3', fileName: 'Guide.pdf', fileType: 'pdf', thumbnail: '', uploadedBy: 'Mike Johnson' },
  { id: '4', fileName: 'CompressedFiles.zip', fileType: 'zip', thumbnail: '', uploadedBy: 'Sarah Williams' },
  { id: '5', fileName: 'Beach.jpg', fileType: 'image', thumbnail: 'https://i.imgur.com/FQdNGFb.jpg', uploadedBy: 'John Doe' },
  { id: '6', fileName: 'Tutorial.mp4', fileType: 'video', thumbnail: 'https://i.imgur.com/sUpqYG8.jpg', uploadedBy: 'Jane Smith' },
];

// Define types for file data and comments
interface FileComment {
  id: string;
  username: string;
  text: string;
  timestamp: string;
  likes?: number;
}

interface FileData {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: string;
  uploadDate: string;
  uploadedBy: string;
  expiryDate?: string;
  url: string;
  views: number;
  downloads?: number;
  comments: FileComment[];
}

interface RelatedFile {
  id: string;
  fileName: string;
  fileType: string;
  thumbnail?: string;
  uploadedBy: string;
}

// Type for component props
interface FileIconProps {
  fileType: string;
}

interface AdBannerProps {
  position: 'top' | 'middle';
}

// Add FileIcon component for rendering different file type icons
const FileIcon: React.FC<FileIconProps> = ({ fileType }) => {
  switch(fileType) {
    case 'pdf':
      return <MaterialIcons name="picture-as-pdf" size={50} color="#FF5722" />;
    case 'zip':
    case 'rar':
      return <MaterialIcons name="folder-zip" size={50} color="#FFC107" />;
    case 'video':
      return <MaterialIcons name="movie" size={50} color="#2196F3" />;
    case 'image':
    default:
      return <MaterialIcons name="image" size={50} color="#4CAF50" />;
  }
};

const AdBanner: React.FC<AdBannerProps> = ({ position }) => {
  return (
    <View style={[styles.adBanner, position === 'top' ? styles.adBannerTop : styles.adBannerMiddle]}>
      <Text style={styles.adBannerText}>Advertisement</Text>
    </View>
  );
};

const FileShareScreen = () => {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  
  // State variables
  const [isLoading, setIsLoading] = useState(true);
  const [fileData, setFileData] = useState<FileData>(FILE_DATA);
  const [relatedFiles, setRelatedFiles] = useState<RelatedFile[]>(RELATED_FILES);
  const [comment, setComment] = useState('');
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  // Animated values
  const downloadButtonScale = useSharedValue(1);
  const floatingButtonY = useSharedValue(0);
  
  // Animated styles
  const downloadButtonAnimStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: downloadButtonScale.value }]
    };
  });
  
  const floatingButtonAnimStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: floatingButtonY.value }]
    };
  });
  
  // Simulate loading effect
  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Add download animation effect
  useEffect(() => {
    const interval = setInterval(() => {
      downloadButtonScale.value = withSequence(
        withTiming(1.05, { duration: 300, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }),
        withTiming(1, { duration: 300, easing: Easing.bezier(0.25, 0.1, 0.25, 1) })
      );
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Hide/show floating button on scroll
  const handleScroll = (event: { nativeEvent: { contentOffset: { y: number } } }) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    if (scrollY > 100) {
      floatingButtonY.value = withTiming(80, { duration: 300 });
    } else {
      floatingButtonY.value = withTiming(0, { duration: 300 });
    }
  };
  
  // Handler functions
  const handleDownload = () => {
    downloadButtonScale.value = withSequence(
      withTiming(0.9, { duration: 100 }),
      withSpring(1)
    );
    
    // Simulate download logic
    console.log('Downloading file:', fileData.fileName);
    // Implement actual download functionality here
  };
  
  const handleShare = (platform: string) => {
    console.log(`Sharing via ${platform}:`, fileData.fileName);
    // Implement actual sharing functionality here
  };
  
  const handleReport = () => {
    console.log('Reporting content:', fileData.id);
    // Implement reporting functionality here
  };
  
  const handleCommentSubmit = () => {
    if (comment.trim() === '') return;
    
    // Create new comment
    const newComment: FileComment = {
      id: `comment${fileData.comments.length + 1}`,
      username: 'You',
      text: comment,
      timestamp: 'Just now',
      likes: 0
    };
    
    // Update comments
    setFileData({
      ...fileData,
      comments: [newComment, ...fileData.comments]
    });
    
    // Clear input
    setComment('');
  };
  
  const handleUploadPress = () => {
    console.log('Upload pressed');
    setIsUploading(true);
    // Implement file picker or upload functionality here
    
    // For demonstration, we'll just show a timeout
    setTimeout(() => {
      setIsUploading(false);
    }, 2000);
  };
  
  // Render file preview based on file type
  const renderFilePreview = () => {
    if (isLoading) {
      return (
        <View style={styles.filePreviewLoading}>
          <ActivityIndicator size="large" color="#4A00E0" />
        </View>
      );
    }
    
    switch(fileData.fileType) {
      case 'image':
        return (
          <View style={styles.imagePreviewContainer}>
            <Image 
              source={{ uri: fileData.url }} 
              style={styles.imagePreview}
              resizeMode="contain"
            />
          </View>
        );
      case 'video':
        return (
          <TouchableOpacity 
            style={styles.videoPreviewContainer}
            onPress={() => setIsVideoPlaying(true)}
          >
            <Image 
              source={{ uri: fileData.url }} 
              style={styles.videoPreview}
              resizeMode="cover"
            />
            <View style={styles.playButtonOverlay}>
              <View style={styles.playButton}>
                <MaterialIcons name="play-arrow" size={40} color="#fff" />
              </View>
            </View>
          </TouchableOpacity>
        );
      case 'pdf':
        return (
          <TouchableOpacity 
            style={styles.documentPreviewContainer}
            onPress={() => setIsPdfPreviewOpen(true)}
          >
            <FileIcon fileType="pdf" />
            <Text style={styles.previewText}>Preview PDF</Text>
          </TouchableOpacity>
        );
      case 'zip':
      case 'rar':
        return (
          <View style={styles.documentPreviewContainer}>
            <FileIcon fileType="zip" />
            <Text style={styles.previewText}>Compressed File</Text>
            <TouchableOpacity style={styles.extractButton}>
              <Text style={styles.extractButtonText}>Extract</Text>
            </TouchableOpacity>
          </View>
        );
      default:
        return (
          <View style={styles.documentPreviewContainer}>
            <FileIcon fileType={fileData.fileType} />
            <Text style={styles.previewText}>{fileData.fileName}</Text>
          </View>
        );
    }
  };

  // Render related file item
  const renderRelatedFileItem = ({ item }: { item: RelatedFile }) => {
    return (
      <TouchableOpacity style={styles.relatedFileItem}>
        <View style={styles.relatedFilePreview}>
          {item.fileType === 'image' || item.fileType === 'video' ? (
            <Image source={{ uri: item.thumbnail }} style={styles.relatedFileThumbnail} />
          ) : (
            <FileIcon fileType={item.fileType} />
          )}
        </View>
        <Text style={styles.relatedFileName} numberOfLines={1}>{item.fileName}</Text>
        <Text style={styles.relatedFileUploader} numberOfLines={1}>By: {item.uploadedBy}</Text>
      </TouchableOpacity>
    );
  };
  
  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={isDarkMode ? '#121212' : '#fff'} />
      
      {/* Header */}
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={isDarkMode ? '#fff' : '#000'} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>
          Shared Content from {fileData.uploadedBy}
        </Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton}>
            <MaterialIcons name="search" size={24} color={isDarkMode ? '#fff' : '#000'} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <MaterialIcons name="more-vert" size={24} color={isDarkMode ? '#fff' : '#000'} />
          </TouchableOpacity>
        </View>
      </View>
      
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Advertisement Banner 1 */}
        <AdBanner position="top" />
        
        {/* Main Content Section */}
        <View style={[styles.mainContent, isDarkMode && styles.mainContentDark]}>
          {/* File Preview */}
          {renderFilePreview()}
          
          {/* File Details */}
          <View style={styles.fileDetails}>
            <Text style={[styles.fileName, isDarkMode && styles.fileNameDark]}>{fileData.fileName}</Text>
            <View style={styles.fileMetaRow}>
              <Text style={[styles.fileMeta, isDarkMode && styles.fileMetaDark]}>
                {fileData.fileSize} • {fileData.fileType.toUpperCase()} • Uploaded: {fileData.uploadDate}
              </Text>
            </View>
            <View style={styles.uploaderRow}>
              <Text style={[styles.uploaderText, isDarkMode && styles.uploaderTextDark]}>
                Uploaded by: <Text style={styles.uploaderName}>{fileData.uploadedBy}</Text>
              </Text>
            </View>
            {fileData.expiryDate && (
              <View style={styles.expiryContainer}>
                <MaterialIcons name="timer" size={16} color="#FF5722" />
                <Text style={styles.expiryText}>
                  Expires on {fileData.expiryDate}
                </Text>
              </View>
            )}
          </View>
          
          {/* Engagement Section */}
          <View style={styles.engagementSection}>
            <View style={styles.viewsContainer}>
              <MaterialIcons name="visibility" size={20} color={isDarkMode ? '#ccc' : '#555'} />
              <Text style={[styles.viewsText, isDarkMode && styles.viewsTextDark]}>
                {fileData.views} Views
              </Text>
            </View>
            
            <Animated.View style={[styles.downloadButtonContainer, downloadButtonAnimStyle]}>
              <TouchableOpacity 
                style={styles.downloadButton}
                onPress={handleDownload}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#4A00E0', '#8E2DE2']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 0}}
                  style={styles.downloadGradient}
                >
                  <MaterialIcons name="file-download" size={22} color="#fff" />
                  <Text style={styles.downloadText}>Download Now</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
            
            <View style={styles.shareContainer}>
              <Text style={[styles.shareTitle, isDarkMode && styles.shareTitleDark]}>Share via:</Text>
              <View style={styles.shareButtons}>
                <TouchableOpacity 
                  style={[styles.shareButton, { backgroundColor: '#25D366' }]}
                  onPress={() => handleShare('WhatsApp')}
                >
                  <FontAwesome name="whatsapp" size={18} color="#fff" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.shareButton, { backgroundColor: '#0088cc' }]}
                  onPress={() => handleShare('Telegram')}
                >
                  <FontAwesome name="telegram" size={18} color="#fff" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.shareButton, { backgroundColor: '#1DA1F2' }]}
                  onPress={() => handleShare('Twitter')}
                >
                  <FontAwesome name="twitter" size={18} color="#fff" />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.shareButton, { backgroundColor: '#3b5998' }]}
                  onPress={() => handleShare('Facebook')}
                >
                  <FontAwesome name="facebook" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.reportButton}
              onPress={handleReport}
            >
              <MaterialIcons name="flag" size={16} color="#FF5722" />
              <Text style={styles.reportText}>Report Content</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Advertisement Banner 2 */}
        <AdBanner position="middle" />
        
        {/* Comments Section */}
        <View style={[styles.commentsSection, isDarkMode && styles.commentsSectionDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.sectionTitleDark]}>
            Comments ({fileData.comments.length})
          </Text>
          
          <View style={styles.commentInputContainer}>
            <TextInput
              style={[styles.commentInput, isDarkMode && styles.commentInputDark]}
              placeholder="Add a comment..."
              placeholderTextColor={isDarkMode ? '#999' : '#ccc'}
              value={comment}
              onChangeText={setComment}
              multiline
            />
            <TouchableOpacity 
              style={[
                styles.commentSubmitButton, 
                comment.trim() === '' && styles.commentSubmitButtonDisabled
              ]}
              onPress={handleCommentSubmit}
              disabled={comment.trim() === ''}
            >
              <MaterialIcons 
                name="send" 
                size={20} 
                color={comment.trim() === '' ? '#ccc' : '#4A00E0'} 
              />
            </TouchableOpacity>
          </View>
          
          {fileData.comments.length > 0 ? (
            <View style={styles.commentsList}>
              {fileData.comments.map((commentItem) => (
                <View key={commentItem.id} style={styles.commentItem}>
                  <View style={styles.commentHeader}>
                    <Text style={[styles.commentUsername, isDarkMode && styles.commentUsernameDark]}>
                      {commentItem.username}
                    </Text>
                    <Text style={styles.commentTimestamp}>{commentItem.timestamp}</Text>
                  </View>
                  <Text style={[styles.commentText, isDarkMode && styles.commentTextDark]}>
                    {commentItem.text}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.noCommentsContainer}>
              <Text style={styles.noCommentsText}>No comments yet. Be the first to comment!</Text>
            </View>
          )}
        </View>
        
        {/* Related Content Section */}
        <View style={[styles.relatedSection, isDarkMode && styles.relatedSectionDark]}>
          <Text style={[styles.sectionTitle, isDarkMode && styles.sectionTitleDark]}>
            Related Content
          </Text>
          
          <FlatList
            data={relatedFiles}
            renderItem={renderRelatedFileItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.relatedFilesContainer}
          />
        </View>
        
        {/* Bottom Spacer */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
      
      {/* Floating Upload Button */}
      <Animated.View style={[styles.floatingButtonContainer, floatingButtonAnimStyle]}>
        <TouchableOpacity 
          style={styles.floatingButton}
          onPress={handleUploadPress}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#4A00E0', '#8E2DE2']}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.floatingButtonGradient}
          >
            <MaterialIcons name="file-upload" size={24} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
      
      {/* Modals for video and PDF preview would go here */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fff',
    elevation: 2,
  },
  headerDark: {
    backgroundColor: '#1E1E1E',
    borderBottomColor: '#333',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 16,
  },
  headerTitleDark: {
    color: '#fff',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  adBanner: {
    width: '100%',
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  adBannerTop: {
    marginBottom: 16,
  },
  adBannerMiddle: {
    marginVertical: 16,
  },
  adBannerText: {
    color: '#999',
    fontSize: 14,
  },
  mainContent: {
    padding: 16,
    backgroundColor: '#fff',
  },
  mainContentDark: {
    backgroundColor: '#1E1E1E',
  },
  filePreviewLoading: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    marginBottom: 16,
  },
  imagePreviewContainer: {
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#f0f0f0',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  videoPreviewContainer: {
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#000',
    position: 'relative',
  },
  videoPreview: {
    width: '100%',
    height: '100%',
    opacity: 0.7,
  },
  playButtonOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  documentPreviewContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
  },
  previewText: {
    marginTop: 16,
    fontSize: 16,
    color: '#555',
    fontWeight: '600',
  },
  extractButton: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#4A00E0',
    borderRadius: 8,
  },
  extractButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  fileDetails: {
    marginBottom: 16,
  },
  fileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  fileNameDark: {
    color: '#fff',
  },
  fileMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  fileMeta: {
    fontSize: 14,
    color: '#777',
  },
  fileMetaDark: {
    color: '#aaa',
  },
  uploaderRow: {
    marginBottom: 8,
  },
  uploaderText: {
    fontSize: 14,
    color: '#555',
  },
  uploaderTextDark: {
    color: '#bbb',
  },
  uploaderName: {
    fontWeight: '600',
    color: '#4A00E0',
  },
  expiryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 87, 34, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  expiryText: {
    marginLeft: 6,
    fontSize: 12,
    color: '#FF5722',
    fontWeight: '500',
  },
  engagementSection: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  viewsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewsText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  viewsTextDark: {
    color: '#ccc',
  },
  downloadButtonContainer: {
    marginBottom: 16,
  },
  downloadButton: {
    borderRadius: 50,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  downloadGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  downloadText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 10,
  },
  shareContainer: {
    marginBottom: 16,
  },
  shareTitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 12,
  },
  shareTitleDark: {
    color: '#bbb',
  },
  shareButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#FF5722',
    borderRadius: 6,
    alignSelf: 'center',
  },
  reportText: {
    marginLeft: 8,
    color: '#FF5722',
    fontSize: 12,
    fontWeight: '500',
  },
  commentsSection: {
    padding: 16,
    backgroundColor: '#fff',
  },
  commentsSectionDark: {
    backgroundColor: '#1E1E1E',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  sectionTitleDark: {
    color: '#fff',
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 50,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  commentInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
    color: '#333',
  },
  commentInputDark: {
    backgroundColor: '#2E2E2E',
    color: '#fff',
  },
  commentSubmitButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentSubmitButtonDisabled: {
    opacity: 0.6,
  },
  commentsList: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  commentItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  commentUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  commentUsernameDark: {
    color: '#fff',
  },
  commentTimestamp: {
    fontSize: 12,
    color: '#999',
  },
  commentText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  commentTextDark: {
    color: '#ddd',
  },
  noCommentsContainer: {
    padding: 16,
    alignItems: 'center',
  },
  noCommentsText: {
    color: '#999',
    fontSize: 14,
  },
  relatedSection: {
    padding: 16,
    backgroundColor: '#fff',
  },
  relatedSectionDark: {
    backgroundColor: '#1E1E1E',
  },
  relatedFilesContainer: {
    paddingRight: 16,
  },
  relatedFileItem: {
    width: 140,
    marginRight: 12,
  },
  relatedFilePreview: {
    height: 100,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  relatedFileThumbnail: {
    width: '100%',
    height: '100%',
  },
  relatedFileName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  relatedFileUploader: {
    fontSize: 12,
    color: '#777',
  },
  bottomSpacer: {
    height: 80,
  },
  floatingButtonContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
  },
  floatingButton: {
    borderRadius: 30,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  floatingButtonGradient: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  uploadingContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    width: '80%',
  },
  uploadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});

export default FileShareScreen; 