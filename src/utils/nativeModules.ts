import RNClipboard from '@react-native-clipboard/clipboard';
import { Platform } from 'react-native';
import ProgressBar from '@react-native-community/progress-bar-android';
import PushNotificationIOS from '@react-native-community/push-notification-ios';

// Export clipboard module with consistent API
export const Clipboard = {
  getString: async () => {
    return await RNClipboard.getString();
  },
  setString: (content: string) => {
    RNClipboard.setString(content);
  },
};

// Export progress bar for Android
export const ProgressBarAndroid = Platform.OS === 'android' ? ProgressBar : null;

// Export notifications for iOS
export const PushNotificationIOS_Module = Platform.OS === 'ios' ? PushNotificationIOS : null;

// Usage examples:
// 
// For Clipboard:
// import { Clipboard } from '../utils/nativeModules';
// Clipboard.setString('Text to copy');
// const clipboardContent = await Clipboard.getString();
// 
// For ProgressBarAndroid:
// import { ProgressBarAndroid } from '../utils/nativeModules';
// if (ProgressBarAndroid) {
//   return <ProgressBarAndroid styleAttr="Horizontal" indeterminate={false} progress={0.5} />;
// }
// 
// For iOS Notifications:
// import { PushNotificationIOS_Module } from '../utils/nativeModules';
// if (PushNotificationIOS_Module) {
//   PushNotificationIOS_Module.presentLocalNotification({
//     alertTitle: 'Notification Title',
//     alertBody: 'Notification Body',
//   });
// } 