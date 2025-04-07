import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  StatusBar,
  Platform,
  Animated,
  Easing,
  ScrollView,
  PanResponder,
  LayoutAnimation,
  UIManager,
  findNodeHandle
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../utils/theme';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../App';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

// Import icons
const backIcon = require('../assets/icons/back.png');

// Sample notification data with more enticing content
const NOTIFICATIONS = [
  {
    id: '1',
    type: 'like',
    user: {
      id: 'user1',
      username: 'jennywilson',
      avatar: 'https://randomuser.me/api/portraits/women/12.jpg',
      isVerified: true,
    },
    content: 'and 24 others liked your post',
    isRead: false,
    time: '2m',
    internal: false,
    teaser: 'See who else liked it...'
  },
  {
    id: '2',
    type: 'dynamic_group',
    user: {
      id: 'user2',
      username: 'DynamicMusic',
      avatar: 'https://randomuser.me/api/portraits/men/63.jpg',
    },
    content: '🔥 Music battle getting intense! 4 rounds left',
    isRead: false,
    time: '8m',
    internal: true,
    highlight: true,
    urgent: true,
    teaser: 'Vote now to win 250 coins'
  },
  {
    id: '3',
    type: 'live',
    user: {
      id: 'user3',
      username: 'brooklynzoe',
      avatar: 'https://randomuser.me/api/portraits/women/43.jpg',
    },
    content: '⚡️ Keyboard battle heating up! Who wins?',
    isRead: false,
    time: 'LIVE',
    internal: true,
    highlight: true,
    liveCount: 324,
    urgent: true,
    teaser: 'Top players streaming now'
  },
  {
    id: '4',
    type: 'follow',
    user: {
      id: 'user4',
      username: 'robertfox',
      avatar: 'https://randomuser.me/api/portraits/men/63.jpg',
    },
    content: 'and 3 others started following you',
    isRead: false,
    time: '22m',
    internal: false,
    teaser: 'View profiles'
  },
  {
    id: '5',
    type: 'trending',
    user: {
      id: 'user5',
      username: 'TrendSpotters',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    },
    content: '🤯 This debate is breaking the internet!',
    isRead: false,
    time: '40m',
    internal: true,
    highlight: true,
    teaser: 'Controversial topic inside'
  },
  {
    id: '6',
    type: 'comment',
    user: {
      id: 'user6',
      username: 'brooklynzoe',
      avatar: 'https://randomuser.me/api/portraits/women/43.jpg',
    },
    content: 'replied: "Wait, is that really...?!"',
    isRead: true,
    time: '1h',
    internal: false,
    teaser: 'See full comment'
  },
  {
    id: '7',
    type: 'party',
    user: {
      id: 'user7',
      username: 'PartyStarters',
      avatar: 'https://randomuser.me/api/portraits/women/64.jpg',
    },
    content: '🎉 Secret party in Reels Zone! 10min left',
    isRead: false,
    time: 'ENDS SOON',
    internal: true,
    highlight: true,
    partyCount: 156,
    urgent: true,
    teaser: 'Exclusive gifts inside'
  },
  {
    id: '8',
    type: 'mention',
    user: {
      id: 'user8',
      username: 'cameronwill',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    },
    content: 'mentioned you in a heated debate',
    isRead: false,
    time: '3h',
    internal: false,
    teaser: 'See what they said'
  },
  {
    id: '9',
    type: 'exclusive',
    user: {
      id: 'user9',
      username: 'VIPAccess',
      avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    },
    content: '🌟 Limited spots: Creator meetup this weekend',
    isRead: false,
    time: '4h',
    internal: true,
    highlight: true,
    teaser: 'Only 8 spots left'
  },
  {
    id: '10',
    type: 'coin',
    user: {
      id: 'user10',
      username: 'kristinhall',
      avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    },
    content: 'sent you 150 coins with a private message',
    isRead: false,
    time: '5h',
    internal: false,
    teaser: 'Tap to view message'
  },
  {
    id: '11',
    type: 'challenge',
    user: {
      id: 'user11',
      username: 'ChallengeChamps',
      avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    },
    content: '🏆 New viral challenge - 1000 coins reward!',
    isRead: false,
    time: '6h',
    internal: true,
    highlight: true,
    teaser: 'Only 50 winners will qualify'
  },
  {
    id: '12',
    type: 'system',
    content: 'Your ranking jumped +12 spots this week!',
    isRead: false,
    time: '1d',
    internal: false,
    teaser: 'See full stats'
  },
];

// Add AI-powered notifications
const AI_NOTIFICATIONS = [
  {
    id: 'ai1',
    type: 'ai_insight',
    content: '🔥 Cricket GOAT debate is trending with 3.4K users active now',
    isRead: false,
    time: 'now',
    internal: true,
    highlight: true,
    urgent: true,
    aiGenerated: true,
    topic: "Cricket GOAT debate",
    activityCount: 3452
  },
  {
    id: 'ai2',
    type: 'ai_insight',
    content: '⚡ Secret music drop party starting soon! 20 minutes left to join',
    isRead: false,
    time: '5m',
    internal: true,
    highlight: true,
    urgent: true,
    aiGenerated: true,
    topic: "secret music drop party",
    activityCount: 2156
  },
  {
    id: 'ai3',
    type: 'ai_insight',
    content: '👀 AI ethics roundtable heating up - your expertise would add value!',
    isRead: false,
    time: '12m',
    internal: true,
    highlight: true,
    aiGenerated: true,
    topic: "AI ethics roundtable",
    activityCount: 1890
  }
];

// Filtered notification sections
const TODAY_NOTIFICATIONS = NOTIFICATIONS.filter(item => 
  item.time.includes('m') || item.time.includes('h')
);

const EARLIER_NOTIFICATIONS = NOTIFICATIONS.filter(item => 
  item.time.includes('d')
);

const NotificationScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [filteredNotifications, setFilteredNotifications] = useState<typeof AI_NOTIFICATIONS | typeof TODAY_NOTIFICATIONS | any[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [entranceAnimRefs] = useState<{[key: string]: Animated.Value}>({});
  
  // Create a single panResponder instance outside of the render loop
  const panResponderRef = useRef(null);
  
  // Create pulse animation for live indicators
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  // Setup pulse animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, [pulseAnim]);
  
  // Configure entrance animations for all notifications on mount
  useEffect(() => {
    [...AI_NOTIFICATIONS, ...TODAY_NOTIFICATIONS, ...EARLIER_NOTIFICATIONS].forEach(item => {
      configureEntranceAnimation(item.id);
    });
    
    // Filter notifications initially
    filterNotifications(selectedFilter);
  }, [selectedFilter, dismissedIds]);
  
  // Function to create or retrieve entrance animation for a notification
  const configureEntranceAnimation = (itemId: string) => {
    if (!entranceAnimRefs[itemId]) {
      entranceAnimRefs[itemId] = new Animated.Value(0);
      
      // Start the entrance animation
      Animated.spring(entranceAnimRefs[itemId], {
        toValue: 1,
        friction: 7,
        tension: 40,
        useNativeDriver: true
      }).start();
    }
    
    return entranceAnimRefs[itemId];
  };
  
  // Fix the createPanResponder function to avoid hooks violation
  const createPanResponder = useCallback((itemId: string) => {
    if (!panResponderRef.current) {
      panResponderRef.current = {};
    }
    
    if (!panResponderRef.current[itemId]) {
      panResponderRef.current[itemId] = PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) => {
          // Only respond to vertical swipes
          return Math.abs(gestureState.dy) > Math.abs(gestureState.dx) && Math.abs(gestureState.dy) > 10;
        },
        onPanResponderMove: (_, gestureState) => {
          // If swiping up, set the translateY based on gesture
          if (gestureState.dy < 0) {
            Animated.event(
              [null, { dy: { y: gestureState.dy } }],
              { useNativeDriver: false }
            );
          }
        },
        onPanResponderRelease: (_, gestureState) => {
          // If swiped up fast enough or far enough, dismiss the notification
          if (gestureState.dy < -80 || gestureState.vy < -0.5) {
            Animated.timing(entranceAnimRefs[itemId], {
              toValue: -1,
              duration: 200,
              useNativeDriver: true
            }).start(() => {
              dismissNotification(itemId);
            });
          } else {
            // Spring back to original position
            Animated.spring(entranceAnimRefs[itemId], {
              toValue: 1,
              friction: 5,
              tension: 40,
              useNativeDriver: true
            }).start();
          }
        }
      });
    }
    
    return panResponderRef.current[itemId];
  }, [entranceAnimRefs, dismissedIds]);
  
  // Move getIconColor outside of render to avoid hooks violation
  const getIconColor = useCallback((type: string) => {
    switch(type) {
      case 'like': return '#E91E63';
      case 'follow': return '#2196F3';
      case 'comment': return '#FF9800';
      case 'mention': return '#9C27B0';
      case 'coin': return '#FFCA28';
      case 'system': return '#607D8B';
      case 'live': return '#F44336';
      case 'trending': return '#00BCD4';
      case 'dynamic_group': return '#4CAF50';
      case 'party': return '#E040FB';
      case 'challenge': return '#FFC107';
      case 'exclusive': return '#AA00FF';
      case 'ai_insight': return '#4A00E0'; // Purple for AI insights
      default: return '#9E9E9E';
    }
  }, []);
  
  // Filter notifications based on active filter and dismissed IDs
  const filterNotifications = (filter: string) => {
    let result = [];
    
    // Filter out dismissed notifications
    const filterOutDismissed = (notifications: any[]) => 
      notifications.filter(n => !dismissedIds.includes(n.id));
    
    const availableAI = filterOutDismissed(AI_NOTIFICATIONS);
    const availableToday = filterOutDismissed(TODAY_NOTIFICATIONS);
    const availableEarlier = filterOutDismissed(EARLIER_NOTIFICATIONS);
    
    if (filter === 'all') {
      result = [...availableAI, ...availableToday];
    } else if (filter === 'ai_insights') {
      result = availableAI;
    } else if (filter === 'likes') {
      result = [...availableToday, ...availableEarlier].filter(item => item.type === 'like');
    } else if (filter === 'comments') {
      result = [...availableToday, ...availableEarlier].filter(item => item.type === 'comment');
    } else if (filter === 'earlier') {
      result = availableEarlier;
    }
    
    setFilteredNotifications(result);
  };
  
  // Function to dismiss a notification
  const dismissNotification = (id: string) => {
    // Animate the dismissal using LayoutAnimation
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setDismissedIds([...dismissedIds, id]);
  };
  
  const getIconName = (type: string) => {
    switch(type) {
      case 'like': return 'heart';
      case 'follow': return 'user-plus';
      case 'comment': return 'comment';
      case 'mention': return 'at';
      case 'coin': return 'coins';
      case 'system': return 'bell';
      case 'live': return 'video';
      case 'trending': return 'trending-up';
      case 'dynamic_group': return 'users';
      case 'party': return 'music';
      case 'challenge': return 'trophy';
      case 'exclusive': return 'star';
      case 'ai_insight': return 'brain'; // Use 'brain' icon for AI insights
      default: return 'bell';
    }
  };
  
  const renderNotificationItem = ({ item }: { item: any }) => {
    // Check if notification is already dismissed
    if (dismissedIds.includes(item.id)) {
      return null;
    }
    
    // Configure entrance animation for this item
    const entranceAnim = configureEntranceAnimation(item.id);
    const panResponder = createPanResponder(item.id);
    
    // AI notification rendering - add card and swipe behavior
    if (item.aiGenerated) {
      return (
        <Animated.View
          style={[
            {
              opacity: entranceAnim.interpolate({
                inputRange: [-1, 0, 1],
                outputRange: [0, 0, 1]
              }),
              transform: [
                { translateY: entranceAnim.interpolate({
                    inputRange: [-1, 0, 1],
                    outputRange: [-100, 50, 0]
                  })
                },
                { scale: entranceAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1]
                  })
                }
              ]
            }
          ]}
          {...panResponder.panHandlers}
        >
          <TouchableOpacity 
            style={[styles.notificationItem, styles.aiNotificationItem, styles.cardNotification]}
            activeOpacity={0.8}
            onPress={() => {
              // Navigate to the relevant screen based on notification content
              // @ts-ignore - Type safety for navigation
              navigation.navigate('DynamicGroupScreen', {
                groupId: item.id,
                groupName: item.topic,
                debateTopic: item.topic
              });
            }}
          >
            <LinearGradient
              colors={['#4A00E0', '#7A38EE']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.aiNotificationGradient}
            >
              <View style={styles.aiAvatarContainer}>
                <View style={styles.aiAvatar}>
                  <MaterialIcons name="assistant" size={18} color="#FFF" />
                </View>
              </View>
              <View style={styles.aiNotificationContent}>
                <Text style={styles.aiNotificationText}>{item.content}</Text>
                <View style={styles.aiActivityContainer}>
                  <View style={styles.aiActivityDot} />
                  <Text style={styles.aiActivityText}>
                    {item.activityCount > 1000 
                      ? `${(item.activityCount / 1000).toFixed(1)}K active now` 
                      : `${item.activityCount} active now`}
                  </Text>
                </View>
              </View>
              {item.urgent && (
                <Animated.View 
                  style={[
                    styles.liveIndicator,
                    { transform: [{ scale: pulseAnim }] }
                  ]}
                >
                  <Text style={styles.liveIndicatorText}>🔴 LIVE</Text>
                </Animated.View>
              )}
            </LinearGradient>
            <View style={styles.swipeHintContainer}>
              <MaterialIcons name="keyboard-arrow-up" size={20} color="rgba(255,255,255,0.6)" />
              <Text style={styles.swipeHintText}>Swipe up to dismiss</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>
      );
    }
    
    // Regular notification rendering - add card and swipe behavior
    return (
      <Animated.View
        style={[
          {
            opacity: entranceAnim.interpolate({
              inputRange: [-1, 0, 1],
              outputRange: [0, 0, 1]
            }),
            transform: [
              { translateY: entranceAnim.interpolate({
                  inputRange: [-1, 0, 1],
                  outputRange: [-100, 50, 0]
                })
              },
              { scale: entranceAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1]
                })
              }
            ]
          }
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity 
          style={[
            styles.notificationItem, 
            item.isRead ? styles.notificationItemRead : null,
            item.highlight ? styles.notificationItemHighlighted : null,
            styles.cardNotification
          ]}
          activeOpacity={0.8}
        >
          {/* User avatar or icon */}
          {item.user ? (
            <View style={styles.userAvatarContainer}>
              <Image 
                source={{ uri: item.user.avatar }} 
                style={styles.userAvatar} 
              />
              <View 
                style={[
                  styles.userAvatarIconOverlay, 
                  { backgroundColor: getIconColor(item.type) }
                ]}
              >
                <FontAwesome5 
                  name={getIconName(item.type)} 
                  color="#FFF" 
                  size={10} 
                />
              </View>
            </View>
          ) : (
            <View style={[styles.systemIconContainer, { backgroundColor: getIconColor(item.type) }]}>
              <FontAwesome5 
                name={getIconName(item.type)} 
                color="#FFF" 
                size={16} 
              />
            </View>
          )}
          
          {/* Content */}
          <View style={styles.notificationContent}>
            <View style={styles.notificationTextContainer}>
              {item.user && (
                <View style={styles.usernameContainer}>
                  <Text style={styles.usernameText}>{item.user.username}</Text>
                  {item.user.isVerified && (
                    <MaterialIcons name="verified" size={14} color="#2196F3" style={styles.verifiedIcon} />
                  )}
                </View>
              )}
              
              <Text style={styles.notificationText}>
                {item.content}
              </Text>
              
              {item.teaser && (
                <Text style={styles.notificationTeaser}>
                  {item.teaser}
                </Text>
              )}
              
              {/* Micro-status indicators */}
              {item.liveCount && (
                <View style={styles.microStatusContainer}>
                  <View style={styles.liveCountDot} />
                  <Text style={styles.microStatusText}>
                    {item.liveCount} people engaged
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.notificationMeta}>
              <Text style={styles.timeText}>
                {item.time}
              </Text>
              
              {item.internal && (
                <View style={[
                  styles.internalIndicator,
                  item.urgent && { backgroundColor: '#FF3B30' }
                ]}>
                  <Text style={styles.internalIndicatorText}>
                    {item.urgent ? 'HAPPENING NOW' : 'INTERNAL'}
                  </Text>
                </View>
              )}
            </View>
          </View>
          
          {!item.isRead && (
            <View style={styles.unreadIndicator} />
          )}
          
          <View style={styles.swipeHintContainer}>
            <MaterialIcons name="keyboard-arrow-up" size={20} color="rgba(255,255,255,0.3)" />
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderSectionHeader = (title: string) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  return (
    <View style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Image source={backIcon} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={styles.settingsButton}>
            <View style={styles.unreadCountBadge}>
              <Text style={styles.unreadCountText}>7</Text>
            </View>
            <FontAwesome5 name="sliders-h" size={18} color="#FFF" />
          </View>
        </View>
        
        {/* Filter tabs */}
        <View style={styles.filterContainer}>
          <TouchableOpacity 
            style={[styles.filterTab, selectedFilter === 'all' && styles.activeFilterTab]}
            onPress={() => setSelectedFilter('all')}
          >
            <Text style={[styles.filterText, selectedFilter === 'all' && styles.activeFilterText]}>
              All
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.filterTab, selectedFilter === 'ai_insights' && styles.activeFilterTab]}
            onPress={() => setSelectedFilter('ai_insights')}
          >
            <View style={styles.filterTabContent}>
              <Text style={[styles.filterText, selectedFilter === 'ai_insights' && styles.activeFilterText]}>
                AI Insights
              </Text>
              <View style={styles.newItemBadge} />
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.filterTab, selectedFilter === 'likes' && styles.activeFilterTab]}
            onPress={() => setSelectedFilter('likes')}
          >
            <Text style={[styles.filterText, selectedFilter === 'likes' && styles.activeFilterText]}>
              Likes
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.filterTab, selectedFilter === 'comments' && styles.activeFilterTab]}
            onPress={() => setSelectedFilter('comments')}
          >
            <Text style={[styles.filterText, selectedFilter === 'comments' && styles.activeFilterText]}>
              Comments
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Main content */}
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item.id}
          renderItem={renderNotificationItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.notificationsList}
          ListFooterComponent={() => (
            selectedFilter === 'all' || selectedFilter === 'earlier' ? (
              <>
                {renderSectionHeader('EARLIER')}
                {EARLIER_NOTIFICATIONS.filter(item => !dismissedIds.includes(item.id)).map(item => (
                  <View key={item.id}>
                    {renderNotificationItem({ item })}
                  </View>
                ))}
              </>
            ) : null
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 44,
  },
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 50,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  backIcon: {
    width: 22,
    height: 22,
    tintColor: '#FFF',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  settingsButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-end',
    position: 'relative',
  },
  unreadCountBadge: {
    position: 'absolute',
    top: 4,
    right: 0,
    backgroundColor: colors.primary,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  unreadCountText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  filterContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    backgroundColor: '#0A0A0A',
  },
  filterTab: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    flex: 1,
    alignItems: 'center',
  },
  filterTabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  newItemBadge: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginLeft: 4,
  },
  activeFilterTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  filterText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13.5,
    fontWeight: '500',
  },
  activeFilterText: {
    color: '#FFF',
    fontWeight: '700',
  },
  notificationsList: {
    paddingBottom: Platform.OS === 'ios' ? 80 : 70,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(10,10,10,0.95)',
  },
  sectionTitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12.5,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notificationItem: {
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.07)',
    position: 'relative',
    overflow: 'hidden',
  },
  notificationItemRead: {
    backgroundColor: 'rgba(50,128,255,0.08)',
  },
  notificationItemHighlighted: {
    backgroundColor: 'rgba(50,128,255,0.1)',
  },
  userAvatarContainer: {
    position: 'relative',
    width: 42,
    height: 42,
    borderRadius: 21,
    marginTop: 2,
  },
  userAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#333',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  userAvatarIconOverlay: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF5655',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#000',
  },
  systemIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,149,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 2,
  },
  notificationTextContainer: {
    flex: 1,
    marginRight: 4,
    justifyContent: 'flex-start',
  },
  usernameContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  usernameText: {
    fontWeight: '700',
    color: '#FFF',
    marginRight: 5,
    fontSize: 14,
    width: '100%',
  },
  verifiedIcon: {
    marginLeft: 5,
  },
  notificationText: {
    fontSize: 14,
    lineHeight: 18,
    color: '#FFF',
    flexShrink: 1,
    marginTop: 1,
    width: '100%',
  },
  notificationTeaser: {
    fontSize: 12.5,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 3,
  },
  notificationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timeText: {
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
    fontWeight: '500',
  },
  internalIndicator: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 10,
  },
  internalIndicatorText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontWeight: '600',
  },
  unreadIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  aiNotificationItem: {
    padding: 0,
    marginBottom: 12,
    overflow: 'hidden',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  aiNotificationGradient: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
  },
  aiAvatarContainer: {
    marginRight: 12,
  },
  aiAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiNotificationContent: {
    flex: 1,
    justifyContent: 'center',
  },
  aiNotificationText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  aiActivityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  aiActivityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 6,
  },
  aiActivityText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  liveIndicator: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    position: 'absolute',
    top: 8,
    right: 8,
  },
  liveIndicatorText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  swipeHintContainer: {
    position: 'absolute',
    bottom: 4,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    opacity: 0.6,
  },
  swipeHintText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    fontWeight: '500',
    marginLeft: 2,
  },
  microStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  liveCountDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4CAF50',
    marginRight: 4,
  },
  microStatusText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
  },
  cardNotification: {
    borderRadius: 12,
    marginHorizontal: 8,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    backgroundColor: 'rgba(35, 35, 35, 0.95)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderBottomWidth: 0,
  },
});

export default NotificationScreen; 