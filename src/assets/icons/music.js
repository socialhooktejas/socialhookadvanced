import React from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const MusicIcon = ({ size = 24, color = "#FFFFFF" }) => {
  return <MaterialIcons name="music-note" size={size} color={color} />;
};

export default MusicIcon; 