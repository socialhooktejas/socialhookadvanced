import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Dimensions,
  FlatList,
  StatusBar,
  SafeAreaView,
  Animated,
  useColorScheme,
} from 'react-native';

// Type declarations for vector icon libraries
declare module 'react-native-vector-icons/MaterialIcons';
declare module 'react-native-vector-icons/FontAwesome';
declare module 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';

// Get screen dimensions for responsive layouts
const SCREEN_WIDTH = Dimensions.get('window').width;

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
      {position === 'top' ? (
        <Text style={{color: '#666', marginTop: 8, fontSize: 12}}>Premium content available</Text>
      ) : (
        <View style={{flexDirection: 'row', marginTop: 10}}>
          <TouchableOpacity style={{backgroundColor: '#4A00E0', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4, marginRight: 10}}>
            <Text style={{color: '#fff', fontSize: 12}}>UPGRADE NOW</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{borderColor: '#4A00E0', borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4}}>
            <Text style={{color: '#4A00E0', fontSize: 12}}>LEARN MORE</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const FileShareScreen = () => {
  // Hooks
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  const statusBarHeight = StatusBar.currentHeight || 0;
  
  // State variables
  const [isLoading, setIsLoading] = useState(true);
  const [comments, setComments] = useState<FileComment[]>([]);
  const [relatedFiles, setRelatedFiles] = useState<RelatedFile[]>(RELATED_FILES);
  const [fileData, setFileData] = useState<FileData>(FILE_DATA);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [comment, setComment] = useState('');
  
  // Use regular React Native Animated API instead of Reanimated
  const downloadButtonScale = useRef(new Animated.Value(1)).current;
  const floatingButtonY = useRef(new Animated.Value(0)).current;
  
  // Regular React Native Animated styles
  const downloadButtonAnimStyle = {
    transform: [{ scale: downloadButtonScale }]
  };
  
  const floatingButtonAnimStyle = {
    transform: [{ translateY: floatingButtonY }]
  };
  
  // Simulate loading effect
  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Use standard React Native Animated API for pulsing
  useEffect(() => {
    // Create a repeating pulse animation
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(downloadButtonScale, {
          toValue: 1.05,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(downloadButtonScale, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    
    // Start the animation
    pulseAnimation.start();
    
    // Cleanup on unmount
    return () => {
      pulseAnimation.stop();
    };
  }, [downloadButtonScale]);
  
  // Simple scroll handler using standard Animated API
  const handleScroll = (event: { nativeEvent: { contentOffset: { y: number } } }) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    if (scrollY > 100) {
      Animated.timing(floatingButtonY, {
        toValue: 80,
        duration: 150,
        useNativeDriver: true
      }).start();
    } else {
      Animated.timing(floatingButtonY, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true
      }).start();
    }
  };
  
  // Download handler with standard Animated API
  const handleDownload = () => {
    // Simple press animation
    Animated.sequence([
      Animated.timing(downloadButtonScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true
      }),
      Animated.timing(downloadButtonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true
      })
    ]).start();
    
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
  
  // Function to toggle PDF preview
  const togglePdfPreview = () => {
    setIsPdfPreviewOpen(!isPdfPreviewOpen);
  };

  // Function to toggle video playback
  const toggleVideoPlayback = () => {
    setIsVideoPlaying(!isVideoPlaying);
  };

  // Function to simulate file upload
  const handleUpload = () => {
    setIsUploading(true);
    // Simulate upload process
    setTimeout(() => {
      setIsUploading(false);
      // Handle upload completion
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
    <SafeAreaView style={[styles.container, isDarkMode ? styles.containerDark : {}]}>
      <StatusBar
        backgroundColor="transparent"
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        translucent
      />
      
      {/* Modern Header with gradient background */}
      <LinearGradient
        colors={isDarkMode ? ['#1a1a2e', '#16213e'] : ['#f0f2f5', '#e6e9f0']}
        style={[styles.header, { marginTop: statusBarHeight }]}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={isDarkMode ? '#fff' : '#333'} />
        </TouchableOpacity>
        
        <View style={styles.titleContainer}>
          <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]} numberOfLines={1} ellipsizeMode="tail">
            {fileData.fileName}
          </Text>
          <Text style={[styles.fileTypeText, isDarkMode && styles.fileTypeTextDark]}>
            {fileData.fileSize} • {fileData.uploadDate}
          </Text>
        </View>
        
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.headerButton}>
            <MaterialIcons name="search" size={22} color={isDarkMode ? '#e0e0e0' : '#555'} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <MaterialIcons name="more-vert" size={22} color={isDarkMode ? '#e0e0e0' : '#555'} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
      
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Premium Subscription Banner */}
        <View style={styles.premiumBanner}>
          <View style={styles.premiumBannerContent}>
            <FontAwesome5 name="crown" size={16} color="#FFD700" />
            <Text style={styles.premiumBannerText}>Premium gets you 5x faster downloads</Text>
          </View>
          <TouchableOpacity style={styles.premiumButton}>
            <Text style={styles.premiumButtonText}>Try Free</Text>
          </TouchableOpacity>
        </View>
        
        {/* Main Content Section */}
        <View style={[styles.mainContent, isDarkMode && styles.mainContentDark]}>
          {/* Modern File Preview Card */}
          <View style={styles.filePreviewWrapper}>
            {renderFilePreview()}
          </View>
          
          {/* Enhanced File Details */}
          <View style={styles.fileDetailsCard}>
            <View style={styles.fileHeaderSection}>
              <Text style={[styles.fileName, isDarkMode && styles.fileNameDark]} numberOfLines={2}>
                {fileData.fileName}
              </Text>
              
              <View style={styles.fileStatsContainer}>
                <View style={styles.fileStatItem}>
                  <MaterialIcons name="insert-drive-file" size={16} color="#666" />
                  <Text style={styles.fileStatText}>{fileData.fileSize}</Text>
                </View>
                
                <View style={styles.fileStatItem}>
                  <MaterialIcons name="access-time" size={16} color="#666" />
                  <Text style={styles.fileStatText}>{fileData.uploadDate}</Text>
                </View>
                
                <View style={styles.fileStatItem}>
                  <MaterialIcons name="person" size={16} color="#666" />
                  <Text style={styles.fileStatText}>{fileData.uploadedBy}</Text>
                </View>
              </View>
              
              {fileData.expiryDate && (
                <View style={styles.expiryContainer}>
                  <MaterialIcons name="timer" size={16} color="#FF5722" />
                  <Text style={styles.expiryText}>Expires on {fileData.expiryDate}</Text>
                </View>
              )}
            </View>
          </View>
          
          {/* Enhanced Download Section */}
          <View style={styles.downloadSection}>
            <View style={styles.viewsContainer}>
              <MaterialIcons name="visibility" size={20} color={isDarkMode ? '#aaa' : '#666'} />
              <Text style={[styles.viewsText, isDarkMode && styles.viewsTextDark]}>
                {fileData.views} views
              </Text>
            </View>
            
            {/* High-Contrast Download Button */}
            <View style={styles.downloadButtonContainer}>
              <Animated.View style={downloadButtonAnimStyle}>
                <TouchableOpacity 
                  style={styles.downloadButton} 
                  onPress={handleDownload} 
                  activeOpacity={0.85}
                >
                  <LinearGradient
                    colors={['#4A00E0', '#8E2DE2']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    style={styles.downloadGradient}
                  >
                    <MaterialIcons name="file-download" size={24} color="#fff" />
                    <Text style={styles.downloadText}>Download Now</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </View>
            
            {/* Download Speed Notice */}
            <View style={styles.downloadSpeedNotice}>
              <MaterialIcons name="info-outline" size={16} color="#666" />
              <Text style={styles.downloadSpeedText}>Regular download speed: ~3.2 MB/s</Text>
            </View>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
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
    padding: 8,
    borderRadius: 20,
  },
  titleContainer: {
    flex: 1,
    marginHorizontal: 16,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 2,
  },
  headerTitleDark: {
    color: '#fff',
  },
  fileTypeText: {
    fontSize: 12,
    color: '#666',
  },
  fileTypeTextDark: {
    color: '#aaa',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
    borderRadius: 20,
  },
  menuButton: {
    padding: 8,
    borderRadius: 20,
  },
  scrollView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  adBanner: {
    width: '100%',
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  adBannerTop: {
    marginBottom: 16,
  },
  adBannerMiddle: {
    marginVertical: 16,
    height: 120,
  },
  adBannerText: {
    color: '#999',
    fontSize: 14,
  },
  mainContent: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  mainContentDark: {
    backgroundColor: '#1E1E1E',
  },
  filePreviewWrapper: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  premiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0f8ff',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4A00E0',
  },
  premiumBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumBannerText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  premiumButton: {
    backgroundColor: '#4A00E0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  premiumButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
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
  fileDetailsCard: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  fileHeaderSection: {
    marginBottom: 16,
  },
  fileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    lineHeight: 26,
  },
  fileNameDark: {
    color: '#fff',
  },
  fileStatsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  fileStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  fileStatText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  uploaderName: {
    fontWeight: '600',
    color: '#4A00E0',
  },
  downloadSection: {
    padding: 16,
    backgroundColor: '#f9f9fa',
  },
  downloadSpeedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  downloadSpeedText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 6,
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
    width: SCREEN_WIDTH * 0.2,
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
    width: SCREEN_WIDTH * 0.9,
    padding: 24,
    alignItems: 'center',
  },
  uploadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});

export default FileShareScreen; 