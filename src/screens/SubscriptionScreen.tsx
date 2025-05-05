import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Platform,
  Animated,
  ScrollView,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

const MONTHLY_PRICE = 7.99;
const YEARLY_PRICE = MONTHLY_PRICE * 12 * 0.75;

const SubscriptionScreen = () => {
  const navigation = useNavigation();
  const scrollX = useRef(new Animated.Value(0)).current;
  const [selectedPlan, setSelectedPlan] = useState('yearly');

  const plans = [
    {
      id: 'monthly',
      title: 'Premium Monthly',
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
      gradient: ['#6b73ff', '#000DFF'],
      buttonGradient: ['#4568DC', '#B06AB3'],
    },
    {
      id: 'yearly',
      title: 'Premium Annual',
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
      gradient: ['#FF3366', '#FF6B6B'],
      buttonGradient: ['#FF3366', '#FF8080'],
      popular: true,
    },
  ];

  const renderStickyHeader = () => (
    <Animated.View style={styles.stickyHeader}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <MaterialIcons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Upgrade Your Experience</Text>
      <View style={styles.headerRight} />
    </Animated.View>
  );

  const renderHeader = () => (
    <View style={styles.marketingHeader}>
      <Image 
        source={{ uri: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80' }} 
        style={styles.headerImage}
      />
      <LinearGradient
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.8)']}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerMainTitle}>Go Premium</Text>
          <Text style={styles.headerSubtitle}>
            Unlock all features and enhance your social experience
          </Text>
        </View>
      </LinearGradient>
    </View>
  );

  const renderPlanSelector = () => (
    <View style={styles.planSelectorContainer}>
      <Text style={styles.planSelectorTitle}>Choose Your Plan</Text>
      <View style={styles.planToggle}>
        <TouchableOpacity
          style={[
            styles.planOption,
            selectedPlan === 'monthly' && styles.selectedPlanOption,
          ]}
          onPress={() => setSelectedPlan('monthly')}
        >
          <Text
            style={[
              styles.planOptionText,
              selectedPlan === 'monthly' && styles.selectedPlanOptionText,
            ]}
          >
            Monthly
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.planOption,
            selectedPlan === 'yearly' && styles.selectedPlanOption,
          ]}
          onPress={() => setSelectedPlan('yearly')}
        >
          <Text
            style={[
              styles.planOptionText,
              selectedPlan === 'yearly' && styles.selectedPlanOptionText,
            ]}
          >
            Annual
          </Text>
          <View style={styles.saveBadge}>
            <Text style={styles.saveText}>Save 25%</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFeaturesList = () => {
    const plan = plans.find(p => p.id === selectedPlan);
    return (
      <View style={styles.featuresListContainer}>
        <Text style={styles.featuresTitle}>All Premium Features</Text>
        {plan?.features.map((feature, idx) => (
          <View key={idx} style={styles.featureRow}>
            <View style={styles.featureIconContainer}>
              <Icon name={feature.icon} size={22} color="#fff" />
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureSubtitle}>{feature.subtitle}</Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderPriceCard = () => {
    const plan = plans.find(p => p.id === selectedPlan);
    
    return (
      <View style={styles.priceCardContainer}>
        <LinearGradient
          colors={plan?.gradient || ['#6b73ff', '#000DFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.priceCard}
        >
          <View style={styles.priceCardContent}>
            <View style={styles.priceCardHeader}>
              <Text style={styles.priceCardTitle}>{plan?.title}</Text>
              {plan?.popular && (
                <View style={styles.popularBadge}>
                  <MaterialIcons name="star" size={12} color="#FFD700" />
                  <Text style={styles.popularText}>BEST VALUE</Text>
                </View>
              )}
            </View>
            
            <View style={styles.priceContainer}>
              <Text style={styles.currency}>$</Text>
              <Text style={styles.price}>{plan?.price.toFixed(2)}</Text>
              <View style={styles.priceDetails}>
                <Text style={styles.interval}>{plan?.interval}</Text>
                {plan?.billing && (
                  <Text style={styles.billingText}>{plan?.billing}</Text>
                )}
              </View>
            </View>
            
            <TouchableOpacity style={styles.ctaButton}>
              <LinearGradient
                colors={plan?.buttonGradient || ['#4568DC', '#B06AB3']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.ctaGradient}
              >
                <Text style={styles.ctaText}>
                  {selectedPlan === 'yearly' ? 'Get Premium Annual' : 'Get Premium Monthly'}
                </Text>
                <MaterialIcons name="arrow-forward" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
            
            <Text style={styles.cancelText}>
              Cancel anytime. Easy to manage in your account settings.
            </Text>
          </View>
        </LinearGradient>
      </View>
    );
  };

  const renderTestimonials = () => (
    <View style={styles.testimonialsContainer}>
      <Text style={styles.testimonialsTitle}>What Members Are Saying</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.testimonialsList}
      >
        {[
          { 
            name: "Alex M.", 
            text: "Premium was worth every penny. Found amazing connections within days!", 
            avatar: "https://randomuser.me/api/portraits/men/32.jpg"
          },
          { 
            name: "Sarah T.", 
            text: "The verified badge made all the difference. More meaningful conversations.", 
            avatar: "https://randomuser.me/api/portraits/women/44.jpg"
          },
          { 
            name: "David K.", 
            text: "Unlimited rewinds saved me so many times. No more accidental skips!", 
            avatar: "https://randomuser.me/api/portraits/men/86.jpg"
          }
        ].map((testimonial, index) => (
          <View key={index} style={styles.testimonialCard}>
            <Image source={{ uri: testimonial.avatar }} style={styles.testimonialAvatar} />
            <Text style={styles.testimonialText}>{testimonial.text}</Text>
            <Text style={styles.testimonialName}>{testimonial.name}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <StatusBar
        backgroundColor="transparent"
        barStyle="light-content"
        translucent
      />
      
      {renderStickyHeader()}
      
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {renderHeader()}
        {renderPlanSelector()}
        {renderPriceCard()}
        {renderFeaturesList()}
        {renderTestimonials()}
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </Text>
        </View>
      </ScrollView>
      
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  scrollContent: {
    flex: 1,
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 10 : 40,
    paddingHorizontal: 20,
    paddingBottom: 10,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  headerRight: {
    width: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  marketingHeader: {
    height: height * 0.4,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  headerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    justifyContent: 'flex-end',
    paddingBottom: 20,
  },
  headerContent: {
    paddingHorizontal: 24,
  },
  headerMainTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 22,
  },
  planSelectorContainer: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  planSelectorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  planToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 4,
  },
  planOption: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    position: 'relative',
  },
  selectedPlanOption: {
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  planOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  selectedPlanOptionText: {
    color: '#000',
  },
  saveBadge: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: '#FF3366',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  saveText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  priceCardContainer: {
    paddingHorizontal: 24,
    marginTop: 16,
    marginBottom: 24,
  },
  priceCard: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  priceCardContent: {
    padding: 24,
  },
  priceCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  priceCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  currency: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 6,
  },
  price: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  priceDetails: {
    marginLeft: 4,
    marginTop: 8,
  },
  interval: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
  },
  billingText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  ctaButton: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  ctaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  cancelText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  featuresListContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  featureSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 20,
  },
  testimonialsContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  testimonialsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  testimonialsList: {
    paddingBottom: 8,
    paddingRight: 24,
  },
  testimonialCard: {
    width: width * 0.7,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 16,
    marginRight: 16,
  },
  testimonialAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#fff',
  },
  testimonialText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
    marginBottom: 12,
  },
  testimonialName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 8,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
});

export default SubscriptionScreen;
