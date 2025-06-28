import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Animated,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../utils/theme';

const { width, height } = Dimensions.get('window');

interface Group {
  id: string;
  name: string;
  members: number;
  avatar: string;
  stakeAmount: number;
  score: number;
  isWinning: boolean;
}

const BattleScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [timeRemaining, setTimeRemaining] = useState(3600); // 1 hour in seconds
  const [isBattleActive, setIsBattleActive] = useState(true);
  const [groups, setGroups] = useState<Group[]>([
    {
      id: '1',
      name: 'Team Alpha',
      members: 150,
      avatar: '👑',
      stakeAmount: 2500,
      score: 0,
      isWinning: false,
    },
    {
      id: '2',
      name: 'Team Beta',
      members: 120,
      avatar: '⚡',
      stakeAmount: 1800,
      score: 0,
      isWinning: false,
    },
  ]);
  const [totalPot, setTotalPot] = useState(0);
  const scoreAnimation = useRef(new Animated.Value(0)).current;
  const timerAnimation = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Calculate total pot
    const pot = groups.reduce((sum, group) => sum + group.stakeAmount, 0);
    setTotalPot(pot);

    // Start timer
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsBattleActive(false);
          determineWinner();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Animate timer
    Animated.timing(timerAnimation, {
      toValue: 0,
      duration: 3600000, // 1 hour in milliseconds
      useNativeDriver: false,
    }).start();

    return () => clearInterval(timer);
  }, []);

  const determineWinner = () => {
    const updatedGroups = groups.map(group => ({
      ...group,
      isWinning: group.score > groups.find(g => g.id !== group.id)?.score!
    }));
    setGroups(updatedGroups);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <MaterialIcons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>
      
      <View style={styles.headerCenter}>
        <Text style={styles.headerTitle}>Live Battle</Text>
        <View style={styles.timerContainer}>
          <MaterialIcons name="timer" size={16} color="#FFD700" />
          <Text style={styles.timerText}>{formatTime(timeRemaining)}</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.infoButton}
        onPress={() => {/* Show battle rules/info */}}
      >
        <MaterialIcons name="info-outline" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderBattleField = () => (
    <View style={styles.battleField}>
      <LinearGradient
        colors={['#1a1a1a', '#2a2a2a']}
        style={styles.battleFieldGradient}
      >
        {/* VS Animation */}
        <View style={styles.vsContainer}>
          <Text style={styles.vsText}>VS</Text>
        </View>

        {/* Teams */}
        <View style={styles.teamsContainer}>
          {groups.map((group, index) => (
            <View key={group.id} style={styles.teamContainer}>
              <View style={[
                styles.teamCard,
                group.isWinning && styles.winningTeam
              ]}>
                <Text style={styles.teamAvatar}>{group.avatar}</Text>
                <Text style={styles.teamName}>{group.name}</Text>
                <View style={styles.teamStats}>
                  <View style={styles.statItem}>
                    <MaterialIcons name="people" size={16} color="#FFD700" />
                    <Text style={styles.statText}>{group.members}</Text>
                  </View>
                  <View style={styles.statItem}>
                    <MaterialIcons name="stars" size={16} color="#FFD700" />
                    <Text style={styles.statText}>{group.score}</Text>
                  </View>
                </View>
                <View style={styles.stakeContainer}>
                  <MaterialIcons name="attach-money" size={16} color="#4CAF50" />
                  <Text style={styles.stakeText}>{group.stakeAmount}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Battle Progress */}
        <View style={styles.battleProgressContainer}>
          <View style={styles.progressBar}>
            <Animated.View 
              style={[
                styles.progressFill,
                {
                  width: scoreAnimation.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
        </View>

        {/* Total Pot */}
        <View style={styles.potContainer}>
          <MaterialIcons name="casino" size={24} color="#FFD700" />
          <Text style={styles.potText}>Total Pot: ${totalPot}</Text>
        </View>
      </LinearGradient>
    </View>
  );

  const renderBattleActions = () => (
    <View style={styles.actionsContainer}>
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => {/* Join battle */}}
      >
        <LinearGradient
          colors={['#FF6B6B', '#FF8E53']}
          style={styles.actionButtonGradient}
        >
          <MaterialIcons name="add" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Join Battle</Text>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.actionButton}
        onPress={() => {/* View leaderboard */}}
      >
        <LinearGradient
          colors={['#4CAF50', '#2E7D32']}
          style={styles.actionButtonGradient}
        >
          <MaterialIcons name="leaderboard" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Leaderboard</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      {renderHeader()}
      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
      >
        {renderBattleField()}
        {renderBattleActions()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 0 : StatusBar.currentHeight,
    paddingBottom: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  timerText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  infoButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  battleField: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
  },
  battleFieldGradient: {
    padding: 20,
  },
  vsContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  vsText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFD700',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  teamsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  teamContainer: {
    width: '48%',
  },
  teamCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  winningTeam: {
    borderWidth: 2,
    borderColor: '#FFD700',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  teamAvatar: {
    fontSize: 48,
    marginBottom: 8,
  },
  teamName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  teamStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    color: '#fff',
    marginLeft: 4,
    fontSize: 14,
  },
  stakeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  stakeText: {
    color: '#4CAF50',
    marginLeft: 4,
    fontWeight: 'bold',
  },
  battleProgressContainer: {
    marginVertical: 20,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 4,
  },
  potContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    padding: 12,
    borderRadius: 12,
  },
  potText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  actionButton: {
    width: '48%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default BattleScreen; 