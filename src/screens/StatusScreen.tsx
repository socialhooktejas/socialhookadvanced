import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

// Fancy background patterns and gradients
const FANCY_BACKGROUNDS = [
  {
    type: 'gradient',
    colors: ['#4A90E2', '#5DA9F6'],
    name: 'Blue Sky'
  },
  {
    type: 'gradient',
    colors: ['#FF5655', '#FF7B7B'],
    name: 'Coral'
  },
  {
    type: 'gradient',
    colors: ['#FF9500', '#FFBB33'],
    name: 'Sunset'
  },
  {
    type: 'gradient',
    colors: ['#8A2BE2', '#9F50FF'],
    name: 'Purple'
  },
  {
    type: 'gradient',
    colors: ['#4CD964', '#7EE695'],
    name: 'Mint'
  },
  {
    type: 'gradient',
    colors: ['#FF4081', '#FF6B9F'],
    name: 'Pink'
  },
  {
    type: 'gradient',
    colors: ['#43cea2', '#185a9d'],
    name: 'Ocean'
  },
  {
    type: 'gradient',
    colors: ['#ff9966', '#ff5e62'],
    name: 'Warm'
  }
];

const StatusScreen = () => {
  const navigation = useNavigation();
  const [statusText, setStatusText] = useState('');
  const [selectedBackground, setSelectedBackground] = useState(FANCY_BACKGROUNDS[0]);
  const [isCreating, setIsCreating] = useState(false);

  const handleBackPress = () => {
    navigation.goBack();
  };
  
  const handleExplorePress = () => {
    // Navigate to status explore screen
    // @ts-ignore
    navigation.navigate('StatusExploreScreen');
  };
  
  const handleCreateStatus = () => {
    if (!statusText.trim()) return;
    
    setIsCreating(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsCreating(false);
      Alert.alert('Success', 'Status created successfully!');
      setStatusText('');
    }, 1000);
  };

  const renderStatusPreview = () => {
    if (!statusText.trim()) {
      return (
        <View style={styles.previewPlaceholder}>
          <Text style={styles.previewPlaceholderText}>Type something to preview</Text>
        </View>
      );
    }

    return (
      <View style={styles.previewContainer}>
        <LinearGradient
          colors={selectedBackground.colors}
          style={styles.previewGradient}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
        >
          <Text style={styles.previewText}>{statusText}</Text>
        </LinearGradient>
      </View>
    );
  };

  return (
    <>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="#4A90E2" 
        translucent={false}
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
            <MaterialIcons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>Status Creator</Text>
          
          <TouchableOpacity style={styles.exploreButton} onPress={handleExplorePress}>
            <MaterialIcons name="explore" size={24} color="#333" />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.container}>
            {/* Media options section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Add Media</Text>
              <View style={styles.mediaOptionsContainer}>
                <TouchableOpacity style={styles.mediaOption}>
                  <View style={[styles.mediaIconContainer, {backgroundColor: '#E8F5E9'}]}>
                    <MaterialIcons name="photo-camera" size={22} color="#4CD964" />
                  </View>
                  <Text style={styles.mediaOptionText}>Camera</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.mediaOption}>
                  <View style={[styles.mediaIconContainer, {backgroundColor: '#EDE7F6'}]}>
                    <MaterialIcons name="photo-library" size={22} color="#8A2BE2" />
                  </View>
                  <Text style={styles.mediaOptionText}>Gallery</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.mediaOption}>
                  <View style={[styles.mediaIconContainer, {backgroundColor: '#FFECB3'}]}>
                    <MaterialIcons name="videocam" size={22} color="#FF9500" />
                  </View>
                  <Text style={styles.mediaOptionText}>Video</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            {/* Status text input */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Message</Text>
              <View style={styles.statusInputContainer}>
                <TextInput
                  style={styles.statusInput}
                  placeholder="What's happening right now?"
                  placeholderTextColor="#999"
                  multiline
                  value={statusText}
                  onChangeText={setStatusText}
                />
              </View>
            </View>
            
            {/* Live preview */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Preview</Text>
              {renderStatusPreview()}
            </View>
            
            {/* Background options */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Choose Background</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.backgroundOptionsContainer}
              >
                {FANCY_BACKGROUNDS.map((background, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.backgroundOption,
                      selectedBackground === background && styles.selectedBackgroundOption
                    ]}
                    onPress={() => setSelectedBackground(background)}
                  >
                    <LinearGradient
                      colors={background.colors}
                      style={styles.backgroundGradient}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                    />
                    {selectedBackground === background && (
                      <View style={styles.selectedBackgroundCheck}>
                        <MaterialIcons name="check" size={16} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <Text style={styles.backgroundName}>{selectedBackground.name}</Text>
            </View>
            
            {/* Create button */}
            <TouchableOpacity 
              style={[
                styles.createButton,
                !statusText.trim() && styles.disabledButton
              ]}
              disabled={!statusText.trim() || isCreating}
              onPress={handleCreateStatus}
            >
              {isCreating ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.createButtonText}>Create Status</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  exploreButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  mediaOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
  },
  mediaOption: {
    alignItems: 'center',
  },
  mediaIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  mediaOptionText: {
    fontSize: 12,
    color: '#666',
  },
  statusInputContainer: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  statusInput: {
    minHeight: 80,
    fontSize: 16,
    color: '#333',
    textAlignVertical: 'top',
  },
  previewContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    height: 200,
  },
  previewGradient: {
    width: '100%',
    height: '100%',
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '500',
    textAlign: 'center',
  },
  previewPlaceholder: {
    height: 200,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewPlaceholderText: {
    color: '#999',
    fontSize: 16,
  },
  backgroundOptionsContainer: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  backgroundOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  selectedBackgroundOption: {
    borderWidth: 2,
    borderColor: '#4A90E2',
    position: 'relative',
  },
  selectedBackgroundCheck: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 22,
    height: 22,
    marginLeft: -11,
    marginTop: -11,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundGradient: {
    width: '100%',
    height: '100%',
  },
  backgroundName: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
  },
  createButton: {
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  }
});

export default StatusScreen;