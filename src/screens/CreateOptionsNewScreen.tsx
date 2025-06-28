import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Dimensions, 
  StatusBar,
  Animated,
  TouchableWithoutFeedback,
  Alert
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');
const ANIMATION_DURATION = 300;
const CARD_WIDTH = (width - 40) / 2; // 2 items per row with spacing

type CreateOptionsScreenNavigationProp = StackNavigationProp<
  MainTabParamList & RootStackParamList,
  'CreateOptions'
>;

interface CreateOptionsNewScreenProps {
  navigation: CreateOptionsScreenNavigationProp;
}

interface OptionItemProps {
  icon: string;
  iconType?: 'material' | 'fontawesome' | 'materialcommunity';
  color: string;
  title: string;
  description: string;
  onPress: () => void;
}

const OptionItem: React.FC<OptionItemProps> = ({ 
  icon, 
  iconType = 'material', 
  color, 
  title, 
  description,
  onPress 
}) => (
  <TouchableOpacity 
    style={styles.optionCard}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={[styles.optionIcon, { backgroundColor: color }]}>
      {iconType === 'material' ? (
        <MaterialIcons name={icon} size={24} color="#fff" />
      ) : iconType === 'fontawesome' ? (
        <FontAwesome5 name={icon} size={20} color="#fff" solid />
      ) : (
        <MaterialCommunityIcons name={icon} size={24} color="#fff" />
      )}
    </View>
    <View style={styles.optionTextContainer}>
      <Text style={styles.optionTitle} numberOfLines={1}>{title}</Text>
      <Text style={styles.optionDescription} numberOfLines={1}>{description}</Text>
    </View>
  </TouchableOpacity>
);

const CreateOptionsNewScreen: React.FC<CreateOptionsNewScreenProps> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const slideAnim = React.useRef(new Animated.Value(height)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;
  
  // Reset animation when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // Reset animation values when screen becomes focused
      slideAnim.setValue(height);
      opacityAnim.setValue(0);
      
      // Start animations
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
      ]).start();
      
      return () => {
        // Cleanup
      };
    }, [slideAnim, opacityAnim])
  );
  
  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: height,
        duration: ANIMATION_DURATION * 0.5,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: ANIMATION_DURATION * 0.5,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.navigate('Home');
    });
  };
  
  const handleOptionSelect = (option: string) => {
    // Use smaller timeout before starting animation
    try {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: height,
        duration: ANIMATION_DURATION * 0.3,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: ANIMATION_DURATION * 0.3,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Navigate based on option
        try {
      switch (option) {
        case 'image':
          navigation.navigate('MediaPickerScreen' as any);
          break;
        case 'reel':
          navigation.navigate('MediaPickerScreen' as any, { mediaType: 'video' } as any);
          break;
        case 'group':
          navigation.navigate('CreateGroupScreen' as any);
          break;
        case 'dynamicGroup':
          navigation.navigate('CreateGroupScreen' as any, { isDynamicGroup: true });
          break;
        case 'carousel':
          navigation.navigate('MediaPickerScreen' as any, { multiSelect: true } as any);
          break;
        case 'quiz':
          // Navigate to quiz creation screen
          navigation.navigate('MultiPostCreatorScreen');
          break;
        case 'blog':
          navigation.navigate('BlogCreatorScreen');
          break;
        case 'comic':
          // Navigate to comic creation screen
          navigation.navigate('ComicCreatorScreen');
          break;
        case 'story':
          // Navigate to story creation screen
          navigation.navigate('StoryCreatorScreen');
          break;
        case 'anonymous':
              // Most basic direct navigation possible
              try {
                // Close modal first to prevent any layering issues
                handleClose();
              } catch (err) {
                console.error('Error closing modal:', err);
              }
              
              // Use very simple setTimeout to avoid race conditions
              setTimeout(() => {
                try {
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'AnonymousCreatorScreen' }],
                  });
                } catch (err) {
                  console.error('Error navigating to anonymous screen:', err);
                  Alert.alert('Error', 'Could not open Anonymous creator. Please try again.');
                }
              }, 500);
          break;
        case 'hotOrNot':
              // Direct navigation approach with no animation
              try {
                // Close modal first to prevent any layering issues
                handleClose();
              } catch (err) {
                console.error('Error closing modal:', err);
              }
              
              // Use very simple setTimeout to avoid race conditions
              setTimeout(() => {
                try {
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'HotOrNotCreatorScreen' }],
                  });
                } catch (err) {
                  console.error('Error navigating to hot or not screen:', err);
                  Alert.alert('Error', 'Could not open Hot or Not creator. Please try again.');
                }
              }, 500);
          break;
        case 'review':
              // Simplify navigation approach to prevent app crash
                try {
                navigation.navigate('ReviewCreatorScreen');
                } catch (err) {
                  console.error('Error navigating to review screen:', err);
                  Alert.alert('Error', 'Could not open Review creator. Please try again.');
                }
          break;
        default:
              navigation.navigate('Home');
          }
        } catch (error) {
          console.error('Navigation error:', error);
          // Fallback to Home if navigation fails
          navigation.navigate('Home');
      }
    });
    } catch (error) {
      console.error('Animation error:', error);
      // If animation fails, still try to navigate
      navigation.navigate(option === 'anonymous' ? 'AnonymousCreatorScreen' : 'Home');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="rgba(0,0,0,0.5)" translucent />
      
      <TouchableWithoutFeedback onPress={handleClose}>
        <Animated.View style={[styles.backdrop, { opacity: opacityAnim }]} />
      </TouchableWithoutFeedback>
      
      <Animated.View 
        style={[
          styles.modalContainer,
          { 
            paddingBottom: insets.bottom > 0 ? insets.bottom : 16,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.headerContainer}>
          <View style={styles.handle} />
          <Text style={styles.headerText}>Create New</Text>
          <TouchableOpacity 
            style={styles.closeButton} 
            onPress={handleClose}
            hitSlop={{top: 10, right: 10, bottom: 10, left: 10}}
          >
            <MaterialIcons name="close" size={22} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
        </View>
        
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.gridContainer}>
            {/* Row 1 */}
            <OptionItem 
              icon="add-photo-alternate"
              color="#FF5655"
              title="Post"
              description="Photos & updates"
              onPress={() => handleOptionSelect('image')}
            />
            
            <OptionItem 
              icon="video-library"
              color="#4A90E2"
              title="Reel"
              description="Video content"
              onPress={() => handleOptionSelect('reel')}
            />
            
            {/* Row 2 */}
            <OptionItem 
              icon="group-add"
              color="#4A90E2"
              title="Group"
              description="Permanent group"
              onPress={() => handleOptionSelect('group')}
            />
            
            <OptionItem 
              icon="flash-on"
              iconType="material"
              color="#FF9500"
              title="Dynamic"
              description="Temporary group"
              onPress={() => handleOptionSelect('dynamicGroup')}
            />
            
            {/* Row 3 */}
            <OptionItem 
              icon="collections"
              color="#8A2BE2"
              title="Carousel"
              description="Multiple photos"
              onPress={() => handleOptionSelect('carousel')}
            />
            
            <OptionItem 
              icon="question-answer"
              color="#FF4081"
              title="Quiz"
              description="Interactive Q&A"
              onPress={() => handleOptionSelect('quiz')}
            />
            
            {/* Row 4 */}
            <OptionItem 
              icon="article"
              color="#00BCD4"
              title="Blog"
              description="Long-form text"
              onPress={() => handleOptionSelect('blog')}
            />
            
            <OptionItem 
              icon="comment-text-multiple-outline"
              iconType="materialcommunity"
              color="#FF6F00"
              title="Comic"
              description="Visual stories"
              onPress={() => handleOptionSelect('comic')}
            />
            
            {/* Row 5 */}
            <OptionItem 
              icon="book"
              iconType="materialcommunity"
              color="#009688"
              title="Story"
              description="Text-based stories"
              onPress={() => handleOptionSelect('story')}
            />
            
            {/* Row 6 */}
            <OptionItem 
              icon="mask"
              iconType="fontawesome"
              color="#673AB7"
              title="Anonymous"
              description="Create anonymous posts"
              onPress={() => {
                // Most basic direct navigation possible
                try {
                  // Close modal first to prevent any layering issues
                  handleClose();
                } catch (err) {
                  console.error('Error closing modal:', err);
                }
                
                // Use very simple setTimeout to avoid race conditions
                setTimeout(() => {
                  try {
                    navigation.reset({
                      index: 0,
                      routes: [{ name: 'AnonymousCreatorScreen' }],
                    });
                  } catch (err) {
                    console.error('Error navigating to anonymous screen:', err);
                    Alert.alert('Error', 'Could not open Anonymous creator. Please try again.');
                  }
                }, 500);
              }}
            />
            
            <OptionItem 
              icon="whatshot"
              color="#E91E63"
              title="Hot or Not"
              description="Photo contests"
              onPress={() => {
                // Direct navigation approach with no animation
                try {
                  // Close modal first to prevent any layering issues
                  handleClose();
                } catch (err) {
                  console.error('Error closing modal:', err);
                }
                
                // Use very simple setTimeout to avoid race conditions
                setTimeout(() => {
                  try {
                    navigation.reset({
                      index: 0,
                      routes: [{ name: 'HotOrNotCreatorScreen' }],
                    });
                  } catch (err) {
                    console.error('Error navigating to hot or not screen:', err);
                    Alert.alert('Error', 'Could not open Hot or Not creator. Please try again.');
                  }
                }, 500);
              }}
            />
            
            <OptionItem 
              icon="star-rate"
              color="#795548"
              title="Review"
              description="Rate & review"
              onPress={() => {
                // Simplify navigation approach to prevent app crash
                  try {
                  navigation.navigate('ReviewCreatorScreen');
                  } catch (err) {
                    console.error('Error navigating to review screen:', err);
                    Alert.alert('Error', 'Could not open Review creator. Please try again.');
                  }
              }}
            />
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    backgroundColor: 'rgba(16, 16, 16, 0.97)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.7,
    paddingBottom: 0, // Remove padding to stick to bottom nav
    marginBottom: 0, // Remove margin to stick to bottom nav
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 15,
  },
  headerContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    position: 'relative',
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.3)',
    position: 'absolute',
    top: 7,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    padding: 8,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 70, // Add padding to account for bottom nav
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  optionCard: {
    width: CARD_WIDTH,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 12,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  optionTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: 'white',
    marginBottom: 2,
  },
  optionDescription: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
});

export default CreateOptionsNewScreen; 