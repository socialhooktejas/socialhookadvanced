import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Platform } from 'react-native';
// We're importing the package but not using the component directly
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import NativeAdView from 'react-native-admob-native-ads';

// Test Ad Unit IDs - Replace with your actual IDs in production
const TEST_NATIVE_AD_ID = Platform.select({
  ios: 'ca-app-pub-3940256099942544/3986624511',
  android: 'ca-app-pub-3940256099942544/2247696110',
});

// Context for AdMob
interface AdMobContextType {
  adsReady: boolean;
  adUnitId: string | undefined;
}

const AdMobContext = createContext<AdMobContextType>({
  adsReady: false,
  adUnitId: undefined
});

export const useAdMob = () => useContext(AdMobContext);

interface AdMobProviderProps {
  children: ReactNode;
}

export const AdMobProvider: React.FC<AdMobProviderProps> = ({ children }) => {
  const [adsReady, setAdsReady] = useState(false);

  useEffect(() => {
    // Initialize AdMob with error handling
    try {
      // Register the ad unit ID
      if (TEST_NATIVE_AD_ID) {
        // Simple initialization check - no actual loading yet
        console.log('AdMob: Initializing with ID', TEST_NATIVE_AD_ID);
        setAdsReady(true);
      }
    } catch (error: unknown) {
      console.warn('AdMob: Error initializing ads', error);
      // Continue without ads if there's an error
    }
  }, []);

  return (
    <AdMobContext.Provider value={{ adsReady, adUnitId: TEST_NATIVE_AD_ID }}>
      {children}
    </AdMobContext.Provider>
  );
};

export default AdMobProvider; 