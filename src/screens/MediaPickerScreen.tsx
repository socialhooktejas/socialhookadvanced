import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Alert,
  Animated,
  ActivityIndicator,
  Modal,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useCameraPermission } from 'react-native-vision-camera';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_SIZE = 3;
const GRID_SPACING = 2;
const ITEM_SIZE = (SCREEN_WIDTH - (GRID_SIZE + 1) * GRID_SPACING) / GRID_SIZE;
const HEADER_HEIGHT = 140;
const PREVIEW_HEIGHT = 320;
const TAB_WIDTH = SCREEN_WIDTH / 3;

interface MediaAsset {
  uri: string;
  type: 'photo' | 'video';
  duration?: number;
  thumbnail: string;
  filename?: string;
}

interface Album {
  title: string;
  count: number;
  assets: MediaAsset[];
}

const MediaPickerScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  
  // Camera and permissions
  const { hasPermission: hasCameraPermission, requestPermission } = useCameraPermission();
  
  // Media state
  const [selectedMode, setSelectedMode] = useState<'all' | 'photos' | 'videos'>('all');
  const [selectedAssets, setSelectedAssets] = useState<MediaAsset[]>([]);
  const [allAssets, setAllAssets] = useState<MediaAsset[]>([]);
  const [filteredAssets, setFilteredAssets] = useState<MediaAsset[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [currentAlbum, setCurrentAlbum] = useState<string>('All Photos');
  const [loading, setLoading] = useState(true);
  const [selectedAssetIndex, setSelectedAssetIndex] = useState<number>(0);
  const [showAlbums, setShowAlbums] = useState(false);
  
  // Animations
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const previewOpacity = useRef(new Animated.Value(1)).current;
  const albumSlideAnim = useRef(new Animated.Value(-SCREEN_WIDTH)).current;
  const selectionBounceAnim = useRef(new Animated.Value(1)).current;

  // Filter assets based on selected mode
  useEffect(() => {
    let filtered = allAssets;
    
    switch (selectedMode) {
      case 'photos':
        filtered = allAssets.filter(asset => asset.type === 'photo');
        break;
      case 'videos':
        filtered = allAssets.filter(asset => asset.type === 'video');
        break;
      default:
        filtered = allAssets;
    }
    
    setFilteredAssets(filtered);
    if (filtered.length > 0 && selectedAssetIndex >= filtered.length) {
      setSelectedAssetIndex(0);
    }
  }, [allAssets, selectedMode, selectedAssetIndex]);

  // Handle mode change with proper animation
  const handleModeChange = useCallback((mode: 'all' | 'photos' | 'videos') => {
    const modeIndex = mode === 'all' ? 0 : mode === 'photos' ? 1 : 2;
    
    Animated.spring(tabIndicatorAnim, {
      toValue: modeIndex,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
    
    setSelectedMode(mode);
  }, [tabIndicatorAnim]);

  // Handle asset selection with animation
  const handleAssetSelect = useCallback((asset: MediaAsset, index: number) => {
    setSelectedAssetIndex(index);
    
    // Bounce animation for selection
    Animated.sequence([
      Animated.timing(selectionBounceAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(selectionBounceAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    
    // Preview fade animation
    Animated.sequence([
      Animated.timing(previewOpacity, {
        toValue: 0.3,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(previewOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [selectionBounceAnim, previewOpacity]);

  // Multi-select toggle
  const handleMultiSelect = useCallback((asset: MediaAsset) => {
    setSelectedAssets(prev => {
      const isSelected = prev.some(a => a.uri === asset.uri);
      if (isSelected) {
        return prev.filter(a => a.uri !== asset.uri);
      } else {
        return [...prev, asset];
      }
    });
  }, []);
  
  // Show album selector
  const handleShowAlbums = useCallback(() => {
    setShowAlbums(true);
    Animated.timing(albumSlideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [albumSlideAnim]);

  // Handle album selection
  const handleAlbumSelect = useCallback((albumTitle: string) => {
    setCurrentAlbum(albumTitle);
    const album = albums.find(a => a.title === albumTitle);
    if (album) {
      setAllAssets(album.assets);
    }
    setShowAlbums(false);
    
    Animated.timing(albumSlideAnim, {
      toValue: -SCREEN_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [albums, albumSlideAnim]);

  // Navigate to next screen
  const handleNext = useCallback(() => {
    const assetToEdit = filteredAssets[selectedAssetIndex];
    if (assetToEdit) {
      if (assetToEdit.type === 'video') {
        // Navigate to VideoEditor for videos
        navigation.navigate('VideoEditorScreen', { 
          videoUri: assetToEdit.uri,
          duration: assetToEdit.duration,
          thumbnail: assetToEdit.thumbnail
        });
        } else {
        // Navigate to ImageEditor for photos
        navigation.navigate('ImageEditorScreen', { 
          imageUri: assetToEdit.uri,
          mediaType: assetToEdit.type,
          isVideo: false
        });
      }
    } else {
      Alert.alert('No Selection', 'Please select a photo or video to continue.');
    }
  }, [selectedAssetIndex, filteredAssets, navigation]);

  // Load real media from device
  const loadDeviceMedia = useCallback(async () => {
    try {
      setLoading(true);
      
      // Get photos and videos from device
      const allMedia = await CameraRoll.getPhotos({
        first: 100,
        assetType: 'All',
        include: ['filename', 'imageSize', 'playableDuration', 'location'],
      });
      
      const mediaAssets: MediaAsset[] = allMedia.edges.map((edge) => {
        const node = edge.node;
        const isVideo = node.type.startsWith('video') || node.image.uri.includes('.mp4') || node.image.uri.includes('.mov');
        
        return {
          uri: node.image.uri,
          type: isVideo ? 'video' : 'photo',
          duration: isVideo && node.image.playableDuration ? node.image.playableDuration : undefined,
          thumbnail: node.image.uri, // For videos, this will be the thumbnail
          filename: node.image.filename || `${isVideo ? 'VID' : 'IMG'}_${Date.now()}`,
        };
      });
      
      // Sort media - photos first, then videos, then by filename
      const sortedAssets = mediaAssets.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'photo' ? -1 : 1;
        }
        return (a.filename || '').localeCompare(b.filename || '');
      });
      
      setAllAssets(sortedAssets);
      
      // Create albums with proper video counts
      const photos_only = sortedAssets.filter(asset => asset.type === 'photo');
      const videos_only = sortedAssets.filter(asset => asset.type === 'video');
      
      const albumsData: Album[] = [
        { title: 'All Photos', count: sortedAssets.length, assets: sortedAssets },
        { title: 'Photos', count: photos_only.length, assets: photos_only },
        { title: 'Videos', count: videos_only.length, assets: videos_only },
        { title: 'Recent', count: Math.min(30, sortedAssets.length), assets: sortedAssets.slice(0, 30) },
      ];
      
      setAlbums(albumsData);
      setLoading(false);
      
    } catch (error) {
      console.error('Error loading media:', error);
      
      // Enhanced fallback with proper video data
      const dummyAssets: MediaAsset[] = Array.from({ length: 24 }, (_, i) => {
        const isVideo = i % 5 === 0; // Every 5th item is a video
        return {
          uri: isVideo 
            ? `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4`
            : `https://picsum.photos/400/600?random=${i + 1}`,
          type: isVideo ? 'video' : 'photo',
          duration: isVideo ? Math.floor(Math.random() * 120) + 30 : undefined,
          thumbnail: `https://picsum.photos/200/200?random=${i + 1}`,
          filename: `${isVideo ? 'VID' : 'IMG'}_${String(i + 1).padStart(4, '0')}.${isVideo ? 'mp4' : 'jpg'}`,
        };
      });
      
      setAllAssets(dummyAssets);
      
      const photos_only = dummyAssets.filter(asset => asset.type === 'photo');
      const videos_only = dummyAssets.filter(asset => asset.type === 'video');
      
      setAlbums([
        { title: 'All Photos', count: dummyAssets.length, assets: dummyAssets },
        { title: 'Photos', count: photos_only.length, assets: photos_only },
        { title: 'Videos', count: videos_only.length, assets: videos_only },
        { title: 'Recent', count: Math.min(20, dummyAssets.length), assets: dummyAssets.slice(0, 20) },
      ]);
      
      setLoading(false);
    }
  }, []);

  // Check permissions and load media
  const checkPermissions = useCallback(async () => {
    try {
      // Check camera permission
      if (!hasCameraPermission) {
        const cameraResult = await requestPermission();
        if (!cameraResult) {
          Alert.alert('Permission Required', 'Camera access is required to take photos.');
        }
      }

      // Check storage permission (Android)
      const storageResult = await request(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
      if (storageResult === RESULTS.GRANTED || storageResult === RESULTS.LIMITED) {
        await loadDeviceMedia();
    } else {
        // Still load dummy data if permission denied
        await loadDeviceMedia();
      }
      } catch (error) {
      console.error('Permission error:', error);
      await loadDeviceMedia(); // Fallback to dummy data
    }
  }, [hasCameraPermission, requestPermission, loadDeviceMedia]);

  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  // Render grid item with enhanced design
  const renderGridItem = ({ item, index }: { item: MediaAsset; index: number }) => {
    const isSelected = selectedAssetIndex === index;
    const isMultiSelected = selectedAssets.some(asset => asset.uri === item.uri);
    
    return (
      <Animated.View
        style={[
          styles.gridItem,
          { transform: [{ scale: isSelected ? selectionBounceAnim : 1 }] }
        ]}
      >
      <TouchableOpacity
          style={styles.gridItemTouchable}
          onPress={() => handleAssetSelect(item, index)}
          onLongPress={() => handleMultiSelect(item)}
          activeOpacity={0.8}
      >
        <Image
            source={{ uri: item.thumbnail }} 
            style={styles.gridImage}
          resizeMode="cover"
        />
        
          {/* Video indicator with duration */}
          {item.type === 'video' && (
          <View style={styles.videoIndicator}>
              <MaterialIcons name="videocam" size={16} color="#fff" />
              {item.duration && (
            <Text style={styles.videoDuration}>
                  {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}
            </Text>
              )}
              </View>
          )}
          
          {/* Selection indicator */}
          {(isSelected || isMultiSelected) && (
            <View style={styles.selectionOverlay}>
              <View style={styles.selectionIndicator}>
                <MaterialIcons name="check" size={14} color="#000" />
        </View>
                  </View>
                )}
          
          {/* Border for selected item */}
          {isSelected && <View style={styles.selectedBorder} />}
          
          {/* Video overlay for better distinction */}
          {item.type === 'video' && (
            <View style={styles.videoOverlay}>
              <MaterialIcons name="play-circle-outline" size={24} color="rgba(255,255,255,0.8)" />
          </View>
        )}
            </TouchableOpacity>
      </Animated.View>
    );
  };
  
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" translucent={false} />
      
      {/* Professional Header */}
      <SafeAreaView style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
          <MaterialIcons name="close" size={24} color="#fff" />
        </TouchableOpacity>
        
          <TouchableOpacity onPress={handleShowAlbums} style={styles.albumSelector}>
            <Text style={styles.albumTitle}>{currentAlbum}</Text>
            <MaterialIcons name="keyboard-arrow-down" size={20} color="#fff" />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleNext} 
            style={[
              styles.nextButton,
              filteredAssets.length > 0 && styles.nextButtonActive
            ]}
          >
            <Text style={[
              styles.nextButtonText,
              filteredAssets.length > 0 && styles.nextButtonTextActive
            ]}>
              Next
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Mode Tabs with proper alignment */}
        <View style={styles.tabsContainer}>
          <View style={styles.tabsWrapper}>
            {[
              { mode: 'all', label: 'All' },
              { mode: 'photos', label: 'Photos' },
              { mode: 'videos', label: 'Videos' },
            ].map((tab) => (
          <TouchableOpacity
                key={tab.mode}
            style={styles.tab}
                onPress={() => handleModeChange(tab.mode as any)}
              >
                <Text style={[
                  styles.tabText,
                  selectedMode === tab.mode && styles.tabTextActive,
                ]}>
                  {tab.label}
            </Text>
          </TouchableOpacity>
            ))}
          </View>
          
          {/* Properly aligned tab indicator */}
          <Animated.View
            style={[
              styles.tabIndicator,
              {
                transform: [{
                    translateX: tabIndicatorAnim.interpolate({
                      inputRange: [0, 1, 2],
                    outputRange: [TAB_WIDTH * 0.25, TAB_WIDTH * 1.25, TAB_WIDTH * 2.25],
                  })
                }]
              }
            ]}
          />
        </View>
      </SafeAreaView>
      
      {/* Main Content */}
      {loading ? (
          <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading your photos...</Text>
          </View>
        ) : (
        <>
          {/* Selected Asset Preview */}
          {filteredAssets.length > 0 && (
            <Animated.View style={[styles.previewContainer, { opacity: previewOpacity }]}>
              <Image
                source={{ uri: filteredAssets[selectedAssetIndex]?.uri }}
                style={styles.previewImage}
                resizeMode="cover"
              />
              {filteredAssets[selectedAssetIndex]?.type === 'video' && (
                <>
                  <View style={styles.previewVideoIndicator}>
                    <MaterialIcons name="play-circle-filled" size={60} color="rgba(255,255,255,0.9)" />
                  </View>
                  {filteredAssets[selectedAssetIndex]?.duration && (
                    <View style={styles.previewVideoInfo}>
                      <MaterialIcons name="videocam" size={16} color="#fff" />
                      <Text style={styles.previewVideoDuration}>
                        {Math.floor(filteredAssets[selectedAssetIndex].duration! / 60)}:
                        {(filteredAssets[selectedAssetIndex].duration! % 60).toString().padStart(2, '0')}
                      </Text>
                    </View>
                  )}
                </>
              )}
            </Animated.View>
          )}
          
          {/* Media Grid */}
          <View style={styles.gridContainer}>
            {filteredAssets.length > 0 ? (
          <FlatList
                data={filteredAssets}
                renderItem={renderGridItem}
                numColumns={GRID_SIZE}
                keyExtractor={(item, index) => `${item.uri}-${index}`}
            showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.gridContent}
                ItemSeparatorComponent={() => <View style={{ height: GRID_SPACING }} />}
                columnWrapperStyle={styles.gridRow}
          />
            ) : (
              <View style={styles.emptyContainer}>
                <MaterialIcons name="photo-library" size={64} color="#666" />
                <Text style={styles.emptyText}>No {selectedMode === 'all' ? 'media' : selectedMode} found</Text>
              </View>
        )}
      </View>
        </>
      )}

      {/* Album Modal */}
      <Modal
        visible={showAlbums}
        transparent
        animationType="none"
        onRequestClose={() => setShowAlbums(false)}
      >
        <View style={styles.albumModalOverlay}>
          <Animated.View
            style={[
              styles.albumModal,
              { transform: [{ translateX: albumSlideAnim }] }
            ]}
          >
            <View style={styles.albumModalHeader}>
              <Text style={styles.albumModalTitle}>Albums</Text>
              <TouchableOpacity onPress={() => setShowAlbums(false)}>
                <MaterialIcons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.albumList}>
              {albums.map((album) => (
                <TouchableOpacity
                  key={album.title}
                  style={[
                    styles.albumItem,
                    currentAlbum === album.title && styles.albumItemActive
                  ]}
                  onPress={() => handleAlbumSelect(album.title)}
                >
                  <View style={styles.albumThumbnail}>
                    {album.assets[0] && (
                      <Image
                        source={{ uri: album.assets[0].thumbnail }}
                        style={styles.albumThumbnailImage}
                      />
                    )}
                  </View>
                  <View style={styles.albumInfo}>
                    <Text style={styles.albumName}>{album.title}</Text>
                    <Text style={styles.albumCount}>{album.count} items</Text>
                  </View>
                  {currentAlbum === album.title && (
                    <MaterialIcons name="check" size={20} color="#007AFF" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    height: HEADER_HEIGHT,
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  albumSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  albumTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 4,
  },
  tabsContainer: {
    paddingHorizontal: 0,
    position: 'relative',
    height: 50,
  },
  tabsWrapper: {
    flexDirection: 'row',
    height: '100%',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    color: '#888',
    fontSize: 16,
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    width: TAB_WIDTH * 0.5,
    height: 3,
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  nextButton: {
    backgroundColor: 'rgba(0,122,255,0.3)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 70,
  },
  nextButtonActive: {
    backgroundColor: '#007AFF',
  },
  nextButtonText: {
    color: '#888',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  nextButtonTextActive: {
    color: '#fff',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
    fontWeight: '500',
  },
  previewContainer: {
    height: PREVIEW_HEIGHT,
    backgroundColor: '#111',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewVideoIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  previewVideoInfo: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewVideoDuration: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 5,
  },
  gridContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  gridContent: {
    padding: GRID_SPACING,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  gridItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    margin: GRID_SPACING / 2,
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  gridItemTouchable: {
    flex: 1,
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  selectedBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 3,
    borderColor: '#007AFF',
    borderRadius: 4,
  },
  videoIndicator: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  videoDuration: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 2,
  },
  selectionOverlay: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 18,
    marginTop: 16,
    fontWeight: '500',
  },
  albumModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  albumModal: {
    width: SCREEN_WIDTH * 0.85,
    maxHeight: SCREEN_WIDTH,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    overflow: 'hidden',
  },
  albumModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  albumModalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  albumList: {
    maxHeight: 400,
  },
  albumItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  albumItemActive: {
    backgroundColor: 'rgba(0,122,255,0.2)',
  },
  albumThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 16,
  },
  albumThumbnailImage: {
    width: '100%',
    height: '100%',
  },
  albumInfo: {
    flex: 1,
  },
  albumName: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  albumCount: {
    color: '#888',
    fontSize: 14,
    marginTop: 2,
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 4,
  },
});

export default MediaPickerScreen;