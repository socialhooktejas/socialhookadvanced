import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
  LayoutAnimation,
  UIManager,
  PanResponder
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../utils/theme';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

// Import icons
const backIcon = require('../assets/icons/back.png');

// Sample notification data with simplified content
const NOTIFICATIONS = [
  {
    id: '1',
    type: 'activity',
    title: 'New Activity',
    content: 'Your post received 25 new interactions today',
    isRead: false,
    time: '2m',
    icon: 'chart-line'
  },
  {
    id: '2',
    type: 'follow',
    title: 'New Followers',
    content: 'Robert and 3 others started following you',
    isRead: false,
    time: '8m',
    icon: 'user-plus'
  },
  {
    id: '3',
    type: 'trending',
    title: 'Trending Now',
    content: 'Your post is trending in your region',
    isRead: false,
    time: 'LIVE',
    icon: 'fire',
    highlight: true,
    special: true
  },
  {
    id: '4',
    type: 'mention',
    title: 'New Mention',
    content: 'Cameron mentioned you in a conversation',
    isRead: true,
    time: '22m',
    icon: 'at'
  },
  {
    id: '5',
    type: 'system',
    title: 'Account Update',
    content: 'Your account has been verified successfully',
    isRead: false,
    time: '40m',
    icon: 'check-circle'
  },
  {
    id: '6',
    type: 'alert',
    title: 'Security Alert',
    content: 'New login detected from a new device',
    isRead: true,
    time: '1h',
    icon: 'shield-alt'
  },
  {
    id: '7',
    type: 'reward',
    title: 'Daily Reward',
    content: 'You received 150 coins for your daily activity',
    isRead: false,
    time: '3h',
    icon: 'coins',
    highlight: true,
    special: true
  },
  {
    id: '8',
    type: 'stream',
    title: 'Live Stream',
    content: 'Your favorite creator just went live',
    isRead: false,
    time: 'LIVE',
    icon: 'broadcast-tower',
    highlight: true,
    special: true
  },
  {
    id: '9',
    type: 'group',
    title: 'Dynamic Group',
    content: 'You were added to a new dynamic group',
    isRead: false,
    time: '5h',
    icon: 'users',
    highlight: true,
    special: true
  },
  {
    id: '10',
    type: 'update',
    title: 'App Update',
    content: 'New features are available in the latest update',
    isRead: false,
    time: '5h',
    icon: 'sync'
  }
];

const NotificationScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  
  // Create pulse animation for live indicators
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const specialAnim = useRef(new Animated.Value(0)).current;
  const bellAnim = useRef(new Animated.Value(1)).current;
  
  // Create animation values for each notification item
  const swipeAnimations = useMemo(() => {
    return NOTIFICATIONS.reduce((acc, item) => {
      acc[item.id] = new Animated.Value(0);
      return acc;
    }, {} as Record<string, Animated.Value>);
  }, []);
  
  // Function to dismiss a notification
  const dismissNotification = useCallback((id: string) => {
    // Animate the dismissal using LayoutAnimation
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setDismissedIds(prevIds => [...prevIds, id]);
    setNotifications(prevNotifications => prevNotifications.filter(item => item.id !== id));
  }, []);
  
  // Create pan responders for each notification
  const panResponders = useMemo(() => {
    return NOTIFICATIONS.reduce((acc, item) => {
      acc[item.id] = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: (_, gestureState) => {
          if (swipeAnimations[item.id]) {
            swipeAnimations[item.id].setValue(gestureState.dx);
          }
        },
        onPanResponderRelease: (_, gestureState) => {
          // Check if swipe is enough to dismiss
          const SWIPE_THRESHOLD = 100;
          
          if (gestureState.dx < -SWIPE_THRESHOLD) {
            // Swipe left to dismiss
            Animated.timing(swipeAnimations[item.id], {
              toValue: -500,
              duration: 300,
              useNativeDriver: true,
            }).start(() => dismissNotification(item.id));
          } else if (gestureState.dx > SWIPE_THRESHOLD) {
            // Swipe right to dismiss
            Animated.timing(swipeAnimations[item.id], {
              toValue: 500,
              duration: 300,
              useNativeDriver: true,
            }).start(() => dismissNotification(item.id));
          } else {
            // Reset position if not swiped enough
            Animated.spring(swipeAnimations[item.id], {
              toValue: 0,
              friction: 5,
              useNativeDriver: true,
            }).start();
          }
        }
      });
      return acc;
    }, {} as Record<string, any>);
  }, [swipeAnimations, dismissNotification]);
  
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
    
    // Special animation for highlighted notifications
    Animated.loop(
      Animated.sequence([
        Animated.timing(specialAnim, {
        toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(specialAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        })
      ])
    ).start();
    
    // Bell animation
    if (notifications.filter(n => !n.isRead).length > 0) {
      Animated.sequence([
        Animated.timing(bellAnim, {
          toValue: 1.2,
              duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnim, {
          toValue: 0.8,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnim, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnim, {
          toValue: 0.9,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(bellAnim, {
              toValue: 1,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [pulseAnim, specialAnim, bellAnim, notifications]);
  
  const getIconColor = (type: string) => {
    switch(type) {
      case 'activity': return '#4CAF50';
      case 'follow': return '#2196F3';
      case 'trending': return '#FF9800';
      case 'mention': return '#9C27B0';
      case 'system': return '#607D8B';
      case 'alert': return '#F44336';
      case 'reward': return '#FFCA28';
      case 'update': return '#00BCD4';
      case 'stream': return '#FF4081';
      case 'group': return '#7C4DFF';
      default: return '#9E9E9E';
    }
  };
  
  const renderNotificationItem = ({ item }: { item: any }) => {
    // Check if notification is already dismissed
    if (dismissedIds.includes(item.id)) {
      return null;
    }
    
    const isSpecial = item.special;
    const swipeAnim = swipeAnimations[item.id];
    const panResponder = panResponders[item.id];
    
      return (
        <Animated.View
          style={[
          styles.notificationCardContainer,
          {
            transform: [{ translateX: swipeAnim }],
          },
          ]}
          {...panResponder.panHandlers}
        >
          <TouchableOpacity 
          style={[
            styles.notificationCard, 
            item.highlight && styles.highlightedCard,
            isSpecial && styles.specialCard
          ]}
            activeOpacity={0.8}
          onPress={() => {}}
          >
            <LinearGradient
            colors={
              isSpecial ? 
                ['rgba(255,64,129,0.2)', 'rgba(124,77,255,0.15)'] : 
                item.highlight ? 
                  ['rgba(255,152,0,0.1)', 'rgba(255,152,0,0.05)'] : 
                  ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']
            }
              start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.cardGradient}
          >
            {isSpecial && (
                <Animated.View 
                  style={[
                  styles.specialGlow,
                  {
                    opacity: specialAnim,
                    backgroundColor: getIconColor(item.type)
                  }
                ]}
              />
            )}
            
            <View style={[
              styles.iconContainer, 
              { backgroundColor: getIconColor(item.type) },
              isSpecial && styles.specialIconContainer
            ]}>
                <FontAwesome5 
                name={item.icon} 
                size={isSpecial ? 22 : 18} 
                  color="#FFF" 
                />
              </View>
            
            <View style={styles.contentContainer}>
              <View style={styles.headerRow}>
                <Text style={[styles.titleText, isSpecial && styles.specialTitleText]}>
                  {item.title}
                  {isSpecial && item.time === 'LIVE' && (
                    <Text style={styles.specialBadge}> • LIVE</Text>
                  )}
              </Text>
              
                <TouchableOpacity 
                  style={styles.closeButton}
                  onPress={() => dismissNotification(item.id)}
                >
                  <MaterialIcons name="close" size={14} color="rgba(255,255,255,0.5)" />
                </TouchableOpacity>
                </View>
              
              <Text style={styles.contentText}>{item.content}</Text>
              
              <View style={styles.footerRow}>
                <View style={styles.timeContainer}>
                  {item.time === 'LIVE' && !isSpecial ? (
                    <Animated.View 
                      style={[
                        styles.liveIndicator,
                        { transform: [{ scale: pulseAnim }] }
                      ]}
                    >
                      <View style={styles.liveDot} />
                      <Text style={styles.liveText}>LIVE</Text>
                    </Animated.View>
                  ) : (
                    item.time !== 'LIVE' && (
                      <Text style={styles.timeText}>{item.time}</Text>
                    )
                  )}
          </View>
          
          {!item.isRead && (
            <View style={styles.unreadIndicator} />
          )}
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
          
        {/* Swipe hint indicators */}
          <View style={styles.swipeHintContainer}>
          <View style={[styles.swipeHint, styles.swipeHintLeft]}>
            <MaterialIcons name="delete-sweep" size={20} color="#F44336" />
          </View>
          <View style={[styles.swipeHint, styles.swipeHintRight]}>
            <MaterialIcons name="delete-sweep" size={20} color="#F44336" />
          </View>
        </View>
      </Animated.View>
    );
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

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
          <View style={styles.rightButton}>
            <Animated.View style={{ transform: [{ scale: bellAnim }] }}>
              <FontAwesome5 name="bell" size={22} color="#FFF" />
              {unreadCount > 0 && (
            <View style={styles.unreadCountBadge}>
                  <Text style={styles.unreadCountText}>
                    {unreadCount}
                  </Text>
            </View>
              )}
            </Animated.View>
          </View>
        </View>
        
        {/* Swipe instruction */}
        <View style={styles.swipeInstructionContainer}>
          <MaterialIcons name="swipe" size={16} color="rgba(255,255,255,0.5)" />
          <Text style={styles.swipeInstructionText}>Swipe to dismiss notifications</Text>
        </View>
        
        {/* Main content */}
        {notifications.length > 0 ? (
        <FlatList
            data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderNotificationItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.notificationsList}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <FontAwesome5 name="bell-slash" size={50} color="rgba(255,255,255,0.2)" />
            <Text style={styles.emptyTitle}>All caught up!</Text>
            <Text style={styles.emptyText}>You don't have any new notifications</Text>
                  </View>
          )}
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
    height: 56,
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
    width: 24,
    height: 24,
    tintColor: '#FFF',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  rightButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-end',
    position: 'relative',
  },
  unreadCountBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.primary,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#000',
  },
  unreadCountText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  swipeInstructionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  swipeInstructionText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginLeft: 6,
  },
  notificationsList: {
    padding: 12,
  },
  notificationCardContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  notificationCard: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    zIndex: 1,
  },
  highlightedCard: {
    borderColor: 'rgba(255,152,0,0.3)',
  },
  specialCard: {
    borderColor: 'rgba(255,64,129,0.5)',
    marginBottom: 6,
    position: 'relative',
    shadowColor: '#FF4081',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  cardGradient: {
    flexDirection: 'row',
    padding: 12,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  specialIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    shadowColor: '#FFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 5,
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  titleText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
    flex: 1,
  },
  specialTitleText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  specialBadge: {
    color: '#FF4081',
    fontWeight: '700',
    fontSize: 14,
  },
  closeButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  contentText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 18,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F44336',
    marginRight: 4,
  },
  liveText: {
    fontSize: 11,
    color: '#F44336',
    fontWeight: '600',
  },
  specialGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 14,
  },
  unreadIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  swipeHintContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 0,
  },
  swipeHint: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  swipeHintLeft: {
    marginLeft: 10,
  },
  swipeHintRight: {
    marginRight: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginTop: 8,
  }
});

export default NotificationScreen; 