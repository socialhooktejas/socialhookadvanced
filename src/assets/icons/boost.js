import React from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { View, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const BoostIcon = ({ size = 24, color = "#FFFFFF" }) => {
  return (
    <View style={styles.iconContainer}>
      <LinearGradient
        colors={['#1E3A8A', '#3B82F6']}
        style={[styles.gradient, { width: size + 6, height: size + 6 }]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
      >
        <MaterialIcons name="rocket" size={size} color={color} />
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default BoostIcon; 