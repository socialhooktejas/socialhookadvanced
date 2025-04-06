import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Image,
  Dimensions,
  Platform,
  ImageBackground
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../utils/theme';

const { width } = Dimensions.get('window');

// Enhanced templates with emoji and concise text
const AI_NOTIFICATION_TEMPLATES = [
  {
    type: 'viral',
    templates: [
      "🔥 {{topic}} is exploding! {{userCount}} engaged",
      "🚀 '{{topic}}' trending now. Join in!",
      "⚡ {{topic}} going viral! Check it out",
      "🌟 {{topic}} on fire right now!",
    ],
    gradient: ['#FF416C', '#FF4B2B']
  },
  {
    type: 'debate',
    templates: [
      "👀 Hot debate: {{topic}} - Join now",
      "🔊 {{topic}} debate heating up!",
      "🗣️ {{topic}} - Add your voice now",
      "⚔️ {{topic}} - Sides forming now",
    ],
    gradient: ['#4776E6', '#8E54E9']
  },
  {
    type: 'opportunity',
    templates: [
      "✨ {{topic}} - {{timeWindow}} left!",
      "⏱️ {{topic}} - Only {{spotsLeft}} spots left",
      "🎯 {{topic}} available now!",
      "🔔 {{timeWindow}} left for {{topic}}",
    ],
    gradient: ['#11998e', '#38ef7d']
  },
  {
    type: 'personalized',
    templates: [
      "👋 {{username}}, {{topic}} matches your interests!",
      "🎯 Perfect for you: {{topic}}",
      "🌟 {{username}}, we found {{topic}} for you!",
      "🔍 Based on {{relatedTopic}}: {{topic}}",
    ],
    gradient: ['#F857a6', '#FF5858']
  },
];

// Topics that might be trending
const TRENDING_TOPICS = [
  { name: "Cricket GOAT debate", type: "debate", userCount: 3452, timeWindow: "2 hours", spotsLeft: 50, relatedTopic: "sports discussions" },
  { name: "AI ethics roundtable", type: "debate", userCount: 1890, timeWindow: "45 min", spotsLeft: 25, relatedTopic: "technology news" },
  { name: "Crypto market crash", type: "viral", userCount: 7823, timeWindow: "30 min", spotsLeft: 100, relatedTopic: "investment topics" },
  { name: "exclusive creator meetup", type: "opportunity", userCount: 364, timeWindow: "1 hour", spotsLeft: 15, relatedTopic: "networking events" },
  { name: "secret music drop party", type: "opportunity", userCount: 2156, timeWindow: "20 min", spotsLeft: 200, relatedTopic: "music streams" },
  { name: "global climate protest", type: "viral", userCount: 12503, timeWindow: "3 hours", spotsLeft: 500, relatedTopic: "environmental causes" },
  { name: "app design masterclass", type: "opportunity", userCount: 783, timeWindow: "1 hour", spotsLeft: 100, relatedTopic: "design tutorials" },
  { name: "breaking tech news", type: "viral", userCount: 4521, timeWindow: "now", spotsLeft: 0, relatedTopic: "technology updates" },
];

// Random avatar images for notifications
const RANDOM_AVATARS = [
  'https://randomuser.me/api/portraits/men/32.jpg',
  'https://randomuser.me/api/portraits/women/44.jpg',
  'https://randomuser.me/api/portraits/men/62.jpg',
  'https://randomuser.me/api/portraits/women/68.jpg',
  'https://randomuser.me/api/portraits/men/41.jpg',
  'https://randomuser.me/api/portraits/women/65.jpg',
];

interface AINotificationTriggerProps {
  visible: boolean;
  onClose: () => void;
  username?: string;
  onNotificationPress?: (notification: any) => void;
}

const AINotificationTrigger: React.FC<AINotificationTriggerProps> = ({
  visible,
  onClose,
  username = "there",
  onNotificationPress
}) => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<any>(null);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const typeWriterAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  
  // Generate a personalized notification
  const generateNotification = () => {
    // Select a random topic
    const randomTopic = TRENDING_TOPICS[Math.floor(Math.random() * TRENDING_TOPICS.length)];
    
    // Select the template type
    const templateType = randomTopic.type;
    
    // Find templates matching the type
    const matchingTemplates = AI_NOTIFICATION_TEMPLATES.find(t => t.type === templateType)?.templates || 
                             AI_NOTIFICATION_TEMPLATES[0].templates;
    
    // Select a random template from the matching ones
    const template = matchingTemplates[Math.floor(Math.random() * matchingTemplates.length)];
    
    // Replace placeholders in the template
    const content = template
      .replace('{{topic}}', randomTopic.name)
      .replace('{{userCount}}', randomTopic.userCount.toString())
      .replace('{{timeWindow}}', randomTopic.timeWindow)
      .replace('{{spotsLeft}}', randomTopic.spotsLeft.toString())
      .replace('{{relatedTopic}}', randomTopic.relatedTopic)
      .replace('{{username}}', username);
    
    // Get random avatars
    const randomAvatarCount = Math.floor(Math.random() * 3) + 1;
    const shuffledAvatars = [...RANDOM_AVATARS].sort(() => 0.5 - Math.random());
    const avatars = shuffledAvatars.slice(0, randomAvatarCount);
    
    return {
      id: Date.now().toString(),
      content,
      topic: randomTopic.name,
      type: templateType,
      timestamp: new Date(),
      read: false,
      details: randomTopic,
      avatars
    };
  };
  
  useEffect(() => {
    if (visible) {
      // Generate 3 notifications
      const newNotifications = Array(3).fill(0).map(() => generateNotification());
      setNotifications(newNotifications);
      setSelectedNotification(newNotifications[0]);
      
      // Start animations
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic)
      }).start();
      
      // Start pulse animation for important elements
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease)
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease)
          })
        ])
      ).start();
      
      // Rotate animation for background effect
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 10000,
          useNativeDriver: true,
          easing: Easing.linear
        })
      ).start();
      
      // Animate typewriter effect
      Animated.timing(typeWriterAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: false,
        easing: Easing.linear
      }).start();
    } else {
      // Reset animations when not visible
      animatedValue.setValue(0);
      typeWriterAnim.setValue(0);
    }
  }, [visible]);
  
  // Handle notification selection
  const handleNotificationSelect = (notification: any) => {
    setSelectedNotification(notification);
    
    // Reset typewriter animation
    typeWriterAnim.setValue(0);
    Animated.timing(typeWriterAnim, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: false,
      easing: Easing.linear
    }).start();
  };
  
  // Handle notification action (e.g., navigate to content)
  const handleNotificationAction = () => {
    if (selectedNotification && onNotificationPress) {
      onNotificationPress(selectedNotification);
    }
    onClose();
  };
  
  // Get gradient colors based on notification type
  const getGradientColors = (type) => {
    const template = AI_NOTIFICATION_TEMPLATES.find(t => t.type === type);
    return template ? template.gradient : ['#FF416C', '#FF4B2B'];
  };
  
  if (!visible) return null;
  
  // Calculate styles for animation
  const translateY = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-300, 0]
  });
  
  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });
  
  return (
    <Animated.View 
      style={[
        styles.container,
        { transform: [{ translateY }] }
      ]}
    >
      <TouchableOpacity 
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      
      <View style={styles.cardContainer}>
        {/* Small AI indicator */}
        <View style={styles.aiIndicator}>
          <MaterialIcons name="psychology" size={16} color="#FFF" />
          <Text style={styles.aiIndicatorText}>AI</Text>
        </View>
        
        {/* Close button */}
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <MaterialIcons name="close" size={18} color="#FFF" />
        </TouchableOpacity>
        
        {/* Card content */}
        <View style={styles.cardContent}>
          {/* Selected notification */}
          {selectedNotification && (
            <LinearGradient
              colors={getGradientColors(selectedNotification.type)}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.selectedNotificationCard}
            >
              <Animated.View 
                style={[
                  styles.notificationBackground,
                  { transform: [{ rotate }] }
                ]}
              >
                <View style={styles.glowCircle} />
              </Animated.View>
              
              {/* Avatars */}
              <View style={styles.avatarsRow}>
                {selectedNotification.avatars && selectedNotification.avatars.map((avatar, index) => (
                  <Image 
                    key={index}
                    source={{ uri: avatar }}
                    style={[
                      styles.avatar,
                      { marginLeft: index > 0 ? -10 : 0, zIndex: 10 - index }
                    ]}
                  />
                ))}
                <Animated.View 
                  style={[
                    styles.activityIndicator,
                    { transform: [{ scale: pulseAnim }] }
                  ]}
                >
                  <MaterialIcons name="bolt" size={12} color="#FFF" />
                </Animated.View>
              </View>
              
              {/* Content */}
              <View style={styles.notificationContent}>
                <Animated.View 
                  style={[
                    styles.notificationTextContainer,
                    { transform: [{ scale: pulseAnim }] }
                  ]}
                >
                  <Text style={styles.notificationText}>
                    {selectedNotification.content}
                  </Text>
                  
                  <View style={styles.timeBadge}>
                    <MaterialIcons name="access-time" size={10} color="rgba(255,255,255,0.8)" />
                    <Text style={styles.timeText}>now</Text>
                  </View>
                </Animated.View>
              </View>
            </LinearGradient>
          )}
          
          {/* Other notifications */}
          <View style={styles.otherNotifications}>
            {notifications.filter(n => n.id !== selectedNotification?.id).map((notification, index) => (
              <TouchableOpacity
                key={notification.id}
                style={[styles.notificationItem, { opacity: 0.8 - (index * 0.2) }]}
                onPress={() => handleNotificationSelect(notification)}
              >
                <LinearGradient
                  colors={getGradientColors(notification.type)}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.notificationItemGradient}
                >
                  <Text style={styles.notificationItemText} numberOfLines={1}>
                    {notification.content}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
          
          {/* Action buttons */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity 
              style={styles.dismissButton}
              onPress={onClose}
            >
              <Text style={styles.dismissButtonText}>Dismiss</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.viewButton}
              onPress={handleNotificationAction}
            >
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <LinearGradient
                  colors={getGradientColors(selectedNotification?.type || 'viral')}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.viewButtonGradient}
                >
                  <Text style={styles.viewButtonText}>View</Text>
                  <MaterialIcons name="arrow-forward" size={16} color="#FFF" />
                </LinearGradient>
              </Animated.View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    zIndex: 1000,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  cardContainer: {
    width: width * 0.85, // Reduce width to 85% of screen
    marginTop: Platform.OS === 'ios' ? 60 : 40, // Position below status bar
    marginLeft: 10, // Add left margin
    borderRadius: 20,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  aiIndicator: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(106, 61, 232, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 10,
  },
  aiIndicatorText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  cardContent: {
    padding: 15,
  },
  selectedNotificationCard: {
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    overflow: 'hidden',
    position: 'relative',
  },
  notificationBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  glowCircle: {
    position: 'absolute',
    right: -50,
    top: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  avatarsRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  activityIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF4500',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  notificationContent: {
    justifyContent: 'center',
  },
  notificationTextContainer: {
    marginBottom: 5,
  },
  notificationText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  timeText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    marginLeft: 4,
  },
  otherNotifications: {
    marginBottom: 15,
  },
  notificationItem: {
    marginBottom: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  notificationItemGradient: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  notificationItemText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '500',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dismissButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  dismissButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  viewButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  viewButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  viewButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 5,
  },
});

export default AINotificationTrigger; 