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
  Platform,
} from 'react-native';

// Type declarations for vector icon libraries
declare module 'react-native-vector-icons/MaterialIcons';
declare module 'react-native-vector-icons/FontAwesome';
declare module 'react-native-vector-icons/FontAwesome5';
declare module 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Ionicons from 'react-native-vector-icons/Ionicons';

// Get screen dimensions for responsive layouts
const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

// Sample data for the file sharing screen
const FILE_DATA = {
  id: '1',
  fileName: 'Nature.jpg',
  fileType: 'image',
  fileSize: '5.2 MB',
  uploadDate: '2023-10-15',
  uploadedBy: 'John Doe',
  expiryDate: '2023-11-15',
  url: 'https://images.pexels.com/photos/3876401/pexels-photo-3876401.jpeg',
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

// Add sample creator content for "More from this creator" section
const CREATOR_CONTENT = [
  { id: 'c1', title: 'Mountain Sunset', type: 'image', thumbnail: 'https://images.pexels.com/photos/2662116/pexels-photo-2662116.jpeg', likes: 2540 },
  { id: 'c2', title: 'Urban Photography', type: 'image', thumbnail: 'https://images.pexels.com/photos/1034662/pexels-photo-1034662.jpeg', likes: 1872 },
  { id: 'c3', title: 'Travel Vlog: Paris', type: 'video', thumbnail: 'https://images.pexels.com/photos/532826/pexels-photo-532826.jpeg', likes: 3215 },
  { id: 'c4', title: 'Design Portfolio', type: 'pdf', thumbnail: '', likes: 986 },
  { id: 'c5', title: 'Wildlife Series', type: 'image', thumbnail: 'https://images.pexels.com/photos/247431/pexels-photo-247431.jpeg', likes: 4120 },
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

// Add interface for creator content
interface CreatorContent {
  id: string;
  title: string;
  type: string;
  thumbnail: string;
  likes: number;
}

// Type for component props
interface FileIconProps {
  fileType: string;
  size?: number;
  isPreview?: boolean;
}

interface AdBannerProps {
  position: 'top' | 'middle';
}

// Add FileIcon component for rendering different file type icons
const FileIcon: React.FC<FileIconProps> = ({ fileType, size = 50, isPreview = false }) => {
  const getIconColor = () => {
  switch(fileType) {
    case 'pdf':
        return '#FF5722';
    case 'zip':
    case 'rar':
        return '#FFC107';
    case 'video':
        return '#2196F3';
      case 'doc':
      case 'docx':
        return '#4285F4';
      case 'xls':
      case 'xlsx':
        return '#0F9D58';
      case 'ppt':
      case 'pptx':
        return '#DB4437';
    case 'image':
    default:
        return '#4CAF50';
    }
  };

  const getIconName = () => {
    switch(fileType) {
      case 'pdf':
        return 'picture-as-pdf';
      case 'zip':
      case 'rar':
        return 'folder-zip';
      case 'doc':
      case 'docx':
        return 'description';
      case 'xls':
      case 'xlsx':
        return 'table-chart';
      case 'ppt':
      case 'pptx':
        return 'slideshow';
      case 'video':
        return 'movie';
      case 'image':
      default:
        return 'image';
    }
  };

  if (isPreview) {
    return (
      <View style={[styles.fileIconPreview, { backgroundColor: `${getIconColor()}20` }]}>
        <MaterialIcons name={getIconName()} size={size} color={getIconColor()} />
      </View>
    );
  }

  return <MaterialIcons name={getIconName()} size={size} color={getIconColor()} />;
};

const AdBanner: React.FC<AdBannerProps> = ({ position }) => {
  return (
    <View style={[styles.adBanner, position === 'top' ? styles.adBannerTop : styles.adBannerMiddle]}>
      <LinearGradient
        colors={['rgba(33, 150, 243, 0.8)', 'rgba(33, 150, 243, 0.6)']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 0}}
        style={styles.adGradient}
      >
        <View style={styles.adBadge}>
          <Text style={styles.adBadgeText}>AD</Text>
        </View>
        <Image 
          source={{ uri: position === 'top' 
            ? 'https://images.pexels.com/photos/5797908/pexels-photo-5797908.jpeg'
            : 'https://images.pexels.com/photos/6956926/pexels-photo-6956926.jpeg' 
          }}
          style={styles.adImage}
          resizeMode="cover"
        />
        <View style={styles.adContent}>
          <Text style={styles.adTitle}>
            {position === 'top' ? 'Premium File Sharing' : 'Upgrade Your Experience'}
          </Text>
          <Text style={styles.adDescription}>
            {position === 'top' 
              ? 'Unlimited cloud storage and faster downloads' 
              : 'Get more features with our premium plan'}
          </Text>
          <TouchableOpacity style={styles.adButton}>
            <Text style={styles.adButtonText}>LEARN MORE</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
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
  const [creatorContent, setCreatorContent] = useState<CreatorContent[]>(CREATOR_CONTENT);
  
  // Use regular React Native Animated API instead of Reanimated
  const downloadButtonScale = useRef(new Animated.Value(1)).current;
  const floatingButtonY = useRef(new Animated.Value(0)).current;
  const headerOpacity = useRef(new Animated.Value(1)).current; // Start with visible header
  
  // Regular React Native Animated styles
  const downloadButtonAnimStyle = {
    transform: [{ scale: downloadButtonScale }]
  };
  
  const floatingButtonAnimStyle = {
    transform: [{ translateY: floatingButtonY }]
  };

  const headerBackgroundStyle = {
    opacity: headerOpacity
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

      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true
      }).start();
    } else {
      Animated.timing(floatingButtonY, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true
      }).start();

      Animated.timing(headerOpacity, {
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
            <View style={styles.imageOverlayControls}>
              <TouchableOpacity style={styles.imageControlButton}>
                <Ionicons name="expand-outline" size={24} color="#fff" />
              </TouchableOpacity>
              <View style={styles.imageInfoBadge}>
                <MaterialIcons name="high-quality" size={16} color="#fff" />
                <Text style={styles.imageInfoText}>HD</Text>
              </View>
            </View>
          </View>
        );
      case 'video':
        return (
          <TouchableOpacity 
            style={styles.videoPreviewContainer}
            onPress={() => setIsVideoPlaying(true)}
            activeOpacity={0.9}
          >
            <Image 
              source={{ uri: fileData.url }} 
              style={styles.videoPreview}
              resizeMode="cover"
            />
            <View style={styles.videoOverlay}>
            <View style={styles.playButtonOverlay}>
                <TouchableOpacity style={styles.playButton} activeOpacity={0.8}>
                  <Ionicons name="play" size={40} color="#fff" />
                </TouchableOpacity>
              </View>
              <View style={styles.videoDurationBadge}>
                <Text style={styles.videoDurationText}>03:45</Text>
              </View>
              <View style={styles.videoQualityBadge}>
                <Text style={styles.videoQualityText}>1080p</Text>
              </View>
            </View>
          </TouchableOpacity>
        );
      case 'pdf':
        return (
          <TouchableOpacity 
            style={styles.documentPreviewContainer}
            onPress={() => setIsPdfPreviewOpen(true)}
            activeOpacity={0.9}
          >
            <FileIcon fileType="pdf" size={70} isPreview={true} />
            <Text style={styles.previewText}>{fileData.fileName}</Text>
            <View style={styles.pdfPreviewActions}>
              <TouchableOpacity style={styles.pdfActionButton}>
                <Ionicons name="eye-outline" size={20} color="#FF5722" />
                <Text style={styles.pdfActionText}>Preview</Text>
              </TouchableOpacity>
              <View style={styles.pdfActionSeparator} />
              <TouchableOpacity style={styles.pdfActionButton}>
                <Ionicons name="download-outline" size={20} color="#FF5722" />
                <Text style={styles.pdfActionText}>Download</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        );
      case 'zip':
      case 'rar':
        return (
          <View style={styles.documentPreviewContainer}>
            <FileIcon fileType="zip" size={70} isPreview={true} />
            <Text style={styles.previewText}>{fileData.fileName}</Text>
            <View style={styles.archiveInfo}>
              <Text style={styles.archiveInfoText}>Contains 12 files · 5 folders</Text>
            </View>
            <TouchableOpacity style={styles.extractButton}>
              <Text style={styles.extractButtonText}>Extract Files</Text>
            </TouchableOpacity>
          </View>
        );
      default:
        return (
          <View style={styles.documentPreviewContainer}>
            <FileIcon fileType={fileData.fileType} size={70} isPreview={true} />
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
  
  // Add a renderCreatorContentItem function for the horizontal scroll
  const renderCreatorContentItem = ({ item }: { item: CreatorContent }) => {
  return (
      <TouchableOpacity style={styles.creatorContentItem}>
        <View style={styles.creatorThumbnailContainer}>
          {item.thumbnail ? (
            <Image source={{ uri: item.thumbnail }} style={styles.creatorThumbnail} resizeMode="cover" />
          ) : (
            <View style={[styles.creatorThumbnailPlaceholder, { backgroundColor: item.type === 'pdf' ? '#FF5722' : '#4CAF50' }]}>
              <FileIcon fileType={item.type} size={30} />
            </View>
          )}
          <View style={styles.creatorContentType}>
            <MaterialIcons 
              name={item.type === 'video' ? 'videocam' : item.type === 'pdf' ? 'picture-as-pdf' : 'image'} 
              size={14} 
              color="#FFFFFF" 
            />
          </View>
        </View>
        <Text style={styles.creatorContentTitle} numberOfLines={1}>{item.title}</Text>
        <View style={styles.creatorContentStats}>
          <MaterialIcons name="favorite" size={12} color="#FF4081" />
          <Text style={styles.creatorContentLikes}>{item.likes > 999 ? `${(item.likes/1000).toFixed(1)}K` : item.likes}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  // Inside renderFileContent function, add the buttons section with larger circular buttons
  const renderCircularButtons = () => (
    <View style={styles.circularButtonsContainer}>
      <TouchableOpacity 
        style={styles.circularButton} 
        onPress={() => handleShareFile()}
      >
      <LinearGradient
          colors={['#2196F3', '#4FC3F7']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.circularButtonInner}
        >
          <MaterialIcons name="share" size={30} color="#FFFFFF" />
        </LinearGradient>
        <Text style={styles.circularButtonText} numberOfLines={1}>Share</Text>
      </TouchableOpacity>
      
        <TouchableOpacity 
        style={styles.circularButton} 
        onPress={() => handleDownloadFile()}
      >
        <LinearGradient
          colors={['#FF5722', '#FF8A65']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.circularButtonInner}
        >
          <MaterialIcons name="file-download" size={30} color="#FFFFFF" />
        </LinearGradient>
        <Text style={styles.circularButtonText} numberOfLines={1}>Download</Text>
        </TouchableOpacity>
        
      <TouchableOpacity 
        style={styles.circularButton}
        onPress={() => handleFavoriteFile()}
      >
        <LinearGradient
          colors={['#673AB7', '#9575CD']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.circularButtonInner}
        >
          <MaterialIcons name="favorite" size={30} color="#FFFFFF" />
        </LinearGradient>
        <Text style={styles.circularButtonText} numberOfLines={1}>Favorite</Text>
      </TouchableOpacity>
        </View>
  );

  // Add this function to render the file content with the new banner and circular buttons
  const renderFileContent = () => {
    return (
      <View style={styles.fileContentContainer}>
        {/* Add the ad banner at the top */}
        <AdBanner position="top" />
        
        {/* Main file preview */}
        <View style={styles.filePreviewContainer}>
          {fileData.fileType === 'image' ? (
            <Image 
              source={{ uri: fileData.url }} 
              style={styles.filePreviewImage}
              resizeMode="cover"
            />
          ) : (
            <FileIcon fileType={fileData.fileType} size={80} isPreview={true} />
          )}
        </View>
        
        {/* Add circular buttons below the image */}
        {renderCircularButtons()}
        
        {/* File information card */}
        <View style={styles.fileInfoCard}>
          <View style={styles.fileInfoHeader}>
            <Text style={styles.fileName}>{fileData.fileName}</Text>
            <View style={styles.fileInfoMeta}>
              <View style={styles.fileTypeContainer}>
                <FileIcon fileType={fileData.fileType} size={18} />
                <Text style={styles.fileType}>{fileData.fileType.toUpperCase()}</Text>
          </View>
              <Text style={styles.fileSize}>{fileData.fileSize}</Text>
            </View>
        </View>
        
          <View style={styles.fileDetailRow}>
            <Text style={styles.fileDetailLabel}>Uploaded by:</Text>
            <Text style={styles.fileDetailValue}>{fileData.uploadedBy}</Text>
          </View>
          
          <View style={styles.fileDetailRow}>
            <Text style={styles.fileDetailLabel}>Upload date:</Text>
            <Text style={styles.fileDetailValue}>{fileData.uploadDate}</Text>
          </View>
          
          {fileData.expiryDate && (
            <View style={styles.fileDetailRow}>
              <Text style={styles.fileDetailLabel}>Expires on:</Text>
              <Text style={styles.fileDetailValue}>{fileData.expiryDate}</Text>
                </View>
          )}
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <MaterialIcons name="visibility" size={20} color="#666" />
              <Text style={styles.statValue}>{fileData.views}</Text>
              <Text style={styles.statLabel}>Views</Text>
                </View>
                
            <View style={styles.statItem}>
              <MaterialIcons name="file-download" size={20} color="#666" />
              <Text style={styles.statValue}>{fileData.downloads}</Text>
              <Text style={styles.statLabel}>Downloads</Text>
            </View>
            
            <View style={styles.statItem}>
              <MaterialIcons name="comment" size={20} color="#666" />
              <Text style={styles.statValue}>{fileData.comments.length}</Text>
              <Text style={styles.statLabel}>Comments</Text>
            </View>
                </View>
              </View>
              
        {/* Add a middle banner ad */}
        <AdBanner position="middle" />
        
        {/* More from this creator section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>More from this creator</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.creatorContentList}
          >
            {creatorContent.map((content) => (
              <TouchableOpacity key={content.id} style={styles.creatorContentItem}>
                {content.thumbnail ? (
                  <Image 
                    source={{ uri: content.thumbnail }} 
                    style={styles.creatorContentThumbnail}
                  />
                ) : (
                  <View style={styles.creatorContentPlaceholder}>
                    <FileIcon fileType={content.type} size={32} />
                </View>
              )}
                <Text style={styles.creatorContentTitle} numberOfLines={2}>{content.title}</Text>
                <View style={styles.creatorContentFooter}>
                  <MaterialIcons name="favorite" size={14} color="#FF5722" />
                  <Text style={styles.creatorContentLikes}>{content.likes}</Text>
            </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          </View>
          
        {/* Related files section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Related Files</Text>
          {relatedFiles.map((file) => (
            <TouchableOpacity key={file.id} style={styles.relatedFileItem}>
              <View style={styles.relatedFileIcon}>
                {file.thumbnail && file.fileType === 'image' ? (
                  <Image 
                    source={{ uri: file.thumbnail }}
                    style={styles.relatedFileThumbnail}
                  />
                ) : (
                  <FileIcon fileType={file.fileType} size={24} />
                )}
            </View>
              <View style={styles.relatedFileInfo}>
                <Text style={styles.relatedFileName}>{file.fileName}</Text>
                <Text style={styles.relatedFileUploader}>Uploaded by {file.uploadedBy}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color="#999" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      
      {/* Space for status bar */}
      <View style={{ height: StatusBar.currentHeight || 0 }} />
      
      {/* Premium Header with Gradient Background */}
                  <LinearGradient
                    colors={['#4A00E0', '#8E2DE2']}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
        style={styles.premiumHeader}
                  >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{fileData.fileName}</Text>
        <TouchableOpacity style={styles.headerActionButton}>
          <MaterialIcons name="more-vert" size={24} color="#FFFFFF" />
                </TouchableOpacity>
      </LinearGradient>
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scrollContainer}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Main image container with premium spacing */}
        <View style={styles.mainImageWrapper}>
          <View style={styles.mainImageContainer}>
            {isLoading ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#4A00E0" />
              </View>
            ) : (
              fileData.fileType === 'image' ? (
                <Image 
                  source={{ uri: fileData.url }} 
                  style={styles.mainImage}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.filePreviewContainer}>
                  <FileIcon fileType={fileData.fileType} size={80} isPreview />
                </View>
              )
            )}
          </View>
        </View>
        
        {/* Terabox-inspired premium info card */}
        <View style={styles.premiumInfoCard}>
          <View style={styles.premiumInfoHeader}>
            <View style={styles.modernFileInfo}>
              <Text style={styles.premiumFileName}>{fileData.fileName}</Text>
              <View style={styles.fileTypeChipPremium}>
                <FileIcon fileType={fileData.fileType} size={16} />
                <Text style={styles.fileTypeTextPremium}>{fileData.fileType.toUpperCase()}</Text>
              </View>
              <View style={styles.premiumFileMetaRow}>
                <Text style={styles.premiumFileSize}>{fileData.fileSize}</Text>
                <Text style={styles.fileMetaDot}>•</Text>
                <Text style={styles.premiumFileDate}>Uploaded on {fileData.uploadDate}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.premiumStatsContainer}>
            <View style={styles.premiumStatItem}>
              <View style={styles.premiumStatIconContainer}>
                <MaterialIcons name="visibility" size={18} color="#FFFFFF" />
              </View>
              <View style={styles.premiumStatTextContainer}>
                <Text style={styles.premiumStatValue} numberOfLines={1}>{fileData.views.toLocaleString()}</Text>
                <Text style={styles.premiumStatLabel}>Views</Text>
              </View>
            </View>
            
            <View style={styles.premiumStatDivider} />
            
            <View style={styles.premiumStatItem}>
              <View style={styles.premiumStatIconContainer}>
                <MaterialIcons name="file-download" size={18} color="#FFFFFF" />
              </View>
              <View style={styles.premiumStatTextContainer}>
                <Text style={styles.premiumStatValue} numberOfLines={1}>{fileData.downloads?.toLocaleString() || 0}</Text>
                <Text style={styles.premiumStatLabel}>Downloads</Text>
          </View>
        </View>
        
            <View style={styles.premiumStatDivider} />
            
            <View style={styles.premiumStatItem}>
              <View style={styles.premiumStatIconContainer}>
                <MaterialIcons name="person" size={18} color="#FFFFFF" />
              </View>
              <View style={styles.premiumStatTextContainer}>
                <Text style={styles.premiumStatValue} numberOfLines={1}>{fileData.uploadedBy}</Text>
                <Text style={styles.premiumStatLabel}>Uploader</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.premiumActionButtons}>
            <TouchableOpacity style={styles.premiumPrimaryButton}>
              <LinearGradient
                colors={['#4A00E0', '#8E2DE2']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.premiumButtonGradient}
              >
                <MaterialIcons name="file-download" size={24} color="#FFFFFF" />
                <Text style={styles.premiumButtonText}>Download Now</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <View style={styles.premiumSecondaryButtons}>
              <TouchableOpacity style={styles.premiumIconButton}>
                <MaterialIcons name="share" size={22} color="#4A00E0" />
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.premiumIconButton}>
                <MaterialIcons name="bookmark-border" size={22} color="#4A00E0" />
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.premiumIconButton}>
                <MaterialIcons name="content-copy" size={22} color="#4A00E0" />
            </TouchableOpacity>
            </View>
          </View>
          </View>
          
        {/* Advertisement with card design */}
        <View style={styles.premiumAdContainer}>
          <View style={styles.adBadge}>
            <Text style={styles.adBadgeText}>ADVERTISEMENT</Text>
                  </View>
          <Image 
            source={{ uri: 'https://images.pexels.com/photos/5797908/pexels-photo-5797908.jpeg' }} 
            style={styles.premiumAdImage}
            resizeMode="cover"
          />
          <View style={styles.premiumAdContent}>
            <Text style={styles.premiumAdTitle}>Premium Cloud Storage</Text>
            <Text style={styles.premiumAdDescription}>
              Store and share your files with our premium cloud storage solution. 
              Get 2TB of storage, enhanced security, and faster downloads.
                  </Text>
            <TouchableOpacity style={styles.premiumAdButton}>
              <LinearGradient
                colors={['#4A00E0', '#8E2DE2']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.premiumAdButtonGradient}
              >
                <Text style={styles.premiumAdButtonText}>GET PREMIUM</Text>
              </LinearGradient>
            </TouchableOpacity>
                </View>
            </View>
        
        {/* More from this creator section - Fixed */}
        <View style={styles.creatorSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>More from {fileData.uploadedBy}</Text>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>See all</Text>
              <MaterialIcons name="chevron-right" size={16} color="#4A00E0" />
            </TouchableOpacity>
        </View>
          
          <FlatList
            data={creatorContent}
            renderItem={renderCreatorContentItem}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{paddingHorizontal: 12}}
          />
        </View>
        
        {/* Enhanced Related files with larger items */}
        <View style={styles.relatedFilesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Related Files</Text>
            <TouchableOpacity style={styles.seeAllButton}>
              <Text style={styles.seeAllText}>See all</Text>
              <MaterialIcons name="chevron-right" size={16} color="#4A00E0" />
        </TouchableOpacity>
          </View>
          
          <View style={styles.enhancedRelatedFiles}>
            {relatedFiles.map((file) => (
              <TouchableOpacity key={file.id} style={styles.enhancedRelatedFileItem}>
                <View style={styles.enhancedFileThumbnail}>
                  {file.thumbnail ? (
                    <Image source={{ uri: file.thumbnail }} style={styles.enhancedFileImage} />
                  ) : (
                    <View style={styles.enhancedFileIconContainer}>
                      <FileIcon fileType={file.fileType} size={40} isPreview />
                    </View>
                  )}
                </View>
                <View style={styles.enhancedFileInfo}>
                  <Text style={styles.enhancedFileName}>{file.fileName}</Text>
                  <View style={styles.enhancedFileDetails}>
                    <View style={styles.enhancedFileTypeChip}>
                      <FileIcon fileType={file.fileType} size={14} />
                      <Text style={styles.enhancedFileTypeText}>{file.fileType.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.enhancedFileUploader}>{file.uploadedBy}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 30,
  },
  premiumHeader: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  backButton: {
    padding: 10,
    marginRight: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerActionButton: {
    padding: 10,
  },
  mainImageWrapper: {
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  mainImageContainer: {
    width: '100%',
    height: SCREEN_WIDTH * 0.7,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  filePreviewContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  premiumInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  premiumInfoHeader: {
    marginBottom: 20,
  },
  modernFileInfo: {
    width: '100%',
  },
  premiumFileName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333333',
    marginBottom: 12,
  },
  fileTypeChipPremium: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  fileTypeTextPremium: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
    marginLeft: 4,
  },
  premiumFileMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumFileSize: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  fileMetaDot: {
    fontSize: 14,
    color: '#666666',
    marginHorizontal: 8,
  },
  premiumFileDate: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  premiumStatsContainer: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: 20,
  },
  premiumStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 2,
  },
  premiumStatDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#EEEEEE',
  },
  premiumStatIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#4A00E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    elevation: 2,
    shadowColor: '#4A00E0',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  premiumStatTextContainer: {
    flexDirection: 'column',
    flex: 1,
  },
  premiumStatValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333333',
    marginBottom: 2,
  },
  premiumStatLabel: {
    fontSize: 12,
    color: '#666666',
  },
  premiumActionButtons: {
    marginTop: 5,
  },
  premiumPrimaryButton: {
    width: '100%',
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  premiumButtonGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
    marginLeft: 8,
  },
  premiumSecondaryButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  premiumIconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
  },
  premiumAdContainer: {
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  premiumAdImage: {
    width: '100%',
    height: 180,
  },
  premiumAdContent: {
    padding: 20,
  },
  premiumAdTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333333',
    marginBottom: 10,
  },
  premiumAdDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 16,
    lineHeight: 20,
  },
  premiumAdButton: {
    height: 46,
    borderRadius: 23,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
  premiumAdButtonGradient: {
    paddingHorizontal: 20,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumAdButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  creatorSection: {
    marginTop: 24,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333333',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    fontSize: 14,
    color: '#4A00E0',
    marginRight: 2,
  },
  enhancedRelatedFiles: {
    paddingHorizontal: 16,
  },
  enhancedRelatedFileItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  enhancedFileThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',
    marginRight: 16,
  },
  enhancedFileIconContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  enhancedFileImage: {
    width: '100%',
    height: '100%',
  },
  enhancedFileInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  enhancedFileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  enhancedFileDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  enhancedFileTypeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  enhancedFileTypeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666666',
    marginLeft: 4,
  },
  enhancedFileUploader: {
    fontSize: 12,
    color: '#666666',
  },
  fileIconPreview: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorContentList: {
    paddingHorizontal: 12,
  },
  creatorContentItem: {
    width: 140,
    marginHorizontal: 6,
  },
  creatorThumbnailContainer: {
    width: 140,
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',
    marginBottom: 8,
    position: 'relative',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  creatorThumbnail: {
    width: '100%',
    height: '100%',
  },
  creatorThumbnailPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorContentType: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorContentTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  creatorContentStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  creatorContentLikes: {
    fontSize: 12,
    color: '#666666',
    marginLeft: 4,
  },
  adBanner: {
    width: SCREEN_WIDTH - 32,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 5,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  adGradient: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
  },
  adBannerTop: {
    height: 100,
    marginTop: 16,
    marginBottom: 24,
  },
  adBannerMiddle: {
    height: 120,
    marginVertical: 24,
  },
  adImage: {
    width: 120,
    height: '100%',
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  adContent: {
    flex: 1,
    padding: 12,
  },
  adTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  adDescription: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 8,
  },
  adButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  adButtonText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  adBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    zIndex: 1,
  },
  adBadgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  circularButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    marginHorizontal: 16,
  },
  circularButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  circularButtonInner: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
  circularButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    textAlign: 'center',
    width: '100%',
  },
  fileContentContainer: {
    flex: 1,
  },
  filePreviewImage: {
    width: '100%',
    height: '100%',
  },
  fileInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  fileInfoHeader: {
    marginBottom: 20,
  },
  fileName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333333',
    marginBottom: 12,
  },
  fileInfoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fileTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  fileType: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
    marginLeft: 4,
  },
  fileDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  fileDetailLabel: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
    marginRight: 8,
  },
  fileDetailValue: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333333',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#666666',
  },
  sectionContainer: {
    marginTop: 24,
    marginBottom: 16,
  },
  creatorContentThumbnail: {
    width: 140,
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 16,
  },
  creatorContentPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorContentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default FileShareScreen; 