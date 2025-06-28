import React from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { View, StyleSheet } from 'react-native';

const FilterIcon = ({ size = 24, color = "#FFFFFF" }) => {
  return (
    <View style={styles.iconContainer}>
      <MaterialIcons name="tune" size={size} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default FilterIcon; 