import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Platform,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

const MONTHLY_PRICE = 1.5;
const YEARLY_PRICE = MONTHLY_PRICE * 12 * 0.75;

const SubscriptionScreen = () => {
  const navigation = useNavigation();
  const scrollX = React.useRef(new Animated.Value(0)).current;

  const plans = [
    {
      id: 'monthly',
      title: 'Pro Monthly',
      price: MONTHLY_PRICE,
      interval: '/mo',
      features: [
        {
          icon: 'trending-up',
          title: 'Boost Your Earnings',
          subtitle: 'Up to 70% higher CPM rates',
        },
        {
          icon: 'cash-multiple',
          title: 'Keep More Revenue',
          subtitle: 'Only 15% platform fee',
        },
        {
          icon: 'crown',
          title: 'Premium Features',
          subtitle: 'Early access to new features',
        },
        {
          icon: 'chart-areaspline-variant',
          title: 'Advanced Analytics',
          subtitle: 'Deep content insights',
        },
        {
          icon: 'shield-star',
          title: 'Ad-Free Experience',
          subtitle: 'Pure content creation',
        },
      ],
      gradient: ['#2B2F4B', '#1E2235'],
      buttonGradient: ['#4568DC', '#3B4781'],
    },
    {
      id: 'yearly',
      title: 'Pro Annual',
      price: YEARLY_PRICE / 12,
      interval: '/mo',
      billing: 'Annual billing saves 25%',
      features: [
        {
          icon: 'trending-up',
          title: 'Maximum Earnings',
          subtitle: 'Up to 70% higher CPM rates',
        },
        {
          icon: 'cash-multiple',
          title: 'Keep More Revenue',
          subtitle: 'Only 15% platform fee',
        },
        {
          icon: 'crown',
          title: 'Premium Features',
          subtitle: 'Priority access to all features',
        },
        {
          icon: 'chart-areaspline-variant',
          title: 'Advanced Analytics',
          subtitle: 'AI-powered insights',
        },
        {
          icon: 'shield-star',
          title: 'Ad-Free Experience',
          subtitle: 'Pure content creation',
        },
      ],
      gradient: ['#2C3E4C', '#1E2A32'],
      buttonGradient: ['#3CA55C', '#2C7744'],
      popular: true,
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="transparent"
        barStyle="light-content"
        translucent
      />
      <LinearGradient
        colors={['#000', '#1a1a1a']}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Upgrade to Pro</Text>
        </View>

        <Animated.ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
          style={styles.plansContainer}
          contentContainerStyle={styles.plansContent}
        >
          {plans.map((plan, _index) => (
            <View key={plan.id} style={[styles.planCard, { width: width - 48 }]}>
              <LinearGradient
                colors={plan.gradient}
                style={styles.cardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {plan.popular && (
                  <View style={styles.popularBadge}>
                    <Icon name="star" size={14} color="#FFD700" style={styles.popularIcon} />
                    <Text style={styles.popularText}>BEST VALUE</Text>
                  </View>
                )}

                <Text style={styles.planTitle}>{plan.title}</Text>
                <View style={styles.priceContainer}>
                  <Text style={styles.currency}>$</Text>
                  <Text style={styles.price}>{plan.price.toFixed(2)}</Text>
                  <Text style={styles.interval}>{plan.interval}</Text>
                </View>
                {plan.billing && (
                  <Text style={styles.billingText}>{plan.billing}</Text>
                )}

                <View style={styles.featuresContainer}>
                  {plan.features.map((feature, _idx) => (
                    <View key={_idx} style={styles.featureRow}>
                      <View style={styles.featureIcon}>
                        <Icon name={feature.icon} size={20} color="#fff" />
                      </View>
                      <View style={styles.featureTextContainer}>
                        <Text style={styles.featureTitle}>{feature.title}</Text>
                        <Text style={styles.featureSubtitle}>{feature.subtitle}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                <LinearGradient
                  colors={plan.buttonGradient}
                  style={styles.subscribeButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <TouchableOpacity style={styles.buttonContent}>
                    <Text style={styles.subscribeText}>
                      {plan.popular ? 'Get Best Value' : 'Start Pro Monthly'}
                    </Text>
                    <Icon name="arrow-right" size={20} color="#fff" />
                  </TouchableOpacity>
                </LinearGradient>

                <Text style={styles.termsText}>
                  {plan.popular ? 'Save 25% • Cancel anytime' : 'No commitment • Cancel anytime'}
                </Text>
              </LinearGradient>
            </View>
          ))}
        </Animated.ScrollView>

        <View style={styles.pagination}>
          {plans.map((_plan, _index) => {
            const inputRange = [
              (_index - 1) * (width - 48),
              _index * (width - 48),
              (_index + 1) * (width - 48),
            ];
            const scale = scrollX.interpolate({
              inputRange,
              outputRange: [0.8, 1.4, 0.8],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.4, 1, 0.4],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={_index}
                style={[
                  styles.dot,
                  { transform: [{ scale }], opacity },
                ]}
              />
            );
          })}
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  plansContainer: {
    flex: 1,
  },
  plansContent: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingBottom: 32,
    gap: 24,
  },
  planCard: {
    borderRadius: 20,
    overflow: 'hidden',
    height: 580,
    marginHorizontal: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.44,
        shadowRadius: 10.32,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  cardGradient: {
    padding: 28,
    height: '100%',
  },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    right: 24,
    top: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  popularIcon: {
    marginRight: 6,
  },
  popularText: {
    color: '#FFD700',
    fontWeight: '600',
    fontSize: 12,
    letterSpacing: 1,
  },
  planTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  currency: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    marginRight: 2,
    opacity: 0.9,
  },
  price: {
    fontSize: 42,
    fontWeight: '700',
    color: '#fff',
  },
  interval: {
    fontSize: 18,
    color: '#fff',
    marginLeft: 2,
    marginBottom: 8,
    opacity: 0.9,
  },
  billingText: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.7,
    marginTop: 4,
  },
  featuresContainer: {
    marginTop: 28,
    marginBottom: 32,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  featureSubtitle: {
    fontSize: 13,
    color: '#fff',
    opacity: 0.7,
  },
  subscribeButton: {
    borderRadius: 14,
    marginBottom: 16,
    marginTop: 'auto',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  subscribeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  termsText: {
    fontSize: 13,
    color: '#fff',
    textAlign: 'center',
    opacity: 0.7,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    marginHorizontal: 4,
  },
});

export default SubscriptionScreen;
