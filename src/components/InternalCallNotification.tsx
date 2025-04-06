import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
  Platform,
  Vibration,
  Alert
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import LinearGradient from 'react-native-linear-gradient';
import Sound from 'react-native-sound';
import { getSoundResource } from '../utils/DummySoundLoader';

const { width, height } = Dimensions.get('window');

// Define the different call types
export const CALL_TYPES = {
  GROUP_STANDARD: 'group_standard',       // Regular group call
  GROUP_URGENT: 'group_urgent',           // Urgent group call
  INDIVIDUAL_STANDARD: 'individual_standard', // Regular 1:1 call
  INDIVIDUAL_URGENT: 'individual_urgent',   // Urgent 1:1 call
  MISSED_CALLBACK: 'missed_callback',     // Call back after missing
  GROUP_REMINDER: 'group_reminder',       // Group call reminder
  SCHEDULED_CALL: 'scheduled_call'        // Pre-scheduled call starting
};

// Call display modes
export const DISPLAY_MODES = {
  NOTIFICATION: 'notification', // Shows like a card notification
  ACTIVE_CALL: 'active_call'    // Shows like a WhatsApp call with sound
};

// Get template strings for call types
const getCallTemplate = (type: string, callerNames: string[], groupName: string = '') => {
  const primaryName = callerNames.length > 0 ? callerNames[0] : 'Someone';
  const otherCount = callerNames.length - 1;
  const otherText = otherCount > 0 ? ` & ${otherCount} other${otherCount > 1 ? 's' : ''}` : '';
  const groupText = groupName ? ` in ${groupName}` : '';
  
  switch (type) {
    case CALL_TYPES.GROUP_STANDARD:
      return `${primaryName}${otherText} wants to talk${groupText}`;
    
    case CALL_TYPES.GROUP_URGENT:
      return `🔴 URGENT call from ${primaryName}${otherText}${groupText}`;
    
    case CALL_TYPES.INDIVIDUAL_STANDARD:
      return `${primaryName} is calling you`;
    
    case CALL_TYPES.INDIVIDUAL_URGENT:
      return `🔴 URGENT call from ${primaryName}`;
    
    case CALL_TYPES.MISSED_CALLBACK:
      return `${primaryName} is calling you back`;
    
    case CALL_TYPES.GROUP_REMINDER:
      return `Reminder: Call with ${primaryName}${otherText}${groupText}`;
    
    case CALL_TYPES.SCHEDULED_CALL:
      return `Scheduled call starting${groupText}`;
    
    default:
      return `Incoming call from ${primaryName}`;
  }
};

// Get gradient background colors based on call type
const getCallBackground = (type: string) => {
  switch (type) {
    case CALL_TYPES.GROUP_STANDARD:
      return ['#4C68D7', '#2196F3'];
    
    case CALL_TYPES.GROUP_URGENT:
      return ['#FF4B2B', '#FF416C'];
    
    case CALL_TYPES.INDIVIDUAL_STANDARD:
      return ['#6A3DE8', '#8364E8'];
    
    case CALL_TYPES.INDIVIDUAL_URGENT:
      return ['#FF416C', '#EE4B2B'];
    
    case CALL_TYPES.MISSED_CALLBACK:
      return ['#7B68EE', '#4C68D7'];
    
    case CALL_TYPES.GROUP_REMINDER:
      return ['#00B4DB', '#0083B0'];
    
    case CALL_TYPES.SCHEDULED_CALL:
      return ['#43A047', '#00796B'];
    
    default:
      return ['#4C68D7', '#2196F3'];
  }
};

// Helper function to safely vibrate
const safeVibrate = (pattern: number | number[], repeat: boolean = false) => {
  try {
    if (typeof pattern === 'number') {
      Vibration.vibrate(pattern);
    } else {
      Vibration.vibrate(pattern, repeat);
    }
  } catch (error) {
    console.warn('Vibration failed:', error);
  }
};

// Helper function to safely cancel vibration
const safeCancelVibration = () => {
  try {
    Vibration.cancel();
  } catch (error) {
    console.warn('Failed to cancel vibration:', error);
  }
};

interface InternalCallNotificationProps {
  visible: boolean;
  callType: string;
  callerNames: string[];
  groupName?: string;
  callerAvatars: string[];
  displayMode: string;
  onAccept: () => void;
  onDecline: () => void;
  onDismiss: () => void;
  duration?: number; // Auto-dismiss time in ms
}

const InternalCallNotification: React.FC<InternalCallNotificationProps> = ({
  visible,
  callType,
  callerNames,
  groupName = '',
  callerAvatars,
  displayMode = DISPLAY_MODES.NOTIFICATION,
  onAccept,
  onDecline,
  onDismiss,
  duration = 30000 // Default 30 seconds
}) => {
  const navigation = useNavigation();
  const [callSound, setCallSound] = useState<Sound | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const slideAnim = useRef(new Animated.Value(displayMode === DISPLAY_MODES.NOTIFICATION ? -100 : -height)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const callButtonAnim = useRef(new Animated.Value(1)).current;
  const declineButtonAnim = useRef(new Animated.Value(1)).current;
  const callInterval = useRef<NodeJS.Timeout | null>(null);
  
  // Initialize sound on mount with more aggressive sound setup
  useEffect(() => {
    // Set audio category to allow mixing with other sounds
    Sound.setCategory('Playback', true);
    
    try {
      // Handle different sound types based on the call type
      const soundName = displayMode === DISPLAY_MODES.ACTIVE_CALL 
        ? (callType.includes('URGENT') ? 'urgent_call.mp3' : 'call_ringtone.mp3')
        : 'notification.mp3';
      
      // Get the sound resource 
      const soundResource = getSoundResource(soundName);
      
      // On Android, we need to pass a resource ID number
      // On iOS, we pass the filename
      if (Platform.OS === 'android') {
        // Initialize sound with maximum volume - using 0 as fallback resource ID
        const sound = new Sound(soundResource, (error) => {
          if (error) {
            console.log('Failed to load the sound', error);
            return;
          }
          
          // Set volume to maximum
          sound.setVolume(1.0);
          
          // Loop the sound if it's an active call
          if (displayMode === DISPLAY_MODES.ACTIVE_CALL) {
            sound.setNumberOfLoops(-1); // Loop indefinitely
          }
          
          setCallSound(sound);
          
          // Play immediately if visible and in active call mode
          if (visible && displayMode === DISPLAY_MODES.ACTIVE_CALL) {
            sound.play();
            safeVibrate([500, 300, 500], true); // Quick pattern for urgency
          }
        });
      } else {
        // iOS implementation
        const sound = new Sound(soundResource, Sound.MAIN_BUNDLE, (error) => {
          if (error) {
            console.log('Failed to load the sound', error);
            return;
          }
          
          // Set volume to maximum
          sound.setVolume(1.0);
          
          // Loop the sound if it's an active call
          if (displayMode === DISPLAY_MODES.ACTIVE_CALL) {
            sound.setNumberOfLoops(-1); // Loop indefinitely
          }
          
          setCallSound(sound);
          
          // Play immediately if visible and in active call mode
          if (visible && displayMode === DISPLAY_MODES.ACTIVE_CALL) {
            sound.play();
            safeVibrate([500, 300, 500], true); // Quick pattern for urgency
          }
        });
      }
      
    } catch (err) {
      console.warn('Error initializing sound:', err);
    }
    
    return () => {
      if (callSound) {
        callSound.release();
      }
    };
  }, []);
  
  // Handle visibility changes
  useEffect(() => {
    if (visible) {
      // Show notification with animation
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 6,
        tension: 40,
        useNativeDriver: true
      }).start();
      
      // Start pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          })
        ])
      ).start();
      
      // Pulsing accept call button animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(callButtonAnim, {
            toValue: 1.15,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          }),
          Animated.timing(callButtonAnim, {
            toValue: 1,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          })
        ])
      ).start();
      
      // Subtle decline button animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(declineButtonAnim, {
            toValue: 1.05,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          }),
          Animated.timing(declineButtonAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          })
        ])
      ).start();
      
      // Start call sound if active call mode
      if (displayMode === DISPLAY_MODES.ACTIVE_CALL && callSound) {
        callSound.play();
        safeVibrate([500, 1000, 500, 1000], true);
        
        // Start counting call duration
        callInterval.current = setInterval(() => {
          setCallDuration(prev => prev + 1);
        }, 1000);
      } else if (displayMode === DISPLAY_MODES.NOTIFICATION && callSound) {
        // For notification mode, play a single notification sound
        callSound.play();
        safeVibrate(500);
      }
      
      // Auto-dismiss after duration
      const dismissTimer = setTimeout(() => {
        handleDismiss();
      }, duration);
      
      return () => {
        clearTimeout(dismissTimer);
        if (callInterval.current) {
          clearInterval(callInterval.current);
        }
        if (callSound) {
          callSound.stop();
        }
        safeCancelVibration();
      };
    } else {
      // Hide with animation
      Animated.timing(slideAnim, {
        toValue: displayMode === DISPLAY_MODES.NOTIFICATION ? -100 : -height,
        duration: 200,
        useNativeDriver: true
      }).start();
      
      // Stop sound when hiding
      if (callSound) {
        callSound.stop();
      }
      safeCancelVibration();
      
      if (callInterval.current) {
        clearInterval(callInterval.current);
      }
    }
  }, [visible, slideAnim, displayMode, callSound, duration]);
  
  // Format call duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };
  
  // Handle accept call
  const handleAccept = () => {
    if (callSound) {
      callSound.stop();
    }
    safeCancelVibration();
    onAccept();
  };
  
  // Handle decline call
  const handleDecline = () => {
    if (callSound) {
      callSound.stop();
    }
    safeCancelVibration();
    onDecline();
  };
  
  // Handle dismiss notification
  const handleDismiss = () => {
    if (callSound) {
      callSound.stop();
    }
    safeCancelVibration();
    onDismiss();
  };
  
  // Notification style call card
  const renderNotificationStyle = () => (
    <Animated.View
      style={[
        styles.notificationContainer,
        { transform: [{ translateY: slideAnim }] }
      ]}
    >
      <TouchableOpacity 
        style={styles.notificationCard}
        activeOpacity={0.9}
        onPress={handleAccept}
      >
        <LinearGradient
          colors={getCallBackground(callType)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientBackground}
        >
          {/* Avatars */}
          <View style={styles.avatarsContainer}>
            {callerAvatars.slice(0, 2).map((avatar, index) => (
              <Image 
                key={index}
                source={{ uri: avatar }}
                style={[
                  styles.notificationAvatar,
                  { marginLeft: index > 0 ? -10 : 0, zIndex: 3 - index }
                ]}
              />
            ))}
            {callerAvatars.length > 2 && (
              <View style={styles.extraAvatarsBadge}>
                <Text style={styles.extraAvatarsText}>+{callerAvatars.length - 2}</Text>
              </View>
            )}
          </View>
          
          {/* Call message */}
          <View style={styles.messageContainer}>
            <Text style={styles.callMessage}>
              {getCallTemplate(callType, callerNames, groupName)}
            </Text>
            <Text style={styles.callTimeText}>Just now</Text>
          </View>
          
          {/* Call action buttons - side by side */}
          <View style={styles.callButtonsContainer}>
            <Animated.View style={{ transform: [{ scale: declineButtonAnim }] }}>
              <TouchableOpacity 
                style={styles.declineNotificationButton} 
                onPress={handleDismiss}
              >
                <MaterialIcons name="call-end" size={18} color="#FFF" />
              </TouchableOpacity>
            </Animated.View>
            
            <Animated.View style={{ transform: [{ scale: callButtonAnim }] }}>
              <TouchableOpacity 
                style={styles.acceptNotificationButton} 
                onPress={handleAccept}
              >
                <MaterialIcons name="call" size={18} color="#FFF" />
              </TouchableOpacity>
            </Animated.View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
  
  // WhatsApp-style active call
  const renderActiveCallStyle = () => (
    <Animated.View 
      style={[
        styles.activeCallContainer,
        { transform: [{ translateY: slideAnim }] }
      ]}
    >
      <LinearGradient
        colors={getCallBackground(callType)}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.activeCallBackground}
      >
        {/* Call info */}
        <View style={styles.callInfoContainer}>
          <Text style={styles.callTypeText}>
            {callType.includes('URGENT') ? '🔴 URGENT CALL' : 'Incoming Call'}
          </Text>
          
          {/* Caller avatars in circle */}
          <Animated.View 
            style={[
              styles.activeCallAvatars,
              { transform: [{ scale: pulseAnim }] }
            ]}
          >
            {callerAvatars.map((avatar, index) => {
              // Position avatars in a circle
              const angle = (index * (360 / callerAvatars.length)) * (Math.PI / 180);
              const radius = callerAvatars.length === 1 ? 0 : 50;
              const x = radius * Math.cos(angle);
              const y = radius * Math.sin(angle);
              
              return (
                <View 
                  key={index}
                  style={[
                    styles.activeAvatarContainer,
                    { 
                      transform: [
                        { translateX: x },
                        { translateY: y }
                      ]
                    }
                  ]}
                >
                  <Image 
                    source={{ uri: avatar }}
                    style={styles.activeCallAvatar}
                  />
                  {callerNames[index] && (
                    <Text style={styles.callerNameText} numberOfLines={1}>
                      {callerNames[index]}
                    </Text>
                  )}
                </View>
              );
            })}
          </Animated.View>
          
          <Text style={styles.activeCallMessage}>
            {getCallTemplate(callType, callerNames, groupName)}
          </Text>
          
          <Text style={styles.callDurationText}>
            {formatDuration(callDuration)}
          </Text>
        </View>
        
        {/* Call actions */}
        <View style={styles.callActionsContainer}>
          <TouchableOpacity onPress={handleDecline}>
            <Animated.View 
              style={[
                styles.callActionButton,
                styles.declineButton,
                { transform: [{ scale: declineButtonAnim }] }
              ]}
            >
              <MaterialIcons name="call-end" size={28} color="#FFF" />
              <Text style={styles.callActionText}>Decline</Text>
            </Animated.View>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={handleAccept}>
            <Animated.View 
              style={[
                styles.callActionButton,
                styles.acceptButton,
                { transform: [{ scale: callButtonAnim }] }
              ]}
            >
              <MaterialIcons name="call" size={28} color="#FFF" />
              <Text style={styles.callActionText}>Accept</Text>
            </Animated.View>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );
  
  if (!visible) return null;
  
  return displayMode === DISPLAY_MODES.NOTIFICATION
    ? renderNotificationStyle()
    : renderActiveCallStyle();
};

const styles = StyleSheet.create({
  // Notification style
  notificationContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    left: 10,  // Move more to the left (reduced from default)
    right: 40, // Make narrower from right side to move card to left
    zIndex: 1000,
    paddingHorizontal: 0,
    paddingVertical: 5,
  },
  notificationCard: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  gradientBackground: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8, // Reduced padding for more compact card
    overflow: 'hidden',
  },
  avatarsContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  notificationAvatar: {
    width: 34, // Smaller avatar
    height: 34, // Smaller avatar
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  extraAvatarsBadge: {
    width: 30, // Smaller badge
    height: 30, // Smaller badge 
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  extraAvatarsText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  messageContainer: {
    flex: 1,
    marginRight: 8,
  },
  callMessage: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 16,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  callTimeText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    marginTop: 2,
  },
  callButtonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
    gap: 10, // Space between buttons
  },
  acceptNotificationButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  declineNotificationButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  
  // Active call style
  activeCallContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  activeCallBackground: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
  },
  callInfoContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callTypeText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 20,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  callerDetailsContainer: {
    alignItems: 'center',
  },
  activeCallAvatars: {
    width: 160,
    height: 160,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  activeAvatarContainer: {
    position: 'absolute',
    alignItems: 'center',
  },
  activeCallAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.8)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  callerNameText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
    maxWidth: 70,
    textAlign: 'center',
  },
  activeCallMessage: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    paddingHorizontal: 20,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  callDurationText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    fontWeight: '500',
  },
  callActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    width: '100%',
  },
  callActionButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  declineButton: {
    backgroundColor: '#F44336',
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  callActionText: {
    color: '#FFF',
    fontSize: 12,
    marginTop: 4,
    fontWeight: 'bold',
  },
});

export default InternalCallNotification;
export { DISPLAY_MODES }; 