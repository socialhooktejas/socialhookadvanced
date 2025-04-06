import React, { createContext, useState, useContext, useEffect } from 'react';
import { View } from 'react-native';
import InternalCallNotification, { CALL_TYPES, DISPLAY_MODES } from '../components/InternalCallNotification';

// We'll define a navigation reference that will be set from the navigation container
let navigationRef: any = null;

// Function to set the navigation reference from a component inside NavigationContainer
export const setNavigationRef = (ref: any) => {
  navigationRef = ref;
};

// Navigation function to be used outside of React components
export const navigate = (name: string, params?: any) => {
  if (navigationRef) {
    navigationRef.navigate(name, params);
  } else {
    console.warn('Navigation reference is not set');
  }
};

// Sample caller data - in a real app, this would come from your API
const SAMPLE_CALLERS = {
  'user1': { id: 'user1', name: 'Rajesh', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
  'user2': { id: 'user2', name: 'Priya', avatar: 'https://randomuser.me/api/portraits/women/44.jpg' },
  'user3': { id: 'user3', name: 'Amit', avatar: 'https://randomuser.me/api/portraits/men/62.jpg' },
  'user4': { id: 'user4', name: 'Neha', avatar: 'https://randomuser.me/api/portraits/women/68.jpg' },
  'user5': { id: 'user5', name: 'Vikram', avatar: 'https://randomuser.me/api/portraits/men/11.jpg' },
  'user6': { id: 'user6', name: 'Sonia', avatar: 'https://randomuser.me/api/portraits/women/22.jpg' },
};

// Sample groups
const SAMPLE_GROUPS = {
  'group1': { id: 'group1', name: 'Tech Enthusiasts', members: ['user1', 'user2', 'user3'] },
  'group2': { id: 'group2', name: 'Movie Buffs', members: ['user2', 'user4', 'user5'] },
  'group3': { id: 'group3', name: 'Cricket Debates', members: ['user1', 'user3', 'user5', 'user6'] },
};

// Interface for CallManager context
interface CallManagerContextData {
  triggerCall: (callConfig: CallConfig) => void;
  acceptCall: () => void;
  declineCall: () => void;
  dismissCall: () => void;
  activeCall: CallConfig | null;
}

// Call configuration interface
interface CallConfig {
  callType: string;
  callerIds: string[];
  groupId?: string;
  displayMode: string;
  duration?: number;
}

// Create context
const CallManagerContext = createContext<CallManagerContextData | undefined>(undefined);

// Hook to use call manager
export const useCallManager = () => {
  const context = useContext(CallManagerContext);
  if (!context) {
    throw new Error('useCallManager must be used within a CallManagerProvider');
  }
  return context;
};

// Call Manager Provider Component
export const CallManagerProvider: React.FC = ({ children }) => {
  const [activeCall, setActiveCall] = useState<CallConfig | null>(null);
  const [callVisible, setCallVisible] = useState(false);
  
  // Process active call data to get names, avatars, etc.
  const processedCallData = React.useMemo(() => {
    if (!activeCall) return null;
    
    const callerNames: string[] = [];
    const callerAvatars: string[] = [];
    let groupName = '';
    
    // Get group info if available
    if (activeCall.groupId && SAMPLE_GROUPS[activeCall.groupId]) {
      groupName = SAMPLE_GROUPS[activeCall.groupId].name;
    }
    
    // Get caller info
    activeCall.callerIds.forEach(id => {
      if (SAMPLE_CALLERS[id]) {
        callerNames.push(SAMPLE_CALLERS[id].name);
        callerAvatars.push(SAMPLE_CALLERS[id].avatar);
      }
    });
    
    return {
      ...activeCall,
      callerNames,
      callerAvatars,
      groupName
    };
  }, [activeCall]);
  
  // Trigger a call
  const triggerCall = (callConfig: CallConfig) => {
    // Set the active call config
    setActiveCall(callConfig);
    setCallVisible(true);
    
    // Automatically dismiss a missed call after some time
    if (callConfig.callType === CALL_TYPES.MISSED_CALL) {
      setTimeout(() => {
        setCallVisible(false);
        setTimeout(() => setActiveCall(null), 500); // Clear after animation
      }, callConfig.duration || 5000);
    }
  };
  
  // Accept a call
  const acceptCall = () => {
    setCallVisible(false);
    
    // Navigate to the UnifiedReelsStream when call is accepted
    setTimeout(() => {
      // Use the navigation ref to navigate
      navigate('UnifiedReelsStream');
      
      // Clear the active call after navigation
      setTimeout(() => setActiveCall(null), 500);
    }, 300);
  };
  
  // Decline a call
  const declineCall = () => {
    setCallVisible(false);
    // Clear the active call after animation
    setTimeout(() => setActiveCall(null), 500);
  };
  
  // Dismiss a notification
  const dismissCall = () => {
    setCallVisible(false);
    // Clear the active call after animation
    setTimeout(() => setActiveCall(null), 500);
  };
  
  return (
    <CallManagerContext.Provider
      value={{
        triggerCall,
        acceptCall,
        declineCall,
        dismissCall,
        activeCall
      }}
    >
      {children}
      
      {/* Render the call notification if active */}
      {processedCallData && (
        <InternalCallNotification
          visible={callVisible}
          callType={processedCallData.callType}
          callerNames={processedCallData.callerNames}
          groupName={processedCallData.groupName}
          callerAvatars={processedCallData.callerAvatars}
          displayMode={processedCallData.displayMode}
          onAccept={acceptCall}
          onDecline={declineCall}
          onDismiss={dismissCall}
          duration={processedCallData.duration}
        />
      )}
    </CallManagerContext.Provider>
  );
};

// Helper functions to trigger specific call types
export const triggerStandardGroupCall = (callerIds: string[], context: CallManagerContextData) => {
  context.triggerCall({
    callType: CALL_TYPES.STANDARD,
    callerIds,
    displayMode: DISPLAY_MODES.NOTIFICATION
  });
};

export const triggerDynamicGroupCall = (groupId: string, callerIds: string[], context: CallManagerContextData) => {
  context.triggerCall({
    callType: CALL_TYPES.DYNAMIC_GROUP,
    callerIds,
    groupId,
    displayMode: DISPLAY_MODES.NOTIFICATION
  });
};

export const triggerPersonalCall = (callerIds: string[], context: CallManagerContextData) => {
  context.triggerCall({
    callType: CALL_TYPES.PERSONAL_FRIENDS,
    callerIds,
    displayMode: DISPLAY_MODES.ACTIVE_CALL,
    duration: 60000 // 1 minute
  });
};

export const triggerUrgencyCall = (callerIds: string[], context: CallManagerContextData) => {
  context.triggerCall({
    callType: CALL_TYPES.URGENCY_FOMO,
    callerIds,
    displayMode: DISPLAY_MODES.ACTIVE_CALL,
    duration: 45000 // 45 seconds
  });
};

export const triggerLateNightCall = (callerIds: string[], context: CallManagerContextData) => {
  context.triggerCall({
    callType: CALL_TYPES.LATE_NIGHT,
    callerIds,
    displayMode: DISPLAY_MODES.NOTIFICATION,
    duration: 30000 // 30 seconds
  });
};

export const triggerWeekendCall = (callerIds: string[], context: CallManagerContextData) => {
  context.triggerCall({
    callType: CALL_TYPES.WEEKEND_HYPE,
    callerIds,
    displayMode: DISPLAY_MODES.NOTIFICATION,
    duration: 30000 // 30 seconds
  });
};

export const triggerMissedCall = (callerIds: string[], context: CallManagerContextData) => {
  context.triggerCall({
    callType: CALL_TYPES.MISSED_CALL,
    callerIds,
    displayMode: DISPLAY_MODES.NOTIFICATION,
    duration: 20000 // 20 seconds
  });
}; 