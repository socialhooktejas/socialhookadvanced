import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useCallManager, 
  triggerStandardGroupCall,
  triggerDynamicGroupCall,
  triggerPersonalCall,
  triggerUrgencyCall,
  triggerLateNightCall,
  triggerWeekendCall,
  triggerMissedCall
} from '../services/CallManager';

const CallDemoScreen = () => {
  const navigation = useNavigation();
  const callManager = useCallManager();
  
  // Demo scenarios
  const demoScenarios = [
    {
      title: '1. Standard Group Call',
      description: 'Friends are live on a call! Tap to join your friends now.',
      action: () => triggerStandardGroupCall(['user1', 'user2', 'user3'], callManager),
      icon: 'call',
      color: '#2196F3'
    },
    {
      title: '2. Dynamic Group Live (Squad Call)',
      description: 'A dynamic group is buzzing! Friends started a live chat.',
      action: () => triggerDynamicGroupCall('group1', ['user1', 'user2'], callManager),
      icon: 'groups',
      color: '#4CAF50'
    },
    {
      title: '3. Personal Friends Call ("Summoning")',
      description: 'Your inner circle is calling... friends are waiting for you!',
      action: () => triggerPersonalCall(['user3', 'user4', 'user5'], callManager),
      icon: 'people',
      color: '#9C27B0'
    },
    {
      title: '4. Urgency / FOMO Style',
      description: 'Everyone\'s talking without you! Live now. Click to crash the party!',
      action: () => triggerUrgencyCall(['user1', 'user5', 'user6'], callManager),
      icon: 'notification-important',
      color: '#F44336'
    },
    {
      title: '5. Late Night Chill / Vibe Call',
      description: 'Midnight talks are the best, friends are vibing live.',
      action: () => triggerLateNightCall(['user2', 'user4'], callManager),
      icon: 'nightlight-round',
      color: '#303F9F'
    },
    {
      title: '6. Weekend Hype Call',
      description: 'Weekend squad is lit! Friends started a call. You in?',
      action: () => triggerWeekendCall(['user1', 'user3', 'user6'], callManager),
      icon: 'celebration',
      color: '#FF9800'
    },
    {
      title: '7. Missed Call Follow-up',
      description: 'You missed a call from friends! They\'re waiting. Catch up fast!',
      action: () => triggerMissedCall(['user5'], callManager),
      icon: 'call-missed',
      color: '#607D8B'
    }
  ];
  
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Call Demo</Text>
        <View style={styles.rightHeaderSpace} />
      </View>
      
      {/* Main content */}
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        <Text style={styles.introText}>
          Test different call notification styles. Tap any button below to trigger a specific type of call notification.
        </Text>
        
        {/* Demo buttons */}
        {demoScenarios.map((scenario, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.demoButton, { backgroundColor: scenario.color }]}
            onPress={scenario.action}
            activeOpacity={0.8}
          >
            <View style={styles.demoButtonContent}>
              <MaterialIcons name={scenario.icon} size={24} color="#FFF" />
              <View style={styles.demoButtonTextContainer}>
                <Text style={styles.demoButtonTitle}>{scenario.title}</Text>
                <Text style={styles.demoButtonDescription}>{scenario.description}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
        
        <View style={styles.footerSpace} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
    backgroundColor: '#1A1A1A',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -8,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  rightHeaderSpace: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  introText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
    textAlign: 'center',
  },
  demoButton: {
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
    overflow: 'hidden',
  },
  demoButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  demoButtonTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  demoButtonTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  demoButtonDescription: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    lineHeight: 18,
  },
  footerSpace: {
    height: 40,
  },
});

export default CallDemoScreen; 