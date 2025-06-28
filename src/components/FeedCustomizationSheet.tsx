import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
  Pressable,
  FlatList
} from 'react-native';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { BlurView } from '@react-native-community/blur';

const { width, height } = Dimensions.get('window');

const POST_TYPES = [
  { id: 'images', name: 'Photos', icon: 'image', color: '#3B82F6', description: 'View photo posts' },
  { id: 'videos', name: 'Videos', icon: 'videocam', color: '#EF4444', description: 'Short video content' },
  { id: 'carousel', name: 'Carousel', icon: 'collections', color: '#8B5CF6', description: 'Multiple-slide posts' },
  { id: 'blogs', name: 'Blogs', icon: 'article', color: '#10B981', description: 'Long-form content' },
  { id: 'news', name: 'News', icon: 'feed', color: '#F59E0B', description: 'Latest updates' },
  { id: 'quiz', name: 'Quiz', icon: 'quiz', color: '#EC4899', description: 'Interactive questions' },
  { id: 'hotornot', name: 'Hot or Not', icon: 'whatshot', color: '#F97316', description: 'Rate and review' },
  { id: 'anonymous', name: 'Anonymous', icon: 'person-off', color: '#6B7280', description: 'Post anonymously' },
  { id: 'review', name: 'Reviews', icon: 'star-rate', color: '#FBBF24', description: 'Product reviews' },
  { id: 'group', name: 'Groups', icon: 'group', color: '#2DD4BF', description: 'Community posts' },
  { id: 'dynamicgroup', name: 'Dynamic', icon: 'groups', color: '#4F46E5', description: 'Smart groups' },
  { id: 'comic', name: 'Comics', icon: 'auto-stories', color: '#A855F7', description: 'Comic strips' },
  { id: 'story', name: 'Stories', icon: 'history-edu', color: '#0EA5E9', description: '24-hour content' },
  { id: 'dating', name: 'Dating', icon: 'favorite', color: '#F43F5E', description: 'Dating profiles' },
];

type ContentType = {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
};

type Filter = {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
};

const FILTERS: Filter[] = [
  { 
    id: 'nsfw', 
    name: '18+ NSFW Content', 
    icon: 'explicit',
    color: '#EF4444', 
    description: 'Show mature content that requires age verification' 
  },
  { 
    id: 'shuffle', 
    name: 'Feed Shuffle', 
    icon: 'shuffle',
    color: '#3B82F6', 
    description: 'Randomly mix up your feed content for variety' 
  },
  { 
    id: 'competition', 
    name: 'Competition Mode', 
    icon: 'emoji-events',
    color: '#F59E0B', 
    description: 'Shows sponsored content more frequently to increase your earnings' 
  },
  { 
    id: 'personalized', 
    name: 'AI Recommendations', 
    icon: 'psychology',
    color: '#8B5CF6', 
    description: 'Enhanced personalization using machine learning' 
  },
  { 
    id: 'following', 
    name: 'Following Only', 
    icon: 'people',
    color: '#10B981', 
    description: 'See content only from people you follow' 
  },
  { 
    id: 'trending', 
    name: 'Trending Content', 
    icon: 'trending-up',
    color: '#EC4899', 
    description: 'Prioritize viral and popular content' 
  },
];

interface FeedCustomizationSheetProps {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (selectedTypes: string[], selectedFilters: string[]) => void;
}

interface ContentTypeCardProps {
  item: ContentType;
  selected: boolean;
  onPress: () => void;
}

interface FilterSwitchProps {
  filter: Filter;
  selected: boolean;
  onToggle: () => void;
}

interface CategoryPillProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Individual type card component
const ContentTypeCard: React.FC<ContentTypeCardProps> = ({ item, selected, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: selected ? 1.05 : 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true
    }).start();
  }, [selected, scaleAnim]);
  
  return (
    <AnimatedPressable
      onPress={onPress}
      style={[
        styles.contentTypeCard,
        selected && { borderColor: item.color, borderWidth: 2 },
        { transform: [{ scale: scaleAnim }] }
      ]}
    >
      <LinearGradient
        colors={selected ? [item.color, `${item.color}80`] : ['#2A2D3E', '#1F222A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.contentTypeCardGradient}
      >
        <View style={[styles.iconCircle, { backgroundColor: `${item.color}25` }]}>
          <MaterialIcons name={item.icon} size={28} color={selected ? '#FFFFFF' : item.color} />
        </View>
        <Text style={styles.contentTypeName}>{item.name}</Text>
        <Text style={styles.contentTypeDescription} numberOfLines={1}>{item.description}</Text>
        <View style={styles.selectionIndicator}>
          {selected ? (
            <View style={[styles.selectedIndicator, { backgroundColor: item.color }]}>
              <MaterialIcons name="check" size={14} color="#FFFFFF" />
            </View>
          ) : (
            <View style={styles.unselectedIndicator} />
          )}
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
};

// Filter switch component
const FilterSwitch: React.FC<FilterSwitchProps> = ({ filter, selected, onToggle }) => {
  const translateX = useRef(new Animated.Value(selected ? 28 : 0)).current;
  
  useEffect(() => {
    Animated.spring(translateX, {
      toValue: selected ? 28 : 0,
      friction: 5.5,
      tension: 25,
      useNativeDriver: true
    }).start();
  }, [selected, translateX]);
  
  return (
    <View style={styles.filterItem}>
      <View style={styles.filterInfo}>
        <View style={[styles.filterIconWrapper, { backgroundColor: `${filter.color}20` }]}>
          <MaterialIcons name={filter.icon} size={24} color={filter.color} />
        </View>
        <View style={styles.filterTextContainer}>
          <Text style={styles.filterName}>{filter.name}</Text>
          <Text style={styles.filterDescription} numberOfLines={1}>{filter.description}</Text>
        </View>
      </View>
      
      <TouchableOpacity 
        onPress={onToggle}
        style={[
          styles.switchTrack,
          selected && { backgroundColor: `${filter.color}90` }
        ]}
      >
        <Animated.View 
          style={[
            styles.switchThumb,
            selected && { backgroundColor: filter.color },
            { transform: [{ translateX }] }
          ]}
        >
          {selected && <MaterialIcons name="check" size={12} color="#FFFFFF" />}
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
};

// Category pill component
const CategoryPill: React.FC<CategoryPillProps> = ({ label, active, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.categoryPill, active && styles.activeCategoryPill]}
  >
    <Text style={[styles.categoryPillText, active && styles.activeCategoryPillText]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const FeedCustomizationSheet: React.FC<FeedCustomizationSheetProps> = ({
  visible,
  onClose,
  onApplyFilters,
}) => {
  // Initialize with all content types selected by default
  const [selectedTypes, setSelectedTypes] = useState<string[]>(POST_TYPES.map(type => type.id));
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState('content'); // 'content' or 'filters'
  const slideAnim = useRef(new Animated.Value(visible ? 0 : height)).current;
  const bgOpacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  
  // Animation refs
  const headerAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
          tension: 30,
        friction: 8,
          useNativeDriver: true
        }),
        Animated.timing(bgOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true
        }),
        Animated.timing(headerAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true
        }),
        Animated.timing(contentAnim, {
          toValue: 1,
          duration: 700,
          delay: 150,
          useNativeDriver: true
        })
      ]).start();
    } else {
      Animated.parallel([
      Animated.timing(slideAnim, {
          toValue: height,
          duration: 300,
          useNativeDriver: true
        }),
        Animated.timing(bgOpacity, {
          toValue: 0,
        duration: 300,
          useNativeDriver: true
        })
      ]).start();
    }
  }, [visible, slideAnim, bgOpacity, headerAnim, contentAnim]);

  const toggleType = (typeId: string) => {
    if (selectedTypes.includes(typeId)) {
      setSelectedTypes(selectedTypes.filter(id => id !== typeId));
    } else {
      setSelectedTypes([...selectedTypes, typeId]);
    }
  };

  const toggleFilter = (filterId: string) => {
    if (selectedFilters.includes(filterId)) {
      setSelectedFilters(selectedFilters.filter(id => id !== filterId));
    } else {
      setSelectedFilters([...selectedFilters, filterId]);
    }
  };

  const handleApply = () => {
    onApplyFilters(selectedTypes, selectedFilters);
    onClose();
  };

  const resetSelections = () => {
    setSelectedTypes(POST_TYPES.map(type => type.id)); // Reset to all selected
    setSelectedFilters([]);
  };

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity: bgOpacity }]}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      
      {/* Native Ad Placement above the bottom sheet */}
      <View style={styles.nativeAdContainer}>
        <LinearGradient
          colors={['#FFFFFF', '#F5F5F5']}
          style={styles.nativeAdGradient}
        >
        <View style={styles.adBadge}>
          <Text style={styles.adBadgeText}>AD</Text>
        </View>
          <View style={styles.nativeAdContent}>
            <View style={styles.nativeAdIcon} />
            <View style={styles.nativeAdTextContainer}>
              <Text style={styles.nativeAdTitle}>Special Offer For You</Text>
              <Text style={styles.nativeAdDescription}>Get 50% off on premium features for 3 months</Text>
          </View>
            <TouchableOpacity style={styles.nativeAdButton}>
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.nativeAdButtonGradient}
              >
                <Text style={styles.nativeAdButtonText}>CLAIM NOW</Text>
              </LinearGradient>
          </TouchableOpacity>
        </View>
        </LinearGradient>
      </View>
      
      <Animated.View 
        style={[
          styles.container,
          { transform: [{ translateY: slideAnim }] }
        ]}
      >
        <LinearGradient
          colors={['#1A1D2E', '#131625']}
          style={styles.sheetContainer}
        >
          {/* Top Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>
          
          {/* Header */}
          <Animated.View 
            style={[
              styles.header,
              {
                opacity: headerAnim,
                transform: [{ translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-20, 0]
                })}]
              }
            ]}
          >
            <View style={styles.headerLeft}>
              <Text style={styles.title}>Feed Preferences</Text>
              <Text style={styles.subtitle}>Customize your content experience</Text>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <LinearGradient
                colors={['#374151', '#1F2937']}
                style={styles.closeButtonGradient}
              >
                <MaterialIcons name="close" size={22} color="#FFFFFF" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
          
          {/* Category Pills */}
          <View style={styles.categoriesContainer}>
            <CategoryPill 
              label="Content Types" 
              active={activeCategory === 'content'}
              onPress={() => setActiveCategory('content')}
            />
            <CategoryPill 
              label="Filters" 
              active={activeCategory === 'filters'}
              onPress={() => setActiveCategory('filters')}
            />
          </View>

          {/* Main ScrollView that contains everything below the tabs */}
              <ScrollView 
            style={styles.mainScrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.mainScrollViewContent}
              >
            {/* Content Area */}
            <Animated.View 
                    style={[
                styles.contentContainer,
                {
                  opacity: contentAnim,
                  transform: [{ translateY: contentAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0]
                  })}]
                }
              ]}
            >
              {activeCategory === 'content' ? (
                <View style={styles.contentGridContainer}>
                  {POST_TYPES.map((item) => (
                    <ContentTypeCard 
                      key={item.id}
                      item={item}
                      selected={selectedTypes.includes(item.id)}
                      onPress={() => toggleType(item.id)}
                        />
                ))}
            </View>
              ) : (
                <View style={styles.filtersContainer}>
                  {FILTERS.map((filter) => (
                    <FilterSwitch 
                      key={filter.id}
                      filter={filter}
                      selected={selectedFilters.includes(filter.id)}
                      onToggle={() => toggleFilter(filter.id)}
                    />
                ))}
              </View>
              )}
            </Animated.View>
            
            {/* Action Buttons - Inside the scroll view, directly after content */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity style={styles.resetButton} onPress={resetSelections}>
                <MaterialIcons name="refresh" size={18} color="#FFFFFF" />
                  <Text style={styles.resetButtonText}>Reset</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
                <LinearGradient
                  colors={['#8B5CF6', '#6D28D9']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 0}}
                  style={styles.applyButtonGradient}
                >
                  <Text style={styles.applyButtonText}>Apply Changes</Text>
                  <MaterialIcons name="check-circle" size={18} color="#FFFFFF" />
                </LinearGradient>
                </TouchableOpacity>
            </View>
            
            {/* Bottom padding */}
            <View style={styles.bottomPadding} />
          </ScrollView>
        </LinearGradient>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  nativeAdContainer: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
  },
  nativeAdGradient: {
    padding: 16,
    position: 'relative',
  },
  adBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    zIndex: 10,
  },
  adBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#555555',
  },
  nativeAdContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nativeAdIcon: {
    width: 50,
    height: 50,
    borderRadius: 10,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    marginRight: 12,
  },
  nativeAdTextContainer: {
    flex: 1,
  },
  nativeAdTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  nativeAdDescription: {
    fontSize: 13,
    color: '#666666',
  },
  nativeAdButton: {
    marginLeft: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },
  nativeAdButtonGradient: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  nativeAdButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  container: {
    height: '80%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 25,
  },
  sheetContainer: {
    flex: 1,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 12,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
  },
  closeButton: {
    marginLeft: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  closeButtonGradient: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  categoryPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginRight: 12,
  },
  activeCategoryPill: {
    backgroundColor: '#8B5CF6',
  },
  categoryPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  activeCategoryPillText: {
    color: '#FFFFFF',
  },
  mainScrollView: {
    flex: 1,
  },
  mainScrollViewContent: {
    paddingBottom: 20,
  },
  contentContainer: {
    flex: 1,
  },
  contentGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  contentTypeCard: {
    width: '48%',
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
    height: 100, // More compact height
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
  },
  contentTypeCardGradient: {
    flex: 1,
    padding: 10, // Reduced padding
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 32, // Smaller icon
    height: 32, // Smaller icon
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  contentTypeName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  contentTypeDescription: {
    fontSize: 11, // Smaller font
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  selectionIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  selectedIndicator: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unselectedIndicator: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  filtersContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  filterItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  filterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  filterIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  filterTextContainer: {
    flex: 1,
  },
  filterName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 3,
  },
  filterDescription: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  switchTrack: {
    width: 50,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    padding: 2,
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginTop: 10,
    marginBottom: 5,
    backgroundColor: 'rgba(26, 29, 46, 0.95)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 10,
    borderRadius: 16,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 12,
    width: '30%',
    height: 40,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  applyButton: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    height: 40,
  },
  applyButtonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    height: '100%',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginRight: 8,
  },
  bottomPadding: {
    height: 30,
  }
});

export default FeedCustomizationSheet; 