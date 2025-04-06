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
  Platform
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../utils/theme';

const { width } = Dimensions.get('window');

// Call types
export const CALL_TYPES = {
  GROUP_STANDARD: 'group_standard',
  GROUP_URGENT: 'group_urgent',
  INDIVIDUAL_STANDARD: 'individual_standard',
  INDIVIDUAL_URGENT: 'individual_urgent',
  MISSED_CALLBACK: 'missed_callback',
  GROUP_REMINDER: 'group_reminder',
  SCHEDULED_CALL: 'scheduled_call'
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

interface CallNotificationProps {
  visible: boolean;
  onClose: () => void;
  callType: string;
  callerNames: string[];
  groupName?: string;
  callerAvatars: string[];
  onJoin: () => void;
  onDecline: () => void;
}

const CallNotification: React.FC<CallNotificationProps> = ({
  visible,
  onClose,
  callType = CALL_TYPES.GROUP_STANDARD,
  callerNames = ["User"],
  groupName = "",
  callerAvatars = ['https://randomuser.me/api/portraits/men/32.jpg'],
  onJoin,
  onDecline
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    if (visible) {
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
    } else {
      // Reset animations when not visible
      animatedValue.setValue(0);
    }
  }, [visible]);
  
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
        {/* Call indicator */}
        <View style={styles.callIndicator}>
          <MaterialIcons name="call" size={16} color="#FFF" />
          <Text style={styles.callIndicatorText}>CALL</Text>
        </View>
        
        {/* Close button */}
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <MaterialIcons name="close" size={18} color="#FFF" />
        </TouchableOpacity>
        
        {/* Card content */}
        <View style={styles.cardContent}>
          {/* Call notification */}
          <LinearGradient
            colors={getCallBackground(callType)}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.callCard}
          >
            <Animated.View 
              style={[
                styles.callBackground,
                { transform: [{ rotate }] }
              ]}
            >
              <View style={styles.glowCircle} />
            </Animated.View>
            
            {/* Avatars */}
            <View style={styles.avatarsRow}>
              {callerAvatars.slice(0, 3).map((avatar, index) => (
                <Image 
                  key={index}
                  source={{ uri: avatar }}
                  style={[
                    styles.avatar,
                    { marginLeft: index > 0 ? -10 : 0, zIndex: 10 - index }
                  ]}
                />
              ))}
              {callerAvatars.length > 3 && (
                <View style={styles.extraAvatarsBadge}>
                  <Text style={styles.extraAvatarsText}>+{callerAvatars.length - 3}</Text>
                </View>
              )}
              <Animated.View 
                style={[
                  styles.callIcon,
                  { transform: [{ scale: pulseAnim }] }
                ]}
              >
                <MaterialIcons name="call" size={12} color="#FFF" />
              </Animated.View>
            </View>
            
            {/* Call message */}
            <View style={styles.callContent}>
              <Animated.View 
                style={[
                  styles.callTextContainer,
                  { transform: [{ scale: pulseAnim }] }
                ]}
              >
                <Text style={styles.callText}>
                  {getCallTemplate(callType, callerNames, groupName)}
                </Text>
                
                <View style={styles.timeBadge}>
                  <MaterialIcons name="access-time" size={10} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.timeText}>now</Text>
                </View>
              </Animated.View>
            </View>
          </LinearGradient>
          
          {/* Action buttons */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity 
              style={styles.declineButton}
              onPress={onDecline}
            >
              <Text style={styles.declineButtonText}>Decline</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.joinButton}
              onPress={onJoin}
            >
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <LinearGradient
                  colors={getCallBackground(callType)}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.joinButtonGradient}
                >
                  <Text style={styles.joinButtonText}>Join</Text>
                  <MaterialIcons name="login" size={16} color="#FFF" />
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
    width: width * 0.85,
    marginTop: Platform.OS === 'ios' ? 60 : 40,
    marginLeft: 10,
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
  callIndicator: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F44336',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 10,
  },
  callIndicatorText: {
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
  callCard: {
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    overflow: 'hidden',
    position: 'relative',
  },
  callBackground: {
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
    borderColor: 'rgba(255,255,255,0.8)',
  },
  extraAvatarsBadge: {
    width: 30,
    height: 30,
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
  callIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  callContent: {
    justifyContent: 'center',
  },
  callTextContainer: {
    marginBottom: 5,
  },
  callText: {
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
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  declineButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  declineButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  joinButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  joinButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  joinButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 5,
  },
});

export default CallNotification; 