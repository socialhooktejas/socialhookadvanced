import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  Platform,
  ScrollView,
  Image
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface DescriptionBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  item: {
    user: {
      username: string;
      profilePic: string;
      isVerified: boolean;
    };
    description: string;
    likes: number;
    views?: number;
    publishDate?: string;
    comments: number;
  };
}

const DescriptionBottomSheet: React.FC<DescriptionBottomSheetProps> = ({
  visible,
  onClose,
  item
}) => {
  // Format the numbers with comma separators
  const formatNumber = (num: number): string => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };
  
  // Format the date to a readable format
  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'Unknown date';
    
    const date = new Date(dateString);
    const now = new Date();
    
    // Check if the date is today
    const isToday = date.toDateString() === now.toDateString();
    
    // Check if the date is yesterday
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();
    
    // Check if the date is within the current year
    const isThisYear = date.getFullYear() === now.getFullYear();
    
    if (isToday) {
      return 'Today';
    } else if (isYesterday) {
      return 'Yesterday';
    } else if (isThisYear) {
      // Format as "Month Day" (e.g., "June 15")
      return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    } else {
      // Format as "Month Day, Year" (e.g., "June 15, 2023")
      return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }
  };

  return (
    <Modal
      transparent={true}
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.container}>
              <View style={styles.headerContainer}>
                <View style={styles.handle} />
                <TouchableOpacity 
                  style={styles.closeButton} 
                  onPress={onClose}
                  hitSlop={{top: 10, right: 10, bottom: 10, left: 10}}
                >
                  <MaterialIcons name="close" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              
              <ScrollView 
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.userContainer}>
                  <Image 
                    source={{ uri: item.user.profilePic }}
                    style={styles.profilePic}
                    defaultSource={require('../assets/icons/user.png')}
                  />
                  <View style={styles.usernameContainer}>
                    <Text style={styles.username}>
                      {item.user.username}
                      {item.user.isVerified && (
                        <Text style={styles.verifiedBadge}> ✓</Text>
                      )}
                    </Text>
                    <Text style={styles.commentCount}>{formatNumber(item.comments)} comments</Text>
                  </View>
                </View>

                <View style={styles.actionButtonsContainer}>
                  <TouchableOpacity style={styles.actionButton}>
                    <MaterialIcons name="thumb-up" size={20} color="#FFFFFF" />
                    <Text style={styles.actionButtonText}>Like</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.actionButton}>
                    <MaterialIcons name="comment" size={20} color="#FFFFFF" />
                    <Text style={styles.actionButtonText}>Comment</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.actionButton}>
                    <MaterialIcons name="share" size={20} color="#FFFFFF" />
                    <Text style={styles.actionButtonText}>Share</Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.descriptionContainer}>
                  <Text style={styles.description}>{item.description}</Text>
                </View>
                
                <View style={styles.statsContainer}>
                  <View style={styles.statItem}>
                    <MaterialIcons name="thumb-up" size={18} color="#FFFFFF" />
                    <Text style={styles.statText}>{formatNumber(item.likes)}</Text>
                  </View>
                  
                  {item.views && (
                    <View style={styles.statItem}>
                      <MaterialIcons name="visibility" size={18} color="#FFFFFF" />
                      <Text style={styles.statText}>{formatNumber(item.views)} views</Text>
                    </View>
                  )}
                  
                  <View style={styles.statItem}>
                    <MaterialIcons name="date-range" size={18} color="#FFFFFF" />
                    <Text style={styles.statText}>{formatDate(item.publishDate)}</Text>
                  </View>
                </View>
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#121212',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    maxHeight: '65%',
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
    marginBottom: 8,
  },
  handle: {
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
  scrollView: {
    paddingHorizontal: 16,
  },
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 4,
  },
  profilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  usernameContainer: {
    flex: 1,
  },
  username: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 1,
  },
  verifiedBadge: {
    color: '#2196F3',
    fontSize: 14,
  },
  commentCount: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 13,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    marginVertical: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 16,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    marginLeft: 6,
    fontWeight: '500',
  },
  descriptionContainer: {
    marginVertical: 16,
  },
  description: {
    color: 'white',
    fontSize: 15,
    lineHeight: 22,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  statText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 13,
    marginLeft: 6,
  },
});

export default DescriptionBottomSheet; 