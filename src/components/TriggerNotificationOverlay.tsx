import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const { width } = Dimensions.get('window');

// Sample trigger events
const SAMPLE_TRIGGERS = [
  {
    id: 'trigger1',
    title: '🔥 Cricket Debate Exploding!',
    description: 'Things are heating up in the GOAT debate! 14.3K people watching right NOW!',
    type: 'group_spike',
    icon: 'whatshot',
    urgent: true,
    timestamp: Date.now(),
    actionType: 'join',
    actionText: 'Jump In'
  },
  {
    id: 'trigger2',
    title: '👀 Friends Just Joined Music Party',
    description: 'Raj, Priya and 3 others are vibing to new tracks! Don\'t miss the fun!',
    type: 'friend_action',
    icon: 'group',
    urgent: false,
    timestamp: Date.now() - 5000,
    actionType: 'view',
    actionText: 'Join Them'
  },
  {
    id: 'trigger3',
    title: '⚡ Crypto Crash Debate Blowing Up',
    description: 'Everyone\'s talking about it! 238 msgs/min and climbing fast!',
    type: 'viral_content',
    icon: 'trending-up',
    urgent: true,
    timestamp: Date.now() - 10000,
    actionType: 'open',
    actionText: 'See What\'s Happening'
  },
  {
    id: 'trigger4',
    title: '🔴 LIVE: Tech Giants Face Off!',
    description: 'The debate everyone\'s waiting for is starting NOW. Be first to join!',
    type: 'group_spike',
    icon: 'whatshot',
    urgent: true,
    timestamp: Date.now(),
    actionType: 'join',
    actionText: 'Watch Live'
  },
  {
    id: 'trigger5',
    title: '🚀 Your Post Is Taking Off!',
    description: 'Your meme just hit 1,000 views in 10 mins! People are loving it!',
    type: 'viral_content',
    icon: 'trending-up',
    urgent: false,
    timestamp: Date.now() - 3000,
    actionType: 'open',
    actionText: 'Check It Out'
  },
  {
    id: 'trigger6',
    title: '😲 Secret Group Just Formed',
    description: 'Exclusive chat about upcoming crypto launch. Limited spots!',
    type: 'hot_content',
    icon: 'local-fire-department',
    urgent: true,
    timestamp: Date.now() - 2000,
    actionType: 'join',
    actionText: 'Get In Now'
  },
  {
    id: 'trigger7',
    title: '💬 Kamal just started a call!',
    description: 'Kamal, Amit and 3 others are in a group call right now!',
    type: 'friend_action',
    icon: 'group',
    urgent: true,
    timestamp: Date.now(),
    actionType: 'join',
    actionText: 'Join Call'
  },
  {
    id: 'trigger8',
    title: '📈 Massive Content Spike!',
    description: '3,500+ people downloading this video right now! Trending #1!',
    type: 'hot_content',
    icon: 'local-fire-department',
    urgent: true,
    timestamp: Date.now() - 1000,
    actionType: 'view',
    actionText: 'Download Now'
  }
];

interface TriggerNotificationOverlayProps {
  visible: boolean;
  onClose: () => void;
  onActionPress?: (trigger: any) => void;
  offsetTop?: number;
}

const TriggerNotificationOverlay: React.FC<TriggerNotificationOverlayProps> = ({
  visible,
  onClose,
  onActionPress,
  offsetTop = 60 // Default offset from top (below notification icon)
}) => {
  const [currentTrigger, setCurrentTrigger] = useState<any>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-50)).current;
  
  // Handle close action with animation - wrapped in useCallback
  const handleClose = useCallback(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -50,
        duration: 200,
        useNativeDriver: true,
      })
    ]).start(() => {
      onClose();
    });
  }, [fadeAnim, translateY, onClose]);
  
  // Simulate real-time detection of events (in reality this would be connected to app events)
  useEffect(() => {
    if (visible) {
      // Pick a random trigger for demo purposes
      const randomTrigger = SAMPLE_TRIGGERS[Math.floor(Math.random() * SAMPLE_TRIGGERS.length)];
      setCurrentTrigger(randomTrigger);
      
      // Show the notification with animation
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
          easing: Easing.out(Easing.cubic)
        })
      ]).start();
      
      // Auto-hide after 8 seconds if not interacted with
      const hideTimer = setTimeout(() => {
        handleClose();
      }, 8000);
      
      return () => clearTimeout(hideTimer);
    } else {
      // Reset animation when not visible
      fadeAnim.setValue(0);
      translateY.setValue(-50);
    }
  }, [visible, fadeAnim, translateY, handleClose]);
  
  // Handle action button press
  const handleActionPress = () => {
    if (currentTrigger && onActionPress) {
      onActionPress(currentTrigger);
    }
    handleClose();
  };
  
  if (!visible || !currentTrigger) return null;
  
  return (
    <Animated.View 
      style={[
        styles.container,
        { top: offsetTop },
        { opacity: fadeAnim, transform: [{ translateY }] }
      ]}
    >
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.iconContainer, getTypeStyle(currentTrigger.type).background]}>
              <MaterialIcons name={getTypeIcon(currentTrigger.type)} size={16} color="#FFF" />
            </View>
            <Text style={styles.title}>{currentTrigger.title}</Text>
          </View>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <MaterialIcons name="close" size={16} color="#777" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.body}>
          <Text style={styles.description}>{currentTrigger.description}</Text>
          
          <View style={styles.metaInfo}>
            <View style={styles.timeInfo}>
              <MaterialIcons name="access-time" size={12} color="#888" />
              <Text style={styles.timeText}>just now</Text>
            </View>
            
            {currentTrigger.urgent && (
              <View style={styles.urgentBadge}>
                <Text style={styles.urgentText}>HAPPENING NOW</Text>
              </View>
            )}
          </View>
        </View>
        
        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.actionButton, getTypeStyle(currentTrigger.type).button]}
            onPress={handleActionPress}
          >
            <Text style={styles.actionButtonText}>{currentTrigger.actionText}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

// Helper function to get icon based on trigger type
const getTypeIcon = (type: string): string => {
  switch (type) {
    case 'group_spike': return 'whatshot';
    case 'friend_action': return 'group';
    case 'viral_content': return 'trending-up';
    case 'hot_content': return 'local-fire-department';
    default: return 'notifications-active';
  }
};

// Helper function to get color scheme based on trigger type
const getTypeStyle = (type: string): { background: any, button: any } => {
  switch (type) {
    case 'group_spike':
      return { 
        background: { backgroundColor: '#FF5722' },
        button: { backgroundColor: '#FF5722' }
      };
    case 'friend_action':
      return { 
        background: { backgroundColor: '#2196F3' },
        button: { backgroundColor: '#2196F3' }
      };
    case 'viral_content':
      return { 
        background: { backgroundColor: '#4A00E0' },
        button: { backgroundColor: '#4A00E0' }
      };
    case 'hot_content':
      return { 
        background: { backgroundColor: '#f44336' },
        button: { backgroundColor: '#f44336' }
      };
    default:
      return { 
        background: { backgroundColor: '#607D8B' },
        button: { backgroundColor: '#607D8B' }
      };
  }
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: 300,
    height: 250,
    left: (width - 300) / 2, // Center horizontally
    zIndex: 1000,
    elevation: 5,
  },
  card: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    padding: 16,
    flex: 1,
  },
  description: {
    fontSize: 15,
    color: '#444',
    lineHeight: 20,
    marginBottom: 12,
  },
  metaInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    color: '#888',
    marginLeft: 4,
  },
  urgentBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  urgentText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionButton: {
    borderRadius: 8,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default TriggerNotificationOverlay; 