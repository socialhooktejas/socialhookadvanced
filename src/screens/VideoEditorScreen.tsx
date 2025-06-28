import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  ScrollView,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  Animated,
  Platform,
  FlatList,
  KeyboardAvoidingView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Video from 'react-native-video';
import Slider from '@react-native-community/slider';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Feather from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import ViewShot from 'react-native-view-shot';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Navigation types
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
type VideoEditorNavigationProp = StackNavigationProp<RootStackParamList>;

// Interfaces
interface Filter {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  fontSize: number;
  fontWeight: string;
  backgroundColor?: string;
}

interface MusicTrack {
  id: string;
  name: string;
  artist: string;
  duration: string;
  trending?: boolean;
}

const VideoEditorScreen = () => {
  const navigation = useNavigation<VideoEditorNavigationProp>();
  const route = useRoute();
  const { videoUri } = route.params as { videoUri: string };
  
  // Refs
  const videoRef = useRef<any>(null);
  const viewShotRef = useRef<any>(null);
  
  // Video state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  // Editing state
  const [activeTab, setActiveTab] = useState<'filters' | 'text' | 'music' | 'effects' | 'trim'>('filters');
  const [selectedFilter, setSelectedFilter] = useState<string>('none');
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
  const [selectedMusic, setSelectedMusic] = useState<MusicTrack | null>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // UI state
  const [showTextModal, setShowTextModal] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [selectedTextColor, setSelectedTextColor] = useState('#FFFFFF');
  const [showMusicModal, setShowMusicModal] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(300)).current;
  
  // Filters data
  const filters: Filter[] = [
    { id: 'none', name: 'Normal', icon: '🎬', color: '#333333' },
    { id: 'vintage', name: 'Vintage', icon: '📽️', color: '#8B7355' },
    { id: 'summer', name: 'Summer', icon: '☀️', color: '#FFD700' },
    { id: 'cool', name: 'Cool', icon: '❄️', color: '#4169E1' },
    { id: 'warm', name: 'Warm', icon: '🔥', color: '#FF6347' },
    { id: 'bw', name: 'B&W', icon: '⚫', color: '#000000' },
    { id: 'vivid', name: 'Vivid', icon: '🌈', color: '#FF1493' },
    { id: 'retro', name: 'Retro', icon: '📺', color: '#8B4513' },
  ];
  
  // Music tracks data
  const musicTracks: MusicTrack[] = [
    { id: '1', name: 'Trending Beat', artist: 'DJ Popular', duration: '0:30', trending: true },
    { id: '2', name: 'Chill Vibes', artist: 'Relaxation', duration: '0:45' },
    { id: '3', name: 'Epic Moment', artist: 'Cinematic', duration: '1:00', trending: true },
    { id: '4', name: 'Happy Dance', artist: 'Party Mix', duration: '0:30' },
    { id: '5', name: 'Emotional Piano', artist: 'Classical', duration: '0:45' },
  ];
  
  // Text colors
  const textColors = [
    '#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080'
  ];
  
  useEffect(() => {
    // Animate UI entrance
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      })
    ]).start();
  }, []);
  
  const onVideoLoad = (data: any) => {
    setDuration(data.duration);
    setTrimEnd(data.duration);
  };
  
  const onProgress = (data: any) => {
    setCurrentTime(data.currentTime);
  };
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  const handleExport = async () => {
    setIsProcessing(true);
    
    // Simulate export process
    setTimeout(() => {
      setIsProcessing(false);
      Alert.alert(
        'Success!',
        'Your video has been processed',
        [
          {
            text: 'Share',
            onPress: () => navigation.navigate('CreatePostScreen', { 
              mediaUri: videoUri,
              mediaType: 'video'
            })
          },
          { text: 'Save', style: 'cancel' }
        ]
      );
    }, 2000);
  };
  
  const addTextOverlay = () => {
    if (!textInput.trim()) return;
    
    const newText: TextOverlay = {
      id: Date.now().toString(),
      text: textInput,
      x: SCREEN_WIDTH / 2 - 100,
      y: 200,
      color: selectedTextColor,
      fontSize: 24,
      fontWeight: 'bold',
    };
    
    setTextOverlays([...textOverlays, newText]);
    setTextInput('');
    setShowTextModal(false);
  };
  
  const removeTextOverlay = (id: string) => {
    setTextOverlays(textOverlays.filter(t => t.id !== id));
  };
  
  const selectMusic = (track: MusicTrack) => {
    setSelectedMusic(track);
    setShowMusicModal(false);
  };
  
  // Render video player with overlays
  const renderVideoPlayer = () => (
    <View style={styles.videoContainer}>
      <ViewShot ref={viewShotRef} style={styles.videoWrapper}>
        <Video
          ref={videoRef}
          source={{ uri: videoUri }}
          style={[
            styles.video,
            selectedFilter !== 'none' && getFilterStyle(selectedFilter)
          ]}
          paused={!isPlaying}
          muted={isMuted}
          repeat={true}
          onLoad={onVideoLoad}
          onProgress={onProgress}
          resizeMode="cover"
        />
        
        {/* Text overlays */}
        {textOverlays.map((text) => (
          <TouchableOpacity
            key={text.id}
            style={[
              styles.textOverlay,
              {
                left: text.x,
                top: text.y,
                backgroundColor: text.backgroundColor,
              }
            ]}
            onPress={() => removeTextOverlay(text.id)}
          >
            <Text style={[
              styles.overlayText,
              {
                color: text.color,
                fontSize: text.fontSize,
                fontWeight: text.fontWeight as any,
              }
            ]}>
              {text.text}
            </Text>
          </TouchableOpacity>
        ))}
      </ViewShot>
      
      {/* Play/Pause overlay */}
      <TouchableOpacity
        style={styles.playPauseOverlay}
        onPress={() => setIsPlaying(!isPlaying)}
        activeOpacity={0.8}
      >
        {!isPlaying && (
          <View style={styles.playButton}>
            <Ionicons name="play" size={50} color="#FFFFFF" />
          </View>
        )}
      </TouchableOpacity>
      
      {/* Video progress bar */}
      <View style={styles.progressContainer}>
        <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
        <Slider
          style={styles.progressSlider}
          value={currentTime}
          minimumValue={0}
          maximumValue={duration}
          onSlidingComplete={(value) => videoRef.current?.seek(value)}
          minimumTrackTintColor="#FF4757"
          maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
          thumbTintColor="#FF4757"
        />
        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>
    </View>
  );

  // Get filter style
  const getFilterStyle = (filterId: string) => {
    const filterStyles: any = {
      vintage: { opacity: 0.9, backgroundColor: 'rgba(139, 115, 85, 0.1)' },
      summer: { opacity: 1.1, backgroundColor: 'rgba(255, 215, 0, 0.05)' },
      cool: { opacity: 0.95, backgroundColor: 'rgba(65, 105, 225, 0.05)' },
      warm: { opacity: 1.05, backgroundColor: 'rgba(255, 99, 71, 0.05)' },
      bw: { opacity: 0.9 },
      vivid: { opacity: 1.2 },
      retro: { opacity: 0.85, backgroundColor: 'rgba(139, 69, 19, 0.1)' },
    };
    return filterStyles[filterId] || {};
  };
  
  // Render editing tabs
  const renderEditingTabs = () => (
    <View style={styles.tabsContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity 
          style={[styles.tab, activeTab === 'filters' && styles.activeTab]}
          onPress={() => setActiveTab('filters')}
        >
          <Ionicons name="color-filter" size={20} color={activeTab === 'filters' ? '#FF4757' : '#FFFFFF'} />
          <Text style={[styles.tabText, activeTab === 'filters' && styles.activeTabText]}>Filters</Text>
          </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'text' && styles.activeTab]}
          onPress={() => setActiveTab('text')}
        >
          <MaterialIcons name="text-fields" size={20} color={activeTab === 'text' ? '#FF4757' : '#FFFFFF'} />
          <Text style={[styles.tabText, activeTab === 'text' && styles.activeTabText]}>Text</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'music' && styles.activeTab]}
          onPress={() => setActiveTab('music')}
        >
          <Ionicons name="musical-notes" size={20} color={activeTab === 'music' ? '#FF4757' : '#FFFFFF'} />
          <Text style={[styles.tabText, activeTab === 'music' && styles.activeTabText]}>Music</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'effects' && styles.activeTab]}
          onPress={() => setActiveTab('effects')}
        >
          <MaterialIcons name="auto-awesome" size={20} color={activeTab === 'effects' ? '#FF4757' : '#FFFFFF'} />
          <Text style={[styles.tabText, activeTab === 'effects' && styles.activeTabText]}>Effects</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'trim' && styles.activeTab]}
          onPress={() => setActiveTab('trim')}
        >
          <MaterialIcons name="content-cut" size={20} color={activeTab === 'trim' ? '#FF4757' : '#FFFFFF'} />
          <Text style={[styles.tabText, activeTab === 'trim' && styles.activeTabText]}>Trim</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'filters':
        return renderFilters();
      case 'text':
        return renderTextOptions();
      case 'music':
        return renderMusicOptions();
      case 'effects':
        return renderEffects();
      case 'trim':
        return renderTrimOptions();
      default:
        return null;
    }
  };
  
  // Render filters
  const renderFilters = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {filters.map((filter) => (
          <TouchableOpacity 
            key={filter.id}
            style={[
              styles.filterItem,
              selectedFilter === filter.id && styles.selectedFilter
            ]}
            onPress={() => setSelectedFilter(filter.id)}
          >
            <View style={[styles.filterPreview, { backgroundColor: filter.color }]}>
              <Text style={styles.filterIcon}>{filter.icon}</Text>
            </View>
            <Text style={styles.filterName}>{filter.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Animated.View>
  );
  
  // Render text options
  const renderTextOptions = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <TouchableOpacity
        style={styles.addTextButton}
        onPress={() => setShowTextModal(true)}
      >
        <LinearGradient
          colors={['#FF4757', '#FF6B7A']}
          style={styles.addTextGradient}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
          <Text style={styles.addTextLabel}>Add Text</Text>
        </LinearGradient>
          </TouchableOpacity>
      
      {textOverlays.length > 0 && (
        <View style={styles.textList}>
          <Text style={styles.sectionTitle}>Text Overlays</Text>
          {textOverlays.map((text) => (
            <View key={text.id} style={styles.textItem}>
              <Text style={styles.textItemText}>{text.text}</Text>
              <TouchableOpacity onPress={() => removeTextOverlay(text.id)}>
                <Ionicons name="trash-outline" size={20} color="#FF4757" />
              </TouchableOpacity>
    </View>
          ))}
        </View>
      )}
    </Animated.View>
  );
  
  // Render music options
  const renderMusicOptions = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <TouchableOpacity
        style={styles.addMusicButton}
        onPress={() => setShowMusicModal(true)}
      >
        <Ionicons name="musical-notes" size={24} color="#FF4757" />
        <Text style={styles.addMusicLabel}>
          {selectedMusic ? selectedMusic.name : 'Add Music'}
        </Text>
        <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      
      {selectedMusic && (
        <View style={styles.selectedMusicInfo}>
          <Text style={styles.musicName}>{selectedMusic.name}</Text>
          <Text style={styles.musicArtist}>{selectedMusic.artist}</Text>
          <TouchableOpacity
            style={styles.removeMusicButton}
            onPress={() => setSelectedMusic(null)}
          >
            <Text style={styles.removeMusicText}>Remove</Text>
          </TouchableOpacity>
        </View>
        )}
      
      <View style={styles.volumeControl}>
        <Ionicons name="volume-low" size={20} color="#FFFFFF" />
        <Slider
          style={styles.volumeSlider}
          minimumValue={0}
          maximumValue={1}
          value={isMuted ? 0 : 1}
          onValueChange={(value) => setIsMuted(value === 0)}
          minimumTrackTintColor="#FF4757"
          maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
          thumbTintColor="#FF4757"
        />
        <Ionicons name="volume-high" size={20} color="#FFFFFF" />
      </View>
    </Animated.View>
  );
  
  // Render effects
  const renderEffects = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.effectsGrid}>
        <TouchableOpacity style={styles.effectItem}>
          <View style={styles.effectIcon}>
            <MaterialIcons name="blur-on" size={30} color="#FF4757" />
          </View>
          <Text style={styles.effectName}>Blur</Text>
          </TouchableOpacity>
        
        <TouchableOpacity style={styles.effectItem}>
          <View style={styles.effectIcon}>
            <MaterialIcons name="slow-motion-video" size={30} color="#FF4757" />
      </View>
          <Text style={styles.effectName}>Slow Mo</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.effectItem}>
          <View style={styles.effectIcon}>
            <FontAwesome5 name="bolt" size={30} color="#FF4757" />
          </View>
          <Text style={styles.effectName}>Speed Up</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.effectItem}>
          <View style={styles.effectIcon}>
            <MaterialIcons name="flip" size={30} color="#FF4757" />
        </View>
          <Text style={styles.effectName}>Reverse</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
  
  // Render trim options
  const renderTrimOptions = () => (
    <Animated.View style={[styles.contentContainer, { opacity: fadeAnim }]}>
      <View style={styles.trimContainer}>
        <Text style={styles.trimTitle}>Trim Video</Text>
        <View style={styles.trimInfo}>
          <Text style={styles.trimLabel}>Start: {formatTime(trimStart)}</Text>
          <Text style={styles.trimLabel}>End: {formatTime(trimEnd)}</Text>
          <Text style={styles.trimLabel}>Duration: {formatTime(trimEnd - trimStart)}</Text>
        </View>
        
        <View style={styles.trimSliders}>
          <Text style={styles.sliderLabel}>Start</Text>
          <Slider
            style={styles.trimSlider}
            value={trimStart}
            minimumValue={0}
            maximumValue={duration}
            onValueChange={setTrimStart}
            minimumTrackTintColor="#FF4757"
            maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
            thumbTintColor="#FF4757"
          />
          
          <Text style={styles.sliderLabel}>End</Text>
          <Slider
            style={styles.trimSlider}
            value={trimEnd}
            minimumValue={0}
            maximumValue={duration}
            onValueChange={setTrimEnd}
            minimumTrackTintColor="#FF4757"
            maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
            thumbTintColor="#FF4757"
          />
        </View>
      </View>
    </Animated.View>
  );
  
  // Render text modal
  const renderTextModal = () => (
    <Modal
      visible={showTextModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowTextModal(false)}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Text</Text>
            <TouchableOpacity onPress={() => setShowTextModal(false)}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          <TextInput
            style={styles.textInput}
            placeholder="Enter your text..."
            placeholderTextColor="#999"
            value={textInput}
            onChangeText={setTextInput}
            multiline
            autoFocus
          />
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorPicker}>
            {textColors.map((color) => (
            <TouchableOpacity 
                key={color}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  selectedTextColor === color && styles.selectedColor
                ]}
                onPress={() => setSelectedTextColor(color)}
              />
            ))}
          </ScrollView>
            
            <TouchableOpacity 
            style={[styles.addButton, !textInput.trim() && styles.disabledButton]}
            onPress={addTextOverlay}
            disabled={!textInput.trim()}
            >
            <Text style={styles.addButtonText}>Add Text</Text>
            </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
  
  // Render music modal
  const renderMusicModal = () => (
    <Modal
      visible={showMusicModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowMusicModal(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Choose Music</Text>
            <TouchableOpacity onPress={() => setShowMusicModal(false)}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
            
          <FlatList
            data={musicTracks}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
            <TouchableOpacity 
                style={styles.musicItem}
                onPress={() => selectMusic(item)}
              >
                <View style={styles.musicInfo}>
                  <View style={styles.musicTitleRow}>
                    <Text style={styles.musicItemName}>{item.name}</Text>
                    {item.trending && (
                      <View style={styles.trendingBadge}>
                        <Text style={styles.trendingText}>Trending</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.musicItemArtist}>{item.artist} • {item.duration}</Text>
                </View>
                <Ionicons name="play-circle" size={30} color="#FF4757" />
            </TouchableOpacity>
            )}
          />
        </View>
      </View>
    </Modal>
  );
  
  // Render processing overlay
  const renderProcessingOverlay = () => (
    <Modal visible={isProcessing} transparent={true}>
      <View style={styles.processingOverlay}>
        <View style={styles.processingContent}>
          <ActivityIndicator size="large" color="#FF4757" />
          <Text style={styles.processingText}>Processing your video...</Text>
          <Text style={styles.processingSubtext}>This may take a moment</Text>
        </View>
      </View>
    </Modal>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            
        <Text style={styles.headerTitle}>Edit Video</Text>
        
        <TouchableOpacity onPress={handleExport}>
          <Text style={styles.nextButton}>Next</Text>
            </TouchableOpacity>
        </View>
      
      {/* Video Player */}
      {renderVideoPlayer()}
      
      {/* Editing Tools */}
      <Animated.View
        style={[
          styles.editingContainer,
          { transform: [{ translateY: slideAnim }] }
        ]}
      >
        {renderEditingTabs()}
        {renderTabContent()}
      </Animated.View>
      
      {/* Modals */}
      {renderTextModal()}
      {renderMusicModal()}
      {renderProcessingOverlay()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  nextButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF4757',
  },
  videoContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  videoWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: SCREEN_WIDTH,
    height: '100%',
  },
  textOverlay: {
    position: 'absolute',
    padding: 10,
    borderRadius: 5,
  },
  overlayText: {
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  playPauseOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressContainer: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingVertical: 10,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 12,
    minWidth: 45,
  },
  progressSlider: {
    flex: 1,
    marginHorizontal: 10,
    height: 40,
  },
  editingContainer: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
  },
  tabsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 15,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  activeTab: {
    backgroundColor: 'rgba(255, 71, 87, 0.2)',
  },
  tabText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginLeft: 5,
  },
  activeTabText: {
    color: '#FF4757',
    fontWeight: '600',
  },
  contentContainer: {
    padding: 20,
    minHeight: 150,
  },
  
  // Filters
  filterItem: {
    alignItems: 'center',
    marginRight: 15,
  },
  selectedFilter: {
    transform: [{ scale: 1.1 }],
  },
  filterPreview: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  filterIcon: {
    fontSize: 24,
  },
  filterName: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  
  // Text
  addTextButton: {
    marginBottom: 15,
    borderRadius: 10,
    overflow: 'hidden',
  },
  addTextGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  addTextLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  textList: {
    marginTop: 10,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  textItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  textItemText: {
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
  },
  
  // Music
  addMusicButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  addMusicLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    flex: 1,
    marginLeft: 10,
  },
  selectedMusicInfo: {
    backgroundColor: 'rgba(255, 71, 87, 0.1)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  musicName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  musicArtist: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: 2,
  },
  removeMusicButton: {
    marginTop: 10,
  },
  removeMusicText: {
    color: '#FF4757',
    fontSize: 14,
  },
  volumeControl: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  volumeSlider: {
    flex: 1,
    marginHorizontal: 10,
    height: 40,
  },
  
  // Effects
  effectsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  effectItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 20,
  },
  effectIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 71, 87, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  effectName: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  
  // Trim
  trimContainer: {
    flex: 1,
  },
  trimTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 15,
  },
  trimInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  trimLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
  },
  trimSliders: {
    marginTop: 10,
  },
  sliderLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 5,
  },
  trimSlider: {
    marginBottom: 20,
    height: 40,
  },
  
  // Modals
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 20,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  colorPicker: {
    marginBottom: 20,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: '#FFFFFF',
  },
  addButton: {
    backgroundColor: '#FF4757',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
  
  // Music Modal
  musicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  musicInfo: {
    flex: 1,
  },
  musicTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  musicItemName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  musicItemArtist: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: 2,
  },
  trendingBadge: {
    backgroundColor: '#FF4757',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 10,
  },
  trendingText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  
  // Processing
  processingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingContent: {
    backgroundColor: '#1A1A1A',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
  },
  processingText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 15,
  },
  processingSubtext: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: 5,
  },
});

export default VideoEditorScreen;
