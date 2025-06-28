import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  Platform,
  Alert,
  Image
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

interface OptionsBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onShare: (item: any) => void;
  item: any;
}

const OptionsBottomSheet: React.FC<OptionsBottomSheetProps> = ({
  visible,
  onClose,
  onShare,
  item
}) => {
  // Handler functions for bottom sheet menu options
  const handleReport = () => {
    onClose();
    // In a real app, this would navigate to a report screen or show a confirmation
    Alert.alert('Report', 'Report submitted for review');
  };

  const handleNotInterested = () => {
    onClose();
    // In a real app, this would update user preferences
    Alert.alert('Not Interested', 'We will show you less content like this');
  };

  const handleDownload = () => {
    onClose();
    // In a real app, this would start the download process
    Alert.alert('Download', 'Download started');
  };

  const handleSaveToWatchLater = () => {
    onClose();
    // In a real app, this would add to user's saved list
    Alert.alert('Saved', 'Added to your "Watch Later" list');
  };

  const handleCopyLink = () => {
    onClose();
    // Use the same share functionality
    onShare(item);
  };

  const handleBoostPost = () => {
    onClose();
    // In a real app, this would navigate to a boost screen
    Alert.alert('Boost Post', 'Boost this post with coins');
  };

  // Function to render the native ad
  const renderNativeAd = () => {
    return (
      <View style={styles.adOuterContainer}>
        <LinearGradient
          colors={['#1E2132', '#2A2F45']}
          style={styles.adGradient}
        >
          <View style={styles.adContent}>
            <View style={styles.adHeader}>
              <Image 
                source={{ uri: 'https://randomuser.me/api/portraits/men/32.jpg' }} 
                style={styles.adAvatar}
              />
              <View style={styles.adTitleContainer}>
                <Text style={styles.adTitle}>Boost Your Reach</Text>
                <View style={styles.adBadge}>
                  <Text style={styles.adBadgeText}>AD</Text>
                </View>
              </View>
            </View>
            
            <Text style={styles.adMessage}>
              Get 3x more views on your posts with premium boost
            </Text>
            
            <TouchableOpacity style={styles.adButton}>
              <Text style={styles.adButtonText}>Try Now</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
    );
  };

  return (
    <Modal
      transparent={true}
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.bottomSheetOverlay}>
          {/* Ad placed outside (above) the bottom sheet */}
          {renderNativeAd()}
          
          <TouchableWithoutFeedback>
            <View style={styles.bottomSheetContainer}>
              <View style={styles.headerContainer}>
                <View style={styles.bottomSheetHandle} />
                <TouchableOpacity 
                  style={styles.closeButton} 
                  onPress={onClose}
                  hitSlop={{top: 10, right: 10, bottom: 10, left: 10}}
                >
                  <MaterialIcons name="close" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.optionsContainer}>
                <TouchableOpacity style={styles.bottomSheetOption} onPress={handleReport}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons name="report" size={20} color="#FFFFFF" />
                  </View>
                  <Text style={styles.bottomSheetOptionText}>Report</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.bottomSheetOption} onPress={handleNotInterested}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons name="not-interested" size={20} color="#FFFFFF" />
                  </View>
                  <Text style={styles.bottomSheetOptionText}>Not Interested</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.bottomSheetOption} onPress={handleDownload}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons name="file-download" size={20} color="#FFFFFF" />
                  </View>
                  <Text style={styles.bottomSheetOptionText}>Download Video</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.bottomSheetOption} onPress={handleSaveToWatchLater}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons name="watch-later" size={20} color="#FFFFFF" />
                  </View>
                  <Text style={styles.bottomSheetOptionText}>Save to Watch Later</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.bottomSheetOption} onPress={handleCopyLink}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons name="content-copy" size={20} color="#FFFFFF" />
                  </View>
                  <Text style={styles.bottomSheetOptionText}>Copy Link / Share</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.bottomSheetOption} onPress={handleBoostPost}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons name="trending-up" size={20} color="#FFFFFF" />
                  </View>
                  <Text style={styles.bottomSheetOptionText}>Boost This Post</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  bottomSheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    paddingBottom: 0,
  },
  adOuterContainer: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  bottomSheetContainer: {
    backgroundColor: '#121212',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    paddingBottom: Platform.OS === 'ios' ? 40 : 16,
    elevation: 5,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
    position: 'relative',
    marginBottom: 0,
  },
  bottomSheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  optionsContainer: {
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  bottomSheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    marginVertical: 2,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  bottomSheetOptionText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '500',
  },
  adGradient: {
    width: '100%',
    borderRadius: 16,
  },
  adContent: {
    padding: 16,
  },
  adHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  adAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  adTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  adTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  adBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  adBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  adMessage: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  adButton: {
    backgroundColor: '#4A00E0',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  adButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  }
});

export default OptionsBottomSheet; 