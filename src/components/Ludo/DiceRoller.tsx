import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface DiceRollerProps {
  diceValue: number;
  onRoll: () => void;
  disabled: boolean;
}

const DiceRoller: React.FC<DiceRollerProps> = ({ diceValue, onRoll, disabled }) => {
  const [isRolling, setIsRolling] = useState(false);
  const spinValue = new Animated.Value(0);
  const scaleValue = new Animated.Value(1);
  
  // Map dice value to icon name
  const getDiceIcon = (value: number) => {
    switch (value) {
      case 1: return 'dice-1';
      case 2: return 'dice-2';
      case 3: return 'dice-3';
      case 4: return 'dice-4';
      case 5: return 'dice-5';
      case 6: return 'dice-6';
      default: return 'dice-multiple';
    }
  };
  
  // Handle dice roll with animation
  const handleRoll = () => {
    if (disabled || isRolling) return;
    
    setIsRolling(true);
    
    // Reset animation values
    spinValue.setValue(0);
    scaleValue.setValue(1);
    
    // Animate dice roll
    Animated.parallel([
      Animated.timing(spinValue, {
        toValue: 6, // 6 full rotations
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(scaleValue, {
          toValue: 1.3,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(scaleValue, {
          toValue: 1,
          duration: 400,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setIsRolling(false);
      onRoll();
    });
  };
  
  // Create interpolated animations
  const spin = spinValue.interpolate({
    inputRange: [0, 6],
    outputRange: ['0deg', '2160deg'], // 6 * 360 degrees
  });
  
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.diceContainer,
          disabled && !isRolling && styles.disabledDice
        ]}
        onPress={handleRoll}
        disabled={disabled || isRolling}
        activeOpacity={0.8}
      >
        <Animated.View
          style={[
            styles.dice,
            {
              transform: [
                { rotate: isRolling ? spin : '0deg' },
                { scale: isRolling ? scaleValue : 1 }
              ]
            }
          ]}
        >
          {isRolling ? (
            <MaterialCommunityIcons 
              name="dice-multiple" 
              size={50} 
              color="#FFFFFF" 
            />
          ) : (
            <MaterialCommunityIcons 
              name={getDiceIcon(diceValue)} 
              size={50} 
              color="#FFFFFF" 
            />
          )}
        </Animated.View>
      </TouchableOpacity>
      
      <Text style={styles.instructions}>
        {disabled ? 'Make your move' : 'Tap dice to roll'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 20,
  },
  diceContainer: {
    backgroundColor: '#7B1FA2',
    padding: 15,
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    marginBottom: 10,
  },
  dice: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledDice: {
    backgroundColor: '#9C27B0',
    opacity: 0.7,
  },
  instructions: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 8,
    fontWeight: '500',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default DiceRoller; 