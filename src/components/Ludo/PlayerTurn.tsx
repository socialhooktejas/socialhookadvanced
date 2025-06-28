import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';

// Player types
type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

interface Player {
  id: number;
  name: string;
  color: PlayerColor;
  tokens: {
    id: number;
    position: number;
    isHome: boolean;
    isSafe: boolean;
  }[];
}

interface PlayerTurnProps {
  currentPlayer: Player;
}

const PlayerTurn: React.FC<PlayerTurnProps> = ({ currentPlayer }) => {
  // Create animated value for pulsing effect
  const pulseAnim = React.useRef(new Animated.Value(1)).current;
  
  // Start pulsing animation on mount and when player changes
  React.useEffect(() => {
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    
    pulseAnimation.start();
    
    return () => pulseAnimation.stop();
  }, [currentPlayer.id, pulseAnim]);
  
  // Get color for player
  const getPlayerColor = (color: PlayerColor) => {
    switch (color) {
      case 'red': return '#F44336';
      case 'green': return '#4CAF50';
      case 'yellow': return '#FFC107';
      case 'blue': return '#2196F3';
      default: return '#F44336';
    }
  };
  
  // Get icon for player
  const getPlayerIcon = (color: PlayerColor) => {
    switch (color) {
      case 'red': return 'chess-pawn';
      case 'green': return 'chess-knight';
      case 'yellow': return 'chess-bishop';
      case 'blue': return 'chess-rook';
      default: return 'chess-pawn';
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View 
        style={[
          styles.playerIndicator,
          { 
            backgroundColor: getPlayerColor(currentPlayer.color),
            transform: [{ scale: pulseAnim }]
          }
        ]}
      >
        <FontAwesome5 
          name={getPlayerIcon(currentPlayer.color)} 
          size={24} 
          color="#FFFFFF" 
          style={styles.playerIcon}
        />
        <Text style={styles.playerText}>{currentPlayer.name}'s Turn</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 10,
    width: '100%',
  },
  playerIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    minWidth: 200,
  },
  playerIcon: {
    marginRight: 10,
  },
  playerText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default PlayerTurn; 