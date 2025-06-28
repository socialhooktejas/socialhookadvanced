import React from 'react';
import { View, StyleSheet } from 'react-native';
import NativeAdView, {
  CallToActionView,
  HeadlineView,
  IconView,
  TaglineView,
  AdvertiserView,
} from 'react-native-admob-native-ads';
import { useAdMob } from '../services/AdMobProvider';

interface NativeAdComponentProps {
  containerStyle?: object;
}

const NativeAdComponent: React.FC<NativeAdComponentProps> = ({ containerStyle }) => {
  const { adUnitId, adsReady } = useAdMob();

  if (!adsReady || !adUnitId) {
    return null;
  }

  return (
    <View style={[styles.container, containerStyle]}>
      <NativeAdView
        adUnitID={adUnitId}
        onAdFailedToLoad={(error) => console.warn('Ad failed to load:', error)}
        onAdLoaded={() => console.log('Ad loaded successfully')}
        style={styles.adView}
        enableSwipeGestureOptions={{
          tapsAllowed: true,
          swipeGestureDirection: 'right',
        }}
      >
        <View style={styles.adContainer}>
          <View style={styles.adHeader}>
            <IconView style={styles.icon} />
            <View style={styles.headerTextContainer}>
              <HeadlineView style={styles.headline} />
              <AdvertiserView style={styles.advertiser} />
            </View>
          </View>
          
          <TaglineView style={styles.tagline} />
          
          <CallToActionView
            style={styles.callToAction}
            textStyle={styles.callToActionText}
            buttonAndroidStyle={styles.callToActionButton}
            allowFontScaling={false}
          />
        </View>
      </NativeAdView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginVertical: 10,
  },
  adView: {
    width: '100%',
    height: 'auto',
  },
  adContainer: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  adHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 8,
  },
  headerTextContainer: {
    flex: 1,
  },
  headline: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 2,
  },
  advertiser: {
    fontSize: 12,
    color: '#666',
  },
  tagline: {
    fontSize: 14,
    color: '#444',
    marginVertical: 8,
  },
  callToAction: {
    marginTop: 8,
    height: 40,
  },
  callToActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  callToActionButton: {
    backgroundColor: '#4A90E2',
    borderRadius: 8,
  }
});

export default NativeAdComponent; 