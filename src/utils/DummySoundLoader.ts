import { Platform } from 'react-native';

// This file is a temporary solution for handling missing sound files
// In a real implementation, you would have actual sound files in your assets folder

// Create a mapping for dummy sound resources
// In React Native, you need to use require for static resources
// But since we don't have the actual files yet, we'll create this mapping
// to prevent errors when the InternalCallNotification component tries to load sounds

// This is needed because native modules like react-native-sound require actual files
// and will crash if the files don't exist

const DUMMY_SOUNDS = {
  'standard_call.mp3': null,
  'urgent_call.mp3': null
};

/**
 * Utility function to safely get a sound file resource
 * Until actual sound files are added to the project, this will return a safe fallback
 * @param fileName The name of the sound file
 * @returns A require statement for the file or a fallback
 */
export const getSoundResource = (fileName: string) => {
  // In a real implementation, you would return something like:
  // return require(`../assets/sounds/${fileName}`);
  
  // For now, we'll just return a dummy value to prevent crashes
  // In a real implementation, you'll need to create these sound files
  // and place them in the assets/sounds directory
  console.warn(`Sound file "${fileName}" was requested but doesn't exist yet. Using fallback.`);
  
  // Return a safe fallback
  if (Platform.OS === 'android') {
    // On Android, return 0 as a valid resource ID that won't crash
    return 0;
  } else {
    // On iOS, an empty string won't crash but won't play anything
    return '';
  }
};

// Instructions for adding real sound files:
// 1. Create a directory at src/assets/sounds/
// 2. Add the following sound files:
//    - standard_call.mp3 (normal call ringtone)
//    - urgent_call.mp3 (urgent call ringtone)
// 3. Then update InternalCallNotification.tsx to use these files directly with require:
//    soundFile = require('../assets/sounds/standard_call.mp3');
// 4. Remove this dummy file and its imports from the project

export default DUMMY_SOUNDS; 