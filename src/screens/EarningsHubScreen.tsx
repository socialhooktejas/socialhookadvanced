import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Dimensions,
  FlatList,
  Modal,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../utils/theme';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import Svg from 'react-native-svg';

// Import icons
const backIcon = require('../assets/icons/back.png');
const coinIcon = require('../assets/icons/coin.png');
// Using constants for icon names instead of image imports
const CONTENT_ICON = "videocam";
const COMMUNITY_ICON = "people";
const SHARING_ICON = "share";
const WINNING_ICON = "emoji-events";

// Screen dimensions
const { width, height } = Dimensions.get('window');

// Mock user data
const USER_DATA = {
  name: 'John Doe',
  username: '@johndoe',
  profilePic: 'https://randomuser.me/api/portraits/men/32.jpg',
  coins: 34250,
  usdBalance: 34.25, // 1000 coins = $1 USD
  totalEarned: 125.75,
  pendingPayout: 34.25,
  stats: {
    views: 1245000,
    likes: 87300,
    comments: 4210,
    shares: 6800,
  },
  recentTransactions: [
    { id: '1', type: 'earning', amount: 2500, source: 'Video views', date: '2023-10-15' },
    { id: '2', type: 'earning', amount: 5000, source: 'Challenge completion', date: '2023-10-12' },
    { id: '3', type: 'withdraw', amount: 10000, source: 'PayPal', date: '2023-10-01' },
    { id: '4', type: 'earning', amount: 1800, source: 'Post engagement', date: '2023-09-28' },
  ],
};

// Add earnings analytics data
const PERFORMANCE_DATA = {
  lastMonth: {
    earnings: [5.25, 7.50, 3.80, 9.20, 6.75, 8.15, 12.30, 7.85, 10.50, 8.90, 11.45, 13.75, 9.30, 14.20],
    dates: ['Oct 1', 'Oct 3', 'Oct 5', 'Oct 7', 'Oct 9', 'Oct 11', 'Oct 13', 'Oct 15', 'Oct 17', 'Oct 19', 'Oct 21', 'Oct 23', 'Oct 25', 'Oct 27'],
  },
  contentTypes: [
    { type: 'Videos', percentage: 65, color: '#4A00E0' },
    { type: 'Posts', percentage: 20, color: '#FF5722' },
    { type: 'Comments', percentage: 10, color: '#4CAF50' },
    { type: 'Referrals', percentage: 5, color: '#FFC107' },
  ],
  earningOpportunities: [
    { id: '1', title: 'Create 3 short videos', reward: 500, progress: 1, total: 3, icon: 'video-camera' },
    { id: '2', title: 'Get 10K views on content', reward: 1000, progress: 7500, total: 10000, icon: 'eye' },
    { id: '3', title: 'Invite 5 friends', reward: 750, progress: 2, total: 5, icon: 'user-plus' },
    { id: '4', title: 'Post 7 days in a row', reward: 1200, progress: 4, total: 7, icon: 'calendar-check-o' },
  ]
};

// Add transaction history data
const TRANSACTION_HISTORY = [
  { id: '1', type: 'earning', amount: 2500, source: 'Video views', date: '2023-10-15', status: 'completed' },
  { id: '2', type: 'earning', amount: 5000, source: 'Challenge completion', date: '2023-10-12', status: 'completed' },
  { id: '3', type: 'withdraw', amount: 10000, source: 'PayPal', date: '2023-10-01', status: 'completed' },
  { id: '4', type: 'earning', amount: 1800, source: 'Post engagement', date: '2023-09-28', status: 'completed' },
  { id: '5', type: 'withdraw', amount: 7500, source: 'Bank Transfer', date: '2023-09-15', status: 'completed' },
  { id: '6', type: 'earning', amount: 3200, source: 'Referral bonus', date: '2023-09-10', status: 'completed' },
];

// Add monetization tips data
const MONETIZATION_TIPS = [
  {
    id: '1',
    title: 'Post Consistently',
    description: 'Content creators who post 3-5 times per week earn up to 2.8x more than those who post less frequently.',
    icon: 'calendar',
  },
  {
    id: '2',
    title: 'Engage With Your Audience',
    description: 'Responding to comments within 24 hours can increase your engagement rate by up to 50%.',
    icon: 'comments',
  },
  {
    id: '3',
    title: 'Create Trending Content',
    description: 'Content aligned with current trends receives up to 3x more views and interactions.',
    icon: 'line-chart',
  },
  {
    id: '4',
    title: 'Cross-Promote',
    description: 'Creators who cross-promote their content on other platforms see 70% higher earnings.',
    icon: 'share-alt',
  },
];

// Add quick actions data
const QUICK_ACTIONS = [
  { id: '1', title: 'Withdraw', icon: 'money', color: '#4CAF50', screen: 'WithdrawScreen' },
  { id: '2', title: 'Analytics', icon: 'bar-chart', color: '#2196F3', screen: 'AnalyticsScreen' },
  { id: '3', title: 'Referrals', icon: 'users', color: '#FF9800', screen: 'ReferralScreen' },
  { id: '4', title: 'Settings', icon: 'cog', color: '#9C27B0', screen: 'EarningsSettingsScreen' },
];

// Add user points data
const USER_POINTS = {
  content: 2450,
  community: 1820,
  sharing: 3560,
  winning: 980
};

// Add country CPM multiplier data after USER_POINTS
const COUNTRY_CPM_DATA = {
  US: { multiplier: 1.5, name: 'United States' },
  UK: { multiplier: 1.3, name: 'United Kingdom' },
  CA: { multiplier: 1.2, name: 'Canada' },
  AU: { multiplier: 1.2, name: 'Australia' },
  DE: { multiplier: 1.1, name: 'Germany' },
  FR: { multiplier: 1.0, name: 'France' },
  JP: { multiplier: 1.4, name: 'Japan' },
  BR: { multiplier: 0.7, name: 'Brazil' },
  IN: { multiplier: 0.5, name: 'India' },
  NG: { multiplier: 0.6, name: 'Nigeria' },
  OTHER: { multiplier: 0.8, name: 'Other Countries' }
};

// Add engagement rate multiplier data
const ENGAGEMENT_MULTIPLIERS = {
  comments: 1.2,
  shares: 1.5,
  saves: 1.3,
  followsFromContent: 2.0
};

// Add premium ad tiers data
const PREMIUM_AD_TIERS = {
  basic: { name: 'Basic', multiplier: 1.0, unlocked: true },
  silver: { name: 'Silver', multiplier: 1.5, unlocked: false },
  gold: { name: 'Gold', multiplier: 2.0, unlocked: false }, 
  platinum: { name: 'Platinum', multiplier: 3.0, unlocked: false }
};

// Add virality models data after PREMIUM_AD_TIERS
const VIRALITY_MODELS = {
  conservative: { 
    name: 'Conservative', 
    description: 'Slow, steady growth', 
    initialMultiplier: 1.0,
    monthlyGrowthRate: 0.05 
  },
  moderate: { 
    name: 'Moderate', 
    description: 'Balanced growth trajectory', 
    initialMultiplier: 1.2,
    monthlyGrowthRate: 0.10 
  },
  viral: { 
    name: 'Viral', 
    description: 'Exponential, rapid growth', 
    initialMultiplier: 1.5,
    monthlyGrowthRate: 0.25 
  },
  superViral: { 
    name: 'Super Viral', 
    description: 'Explosive growth pattern', 
    initialMultiplier: 2.0,
    monthlyGrowthRate: 0.40 
  }
};

// Add projection timeframes data
const PROJECTION_TIMEFRAMES = [
  { value: 3, label: '3 Months' },
  { value: 6, label: '6 Months' },
  { value: 12, label: '1 Year' },
  { value: 24, label: '2 Years' }
];

// Add additional constants for advanced filters
const CONTENT_TYPES = [
  { id: 'video', name: 'Video', multiplier: 1.2 },
  { id: 'image', name: 'Image', multiplier: 1.0 },
  { id: 'text', name: 'Text', multiplier: 0.8 },
  { id: 'live', name: 'Live', multiplier: 1.5 }
];

const AUDIENCE_DEMOGRAPHICS = [
  { id: 'gen_z', name: 'Gen Z', multiplier: 1.3 },
  { id: 'millennials', name: 'Millennials', multiplier: 1.2 },
  { id: 'gen_x', name: 'Gen X', multiplier: 1.0 },
  { id: 'boomers', name: 'Boomers', multiplier: 0.9 }
];

const ADVERTISER_CATEGORIES = [
  { id: 'tech', name: 'Technology', multiplier: 1.4 },
  { id: 'fashion', name: 'Fashion', multiplier: 1.3 },
  { id: 'finance', name: 'Finance', multiplier: 1.5 },
  { id: 'food', name: 'Food', multiplier: 1.1 },
  { id: 'gaming', name: 'Gaming', multiplier: 1.2 },
  { id: 'health', name: 'Health', multiplier: 1.1 }
];

const SEASONALITY_FACTORS = [
  { id: 'q1', name: 'Q1 (Jan-Mar)', multiplier: 0.9 },
  { id: 'q2', name: 'Q2 (Apr-Jun)', multiplier: 1.0 },
  { id: 'q3', name: 'Q3 (Jul-Sep)', multiplier: 1.1 },
  { id: 'q4', name: 'Q4 (Oct-Dec)', multiplier: 1.3 }
];

const EarningsHubScreen = () => {
  const navigation = useNavigation();
  const scrollViewRef = useRef(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedCategory, setSelectedCategory] = useState('user');
  const [calculatorVisible, setCalculatorVisible] = useState(true);
  const [calculatorValues, setCalculatorValues] = useState({
    views: '10000',
    engagementRate: '5',
    contentFrequency: '3',
  });
  const [calculatorMode, setCalculatorMode] = useState('standard'); // standard, advanced, compound
  const [userType, setUserType] = useState('free'); // free, pro
  const [cpmRate, setCpmRate] = useState('0.7'); // default cpm rate for free users
  const [timeframe, setTimeframe] = useState('monthly'); // weekly, monthly, yearly
  const calculatorRef = useRef(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedEarningType, setSelectedEarningType] = useState(null);
  
  // Update the component state to include new properties after userType declaration
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [advancedOptionsVisible, setAdvancedOptionsVisible] = useState(false);
  const [compoundOptionsVisible, setCompoundOptionsVisible] = useState(false);
  const [referralCount, setReferralCount] = useState('5');
  const [referralConversion, setReferralConversion] = useState('20');
  const [engagementDistribution, setEngagementDistribution] = useState({
    comments: '40',
    shares: '25',
    saves: '25',
    followsFromContent: '10'
  });
  const [selectedAdTier, setSelectedAdTier] = useState('basic');
  const [visualizationType, setVisualizationType] = useState('bar');
  
  // Update the calculatePotentialEarnings method to include virality projections
  const [selectedViralityModel, setSelectedViralityModel] = useState('conservative');
  const [projectionTimeframe, setProjectionTimeframe] = useState(6); // months
  const [timeSimulationActive, setTimeSimulationActive] = useState(false);
  const [timeSimulationVisible, setTimeSimulationVisible] = useState(false);
  const [viralityFactor, setViralityFactor] = useState('1.0');
  const [contentConsistencyFactor, setContentConsistencyFactor] = useState('80');
  
  // Add states for new filters
  const [selectedContentType, setSelectedContentType] = useState('video');
  const [selectedAudienceDemographic, setSelectedAudienceDemographic] = useState('millennials');
  const [selectedAdvertiserCategory, setSelectedAdvertiserCategory] = useState('tech');
  const [selectedSeasonality, setSelectedSeasonality] = useState('q4');
  const [extraFiltersVisible, setExtraFiltersVisible] = useState(false);
  const [compoundExtraFiltersVisible, setCompoundExtraFiltersVisible] = useState(false);
  const [brandDealPercentage, setBrandDealPercentage] = useState('10');
  const [seasonalBoostFactor, setSeasonalBoostFactor] = useState('1.2');
  const [platformAlgorithmBoost, setPlatformAlgorithmBoost] = useState('5');
  
  // Define earning options
  const earningOptions = {
    user: [
      {
        title: 'Read Blogs & Articles',
        description: 'Get rewarded for staying informed',
        icon: 'menu-book',
        color: ['#4CAF50', '#3C8C40'],
        pointsPerAction: 2,
        actionName: 'per article',
        isUnlocked: true,
      },
      {
        title: 'Competition Rewards',
        description: 'Win big in group challenges',
        icon: 'emoji-events',
        color: ['#4CAF50', '#3C8C40'],
        pointsPerAction: 70,
        actionName: 'per win',
        isUnlocked: true,
      },
      {
        title: 'Refer Friends',
        description: 'Grow your network, earn coins',
        icon: 'group-add',
        color: ['#4CAF50', '#3C8C40'],
        pointsPerAction: 100,
        actionName: 'per friend',
        isUnlocked: true,
      },
      {
        title: 'Daily Check-in',
        description: 'Stay active, get rewarded',
        icon: 'fact-check',
        color: ['#4CAF50', '#3C8C40'],
        pointsPerAction: 5,
        actionName: 'daily',
        isUnlocked: true,
      },
      {
        title: 'Quiz Victories',
        description: 'Show off your knowledge',
        icon: 'quiz',
        color: ['#4CAF50', '#3C8C40'],
        pointsPerAction: 25,
        actionName: 'per quiz',
        isUnlocked: true,
      },
      {
        title: 'Watch Video Ads',
        description: 'Quick rewards for your time',
        icon: 'ondemand-video',
        color: ['#4CAF50', '#3C8C40'],
        pointsPerAction: 1,
        actionName: 'per ad',
        isUnlocked: true,
      },
    ],
    creator: [
      {
        title: 'Content Engagement',
        description: 'More likes = more earnings',
        icon: 'thumb-up',
        color: ['#2196F3', '#1976D2'],
        pointsPerAction: 0.5,
        actionName: 'per like',
        isUnlocked: true,
      },
      {
        title: 'Top 10 Content',
        description: 'Create viral posts for bonuses',
        icon: 'stars',
        color: ['#2196F3', '#1976D2'],
        pointsPerAction: 200,
        actionName: 'per feature',
        isUnlocked: true,
      },
      {
        title: 'Blog Writing',
        description: 'Earn from your articles',
        icon: 'edit-note',
        color: ['#2196F3', '#1976D2'],
        pointsPerAction: 1,
        actionName: 'per read',
        isUnlocked: true,
      },
      {
        title: 'Short Video Creator',
        description: 'Create engaging short videos',
        icon: 'videocam',
        color: ['#2196F3', '#1976D2'],
        pointsPerAction: 2.5,
        actionName: 'per view',
        isUnlocked: true,
      },
      {
        title: 'Exclusive Livestreams',
        description: 'Host interactive live content',
        icon: 'live-tv',
        color: ['#2196F3', '#1976D2'],
        pointsPerAction: 15,
        actionName: 'per minute',
        isUnlocked: true,
      },
      {
        title: 'Premium Content',
        description: 'Exclusive content for subscribers',
        icon: 'workspace-premium',
        color: ['#2196F3', '#1976D2'],
        pointsPerAction: 75,
        actionName: 'per month',
        isUnlocked: false,
      },
    ],
    webmaster: [
      {
        title: 'Traffic Rewards',
        description: 'Boost platform visitors',
        icon: 'trending-up',
        color: ['#9C27B0', '#7B1FA2'],
        pointsPerAction: 0.1,
        actionName: 'per visit',
        isUnlocked: true,
      },
      {
        title: 'Ad Revenue Share',
        description: 'Earn from your landing pages',
        icon: 'attach-money',
        color: ['#9C27B0', '#7B1FA2'],
        pointsPerAction: 60,
        actionName: '% of revenue',
        isUnlocked: true,
      },
      {
        title: 'Content Distribution',
        description: 'Spread platform content',
        icon: 'share',
        color: ['#9C27B0', '#7B1FA2'],
        pointsPerAction: 5,
        actionName: 'per share',
        isUnlocked: true,
      },
      {
        title: 'Partner Program',
        description: 'Promote platform on your site',
        icon: 'handshake',
        color: ['#9C27B0', '#7B1FA2'],
        pointsPerAction: 250,
        actionName: 'monthly',
        isUnlocked: true,
      },
      {
        title: 'API Integration',
        description: 'Build on our platform',
        icon: 'code',
        color: ['#9C27B0', '#7B1FA2'],
        pointsPerAction: 8,
        actionName: 'per user',
        isUnlocked: true,
      },
      {
        title: 'SEO Performance',
        description: 'Rank higher, earn more',
        icon: 'analytics',
        color: ['#9C27B0', '#7B1FA2'],
        pointsPerAction: 100,
        actionName: 'monthly bonus',
        isUnlocked: false,
      },
    ],
    admin: [
      {
        title: 'Group Management',
        description: 'Run successful communities',
        icon: 'groups',
        color: ['#FF9800', '#F57C00'],
        pointsPerAction: 2,
        actionName: 'per member',
        isUnlocked: true,
      },
      {
        title: 'Dynamic Groups',
        description: 'Create trending discussions',
        icon: 'insights',
        color: ['#FF9800', '#F57C00'],
        pointsPerAction: 30,
        actionName: '% of earnings',
        isUnlocked: true,
      },
      {
        title: 'Content Curation',
        description: 'Organize quality content',
        icon: 'filter-list',
        color: ['#FF9800', '#F57C00'],
        pointsPerAction: 15,
        actionName: 'per selection',
        isUnlocked: true,
      },
      {
        title: 'Trend Detection',
        description: 'Identify viral topics early',
        icon: 'trending-up',
        color: ['#FF9800', '#F57C00'],
        pointsPerAction: 75,
        actionName: 'per trend',
        isUnlocked: true,
      },
      {
        title: 'Premium Groups',
        description: 'Exclusive paid communities',
        icon: 'star-rate',
        color: ['#FF9800', '#F57C00'],
        pointsPerAction: 250,
        actionName: 'per subscriber',
        isUnlocked: false,
      },
      {
        title: 'Moderation Actions',
        description: 'Keep platform safe & quality high',
        icon: 'security',
        color: ['#FF9800', '#F57C00'],
        pointsPerAction: 5,
        actionName: 'per action',
        isUnlocked: true,
      },
    ]
  };
  
  // New state variables for the advanced options
  const [contentQualityScore, setContentQualityScore] = useState('8.5');
  const [audienceRetentionRate, setAudienceRetentionRate] = useState('72');
  const [selectedTrendingTopic, setSelectedTrendingTopic] = useState('');
  
  // New state variables for the compound growth options
  const [videoConversionRate, setVideoConversionRate] = useState('3.8');
  const [customerValue, setCustomerValue] = useState('27.5');
  const [algorithmBoost, setAlgorithmBoost] = useState('15');
  
  // Handle navigation back
  const handleBackPress = () => {
    navigation.goBack();
  };
  
  // Placeholder for future functionality
  const handleWithdrawPress = () => {
    navigation.navigate('WithdrawScreen' as never);
  };
  
  // Format large numbers with commas
  const formatNumber = (num: number): string => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };
  
  // Format date string to display in a readable format
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  
  // Calculate potential earnings based on user inputs
  const calculatePotentialEarnings = () => {
    // Base values from user inputs
    const views = parseInt(calculatorValues.views) || 10000;
    const engagementRate = parseFloat(calculatorValues.engagementRate) || 5;
    const contentPerWeek = parseInt(calculatorValues.contentFrequency) || 3;
    const baseCpmRateValue = parseFloat(cpmRate);
    
    // Apply country CPM multiplier
    const countryCpmMultiplier = COUNTRY_CPM_DATA[selectedCountry]?.multiplier || COUNTRY_CPM_DATA.OTHER.multiplier;
    const countryAdjustedCpmRate = baseCpmRateValue * countryCpmMultiplier;
    
    // Apply premium ad tier multiplier if in advanced mode
    const adTierMultiplier = calculatorMode === 'advanced' || calculatorMode === 'compound' 
      ? PREMIUM_AD_TIERS[selectedAdTier].multiplier 
      : 1.0;
    let adjustedCpmRate = countryAdjustedCpmRate * adTierMultiplier;
    
    // Apply advanced filters if they're active
    if ((calculatorMode === 'advanced' || calculatorMode === 'compound') && extraFiltersVisible) {
      // Apply content type multiplier
      const contentTypeMultiplier = CONTENT_TYPES.find(t => t.id === selectedContentType)?.multiplier || 1.0;
      
      // Apply audience demographics multiplier
      const demographicMultiplier = AUDIENCE_DEMOGRAPHICS.find(d => d.id === selectedAudienceDemographic)?.multiplier || 1.0;
      
      // Apply advertiser category multiplier
      const advertiserMultiplier = ADVERTISER_CATEGORIES.find(c => c.id === selectedAdvertiserCategory)?.multiplier || 1.0;
      
      // Apply combined multipliers to CPM rate
      adjustedCpmRate *= (contentTypeMultiplier * demographicMultiplier * advertiserMultiplier);
    }
    
    // Apply compound filters if they're active
    if (calculatorMode === 'compound' && compoundExtraFiltersVisible) {
      // Apply seasonality multiplier
      const seasonalityMultiplier = SEASONALITY_FACTORS.find(s => s.id === selectedSeasonality)?.multiplier || 1.0;
      
      // Apply brand deal percentage boost
      const brandDealBoost = 1.0 + (parseFloat(brandDealPercentage) / 100);
      
      // Apply seasonal boost factor
      const seasonalBoost = parseFloat(seasonalBoostFactor) || 1.0;
      
      // Apply combined multipliers to CPM rate
      adjustedCpmRate *= (seasonalityMultiplier * Math.min(brandDealBoost, 1.5) * Math.min(seasonalBoost, 2.0));
    }
    
    // Final CPM rate after all adjustments
    const finalCpmRate = adjustedCpmRate;
    
    // Calculate engaged users (those who comment, share, save, etc.)
    const engagedUsers = views * (engagementRate / 100);
    
    // Apply engagement distribution multipliers if in advanced mode
    let engagementMultiplier = 1.0;
    if (calculatorMode === 'advanced' || calculatorMode === 'compound') {
      const commentPct = parseFloat(engagementDistribution.comments) / 100;
      const sharesPct = parseFloat(engagementDistribution.shares) / 100;
      const savesPct = parseFloat(engagementDistribution.saves) / 100;
      const followsPct = parseFloat(engagementDistribution.followsFromContent) / 100;
      
      engagementMultiplier = (commentPct * ENGAGEMENT_MULTIPLIERS.comments) +
                             (sharesPct * ENGAGEMENT_MULTIPLIERS.shares) +
                             (savesPct * ENGAGEMENT_MULTIPLIERS.saves) +
                             (followsPct * ENGAGEMENT_MULTIPLIERS.followsFromContent);
    }
    
    // Calculate base views and adjust for platform algorithm boost if applicable
    let adjustedViews = views;
    if (calculatorMode === 'compound' && compoundExtraFiltersVisible) {
      const algorithmBoost = parseFloat(platformAlgorithmBoost) / 100;
      adjustedViews *= (1 + algorithmBoost);
    }
    
    // These engaged users see ads, which is what generates revenue
    // CPM is per 1000 ad views from engaged users
    const adjustedEngagedUsers = adjustedViews * (engagementRate / 100);
    const weeklyAdViews = adjustedEngagedUsers * contentPerWeek;
    const monthlyAdViews = weeklyAdViews * 4.33; // Average weeks in a month
    const yearlyAdViews = monthlyAdViews * 12;
    
    // Calculate base earnings based on CPM ($ per 1000 ad views)
    const baseWeeklyEarnings = (weeklyAdViews / 1000) * finalCpmRate * engagementMultiplier;
    const baseMonthlyEarnings = (monthlyAdViews / 1000) * finalCpmRate * engagementMultiplier;
    const baseYearlyEarnings = (yearlyAdViews / 1000) * finalCpmRate * engagementMultiplier;
    
    // Calculate referral earnings if in advanced or compound mode
    let referralEarnings = {
      weekly: 0,
      monthly: 0,
      yearly: 0
    };
    
    if (calculatorMode === 'advanced' || calculatorMode === 'compound') {
      const referrals = parseInt(referralCount) || 0;
      const conversionRate = parseFloat(referralConversion) || 20;
      const activeReferrals = referrals * (conversionRate / 100);
      const referralBonus = 5; // $5 per active referral per month
      
      referralEarnings.monthly = activeReferrals * referralBonus;
      referralEarnings.weekly = referralEarnings.monthly / 4.33;
      referralEarnings.yearly = referralEarnings.monthly * 12;
    }
    
    // Add referral earnings to base earnings
    const weeklyEarnings = baseWeeklyEarnings + referralEarnings.weekly;
    const monthlyEarnings = baseMonthlyEarnings + referralEarnings.monthly;
    const yearlyEarnings = baseYearlyEarnings + referralEarnings.yearly;
    
    // Calculate compound growth with all factors
    let growthRate = 0.05; // Base growth rate
    
    // Adjust growth rate based on virality model if time simulation is active
    if (timeSimulationActive && calculatorMode === 'compound') {
      const model = VIRALITY_MODELS[selectedViralityModel];
      const initialVirality = parseFloat(viralityFactor) || 1.0;
      const consistencyFactor = parseFloat(contentConsistencyFactor) / 100 || 0.8;
      
      // Adjust growth rate based on virality model and factors
      growthRate = model.monthlyGrowthRate * initialVirality * consistencyFactor;
      
      // Add algorithm boost if applicable
      if (compoundExtraFiltersVisible) {
        const algorithmBoost = parseFloat(platformAlgorithmBoost) / 100;
        growthRate += (algorithmBoost * 0.5); // Partial contribution to growth rate
      }
    }
    
    let compoundMonthlyEarnings = 0;
    let compoundYearlyEarnings = 0;
    
    // Compound monthly over a year
    let currentMonthlyEarnings = monthlyEarnings;
    for (let i = 0; i < 12; i++) {
      compoundYearlyEarnings += currentMonthlyEarnings;
      currentMonthlyEarnings *= (1 + growthRate);
    }
    
    // Compound weekly over a month
    let currentWeeklyEarnings = weeklyEarnings;
    for (let i = 0; i < 4.33; i++) {
      compoundMonthlyEarnings += currentWeeklyEarnings;
      currentWeeklyEarnings *= (1 + (growthRate / 4));
    }
    
    // Calculate time-based projections with virality effects if time simulation is active
    let timeProjections = [];
    if (timeSimulationActive) {
      // Get virality model parameters
      const model = VIRALITY_MODELS[selectedViralityModel];
      const initialVirality = parseFloat(viralityFactor) || 1.0;
      const consistencyFactor = parseFloat(contentConsistencyFactor) / 100 || 0.8;
      const durationMonths = projectionTimeframe || 6;
      
      // Get compound factors if applicable
      let seasonalEffect = 1.0;
      let brandEffect = 1.0;
      let algorithmEffect = 1.0;
      
      if (compoundExtraFiltersVisible) {
        seasonalEffect = parseFloat(seasonalBoostFactor) || 1.0;
        brandEffect = 1.0 + (parseFloat(brandDealPercentage) / 100) * 0.05; // Fractional impact
        algorithmEffect = 1.0 + (parseFloat(platformAlgorithmBoost) / 100);
      }
      
      // Calculate growth over time with all effects
      let currentViewsPerContent = adjustedViews;
      let currentEarnings = monthlyEarnings;
      let currentEngagementRate = engagementRate;
      
      for (let month = 0; month <= durationMonths; month++) {
        // Calculate virality effect with all factors for this month
        const viralityEffect = model.initialMultiplier * initialVirality * 
          Math.pow(1 + model.monthlyGrowthRate * consistencyFactor * seasonalEffect * brandEffect, month);
        
        // Apply algorithmic boost that grows over time (platform favors consistent creators)
        const monthlyAlgorithmBoost = 1.0 + (Math.min(month, 6) / 6) * (algorithmEffect - 1.0);
        
        // Calculate month's metrics
        const projectedViews = currentViewsPerContent * viralityEffect * monthlyAlgorithmBoost;
        const projectedEarnings = currentEarnings * viralityEffect * monthlyAlgorithmBoost;
        const projectedEngagement = Math.min(currentEngagementRate * (1 + (month * 0.01 * consistencyFactor)), 30); // Cap at 30%
        
        // Add to projections array
        timeProjections.push({
          month,
          views: projectedViews,
          earnings: projectedEarnings,
          engagement: projectedEngagement,
          viralityFactor: viralityEffect * monthlyAlgorithmBoost
        });
        
        // Update for next month (base growth without virality)
        if (month > 0 && month % 3 === 0) {
          // Every 3 months, increase base slightly (organic growth)
          currentViewsPerContent *= 1.1;
          currentEarnings *= 1.1;
          currentEngagementRate = Math.min(currentEngagementRate * 1.05, 30);
        }
      }
    }
    
    // Process the filtering factors into a summary for UI display
    const filterSummary = {
      contentType: CONTENT_TYPES.find(t => t.id === selectedContentType)?.multiplier || 1.0,
      demographic: AUDIENCE_DEMOGRAPHICS.find(d => d.id === selectedAudienceDemographic)?.multiplier || 1.0,
      advertiser: ADVERTISER_CATEGORIES.find(c => c.id === selectedAdvertiserCategory)?.multiplier || 1.0,
      seasonality: SEASONALITY_FACTORS.find(s => s.id === selectedSeasonality)?.multiplier || 1.0,
      brandDeal: 1.0 + (parseFloat(brandDealPercentage) / 100),
      algorithmBoost: 1.0 + (parseFloat(platformAlgorithmBoost) / 100)
    };
    
    return {
      weekly: weeklyEarnings.toFixed(2),
      monthly: monthlyEarnings.toFixed(2),
      yearly: yearlyEarnings.toFixed(2),
      weeklyCompound: (weeklyEarnings * 1.05).toFixed(2),
      monthlyCompound: compoundMonthlyEarnings.toFixed(2),
      yearlyCompound: compoundYearlyEarnings.toFixed(2),
      totalViews: {
        weekly: adjustedViews * contentPerWeek,
        monthly: adjustedViews * contentPerWeek * 4.33,
        yearly: adjustedViews * contentPerWeek * 52,
      },
      adViews: {
        weekly: weeklyAdViews.toFixed(0),
        monthly: monthlyAdViews.toFixed(0),
        yearly: yearlyAdViews.toFixed(0),
      },
      engagedUsers: {
        perContent: adjustedEngagedUsers.toFixed(0),
        weekly: (adjustedEngagedUsers * contentPerWeek).toFixed(0),
        monthly: (adjustedEngagedUsers * contentPerWeek * 4.33).toFixed(0),
      },
      referralEarnings: referralEarnings,
      cpmDetails: {
        base: baseCpmRateValue,
        countryAdjusted: countryAdjustedCpmRate,
        final: finalCpmRate
      },
      multipliers: {
        country: countryCpmMultiplier,
        adTier: adTierMultiplier,
        engagement: engagementMultiplier
      },
      filterSummary: filterSummary,
      timeProjections: timeProjections,
      growthRate: growthRate
    };
  };
  
  // Handle quick action navigation
  const handleQuickAction = (screen: string): void => {
    if (screen === 'WithdrawScreen') {
      navigation.navigate(screen as never);
    } else if (screen === 'AnalyticsScreen') {
      // Navigate to the AdvancedAnalyticsScreen instead of AnalyticsScreen
      navigation.navigate('AdvancedAnalyticsScreen' as never);
    } else {
      // For screens that might not exist yet, show a coming soon message
      alert(`${screen} coming soon!`);
    }
  };
  
  // Handle earning type press
  const handleEarningTypePress = (type) => {
    setSelectedEarningType(type);
    setModalVisible(true);
  };
  
  // Get earning type data based on selected type
  const getEarningTypeData = () => {
    switch(selectedEarningType) {
      case 'content':
        return {
          title: 'Content Creation',
          description: 'Create content and monetize it with ads and premium paywalls. Your earnings from content creation will be displayed here.',
          icon: CONTENT_ICON,
          color: '#FF5722',
          examples: [
            'Create premium videos and photos',
            'Set up paywalls for exclusive content',
            'Generate revenue through ads on your content',
            'Offer subscription-based access to your content library'
          ]
        };
      case 'community':
        return {
          title: 'Community Building',
          description: 'Create and manage groups or dynamic groups in SocialHook. Earnings from your communities will be displayed here.',
          icon: COMMUNITY_ICON,
          color: '#4CAF50',
          examples: [
            'Create premium groups with membership fees',
            'Host paid events in your communities',
            'Generate revenue from sponsored content in your groups',
            'Set up premium tiers in your dynamic groups'
          ]
        };
      case 'sharing':
        return {
          title: 'Content Sharing',
          description: 'Similar to a webmaster program, share links to content on different platforms. Earn from ads when people click your links and get redirected to SocialHook.',
          icon: SHARING_ICON,
          color: '#2196F3',
          examples: [
            'Create shareable links to content',
            'Earn commission from ad revenue when people visit through your links',
            'Upload and share files for downloads',
            'Track traffic and conversions from your shared links'
          ]
        };
      case 'winning':
        return {
          title: 'Competitions & Rewards',
          description: 'Participate and win in competitions on SocialHook. Your earnings from winning will be displayed here.',
          icon: WINNING_ICON,
          color: '#FFC107',
          examples: [
            'Win prizes in content creation contests',
            'Earn SocialHook coins from challenges',
            'Receive rewards for community engagement',
            'Participate in sponsored competitions'
          ]
        };
      default:
        return {
          title: '',
          description: '',
          icon: null,
          color: '#4A00E0',
          examples: []
        };
    }
  };
  
  // Balance card with animated shine effect
  const renderBalanceCard = () => {
    return (
      <LinearGradient
        colors={['#4A00E0', '#8E2DE2']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={styles.balanceCard}
      >
        <View style={styles.balanceCardBackground}>
          <View style={styles.backgroundDecoration1} />
          <View style={styles.backgroundDecoration2} />
          <View style={styles.backgroundDecoration3} />
        </View>

        <View style={styles.balanceCardContent}>
          <View style={styles.balanceRow}>
            <View style={styles.balanceLabelContainer}>
              <Text style={styles.balanceLabel}>Total Balance</Text>
              <View style={styles.balanceBadge}>
                <Text style={styles.balanceBadgeText}>Creator</Text>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.withdrawButton}
              onPress={handleWithdrawPress}
            >
              <Text style={styles.withdrawButtonText}>Withdraw</Text>
              <FontAwesome name="arrow-right" size={12} color="white" style={styles.withdrawArrow} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.coinsContainer}>
            <Image source={coinIcon} style={styles.coinIconLarge} />
            <Text style={styles.coinBalance}>{formatNumber(USER_DATA.coins)}</Text>
          </View>
          
          <View style={styles.usdContainer}>
            <Text style={styles.usdBalance}>${USER_DATA.usdBalance.toFixed(2)} USD</Text>
            <Text style={styles.approxText}>approx</Text>
          </View>
          
          <View style={styles.exchangeRateContainer}>
            <FontAwesome name="refresh" size={10} color="white" style={{marginRight: 5, opacity: 0.9}} />
            <Text style={styles.exchangeRate}>1,000 coins = $1.00 USD</Text>
          </View>

          {/* Stats row inside the balance card */}
          <View style={styles.cardStatsContainer}>
            <View style={styles.cardStatItem}>
              <Text style={styles.cardStatLabel}>Total Earned</Text>
              <FontAwesome name="money" size={16} color="white" style={styles.cardStatIcon} />
              <Text style={styles.cardStatValue}>${USER_DATA.totalEarned}</Text>
            </View>
            
            <View style={styles.cardStatDivider} />
            
            <View style={styles.cardStatItem}>
              <Text style={styles.cardStatLabel}>Pending</Text>
              <FontAwesome name="clock-o" size={16} color="white" style={styles.cardStatIcon} />
              <Text style={styles.cardStatValue}>${USER_DATA.pendingPayout}</Text>
            </View>
            
            <View style={styles.cardStatDivider} />
            
            <View style={styles.cardStatItem}>
              <Text style={styles.cardStatLabel}>CPM Rate</Text>
              <FontAwesome name="line-chart" size={16} color="white" style={styles.cardStatIcon} />
              <Text style={styles.cardStatValue}>$3.75</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.cardDecoration}>
          <View style={styles.cardCircle1} />
          <View style={styles.cardCircle2} />
          <View style={styles.cardCircle3} />
        </View>
        
        {/* Card highlight effects */}
        <View style={styles.shine}></View>
        <View style={styles.shine2}></View>
      </LinearGradient>
    );
  };
  
  // Earnings stats cards
  const renderEarningsStats = () => {
    return (
      <View style={styles.statsContainer}>
        <View style={styles.statsCard}>
          <View style={styles.statsIconContainer}>
            <FontAwesome name="dollar" size={16} color="#4A00E0" />
          </View>
          <Text style={styles.statsTitle}>Total Earned</Text>
          <Text style={styles.statsValue}>${USER_DATA.totalEarned}</Text>
          <Text style={styles.statsSubtext}>Lifetime</Text>
        </View>
        
        <View style={styles.statsCard}>
          <View style={styles.statsIconContainer}>
            <FontAwesome name="clock-o" size={16} color="#FF5722" />
          </View>
          <Text style={styles.statsTitle}>Pending</Text>
          <Text style={styles.statsValue}>${USER_DATA.pendingPayout}</Text>
          <Text style={styles.statsSubtext}>Processing</Text>
        </View>
        
        <View style={styles.statsCard}>
          <View style={styles.statsIconContainer}>
            <FontAwesome name="line-chart" size={16} color="#4CAF50" />
          </View>
          <Text style={styles.statsTitle}>CPM</Text>
          <Text style={styles.statsValue}>$3.75</Text>
          <Text style={styles.statsSubtext}>Average</Text>
        </View>
      </View>
    );
  };
  
  // Render earnings chart with simpler implementation and better fallback
  const renderEarningsChart = () => {
    // Simple fallback chart that doesn't rely on external library
    const renderBasicChart = () => {
      const chartData = [
        { week: 'Week 1', amount: 5.25 },
        { week: 'Week 2', amount: 8.75 },
        { week: 'Week 3', amount: 10.50 },
        { week: 'Week 4', amount: 14.20 },
      ];
      
      // Find max value for scaling
      const maxValue = Math.max(...chartData.map(item => item.amount));
      
      return (
        <View style={styles.basicChartContainer}>
          <View style={styles.basicChartBars}>
            {chartData.map((item, index) => (
              <View key={index} style={styles.basicChartBarContainer}>
                <View style={styles.basicChartBarWrapper}>
                  <LinearGradient
                    colors={['#8E2DE2', '#4A00E0']}
                    start={{x: 0, y: 0}}
                    end={{x: 0, y: 1}}
                    style={[
                      styles.basicChartBar, 
                      { height: `${(item.amount / maxValue) * 100}%` }
                    ]}
                  />
                </View>
                <Text style={styles.basicChartValue}>${item.amount}</Text>
                <Text style={styles.basicChartLabel}>{item.week}</Text>
              </View>
            ))}
          </View>
        </View>
      );
    };
    
    return (
      <View style={styles.chartContainer}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>Earnings Trend</Text>
          <Text style={styles.chartPeriod}>Last 30 Days</Text>
        </View>
        
        {renderBasicChart()}
      </View>
    );
  };
  
  // Render revenue breakdown (Removed)
  
  // Render earning opportunities (Removed)
  
  // Render transaction history (Removed)
  
  // Render the CPM rate slider
  const renderCPMSlider = () => {
    // Get min/max CPM rates based on user type
    const minRate = userType === 'free' ? 0.5 : 1.0;
    const maxRate = userType === 'free' ? 1.0 : 3.0;
    
    // Calculate current percentage for the slider fill
    const currentRate = parseFloat(cpmRate);
    const totalRange = maxRate - minRate;
    const currentPercentage = Math.min(100, Math.max(0, ((currentRate - minRate) / totalRange) * 100));
    
    return (
      <View style={styles.cpmContainer}>
        <View style={styles.cpmHeader}>
          <Text style={styles.cpmTitle}>CPM Rate ($ per 1,000 ad views)</Text>
          <Text style={styles.cpmValue}>${cpmRate}</Text>
        </View>
        
        <View style={styles.cpmSliderContainer}>
          <Text style={styles.cpmMinValue}>${minRate.toFixed(1)}</Text>
          <View style={styles.cpmSliderTrack}>
            <LinearGradient
              colors={['#4A00E0', '#8E2DE2']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={[styles.cpmSliderFill, { width: `${currentPercentage}%` }]}
            />
          </View>
          <Text style={styles.cpmMaxValue}>${maxRate.toFixed(1)}</Text>
        </View>
        
        <View style={styles.cpmTypeOptions}>
          <Text style={styles.cpmTypeLabel}>User Type:</Text>
          <View style={styles.cpmButtonContainer}>
            <TouchableOpacity 
              style={[styles.cpmTypeButton, userType === 'free' && styles.cpmTypeButtonActive]}
              onPress={() => handleUserTypeChange('free')}
            >
              <FontAwesome name="user" size={14} color={userType === 'free' ? '#4A00E0' : '#666'} style={styles.cpmTypeIcon} />
              <Text style={[styles.cpmTypeText, userType === 'free' && styles.cpmTypeTextActive]}>
                Free User
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.cpmTypeButton, userType === 'pro' && styles.cpmTypeButtonActive]}
              onPress={() => handleUserTypeChange('pro')}
            >
              <FontAwesome name="star" size={14} color={userType === 'pro' ? '#4A00E0' : '#666'} style={styles.cpmTypeIcon} />
              <Text style={[styles.cpmTypeText, userType === 'pro' && styles.cpmTypeTextActive]}>
                Pro User
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.cpmInfoContainer}>
          <FontAwesome name="info-circle" size={14} color="#666" style={styles.cpmInfoIcon} />
          <Text style={styles.cpmInfoText}>
            CPM rate determines how much you earn per 1,000 ad views. Pro users get higher rates.
          </Text>
        </View>
      </View>
    );
  };
  
  // Render calculator mode tabs
  const renderCalculatorModeTabs = () => {
    return (
      <View style={styles.calculatorModeTabs}>
        <TouchableOpacity 
          style={[styles.calculatorModeTab, calculatorMode === 'standard' && styles.calculatorModeTabActive]}
          onPress={() => handleCalculatorModeChange('standard')}
        >
          <Text style={[styles.calculatorModeText, calculatorMode === 'standard' && styles.calculatorModeTextActive]}>
            Standard
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.calculatorModeTab, calculatorMode === 'advanced' && styles.calculatorModeTabActive]}
          onPress={() => handleCalculatorModeChange('advanced')}
        >
          <Text style={[styles.calculatorModeText, calculatorMode === 'advanced' && styles.calculatorModeTextActive]}>
            Advanced
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.calculatorModeTab, calculatorMode === 'compound' && styles.calculatorModeTabActive]}
          onPress={() => handleCalculatorModeChange('compound')}
        >
          <Text style={[styles.calculatorModeText, calculatorMode === 'compound' && styles.calculatorModeTextActive]}>
            Compound
          </Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  // Render timeframe tabs
  const renderTimeframeTabs = () => {
    return (
      <View style={styles.timeframeTabs}>
        <TouchableOpacity 
          style={[styles.timeframeTab, timeframe === 'weekly' && styles.timeframeTabActive]}
          onPress={() => handleTimeframeChange('weekly')}
        >
          <Text style={[styles.timeframeText, timeframe === 'weekly' && styles.timeframeTextActive]}>
            Weekly
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.timeframeTab, timeframe === 'monthly' && styles.timeframeTabActive]}
          onPress={() => handleTimeframeChange('monthly')}
        >
          <Text style={[styles.timeframeText, timeframe === 'monthly' && styles.timeframeTextActive]}>
            Monthly
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.timeframeTab, timeframe === 'yearly' && styles.timeframeTabActive]}
          onPress={() => handleTimeframeChange('yearly')}
        >
          <Text style={[styles.timeframeText, timeframe === 'yearly' && styles.timeframeTextActive]}>
            Yearly
          </Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  // Render calculator results based on selected timeframe
  const renderCalculatorResults = () => {
    // Calculate potential earnings first
    const potentialEarnings = calculatePotentialEarnings();
    
    // Get data for selected timeframe
    const earningsValue = timeframe === 'weekly' 
      ? potentialEarnings.weekly 
      : timeframe === 'monthly' 
        ? potentialEarnings.monthly 
        : potentialEarnings.yearly;
        
    const viewsValue = potentialEarnings.totalViews[timeframe].toLocaleString();
    const adViewsValue = potentialEarnings.adViews[timeframe];
    const engagedUsersValue = timeframe === 'weekly' 
      ? potentialEarnings.engagedUsers.weekly
      : timeframe === 'monthly'
        ? potentialEarnings.engagedUsers.monthly
        : (parseInt(potentialEarnings.engagedUsers.monthly) * 12).toFixed(0);
    
    // Color based on earnings amount
    const getEarningsColor = (amount) => {
      const value = parseFloat(amount);
      if (value < 10) return '#FFC107';
      if (value < 50) return '#4CAF50';
      return '#8E2DE2';
    };
    
    return (
      <View style={styles.calculatorResultsContainer}>
        <LinearGradient
          colors={['#f0f0f0', '#ffffff']}
          start={{x: 0, y: 0}}
          end={{x: 0, y: 1}}
          style={styles.resultCardGradient}
        >
          <View style={styles.resultCardHeader}>
            <Text style={styles.resultTimeframeLabel}>
              {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} Earnings
            </Text>
            <View style={styles.resultAmountContainer}>
              <Text style={[styles.resultAmountDollar, {color: getEarningsColor(earningsValue)}]}>$</Text>
              <Text style={[styles.resultAmount, {color: getEarningsColor(earningsValue)}]}>
                {earningsValue}
              </Text>
            </View>
          </View>
          
          <View style={styles.resultMetricsRow}>
            <View style={styles.resultMetric}>
              <View style={styles.resultMetricIconContainer}>
                <FontAwesome name="eye" size={14} color="#4A00E0" />
              </View>
              <View style={styles.resultMetricTextContainer}>
                <Text style={styles.resultMetricLabel}>Views</Text>
                <Text style={styles.resultMetricValue}>{viewsValue}</Text>
              </View>
            </View>
            
            <View style={styles.resultMetric}>
              <View style={styles.resultMetricIconContainer}>
                <FontAwesome name="comment" size={14} color="#FF5722" />
              </View>
              <View style={styles.resultMetricTextContainer}>
                <Text style={styles.resultMetricLabel}>Engaged</Text>
                <Text style={styles.resultMetricValue}>{engagedUsersValue.toLocaleString()}</Text>
              </View>
            </View>
            
            <View style={styles.resultMetric}>
              <View style={styles.resultMetricIconContainer}>
                <FontAwesome name="dollar" size={14} color="#4CAF50" />
              </View>
              <View style={styles.resultMetricTextContainer}>
                <Text style={styles.resultMetricLabel}>Ad Views</Text>
                <Text style={styles.resultMetricValue}>{adViewsValue.toLocaleString()}</Text>
              </View>
            </View>
          </View>
          
          <Text style={styles.resultRateText}>
            ${cpmRate} per 1,000 ad views • {calculatorValues.engagementRate}% engagement
            </Text>
        </LinearGradient>
      </View>
    );
  };

  // Earnings calculator
  const renderEarningsCalculator = () => {
    const potentialEarnings = calculatePotentialEarnings();
    
    return (
      <LinearGradient
        colors={['#f8f9fe', '#ffffff']}
        start={{x: 0, y: 0}}
        end={{x: 0, y: 1}}
        style={styles.calculatorContainer}
        ref={calculatorRef}
      >
        <View style={[
          styles.calculatorHeader, 
          calculatorVisible && { borderBottomWidth: 1 }
        ]}>
          <View style={styles.calculatorTitleContainer}>
            <FontAwesome name="calculator" size={16} color="#4A00E0" style={styles.calculatorIcon} />
            <Text style={styles.calculatorTitle}>Earnings Calculator</Text>
          </View>
          <TouchableOpacity 
            style={styles.calculatorToggle}
            onPress={() => setCalculatorVisible(!calculatorVisible)}
          >
            <FontAwesome 
              name={calculatorVisible ? 'chevron-up' : 'chevron-down'} 
              size={14} 
              color="#4A00E0" 
            />
          </TouchableOpacity>
        </View>
        
        {calculatorVisible && (
          <View style={styles.calculatorContent}>
            {/* Standard fields - always visible */}
            <View style={styles.standardFiltersContainer}>
              <View style={styles.filterSectionDivider}>
                <View style={styles.filterDividerLine} />
                <Text style={styles.filterDividerText}>Basic Metrics</Text>
                <View style={styles.filterDividerLine} />
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Average Views per Content</Text>
                <TextInput
                  style={styles.calculatorInput}
                  keyboardType="numeric"
                  value={calculatorValues.views}
                  onChangeText={(value) => setCalculatorValues({...calculatorValues, views: value})}
                  placeholder="10000"
                />
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Engagement Rate (% who engage)</Text>
                <View style={styles.inputHelp}>
                  <Text style={styles.inputHelpText}>Higher engagement = more ad views = more earnings</Text>
                </View>
                <TextInput
                  style={styles.calculatorInput}
                  keyboardType="numeric"
                  value={calculatorValues.engagementRate}
                  onChangeText={(value) => setCalculatorValues({...calculatorValues, engagementRate: value})}
                  placeholder="5"
                />
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Content Per Week</Text>
                <TextInput
                  style={styles.calculatorInput}
                  keyboardType="numeric"
                  value={calculatorValues.contentFrequency}
                  onChangeText={(value) => setCalculatorValues({...calculatorValues, contentFrequency: value})}
                  placeholder="3"
                />
              </View>
              
              {/* User Type Selector */}
              <View style={styles.cpmTypeOptions}>
                <Text style={styles.cpmTypeLabel}>User Type:</Text>
                <View style={styles.cpmButtonContainer}>
              <TouchableOpacity
                    style={[styles.cpmTypeButton, userType === 'free' && styles.cpmTypeButtonActive]}
                    onPress={() => handleUserTypeChange('free')}
              >
                    <FontAwesome name="user" size={14} color={userType === 'free' ? '#4A00E0' : '#666'} style={styles.cpmTypeIcon} />
                    <Text style={[styles.cpmTypeText, userType === 'free' && styles.cpmTypeTextActive]}>
                      Free User
                </Text>
              </TouchableOpacity>
            
              <TouchableOpacity
                    style={[styles.cpmTypeButton, userType === 'pro' && styles.cpmTypeButtonActive]}
                    onPress={() => handleUserTypeChange('pro')}
              >
                    <FontAwesome name="star" size={14} color={userType === 'pro' ? '#4A00E0' : '#666'} style={styles.cpmTypeIcon} />
                    <Text style={[styles.cpmTypeText, userType === 'pro' && styles.cpmTypeTextActive]}>
                      Pro User
                </Text>
              </TouchableOpacity>
                </View>
              </View>
              
              {/* Primary Audience Location */}
              <View style={styles.audienceLocationContainer}>
                <Text style={styles.inputLabel}>Primary Audience Location:</Text>
                <View style={styles.locationTierContainer}>
                  {[
                    { tier: 'tier1', label: 'Tier 1', countries: 'US, UK, CA', rate: '1.5x' },
                    { tier: 'tier2', label: 'Tier 2', countries: 'EU, JP, KR', rate: '1.2x' },
                    { tier: 'tier3', label: 'Tier 3', countries: 'BR, MX, RU', rate: '0.8x' },
                    { tier: 'tier4', label: 'Tier 4', countries: 'Other', rate: '0.5x' }
                  ].map((item) => (
              <TouchableOpacity
                      key={item.tier}
                      style={[
                        styles.locationTierButton, 
                        selectedCountry === item.tier && styles.locationTierButtonActive
                      ]}
                      onPress={() => setSelectedCountry(item.tier)}
                    >
                      <Text style={[
                        styles.locationTierLabel,
                        selectedCountry === item.tier && styles.locationTierLabelActive
                      ]}>
                        {item.label}
                </Text>
                      <Text style={styles.locationTierCountries}>{item.countries}</Text>
                      <Text style={[
                        styles.locationTierRate,
                        selectedCountry === item.tier && styles.locationTierRateActive
                      ]}>
                        {item.rate}
                      </Text>
              </TouchableOpacity>
                  ))}
                </View>
              </View>
              
              {/* Custom CPM Rate Slider */}
              <View style={styles.cpmRateContainer}>
                <View style={styles.cpmLabelRow}>
                  <Text style={styles.inputLabel}>Custom CPM Rate: ${parseFloat(cpmRate).toFixed(1)}</Text>
                  <Text style={styles.cpmRangeLabel}>
                    {userType === 'free' ? '$0.5 - $1.5' : '$1.0 - $3.0'}
                  </Text>
                </View>
                
                <View style={styles.cpmSliderContainer}>
                  <Text style={styles.cpmMinValue}>
                    {userType === 'free' ? '$0.5' : '$1.0'}
                </Text>
                  <View style={styles.cpmSliderTrack}>
                    {Array.from({length: userType === 'free' ? 6 : 11}).map((_, index) => (
                      <TouchableOpacity 
                        key={index} 
                        style={[
                          styles.cpmSliderStep,
                          parseFloat(cpmRate) >= (userType === 'free' ? 0.5 + index * 0.2 : 1.0 + index * 0.2) && 
                            styles.cpmSliderStepActive
                        ]}
                        onPress={() => setCpmRate(
                          (userType === 'free' ? 
                            (0.5 + index * 0.2) : 
                            (1.0 + index * 0.2)).toString()
                        )}
                      />
                    ))}
                  </View>
                  <Text style={styles.cpmMaxValue}>
                    {userType === 'free' ? '$1.5' : '$3.0'}
                  </Text>
                </View>
                
                <Text style={styles.cpmHelpText}>
                  Tap on the slider to adjust your CPM rate in increments of $0.2
                </Text>
              </View>
            </View>
            
            {/* Advanced options section */}
              <TouchableOpacity
              style={styles.sectionToggleButton}
              onPress={() => setAdvancedOptionsVisible(!advancedOptionsVisible)}
            >
              <LinearGradient
                colors={['#4A00E0', '#8E2DE2']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.sectionToggleGradient}
              >
                <Text style={styles.sectionToggleText}>Advanced Options</Text>
                <FontAwesome 
                  name={advancedOptionsVisible ? 'chevron-up' : 'chevron-down'} 
                  size={16} 
                  color="#FFFFFF" 
                />
              </LinearGradient>
              </TouchableOpacity>
            
            {/* Advanced options content */}
            {advancedOptionsVisible && (
              <>
                {/* Creator Engagement Score */}
                <View style={styles.creatorScoreContainer}>
                  <View style={styles.scoreHeader}>
                    <Text style={styles.scoreTitle}>Creator Engagement Score</Text>
                    <Text style={styles.scoreValue}>87/100</Text>
                  </View>
                  
                  <View style={styles.scoreProgressContainer}>
                    <View style={styles.scoreProgressBar}>
                      <View style={[styles.scoreProgressFill, { width: '87%' }]} />
                    </View>
                  </View>
                  
                  <View style={styles.scoreMetricsContainer}>
                    <View style={styles.scoreMetric}>
                      <Text style={styles.scoreMetricValue}>92%</Text>
                      <Text style={styles.scoreMetricLabel}>Response Rate</Text>
                    </View>
                    <View style={styles.scoreMetric}>
                      <Text style={styles.scoreMetricValue}>85%</Text>
                      <Text style={styles.scoreMetricLabel}>Content Quality</Text>
                    </View>
                    <View style={styles.scoreMetric}>
                      <Text style={styles.scoreMetricValue}>83%</Text>
                      <Text style={styles.scoreMetricLabel}>Audience Loyalty</Text>
                    </View>
                  </View>
                  
                  <Text style={styles.scoreBoostText}>
                    Your engagement score boosts earnings by 32%
                  </Text>
                </View>
                
                {/* Content Optimization */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Content Quality Score (1-10)</Text>
                  <TextInput
                    style={styles.calculatorInput}
                    keyboardType="numeric"
                    value={contentQualityScore}
                    onChangeText={setContentQualityScore}
                    placeholder="8.5"
                  />
                  <Text style={styles.inputHelpText}>Higher quality content gets boosted in the algorithm</Text>
                </View>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Audience Retention Rate (%)</Text>
                  <TextInput
                    style={styles.calculatorInput}
                    keyboardType="numeric"
                    value={audienceRetentionRate}
                    onChangeText={setAudienceRetentionRate}
                    placeholder="72"
                  />
                  <Text style={styles.inputHelpText}>Higher retention = higher payout per view</Text>
                </View>
                
                <View style={styles.trendingTopicsContainer}>
                  <Text style={styles.inputLabel}>Trending Topic Bonus</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.trendingScroll}>
                    {[
                      { id: 'ai', name: 'AI', multiplier: 1.8, bonus: '+80%' },
                      { id: 'nfts', name: 'NFTs', multiplier: 1.3, bonus: '+30%' },
                      { id: 'finance', name: 'Finance', multiplier: 1.5, bonus: '+50%' },
                      { id: 'health', name: 'Health', multiplier: 1.2, bonus: '+20%' },
                      { id: 'gaming', name: 'Gaming', multiplier: 1.6, bonus: '+60%' }
                    ].map((topic) => (
                <TouchableOpacity
                        key={topic.id} 
                        style={[
                          styles.trendingTopic,
                          selectedTrendingTopic === topic.id && styles.trendingTopicSelected
                        ]}
                        onPress={() => setSelectedTrendingTopic(topic.id)}
                      >
                        <Text style={[
                          styles.trendingTopicName,
                          selectedTrendingTopic === topic.id && styles.trendingTopicNameSelected
                        ]}>
                          {topic.name}
                        </Text>
                        <Text style={[
                          styles.trendingTopicMultiplier,
                          selectedTrendingTopic === topic.id && styles.trendingTopicMultiplierSelected
                        ]}>
                          {topic.bonus}
                  </Text>
                </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </>
            )}
            
            {/* Compound options section */}
            {advancedOptionsVisible && (
                <TouchableOpacity
                style={styles.sectionToggleButton}
                onPress={() => setCompoundOptionsVisible(!compoundOptionsVisible)}
              >
                <LinearGradient
                  colors={['#FF5722', '#FF8A65']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 0}}
                  style={styles.sectionToggleGradient}
                >
                  <Text style={styles.sectionToggleText}>Compound Growth Options</Text>
                  <FontAwesome 
                    name={compoundOptionsVisible ? 'chevron-up' : 'chevron-down'} 
                    size={16} 
                    color="#FFFFFF" 
                  />
                </LinearGradient>
                </TouchableOpacity>
            )}
            
            {/* Compound options content */}
            {advancedOptionsVisible && compoundOptionsVisible && (
              <>
                <View style={styles.compoundContainer}>
                  <Text style={styles.compoundTitle}>Growth Projections</Text>
                  
                  <View style={styles.growthChartPlaceholder}>
                    <LinearGradient
                      colors={['rgba(255,87,34,0.8)', 'rgba(255,138,101,0.8)']}
                      start={{x: 0, y: 0}}
                      end={{x: 1, y: 1}}
                      style={styles.growthChart}
                    >
                      <Text style={styles.growthChartLabel}>Year-to-Year Revenue Growth</Text>
                      <Text style={styles.growthChartValue}>+352%</Text>
                    </LinearGradient>
              </View>
                  
                  {/* Referral Program */}
                  <View style={styles.referralContainer}>
                    <Text style={styles.referralTitle}>Referral Program Earnings</Text>
                    
                    <View style={styles.referralInfoRow}>
                      <View style={styles.referralInfoItem}>
                        <Text style={styles.referralLabel}>Avg. User Earnings</Text>
                        <Text style={styles.referralValue}>$26.50/mo</Text>
              </View>
                      <View style={styles.referralInfoItem}>
                        <Text style={styles.referralLabel}>Your Commission</Text>
                        <Text style={styles.referralValue}>5% lifetime</Text>
                      </View>
                      <View style={styles.referralInfoItem}>
                        <Text style={styles.referralLabel}>Per Referral</Text>
                        <Text style={styles.referralValue}>$1.33/mo</Text>
              </View>
            </View>
            
                    <View style={styles.inputContainer}>
                      <Text style={styles.inputLabel}>Number of Referrals</Text>
                      <TextInput
                        style={styles.calculatorInput}
                        keyboardType="numeric"
                        value={referralCount}
                        onChangeText={setReferralCount}
                        placeholder="12"
                      />
                      <Text style={styles.inputHelpText}>Monthly referral income: ${(parseInt(referralCount) * 1.33).toFixed(2)}</Text>
                    </View>
                    
                    <View style={styles.referralProgressContainer}>
                      <View style={styles.referralProgressHeader}>
                        <Text style={styles.referralProgressTitle}>Referral Tier Progress</Text>
                        <Text style={styles.referralProgressLevel}>Silver</Text>
                      </View>
                      
                      <View style={styles.referralProgressBar}>
                        <View style={[styles.referralProgressFill, { width: `${Math.min(100, (parseInt(referralCount) / 30) * 100)}%` }]} />
                      </View>
                      
                      <View style={styles.referralTiersContainer}>
                        <Text style={styles.referralTierText}>Bronze</Text>
                        <Text style={styles.referralTierText}>Silver</Text>
                        <Text style={styles.referralTierText}>Gold</Text>
                        <Text style={styles.referralTierText}>Platinum</Text>
                      </View>
                      
                      <Text style={styles.referralTierInfo}>
                        {referralCount}/30 referrals to Gold tier (+7% commission)
            </Text>
                    </View>
                  </View>
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Video Conversion Rate (%)</Text>
                    <TextInput
                      style={styles.calculatorInput}
                      keyboardType="numeric"
                      value={videoConversionRate}
                      onChangeText={setVideoConversionRate}
                      placeholder="3.8"
                    />
                    <Text style={styles.inputHelpText}>% of viewers who convert to paying customers</Text>
                  </View>
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Average Customer Value ($)</Text>
                    <TextInput
                      style={styles.calculatorInput}
                      keyboardType="numeric"
                      value={customerValue}
                      onChangeText={setCustomerValue}
                      placeholder="27.5"
                    />
                    <Text style={styles.inputHelpText}>Average $ spent by each customer</Text>
                  </View>
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Platform Algorithm Boost (%)</Text>
                    <TextInput
                      style={styles.calculatorInput}
                      keyboardType="numeric"
                      value={algorithmBoost}
                      onChangeText={setAlgorithmBoost}
                      placeholder="15"
                    />
                    <Text style={styles.inputHelpText}>Boost received from platform algorithm</Text>
                  </View>
                </View>
              </>
            )}
            
            {/* Timeframe tabs */}
            {renderTimeframeTabs()}
            
            {/* Display results for selected timeframe */}
            {renderCalculatorResults()}
          </View>
        )}
      </LinearGradient>
    );
  };
  
  // Render quick actions
  const renderQuickActions = () => {
    return (
      <View style={styles.quickActionsContainer}>
        {QUICK_ACTIONS.map((action) => (
          <TouchableOpacity 
            key={action.id} 
            style={styles.quickActionButton}
            onPress={() => handleQuickAction(action.screen)}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: action.color }]}>
              <FontAwesome name={action.icon} size={18} color="white" />
            </View>
            <Text style={styles.quickActionTitle}>{action.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };
  
  // Render monetization tips
  const renderMonetizationTips = () => {
    return (
      <View style={styles.tipsContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Monetization Tips</Text>
          <TouchableOpacity style={styles.viewAllButton}>
            <Text style={styles.viewAllText}>More Tips</Text>
          </TouchableOpacity>
        </View>
        
        {MONETIZATION_TIPS.slice(0, 2).map((tip) => (
          <View key={tip.id} style={styles.tipCard}>
            <View style={styles.tipIconContainer}>
              <FontAwesome name={tip.icon} size={18} color="#4A00E0" />
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipDescription}>{tip.description}</Text>
            </View>
          </View>
        ))}
        
        <TouchableOpacity style={styles.seeMoreTipsButton}>
          <Text style={styles.seeMoreTipsText}>SEE ALL MONETIZATION TIPS</Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  // Render earning categories
  const renderEarningCategories = () => {
    const earningTypes = [
      { id: 'content', title: 'Content', icon: CONTENT_ICON, color: '#FF5722', points: USER_POINTS.content },
      { id: 'community', title: 'Community', icon: COMMUNITY_ICON, color: '#4CAF50', points: USER_POINTS.community },
      { id: 'sharing', title: 'Sharing', icon: SHARING_ICON, color: '#2196F3', points: USER_POINTS.sharing },
      { id: 'winning', title: 'Winning', icon: WINNING_ICON, color: '#FFC107', points: USER_POINTS.winning },
    ];
    
    return (
      <View style={styles.earningCategoriesContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Earning Methods</Text>
          <TouchableOpacity style={styles.viewAllButton}>
            <Text style={styles.viewAllText}>Learn More</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.earningCirclesContainer}>
          {earningTypes.map((type) => (
            <TouchableOpacity 
              key={type.id} 
              style={styles.earningCircle}
              onPress={() => handleEarningTypePress(type.id)}
            >
              <View style={[styles.earningIconContainer, { backgroundColor: type.color }]}>
                <MaterialIcons name={type.icon} size={24} color="white" style={styles.earningIcon} />
              </View>
              <Text style={styles.earningTitle}>{type.title}</Text>
              <View style={[
                styles.pointsContainer, 
                { 
                  backgroundColor: type.color + '15',
                  borderColor: type.color + '70',
                }
              ]}>
                <Text style={[
                  styles.pointsText, 
                  { 
                    color: type.id === 'winning' ? '#E6A800' : type.color,
                    textShadowColor: 'rgba(255, 255, 255, 0.6)',
                    textShadowOffset: { width: 0, height: 0 },
                    textShadowRadius: 2
                  }
                ]}>{formatNumber(type.points)} pts</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };
  
  // Render earning type modal
  const renderEarningTypeModal = () => {
    const earningTypeData = getEarningTypeData();
    
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={[styles.modalHeader, { backgroundColor: earningTypeData.color }]}>
              <Text style={styles.modalTitle}>{earningTypeData.title}</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <FontAwesome name="close" size={22} color="white" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalContent}>
              <View style={styles.modalIconContainer}>
                <View style={[styles.modalIconCircle, { backgroundColor: earningTypeData.color }]}>
                  <MaterialIcons name={earningTypeData.icon} size={36} color="white" style={styles.modalIcon} />
                </View>
              </View>
              
              <Text style={styles.modalDescription}>{earningTypeData.description}</Text>
              
              <Text style={styles.examplesTitle}>Ways to Earn:</Text>
              {earningTypeData.examples.map((example, index) => (
                <View key={index} style={styles.exampleItem}>
                  <FontAwesome name="circle" size={8} color={earningTypeData.color} style={styles.bulletPoint} />
                  <Text style={styles.exampleText}>{example}</Text>
                </View>
              ))}
              
              <TouchableOpacity 
                style={[styles.startEarningButton, { backgroundColor: earningTypeData.color }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.startEarningButtonText}>Start Earning Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };
  
  // Footer with upgrade to pro option
  const renderFooter = () => {
    return (
      <View style={styles.footerContainer}>
        <LinearGradient
          colors={['rgba(74, 0, 224, 0.05)', 'rgba(74, 0, 224, 0.15)']}
          style={styles.footerGradient}
        >
          <View style={styles.footerContent}>
            <View style={styles.footerTextContainer}>
              <Text style={styles.footerTitle}>Upgrade to Creator Pro</Text>
              <Text style={styles.footerDescription}>
                Unlock premium features and earn up to 30% more from your content
              </Text>
            </View>
            
            <TouchableOpacity style={styles.upgradeButton}>
              <LinearGradient
                colors={['#4A00E0', '#8E2DE2']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.upgradeButtonGradient}
              >
                <Text style={styles.upgradeButtonText}>UPGRADE</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
    );
  };
  
  // Add these helper functions back
  const handleUserTypeChange = (type) => {
    setUserType(type);
    if (type === 'free') {
      setCpmRate('0.7');
    } else {
      setCpmRate('1.5');
    }
  };

  // Handle calculator mode change
  const handleCalculatorModeChange = (mode) => {
    setCalculatorMode(mode);
  };

  // Handle timeframe change
  const handleTimeframeChange = (time) => {
    setTimeframe(time);
  };
  
  // Render compound growth
  const renderCompoundGrowth = () => {
    const potentialEarnings = calculatePotentialEarnings();
    const standardValue = timeframe === 'weekly' 
      ? potentialEarnings.weekly 
      : timeframe === 'monthly' 
        ? potentialEarnings.monthly 
        : potentialEarnings.yearly;
    
    const compoundValue = timeframe === 'weekly' 
      ? potentialEarnings.weeklyCompound 
      : timeframe === 'monthly' 
        ? potentialEarnings.monthlyCompound 
        : potentialEarnings.yearlyCompound;
    
    const growthPercentage = ((parseFloat(compoundValue) - parseFloat(standardValue)) / parseFloat(standardValue) * 100).toFixed(0);
    
    return (
      <View style={styles.compoundContainer}>
        <View style={styles.compoundHeader}>
          <Text style={styles.compoundTitle}>Growth Potential</Text>
          <Text style={styles.compoundSubtitle}>
            With consistent content creation and audience growth
          </Text>
        </View>
        
        <View style={styles.compoundComparison}>
          <View style={styles.compoundColumn}>
            <Text style={styles.compoundLabel}>Standard</Text>
            <Text style={styles.compoundValue}>${standardValue}</Text>
          </View>
          
          <View style={styles.compoundvsContainer}>
            <Text style={styles.compoundvsText}>vs</Text>
          </View>
          
          <View style={styles.compoundColumn}>
            <Text style={styles.compoundLabel}>With Growth</Text>
            <Text style={[styles.compoundValue, styles.compoundHighlightValue]}>${compoundValue}</Text>
            <View style={styles.compoundGrowthBadge}>
              <Text style={styles.compoundGrowthText}>+{growthPercentage}%</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Render earnings bar chart
  const renderEarningsBarChart = () => {
    const potentialEarnings = calculatePotentialEarnings();
    const values = [
      parseFloat(potentialEarnings.weekly) * 4, // Weekly x 4
      parseFloat(potentialEarnings.monthly),    // Monthly
      parseFloat(potentialEarnings.monthly) * 3 // Monthly x 3 (quarter)
    ];
    
    const maxValue = Math.max(...values);
    
    return (
      <View style={styles.barChartContainer}>
        <Text style={styles.barChartTitle}>Earnings Projection</Text>
        
        <View style={styles.barChartContent}>
          {['4 Weeks', '1 Month', '3 Months'].map((label, index) => (
            <View key={index} style={styles.barChartItem}>
              <View style={styles.barChartBarContainer}>
                <View style={styles.barChartBar}>
                  <LinearGradient
                    colors={['#4A00E0', '#8E2DE2']}
                    start={{x: 0, y: 0}}
                    end={{x: 0, y: 1}}
                    style={[
                      styles.barChartFill, 
                      { height: `${(values[index] / maxValue) * 100}%` }
                    ]}
                  />
                </View>
              </View>
              <Text style={styles.barChartValue}>${values[index].toFixed(2)}</Text>
              <Text style={styles.barChartLabel}>{label}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };
  
  // Add a new function to render country selector
  const renderCountrySelector = () => {
    return (
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Primary Audience Location</Text>
        <View style={styles.inputHelp}>
          <Text style={styles.inputHelpText}>CPM rates vary by country</Text>
        </View>
        <View style={styles.dropdownContainer}>
          <TouchableOpacity 
            style={styles.dropdownButton}
            onPress={() => alert('Country selector will be implemented')} // Just a placeholder
          >
            <Text style={styles.dropdownButtonText}>
              {COUNTRY_CPM_DATA[selectedCountry]?.name || 'Select Country'}
            </Text>
            <FontAwesome name="chevron-down" size={14} color="#666" />
          </TouchableOpacity>
          <View style={styles.countryMultiplierBadge}>
            <Text style={styles.countryMultiplierText}>
              {COUNTRY_CPM_DATA[selectedCountry]?.multiplier.toFixed(1)}x
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // Add a new function to render advanced engagement options
  const renderAdvancedEngagementOptions = () => {
    if (!advancedOptionsVisible) return null;
    
    return (
      <View style={styles.advancedOptionsContainer}>
        <Text style={styles.advancedOptionsTitle}>Advanced Engagement Settings</Text>
        
        <View style={styles.engagementDistributionContainer}>
          <Text style={styles.inputLabel}>Engagement Distribution</Text>
          <View style={styles.inputHelp}>
            <Text style={styles.inputHelpText}>Different engagement types have different values</Text>
          </View>
          
          <View style={styles.engagementSliderContainer}>
            <View style={styles.engagementTypeRow}>
              <Text style={styles.engagementTypeLabel}>Comments ({engagementDistribution.comments}%)</Text>
              <Text style={styles.engagementMultiplier}>{ENGAGEMENT_MULTIPLIERS.comments}x</Text>
            </View>
            <View style={styles.engagementSlider}>
              <View style={[styles.engagementSliderFill, { width: `${engagementDistribution.comments}%` }]} />
            </View>
          </View>
          
          <View style={styles.engagementSliderContainer}>
            <View style={styles.engagementTypeRow}>
              <Text style={styles.engagementTypeLabel}>Shares ({engagementDistribution.shares}%)</Text>
              <Text style={styles.engagementMultiplier}>{ENGAGEMENT_MULTIPLIERS.shares}x</Text>
            </View>
            <View style={styles.engagementSlider}>
              <View style={[styles.engagementSliderFill, { width: `${engagementDistribution.shares}%` }]} />
            </View>
          </View>
          
          <View style={styles.engagementSliderContainer}>
            <View style={styles.engagementTypeRow}>
              <Text style={styles.engagementTypeLabel}>Saves ({engagementDistribution.saves}%)</Text>
              <Text style={styles.engagementMultiplier}>{ENGAGEMENT_MULTIPLIERS.saves}x</Text>
            </View>
            <View style={styles.engagementSlider}>
              <View style={[styles.engagementSliderFill, { width: `${engagementDistribution.saves}%` }]} />
            </View>
          </View>
          
          <View style={styles.engagementSliderContainer}>
            <View style={styles.engagementTypeRow}>
              <Text style={styles.engagementTypeLabel}>Follows ({engagementDistribution.followsFromContent}%)</Text>
              <Text style={styles.engagementMultiplier}>{ENGAGEMENT_MULTIPLIERS.followsFromContent}x</Text>
            </View>
            <View style={styles.engagementSlider}>
              <View style={[styles.engagementSliderFill, { width: `${engagementDistribution.followsFromContent}%` }]} />
            </View>
          </View>
        </View>
        
        <View style={styles.premiumAdTiersContainer}>
          <Text style={styles.inputLabel}>Premium Ad Tiers</Text>
          <View style={styles.inputHelp}>
            <Text style={styles.inputHelpText}>Higher tier ads generate more revenue per view</Text>
          </View>
          
          <View style={styles.adTierButtonsContainer}>
            {Object.keys(PREMIUM_AD_TIERS).map((tier) => (
              <TouchableOpacity 
                key={tier}
                style={[
                  styles.adTierButton,
                  selectedAdTier === tier && styles.adTierButtonActive,
                  !PREMIUM_AD_TIERS[tier].unlocked && styles.adTierButtonLocked
                ]}
                onPress={() => PREMIUM_AD_TIERS[tier].unlocked && setSelectedAdTier(tier)}
              >
                <Text style={[
                  styles.adTierButtonText,
                  selectedAdTier === tier && styles.adTierButtonTextActive
                ]}>
                  {PREMIUM_AD_TIERS[tier].name}
                </Text>
                <Text style={[
                  styles.adTierMultiplier,
                  selectedAdTier === tier && styles.adTierMultiplierActive
                ]}>
                  {PREMIUM_AD_TIERS[tier].multiplier.toFixed(1)}x
                </Text>
                {!PREMIUM_AD_TIERS[tier].unlocked && (
                  <View style={styles.adTierLockContainer}>
                    <FontAwesome name="lock" size={12} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    );
  };

  // Add a new function to render referral earnings section
  const renderReferralEarnings = () => {
    if (!compoundOptionsVisible) return null;
    
    return (
      <View style={styles.referralEarningsContainer}>
        <Text style={styles.advancedOptionsTitle}>Referral Earnings</Text>
        
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Number of Referrals</Text>
          <TextInput
            style={styles.calculatorInput}
            keyboardType="numeric"
            value={referralCount}
            onChangeText={setReferralCount}
            placeholder="5"
          />
        </View>
        
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Referral Conversion Rate (%)</Text>
          <View style={styles.inputHelp}>
            <Text style={styles.inputHelpText}>Percentage of referrals who become active users</Text>
          </View>
          <TextInput
            style={styles.calculatorInput}
            keyboardType="numeric"
            value={referralConversion}
            onChangeText={setReferralConversion}
            placeholder="20"
          />
        </View>
        
        <View style={styles.referralSummaryContainer}>
          <Text style={styles.referralSummaryLabel}>Monthly Referral Bonus:</Text>
          <Text style={styles.referralSummaryValue}>
            ${((parseInt(referralCount) || 0) * (parseFloat(referralConversion) || 0) / 100 * 5).toFixed(2)}
          </Text>
        </View>
      </View>
    );
  };
  
  // Add a new function to render the time simulator section
  const renderTimeSimulator = () => {
    if (!timeSimulationVisible) return null;
    
    return (
      <View style={styles.timeSimulatorContainer}>
        <Text style={styles.advancedOptionsTitle}>Time & Virality Simulator</Text>
        
        <View style={styles.timeSimulatorDescription}>
          <Text style={styles.timeSimulatorDescriptionText}>
            Project your earnings into the future based on virality factors and content consistency
          </Text>
        </View>
        
        <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>Enable Time Projections</Text>
          <Switch
            value={timeSimulationActive}
            onValueChange={setTimeSimulationActive}
            trackColor={{ false: '#e0e0e0', true: '#e6e1fa' }}
            thumbColor={timeSimulationActive ? '#4A00E0' : '#f5f5f5'}
          />
        </View>
        
        {timeSimulationActive && (
          <>
            <View style={styles.viralityModelContainer}>
              <Text style={styles.inputLabel}>Growth Model</Text>
              <View style={styles.viralityModelButtonsContainer}>
                {Object.keys(VIRALITY_MODELS).map((model) => (
                  <TouchableOpacity 
                    key={model}
                    style={[
                      styles.viralityModelButton,
                      selectedViralityModel === model && styles.viralityModelButtonActive
                    ]}
                    onPress={() => setSelectedViralityModel(model)}
                  >
                    <Text style={[
                      styles.viralityModelButtonText,
                      selectedViralityModel === model && styles.viralityModelButtonTextActive
                    ]}>
                      {VIRALITY_MODELS[model].name}
                    </Text>
                    <Text style={styles.viralityModelDescription}>
                      {VIRALITY_MODELS[model].description}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.timeframeContainer}>
              <Text style={styles.inputLabel}>Projection Timeframe</Text>
              <View style={styles.timeframeButtonsContainer}>
                {PROJECTION_TIMEFRAMES.map((timeframe) => (
                  <TouchableOpacity 
                    key={timeframe.value}
                    style={[
                      styles.timeframeButton,
                      projectionTimeframe === timeframe.value && styles.timeframeButtonActive
                    ]}
                    onPress={() => setProjectionTimeframe(timeframe.value)}
                  >
                    <Text style={[
                      styles.timeframeButtonText,
                      projectionTimeframe === timeframe.value && styles.timeframeButtonTextActive
                    ]}>
                      {timeframe.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Virality Factor (Initial multiplier)</Text>
              <View style={styles.inputHelp}>
                <Text style={styles.inputHelpText}>Higher factor = faster initial growth</Text>
              </View>
              <TextInput
                style={styles.calculatorInput}
                keyboardType="numeric"
                value={viralityFactor}
                onChangeText={setViralityFactor}
                placeholder="1.0"
              />
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Content Consistency (%)</Text>
              <View style={styles.inputHelp}>
                <Text style={styles.inputHelpText}>How consistently you maintain your posting schedule</Text>
              </View>
              <TextInput
                style={styles.calculatorInput}
                keyboardType="numeric"
                value={contentConsistencyFactor}
                onChangeText={setContentConsistencyFactor}
                placeholder="80"
              />
            </View>
            
            {renderTimeProjectionChart()}
          </>
        )}
      </View>
    );
  };

  // Add a function to render the time projection chart
  const renderTimeProjectionChart = () => {
    const potentialEarnings = calculatePotentialEarnings();
    const projections = potentialEarnings.timeProjections;
    
    if (!projections || projections.length === 0) {
      return null;
    }
    
    // Prepare data for the chart
    const months = projections.map(p => `M${p.month}`);
    const earnings = projections.map(p => p.earnings);
    const maxEarnings = Math.max(...earnings);
    
    // Only show labels for certain months
    const labels = months.map((month, index) => {
      if (index === 0 || index === projections.length - 1 || index % 3 === 0) {
        return month;
      }
      return '';
    });
    
    return (
      <View style={styles.timeProjectionChartContainer}>
        <Text style={styles.timeProjectionChartTitle}>
          Earnings Projection Over {projectionTimeframe} Months
        </Text>
        
        <View style={styles.earningsHighlightContainer}>
          <View style={styles.earningsHighlightItem}>
            <Text style={styles.earningsHighlightLabel}>Start</Text>
            <Text style={styles.earningsHighlightValue}>
              ${projections[0].earnings.toFixed(2)}
            </Text>
          </View>
          
          <View style={styles.earningsHighlightItem}>
            <Text style={styles.earningsHighlightLabel}>Final</Text>
            <Text style={[styles.earningsHighlightValue, styles.earningsHighlightValueFinal]}>
              ${projections[projections.length - 1].earnings.toFixed(2)}
            </Text>
          </View>
          
          <View style={styles.earningsHighlightItem}>
            <Text style={styles.earningsHighlightLabel}>Growth</Text>
            <Text style={[styles.earningsHighlightValue, styles.earningsHighlightValueGrowth]}>
              {((projections[projections.length - 1].earnings / projections[0].earnings - 1) * 100).toFixed(0)}%
            </Text>
          </View>
        </View>
        
        <View style={styles.timeProjectionChart}>
          <LineChart
            data={{
              labels: labels,
              datasets: [{
                data: earnings
              }]
            }}
            width={width - 50}
            height={220}
            chartConfig={{
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#f8f9fe',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(74, 0, 224, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
              style: {
                borderRadius: 16
              },
              propsForDots: {
                r: '5',
                strokeWidth: '2',
                stroke: '#4A00E0'
              }
            }}
            bezier
            style={{
              marginVertical: 8,
              borderRadius: 16
            }}
          />
        </View>
        
        <View style={styles.timeProjectionTable}>
          <View style={styles.timeProjectionTableHeader}>
            <Text style={[styles.timeProjectionTableCell, styles.timeProjectionTableHeaderCell]}>Month</Text>
            <Text style={[styles.timeProjectionTableCell, styles.timeProjectionTableHeaderCell]}>Earnings</Text>
            <Text style={[styles.timeProjectionTableCell, styles.timeProjectionTableHeaderCell]}>Engagement</Text>
            <Text style={[styles.timeProjectionTableCell, styles.timeProjectionTableHeaderCell]}>Growth</Text>
          </View>
          
          {/* Show just a few key intervals to avoid too much data */}
          {projections.filter((p, i) => 
            i === 0 || i === Math.floor(projections.length / 4) || 
            i === Math.floor(projections.length / 2) || 
            i === projections.length - 1 || i % 6 === 0
          ).map((projection, index) => (
            <View key={index} style={styles.timeProjectionTableRow}>
              <Text style={styles.timeProjectionTableCell}>M{projection.month}</Text>
              <Text style={styles.timeProjectionTableCell}>${projection.earnings.toFixed(2)}</Text>
              <Text style={styles.timeProjectionTableCell}>{projection.engagement.toFixed(1)}%</Text>
              <Text style={styles.timeProjectionTableCell}>
                {projection.viralityFactor.toFixed(1)}x
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };
  
  // Add a function to render additional advanced filters
  const renderAdvancedExtraFilters = () => {
    if (!extraFiltersVisible) return null;
    
    return (
      <View style={styles.extraFiltersContainer}>
        <View style={styles.filterSectionDivider}>
          <View style={styles.filterDividerLine} />
          <Text style={styles.filterDividerText}>Additional Factors</Text>
          <View style={styles.filterDividerLine} />
        </View>
        
        <View style={styles.filterSection}>
          <Text style={styles.filterSectionTitle}>Content Type</Text>
          <View style={styles.filterOptionsRow}>
            {CONTENT_TYPES.map(type => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.filterOption,
                  selectedContentType === type.id && styles.filterOptionSelected
                ]}
                onPress={() => setSelectedContentType(type.id)}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedContentType === type.id && styles.filterOptionTextSelected
                ]}>
                  {type.name}
                </Text>
                <Text style={styles.filterMultiplier}>
                  {type.multiplier}x
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={styles.filterSection}>
          <Text style={styles.filterSectionTitle}>Audience Demographics</Text>
          <View style={styles.filterOptionsRow}>
            {AUDIENCE_DEMOGRAPHICS.map(demo => (
              <TouchableOpacity
                key={demo.id}
                style={[
                  styles.filterOption,
                  selectedAudienceDemographic === demo.id && styles.filterOptionSelected
                ]}
                onPress={() => setSelectedAudienceDemographic(demo.id)}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedAudienceDemographic === demo.id && styles.filterOptionTextSelected
                ]}>
                  {demo.name}
                </Text>
                <Text style={styles.filterMultiplier}>
                  {demo.multiplier}x
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={styles.filterSection}>
          <Text style={styles.filterSectionTitle}>Advertiser Categories</Text>
          <View style={styles.filterOptionsGrid}>
            {ADVERTISER_CATEGORIES.map(category => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.filterOptionWide,
                  selectedAdvertiserCategory === category.id && styles.filterOptionSelected
                ]}
                onPress={() => setSelectedAdvertiserCategory(category.id)}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedAdvertiserCategory === category.id && styles.filterOptionTextSelected
                ]}>
                  {category.name}
                </Text>
                <Text style={styles.filterMultiplier}>
                  {category.multiplier}x
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={styles.filterSummary}>
          <Text style={styles.filterSummaryText}>
            Your profile optimizations could increase CPM by up to 
            <Text style={styles.filterSummaryHighlight}> 35% </Text>
          </Text>
        </View>
      </View>
    );
  };

  // Add a function to render additional compound filters
  const renderCompoundExtraFilters = () => {
    if (!compoundExtraFiltersVisible) return null;
    
    return (
      <View style={styles.extraFiltersContainer}>
        <View style={styles.filterSectionDivider}>
          <View style={styles.filterDividerLine} />
          <Text style={styles.filterDividerText}>Advanced Growth Factors</Text>
          <View style={styles.filterDividerLine} />
        </View>
        
        <View style={styles.filterSection}>
          <Text style={styles.filterSectionTitle}>Seasonality</Text>
          <View style={styles.filterOptionsRow}>
            {SEASONALITY_FACTORS.map(season => (
              <TouchableOpacity
                key={season.id}
                style={[
                  styles.filterOption,
                  selectedSeasonality === season.id && styles.filterOptionSelected
                ]}
                onPress={() => setSelectedSeasonality(season.id)}
              >
                <Text style={[
                  styles.filterOptionText,
                  selectedSeasonality === season.id && styles.filterOptionTextSelected
                ]}>
                  {season.name}
                </Text>
                <Text style={styles.filterMultiplier}>
                  {season.multiplier}x
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Brand Deal Percentage (%)</Text>
          <View style={styles.inputHelp}>
            <Text style={styles.inputHelpText}>Percentage of your content that includes paid brand deals</Text>
          </View>
          <TextInput
            style={styles.calculatorInput}
            keyboardType="numeric"
            value={brandDealPercentage}
            onChangeText={setBrandDealPercentage}
            placeholder="10"
          />
        </View>
        
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Seasonal Boost Factor</Text>
          <View style={styles.inputHelp}>
            <Text style={styles.inputHelpText}>Multiplier for seasonal trends (holidays, events)</Text>
          </View>
          <TextInput
            style={styles.calculatorInput}
            keyboardType="numeric"
            value={seasonalBoostFactor}
            onChangeText={setSeasonalBoostFactor}
            placeholder="1.2"
          />
        </View>
        
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Platform Algorithm Boost (%)</Text>
          <View style={styles.inputHelp}>
            <Text style={styles.inputHelpText}>Additional reach from platform algorithm promotion</Text>
          </View>
          <TextInput
            style={styles.calculatorInput}
            keyboardType="numeric"
            value={platformAlgorithmBoost}
            onChangeText={setPlatformAlgorithmBoost}
            placeholder="5"
          />
        </View>
        
        <View style={styles.filterSummary}>
          <Text style={styles.filterSummaryText}>
            These advanced factors could increase your growth rate by up to 
            <Text style={styles.filterSummaryHighlight}> 62% </Text>
          </Text>
        </View>
      </View>
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4A00E0" />
      
      {/* Header */}
      <LinearGradient
        colors={['#4A00E0', '#8E2DE2']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 0}}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBackPress}
        >
          <Image source={backIcon} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Creator Earnings</Text>
        <TouchableOpacity style={styles.infoButton}>
          <FontAwesome name="question-circle" size={22} color="white" />
        </TouchableOpacity>
      </LinearGradient>
      
      {/* Main Content */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Balance Card */}
        {renderBalanceCard()}
        
        {/* Quick Actions */}
        {renderQuickActions()}
        
        {/* Earnings Calculator */}
        {renderEarningsCalculator()}
        
        {/* Revenue Breakdown - Removed */}
        
        {/* Transaction History - Removed */}
        
        {/* Earning Opportunities - Removed */}
        

        
        {/* Ways to Earn Section */}
        <View style={{
          marginVertical: 16,
          backgroundColor: 'transparent',
          padding: 0,
          width: '100%',
        }}>
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            paddingHorizontal: 16,
          }}>
            <Text style={{
              fontSize: 26,
              fontWeight: 'bold',
              color: '#333',
              letterSpacing: 0.3,
            }}>Ways to Earn</Text>
            <TouchableOpacity style={styles.waysToEarnFilterButton}>
              <MaterialIcons name="filter-list" size={18} color="#6A3DE8" />
              <Text style={styles.waysToEarnFilterText}>Filter</Text>
            </TouchableOpacity>
          </View>
          
          {/* User Type Selection with modern and compact Instagram-like UI */}
          <View style={{
            paddingHorizontal: 16,
            width: '100%',
          }}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}>
                <View style={{
                  backgroundColor: '#58CC02',
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 12,
                  marginRight: 10,
                }}>
                  <Text style={{
                    color: 'white',
                    fontSize: 10,
                    fontWeight: 'bold',
                  }}>NEW</Text>
                </View>
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#FFF4D8',
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: '#FFD900',
                }}>
                  <MaterialIcons name="bolt" size={16} color="#FFB800" />
                  <Text style={{
                    color: '#B17F00',
                    fontSize: 12,
                    fontWeight: 'bold',
                    marginLeft: 4,
                  }}>BOOST ACTIVE</Text>
                </View>
              </View>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#F0F0F0',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 20,
              }}>
                <MaterialIcons name="toll" size={16} color="#FFB800" />
                <Text style={{
                  color: '#333',
                  fontSize: 14,
                  fontWeight: 'bold',
                  marginLeft: 4,
                }}>1,240</Text>
              </View>
            </View>
            
            <View style={{
              flexDirection: 'row',
              width: '100%',
              paddingBottom: 8,
              paddingTop: 4,
              justifyContent: 'space-between',
              marginBottom: 8,
            }}>
              {(['user', 'creator', 'webmaster', 'admin']).map((category) => (
                <TouchableOpacity
                  key={category}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: selectedCategory === category ? '#E5F8DF' : '#F5F5F5',
                    borderRadius: 16,
                    borderWidth: 2,
                    borderColor: selectedCategory === category ? '#58CC02' : '#F5F5F5',
                    width: '23%',
                    elevation: selectedCategory === category ? 2 : 0,
                    shadowColor: selectedCategory === category ? '#58CC02' : 'transparent',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 2,
                  }}
                  onPress={() => setSelectedCategory(category)}
                >
                  <View style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: selectedCategory === category ? '#58CC02' : '#E8E8E8',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 6,
                  }}>
                    <MaterialIcons 
                      name={
                        category === 'user' ? 'person' : 
                        category === 'creator' ? 'create' :
                        category === 'webmaster' ? 'language' : 'admin-panel-settings'
                      } 
                      size={22} 
                      color={selectedCategory === category ? 'white' : '#888'} 
                    />
                  </View>
                  <Text style={{
                    fontSize: 12,
                    fontWeight: selectedCategory === category ? '700' : '500',
                    color: selectedCategory === category ? '#58CC02' : '#666',
                    textAlign: 'center',
                  }}>
                    {category === 'webmaster' ? 'Web' : category.charAt(0).toUpperCase() + category.slice(1)}
                  </Text>
                  {selectedCategory === category && (
                    <View style={{
                      position: 'absolute',
                      top: -6,
                      right: -6,
                      backgroundColor: '#FF9600',
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: 'white',
                    }}>
                      <MaterialIcons name="check" size={10} color="white" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
          
          {/* Earning Cards with Instagram-like UI */}
          <FlatList
            data={earningOptions[selectedCategory]}
            horizontal={false}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
            numColumns={2}
            columnWrapperStyle={{ justifyContent: 'space-between' }}
            contentContainerStyle={{
              paddingHorizontal: 12,
              paddingTop: 16,
              paddingBottom: 16,
              width: '100%',
            }}
            renderItem={({item, index}) => (
              <TouchableOpacity
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 20,
                  padding: 16,
                  margin: 6,
                  width: '48%',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.15,
                  shadowRadius: 8,
                  elevation: 6,
                  position: 'relative',
                  overflow: 'hidden',
                  borderWidth: 1,
                  borderColor: item.isUnlocked ? '#F0F0F0' : '#E8E8E8',
                }}
                activeOpacity={0.7}
                onPress={() => console.log(`Selected earning option: ${item.title}`)}
              >
                {/* Card Header with Icon */}
                <LinearGradient
                  colors={[item.gradientStart || '#4A00E0', item.gradientEnd || '#8E2DE2']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 16,
                    marginBottom: 14,
                    justifyContent: 'center',
                    alignItems: 'center',
                    shadowColor: item.gradientStart || '#4A00E0',
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 3,
                  }}
                >
                  <MaterialIcons name={item.icon} size={24} color="white" />
                </LinearGradient>

                {/* Card Content */}
                <Text 
                  style={{
                    fontSize: 16,
                    fontWeight: '700',
                    color: '#1A1A1A',
                    marginBottom: 8,
                    letterSpacing: 0.2,
                  }}
                  numberOfLines={2}
                >
                  {item.title}
                </Text>
                
                <Text 
                  style={{
                    fontSize: 13,
                    color: '#666666',
                    marginBottom: 12,
                    lineHeight: 18,
                  }}
                  numberOfLines={2}
                >
                  {item.description}
                </Text>

                {/* Rewards Row */}
                <View 
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: 'rgba(106, 61, 232, 0.08)',
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 12,
                    alignSelf: 'flex-start',
                  }}
                >
                  <MaterialIcons name="stars" size={16} color="#6A3DE8" />
                  <Text 
                    style={{
                      color: '#6A3DE8',
                      fontSize: 13,
                      fontWeight: '600',
                      marginLeft: 6,
                    }}
                  >
                    {item.pointsPerAction}
                  </Text>
                </View>

                {/* Lock Overlay for Premium Features */}
                {!item.isUnlocked && (
                  <View 
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(255, 255, 255, 0.9)',
                      borderRadius: 20,
                      justifyContent: 'center',
                      alignItems: 'center',
                      padding: 16,
                    }}
                  >
                    <View 
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 20,
                        backgroundColor: '#F5F5F5',
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginBottom: 12,
                      }}
                    >
                      <MaterialIcons name="lock" size={20} color="#999" />
                    </View>
                    <Text 
                      style={{
                        fontSize: 14,
                        fontWeight: '600',
                        color: '#666',
                        textAlign: 'center',
                        marginBottom: 8,
                      }}
                    >
                      Premium Feature
                    </Text>
                    <Text 
                      style={{
                        fontSize: 12,
                        color: '#999',
                        textAlign: 'center',
                      }}
                    >
                      Upgrade to unlock
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            )}
            keyExtractor={(item, index) => index.toString()}
            ListFooterComponent={
              <View style={{
                alignItems: 'center',
                paddingVertical: 16,
                marginTop: 8,
                marginBottom: 16,
              }}>
                <TouchableOpacity style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#58CC02',
                  paddingVertical: 14,
                  paddingHorizontal: 24,
                  borderRadius: 16,
                  shadowColor: '#45A700',
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 1,
                  shadowRadius: 0,
                  elevation: 4,
                  borderBottomWidth: 4,
                  borderBottomColor: '#45A700',
                }}>
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '700',
                    color: 'white',
                    marginRight: 8,
                  }}>EXPLORE ALL WAYS TO EARN</Text>
                  <MaterialIcons name="arrow-forward" size={18} color="white" />
                </TouchableOpacity>
                
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 16,
                }}>
                  <MaterialIcons name="bolt" size={18} color="#FFB800" />
                  <Text style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: '#666',
                    marginLeft: 6,
                  }}>Complete daily tasks to earn streak bonuses!</Text>
                </View>
              </View>
            }
          />
        </View>
        
        {/* Monetization Tips */}
        {renderMonetizationTips()}
        
        {/* Footer */}
        {renderFooter()}
        
        {/* Bottom padding */}
        <View style={styles.bottomPadding} />
      </ScrollView>
      
      {/* Earning Type Modal */}
      {renderEarningTypeModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // Styles for earning categories and ways to earn sections
  waysToEarnContainer: {
    marginHorizontal: 16,
    marginVertical: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
    width: '92%',
    alignSelf: 'center',
  },
  waysToEarnContainerBorderless: {
    marginVertical: 16,
    backgroundColor: 'transparent',
    padding: 0,
    width: '100%',
    alignSelf: 'center',
  },
  waysToEarnHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(106, 61, 232, 0.1)',
  },
  waysToEarnHeaderModern: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  waysToEarnTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    letterSpacing: 0.3,
  },
  waysToEarnTitleModern: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    letterSpacing: 0.3,
  },
  waysToEarnFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(106, 61, 232, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(106, 61, 232, 0.15)',
  },
  waysToEarnFilterText: {
    color: '#6A3DE8',
    marginLeft: 6,
    fontWeight: '700',
    fontSize: 14,
  },
  userTypeScrollContent: {
    paddingRight: 8,
    paddingBottom: 8,
  },
  userTypeButton: {
    marginRight: 12,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedUserTypeButton: {
    borderWidth: 0,
    shadowColor: '#6A3DE8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 4,
  },
  userTypeGradient: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    height: 100,
    width: 100,
  },
  userTypeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  selectedUserTypeIconContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  userTypeText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 14,
  },
  selectedUserTypeText: {
    color: '#fff',
    fontWeight: '700',
  },
  earningCardsScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  earningCardItem: {
    width: 160,
    marginRight: 12,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  earningCardGradientCompact: {
    padding: 16,
    height: 180,
    justifyContent: 'space-between',
  },
  earningCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  earningCardIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  lockIconContainer: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  earningCardContent: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  earningCardTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  earningCardDescription: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8,
  },
  earningCardRewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  earningCardRewardText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 6,
  },
  earningCardRewardUnit: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '400',
  },
  seeAllEarningOptionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(106, 61, 232, 0.1)',
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 20,
    marginHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(106, 61, 232, 0.2)',
    shadowColor: '#6A3DE8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  seeAllEarningOptionsText: {
    color: '#6A3DE8',
    fontWeight: '700',
    fontSize: 15,
    marginRight: 8,
    letterSpacing: 0.3,
  },
  earningIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: 'rgba(0,0,0,0.4)',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  earningContent: {
    marginVertical: 12,
  },
  earningTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  earningTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 19,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    flex: 1,
    paddingRight: 4,
    letterSpacing: 0.3,
  },
  earningDescription: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 14.5,
    marginBottom: 14,
    lineHeight: 20,
    letterSpacing: 0.2,
  },
  earningRewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  earningReward: {
    color: '#FFD700',
    fontSize: 13,
    marginLeft: 6,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  earnNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    shadowColor: 'rgba(0,0,0,0.3)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  earnNowText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginRight: 8,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
  unlockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  unlockText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 15,
    fontWeight: '600',
    marginRight: 8,
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 6,
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 6 : 6,
  },
  backButton: {
    padding: 8,
  },
  backIcon: {
    width: 20,
    height: 20,
    tintColor: 'white',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  infoButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  balanceCard: {
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    position: 'relative',
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 15,
  },
  balanceCardBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  backgroundDecoration1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    top: -80,
    right: -60,
  },
  backgroundDecoration2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 15,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    bottom: -50,
    left: -30,
  },
  backgroundDecoration3: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    top: 60,
    right: 40,
  },
  balanceCardContent: {
    position: 'relative',
    zIndex: 5,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  balanceLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 18,
    color: 'white',
    opacity: 0.95,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  balanceBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginLeft: 8,
  },
  balanceBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  withdrawButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  withdrawButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 5,
  },
  withdrawArrow: {
    marginTop: 1,
  },
  coinsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  coinIconLarge: {
    width: 34,
    height: 34,
    marginRight: 10,
  },
  coinBalance: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  usdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  usdBalance: {
    fontSize: 16,
    color: 'white',
    opacity: 0.95,
    fontWeight: '500',
  },
  approxText: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
    marginLeft: 5,
    fontStyle: 'italic',
  },
  exchangeRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  exchangeRate: {
    fontSize: 11,
    color: 'white',
    opacity: 0.95,
    fontWeight: '500',
  },
  cardStatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginTop: 3,
  },
  cardStatItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardStatLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  cardStatIcon: {
    marginVertical: 4,
    opacity: 0.9,
  },
  cardStatValue: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    letterSpacing: 0.3,
  },
  cardStatDivider: {
    width: 1,
    height: '80%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  cardDecoration: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    bottom: 0,
    zIndex: 0,
  },
  cardCircle1: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    top: -60,
    right: -30,
  },
  cardCircle2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    bottom: -40,
    left: -20,
  },
  cardCircle3: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: 40,
    left: 80,
  },
  shine: {
    position: 'absolute',
    top: -150,
    left: -100,
    width: 60,
    height: 500,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    transform: [{ rotate: '25deg' }],
    zIndex: 1,
  },
  shine2: {
    position: 'absolute',
    top: -150,
    left: 200,
    width: 40,
    height: 500,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    transform: [{ rotate: '25deg' }],
    zIndex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  statsIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statsTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  statsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  statsSubtext: {
    fontSize: 10,
    color: '#999',
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  chartPeriod: {
    fontSize: 12,
    color: '#666',
  },
  breakdownContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  breakdownContent: {
    marginTop: 10,
  },
  breakdownItem: {
    marginBottom: 14,
  },
  breakdownVisual: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 5,
  },
  breakdownInfo: {
    flex: 1,
    paddingLeft: 12,
  },
  breakdownLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownProgressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  breakdownType: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  breakdownAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  breakdownPercentage: {
    fontSize: 12,
    color: '#666',
  },
  opportunitiesContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  viewAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
  },
  viewAllText: {
    fontSize: 12,
    color: '#666',
  },
  opportunityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  opportunityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  opportunityContent: {
    flex: 1,
  },
  opportunityTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 5,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#F0F0F0',
    borderRadius: 3,
    marginRight: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4A00E0',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    width: 30,
  },
  opportunityReward: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  opportunityCoinIcon: {
    width: 14,
    height: 14,
    marginRight: 4,
  },
  opportunityRewardText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  transactionContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  transactionIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionSource: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
  },
  transactionAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 4,
  },
  transactionCoinIcon: {
    width: 16,
    height: 16,
  },
  showMoreButton: {
    marginTop: 15,
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  showMoreText: {
    fontSize: 14,
    color: '#4A00E0',
    fontWeight: '500',
  },
  calculatorContainer: {
    borderRadius: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  calculatorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 0, // Changed from calculatorVisible ? 1 : 0
    borderBottomColor: '#eaeaea',
  },
  calculatorTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calculatorIcon: {
    marginRight: 8,
  },
  calculatorTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
  },
  calculatorToggle: {
    padding: 5,
  },
  calculatorContent: {
    padding: 18,
  },
  calculatorDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  calculatorModeTabs: {
    flexDirection: 'row',
    marginBottom: 20,
    borderRadius: 12,
    backgroundColor: '#f2f2f2',
    padding: 3,
  },
  calculatorModeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  calculatorModeTabActive: {
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  calculatorModeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#777',
  },
  calculatorModeTextActive: {
    color: '#4A00E0',
    fontWeight: '600',
  },
  inputContainer: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 14,
    color: '#444',
    marginBottom: 8,
    fontWeight: '500',
  },
  calculatorInput: {
    backgroundColor: '#f8f8f8',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
  cpmSliderContainer: {
    marginBottom: 24,
  },
  cpmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cpmValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A00E0',
    marginLeft: 2,
  },
  cpmValueActive: {
    color: '#8E2DE2',
    fontWeight: 'bold',
  },
  cpmRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sliderWrapper: {
    flex: 1,
    height: 24,
    position: 'relative',
    marginHorizontal: 8,
  },
  cpmSliderTrack: {
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
    position: 'absolute',
    top: 9,
    left: 0,
    right: 0,
  },
  cpmSliderFill: {
    height: '100%',
    backgroundColor: 'transparent', // Let gradient handle this
  },
  cpmSliderThumb: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#4A00E0',
    elevation: 3,
    zIndex: 10,
    top: 0,
    marginLeft: -12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  cpmMinValue: {
    fontSize: 12,
    color: '#888',
    width: 30,
  },
  cpmMaxValue: {
    fontSize: 12,
    color: '#888',
    width: 30,
    textAlign: 'right',
  },
  cpmButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cpmTypeButton: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: '#f8f8f8',
  },
  cpmTypeButtonActive: {
    borderColor: '#4A00E0',
    backgroundColor: '#f0ebff',
  },
  cpmTypeText: {
    fontSize: 13,
    color: '#777',
    fontWeight: '500',
  },
  cpmTypeTextActive: {
    color: '#4A00E0',
    fontWeight: '600',
  },
  cpmSliderThumbActive: {
    width: 30,
    height: 30,
    borderWidth: 3,
    borderColor: '#8E2DE2',
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    transform: [{ translateX: -15 }],
  },
  cpmRateDescription: {
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  calculatorResults: {
    marginBottom: 20,
  },
  resultContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  resultCard: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  primaryResultCard: {
    backgroundColor: '#4A00E0',
    elevation: 3,
    borderWidth: 0,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  resultLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
    fontWeight: '500',
  },
  resultValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  advancedProjectionContainer: {
    marginBottom: 20,
  },
  projectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  projectionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0ebff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  projectionTextContainer: {
    flex: 1,
  },
  projectionLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  projectionValue: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
  },
  barChartContainer: {
    marginTop: 10,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  barChartTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
    marginBottom: 16,
  },
  barChartContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
  },
  barChartItem: {
    flex: 1,
    alignItems: 'center',
  },
  barChartBarContainer: {
    height: 100,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  barChartBar: {
    width: 20,
    borderRadius: 10,
    height: '100%',
    backgroundColor: '#f0ebff',
    overflow: 'hidden',
  },
  barChartFill: {
    width: '100%',
    borderRadius: 10,
  },
  barChartValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  barChartLabel: {
    fontSize: 11,
    color: '#777',
  },
  compoundContainer: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  compoundHeader: {
    marginBottom: 16,
  },
  compoundTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#444',
    marginBottom: 4,
  },
  compoundSubtitle: {
    fontSize: 12,
    color: '#777',
  },
  compoundComparison: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compoundColumn: {
    flex: 2,
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    position: 'relative',
  },
  compoundvsContainer: {
    flex: 1,
    alignItems: 'center',
  },
  compoundvsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#777',
  },
  compoundLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  compoundValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  compoundHighlightValue: {
    color: '#4A00E0',
  },
  compoundGrowthBadge: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
  },
  compoundGrowthText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  calculatorTips: {
    marginVertical: 20,
    backgroundColor: '#f0fdff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e0f7fa',
  },
  calculatorTipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00838f',
    marginBottom: 10,
  },
  calculatorTipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  calculatorTipIcon: {
    marginTop: 2,
    marginRight: 8,
  },
  calculatorTipText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 18,
    flex: 1,
  },
  calculatorUpgradeButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  calculatorUpgradeGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  calculatorUpgradeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  calculatorDisclaimer: {
    fontSize: 11,
    color: '#999',
    fontStyle: 'italic',
    lineHeight: 16,
  },
  bottomPadding: {
    height: 30,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 20,
  },
  quickActionButton: {
    alignItems: 'center',
    width: (width - 32) / 4,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  quickActionTitle: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  tipsContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  tipCard: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  tipIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  tipDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  seeMoreTipsButton: {
    marginTop: 15,
    paddingVertical: 12,
    alignItems: 'center',
  },
  seeMoreTipsText: {
    fontSize: 14,
    color: '#4A00E0',
    fontWeight: '600',
  },
  footerContainer: {
    marginHorizontal: -16,
    marginTop: 10,
    overflow: 'hidden',
  },
  footerGradient: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  footerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  footerDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  upgradeButton: {
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  upgradeButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  upgradeButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  basicChartContainer: {
    height: 220,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginTop: 10,
  },
  basicChartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
  },
  basicChartBarContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
    marginHorizontal: 5,
  },
  basicChartBarWrapper: {
    width: 24,
    height: 140,
    backgroundColor: 'rgba(74, 0, 224, 0.1)',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  basicChartBar: {
    width: '100%',
    backgroundColor: '#4A00E0',
    borderRadius: 12,
  },
  basicChartValue: {
    fontSize: 12,
    color: '#333',
    fontWeight: 'bold',
    marginTop: 5,
  },
  basicChartLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 10,
  },
  // Earning categories styles
  earningCategoriesContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  earningCirclesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  earningCircle: {
    alignItems: 'center',
    width: '22%',
  },
  earningIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  earningIcon: {
    width: 24,
    height: 24,
    tintColor: 'white',
  },
  earningTitle: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    color: '#333',
    marginBottom: 5,
  },
  pointsContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 5,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  pointsText: {
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
  },
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  closeButton: {
    padding: 5,
  },
  modalContent: {
    padding: 20,
  },
  modalIconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  modalIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalIcon: {
    width: 32,
    height: 32,
    tintColor: 'white',
  },
  modalDescription: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
    marginBottom: 20,
    textAlign: 'center',
  },
  examplesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  exampleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  bulletPoint: {
    marginTop: 5,
    marginRight: 10,
  },
  exampleText: {
    flex: 1,
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  startEarningButton: {
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  startEarningButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  calculatorResultsContainer: {
    marginVertical: 15,
  },
  resultCardGradient: {
    borderRadius: 16,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultCardHeader: {
    marginBottom: 12,
  },
  resultTimeframeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    fontWeight: '500',
  },
  resultAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultAmountDollar: {
    fontSize: 22,
    fontWeight: 'bold',
    marginRight: 2,
  },
  resultAmount: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  resultDetails: {
    marginBottom: 10,
  },
  resultExplanation: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  resultMetricsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(240, 240, 240, 0.5)',
    borderRadius: 12,
    padding: 10,
    marginTop: 5,
  },
  resultMetric: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultMetricIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  resultMetricTextContainer: {
    flex: 1,
  },
  resultMetricLabel: {
    fontSize: 12,
    color: '#666',
  },
  resultMetricValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  resultMetricDivider: {
    width: 1,
    height: '80%',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    marginHorizontal: 10,
  },
  cpmExplanation: {
    marginBottom: 10,
  },
  cpmExplanationText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  cpmRateDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  cpmCurrency: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  cpmRateInfo: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  sliderTouchArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 5,
  },
  rateMarkers: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
  },
  rateMarker: {
    position: 'absolute',
    width: 2,
    height: 10,
    backgroundColor: '#ccc',
    borderRadius: 2,
    marginHorizontal: -1,
    marginVertical: 5,
  },
  rateMarkerActive: {
    backgroundColor: '#4A00E0',
  },
  timeframeTabs: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timeframeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#e0e0e0',
  },
  timeframeTabActive: {
    borderBottomColor: '#4A00E0',
  },
  timeframeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#777',
  },
  timeframeTextActive: {
    color: '#4A00E0',
    fontWeight: '600',
  },
  inputHelp: {
    marginTop: -5,
    marginBottom: 5,
  },
  inputHelpText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  // Country selector styles
  dropdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  dropdownButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#333',
  },
  countryMultiplierBadge: {
    backgroundColor: '#4A00E0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginLeft: 10,
  },
  countryMultiplierText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  
  // Advanced options styles
  advancedOptionsToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    marginVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  advancedOptionsToggleText: {
    fontSize: 15,
    color: '#4A00E0',
    fontWeight: '600',
    marginRight: 5,
  },
  advancedOptionsContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  advancedOptionsTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  
  // Engagement distribution styles
  engagementDistributionContainer: {
    marginBottom: 15,
  },
  engagementSliderContainer: {
    marginVertical: 8,
  },
  engagementTypeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  engagementTypeLabel: {
    fontSize: 14,
    color: '#555',
  },
  engagementMultiplier: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A00E0',
  },
  engagementSlider: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  engagementSliderFill: {
    height: '100%',
    backgroundColor: '#4A00E0',
    borderRadius: 4,
  },
  
  // Premium ad tiers styles
  premiumAdTiersContainer: {
    marginBottom: 15,
  },
  adTierButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  adTierButton: {
    width: '48%',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    alignItems: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  adTierButtonActive: {
    backgroundColor: '#4A00E0',
    borderColor: '#4A00E0',
  },
  adTierButtonLocked: {
    opacity: 0.7,
  },
  adTierButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  adTierButtonTextActive: {
    color: 'white',
  },
  adTierMultiplier: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  adTierMultiplierActive: {
    color: '#f0f0f0',
  },
  adTierLockContainer: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Compound options styles
  compoundOptionsToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    marginVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  compoundOptionsToggleText: {
    fontSize: 15,
    color: '#4A00E0',
    fontWeight: '600',
    marginRight: 5,
  },
  
  // Referral earnings styles
  referralEarningsContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  referralSummaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e6e1fa',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  referralSummaryLabel: {
    fontSize: 15,
    color: '#4A00E0',
    fontWeight: '600',
  },
  referralSummaryValue: {
    fontSize: 17,
    color: '#4A00E0',
    fontWeight: 'bold',
  },
  
  // Visualization type styles
  visualizationTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 15,
  },
  visualizationTypeLabel: {
    fontSize: 14,
    color: '#555',
    marginRight: 10,
  },
  visualizationTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 5,
  },
  visualizationTypeButtonActive: {
    backgroundColor: '#e6e1fa',
  },
  visualizationTypeText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 5,
  },
  visualizationTypeTextActive: {
    color: '#4A00E0',
    fontWeight: 'bold',
  },
  // Time simulator styles
  timeSimulatorToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    marginVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  timeSimulatorToggleText: {
    fontSize: 15,
    color: '#4A00E0',
    fontWeight: '600',
    marginRight: 5,
  },
  timeSimulatorContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  timeSimulatorDescription: {
    marginBottom: 15,
  },
  timeSimulatorDescriptionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  switchLabel: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  
  // Virality model styles
  viralityModelContainer: {
    marginBottom: 15,
  },
  viralityModelButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  viralityModelButton: {
    width: '48%',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  viralityModelButtonActive: {
    backgroundColor: '#e6e1fa',
    borderColor: '#4A00E0',
  },
  viralityModelButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  viralityModelButtonTextActive: {
    color: '#4A00E0',
  },
  viralityModelDescription: {
    fontSize: 12,
    color: '#666',
  },
  
  // Timeframe styles
  timeframeContainer: {
    marginBottom: 15,
  },
  timeframeButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeframeButton: {
    width: '23%',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  timeframeButtonActive: {
    backgroundColor: '#e6e1fa',
    borderColor: '#4A00E0',
  },
  timeframeButtonText: {
    fontSize: 13,
    color: '#333',
    textAlign: 'center',
  },
  timeframeButtonTextActive: {
    color: '#4A00E0',
    fontWeight: 'bold',
  },
  
  // Chart styles
  timeProjectionChartContainer: {
    marginTop: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timeProjectionChartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  earningsHighlightContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  earningsHighlightItem: {
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  earningsHighlightLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 5,
  },
  earningsHighlightValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  earningsHighlightValueFinal: {
    color: '#4A00E0',
  },
  earningsHighlightValueGrowth: {
    color: '#4CAF50',
  },
  timeProjectionChart: {
    alignItems: 'center',
    marginBottom: 15,
  },
  
  // Table styles
  timeProjectionTable: {
    marginTop: 10,
  },
  timeProjectionTableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    paddingVertical: 8,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  timeProjectionTableHeaderCell: {
    fontWeight: 'bold',
    color: '#333',
  },
  timeProjectionTableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  timeProjectionTableCell: {
    flex: 1,
    textAlign: 'center',
    fontSize: 13,
    color: '#555',
  },
  // Remove the reference to cpmSliderStyles that doesn't exist
  standardFiltersContainer: {
    marginBottom: 15,
  },
  filterSectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  filterDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  filterDividerText: {
    fontSize: 14,
    color: '#666',
    marginHorizontal: 10,
    fontWeight: '500',
  },
  extraFiltersToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    marginVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  extraFiltersToggleText: {
    fontSize: 15,
    color: '#4A00E0',
    fontWeight: '600',
    marginRight: 5,
  },
  extraFiltersContainer: {
    backgroundColor: '#f5f9ff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e6effd',
  },
  filterSection: {
    marginBottom: 15,
  },
  filterSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  filterOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  filterOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  filterOption: {
    width: '24%',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 5,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 8,
  },
  filterOptionWide: {
    width: '49%',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 8,
  },
  filterOptionSelected: {
    backgroundColor: '#e6e1fa',
    borderColor: '#4A00E0',
  },
  filterOptionText: {
    fontSize: 13,
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  filterOptionTextSelected: {
    color: '#4A00E0',
    fontWeight: '600',
  },
  filterMultiplier: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  filterSummary: {
    backgroundColor: '#e6e1fa',
    borderRadius: 8,
    padding: 10,
    marginTop: 5,
  },
  filterSummaryText: {
    fontSize: 13,
    color: '#333',
    textAlign: 'center',
  },
  filterSummaryHighlight: {
    color: '#4A00E0',
    fontWeight: 'bold',
  },
  cpmContainer: {
    marginBottom: 20,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 15,
  },
  cpmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cpmTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  cpmValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A00E0',
  },
  cpmSliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  cpmSliderTrack: {
    flex: 1,
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  cpmSliderFill: {
    height: '100%',
    borderRadius: 4,
  },
  cpmMinValue: {
    fontSize: 14,
    color: '#666',
    width: 35,
    textAlign: 'center',
  },
  cpmMaxValue: {
    fontSize: 14,
    color: '#666',
    width: 35,
    textAlign: 'center',
  },
  cpmTypeOptions: {
    marginBottom: 12,
  },
  cpmTypeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  cpmButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cpmTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48%',
    paddingVertical: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  cpmTypeButtonActive: {
    backgroundColor: '#e6e1fa',
    borderColor: '#4A00E0',
  },
  cpmTypeIcon: {
    marginRight: 6,
  },
  cpmTypeText: {
    fontSize: 14,
    color: '#666',
  },
  cpmTypeTextActive: {
    color: '#4A00E0',
    fontWeight: '600',
  },
  cpmInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 10,
  },
  cpmInfoIcon: {
    marginRight: 8,
  },
  cpmInfoText: {
    flex: 1,
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  audienceLocationContainer: {
    marginBottom: 15,
  },
  locationTierContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationTierButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginHorizontal: 5,
  },
  locationTierButtonActive: {
    borderColor: '#4A00E0',
  },
  locationTierLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  locationTierCountries: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  locationTierRate: {
    fontSize: 12,
    color: '#4A00E0',
    fontWeight: 'bold',
  },
  locationTierRateActive: {
    color: '#8E2DE2',
  },
  sectionToggleButton: {
    marginVertical: 15,
    borderRadius: 8,
    overflow: 'hidden',
  },
  sectionToggleGradient: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
  },
  sectionToggleText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    marginRight: 8,
  },
  visualizationButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  visualizationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    marginHorizontal: 5,
    flex: 1,
  },
  visualizationButtonActive: {
    backgroundColor: '#f0f0ff',
    borderColor: '#4A00E0',
  },
  visualizationText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
  },
  visualizationTextActive: {
    color: '#4A00E0',
    fontWeight: '600',
  },
  locationTierLabelActive: {
    color: '#4A00E0',
    fontWeight: '600',
  },
  cpmRateContainer: {
    marginVertical: 15,
  },
  cpmLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cpmRangeLabel: {
    fontSize: 12,
    color: '#666',
  },
  cpmSliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
  },
  cpmMinValue: {
    fontSize: 12,
    color: '#666',
    width: 35,
  },
  cpmMaxValue: {
    fontSize: 12,
    color: '#666',
    width: 35,
    textAlign: 'right',
  },
  cpmSliderTrack: {
    flex: 1,
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    marginHorizontal: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cpmSliderStep: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    borderWidth: 1,
    borderColor: '#d0d0d0',
    marginTop: -6,
  },
  cpmSliderStepActive: {
    backgroundColor: '#4A00E0',
    borderColor: '#3700A3',
  },
  cpmHelpText: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  strategyContainer: {
    marginVertical: 15,
  },
  strategyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  strategyOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  strategyOption: {
    width: '31%',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  strategyName: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 8,
    marginBottom: 4,
  },
  strategyMultiplier: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  inputHelpText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  trendingTopicsContainer: {
    marginVertical: 15,
  },
  trendingScroll: {
    marginTop: 10,
  },
  trendingTopic: {
    backgroundColor: '#F0F4FF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  trendingTopicName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A00E0',
    marginBottom: 4,
  },
  trendingTopicMultiplier: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
  },
  trendingTopicSelected: {
    backgroundColor: '#E0E7FF',
    borderColor: '#4A00E0',
  },
  trendingTopicNameSelected: {
    color: '#4A00E0',
    fontWeight: 'bold',
  },
  trendingTopicMultiplierSelected: {
    color: '#4A00E0',
    fontWeight: 'bold',
  },
  compoundContainer: {
    marginVertical: 15,
  },
  compoundTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  growthChartPlaceholder: {
    height: 120,
    marginBottom: 15,
    borderRadius: 10,
    overflow: 'hidden',
  },
  growthChart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  growthChartLabel: {
    fontSize: 14,
    color: 'white',
    marginBottom: 8,
  },
  growthChartValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  breakdownTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  breakdownTotalLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  breakdownTotalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A00E0',
  },
  breakdownDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  breakdownDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  resultMetricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  resultRateText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  creatorScoreContainer: {
    marginBottom: 15,
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  scoreTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  scoreValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A00E0',
  },
  scoreProgressContainer: {
    height: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  scoreProgressBar: {
    height: '100%',
    width: '100%',
  },
  scoreProgressFill: {
    height: '100%',
    backgroundColor: '#4A00E0',
    borderRadius: 5,
  },
  scoreMetricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  scoreMetric: {
    flex: 1,
    alignItems: 'center',
  },
  scoreMetricValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  scoreMetricLabel: {
    fontSize: 10,
    color: '#666',
  },
  scoreBoostText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  referralContainer: {
    marginBottom: 15,
  },
  referralTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  referralInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  referralInfoItem: {
    flex: 1,
    alignItems: 'center',
  },
  referralLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  referralValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  referralProgressContainer: {
    marginTop: 10,
    marginBottom: 10,
  },
  referralProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  referralProgressTitle: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  referralProgressLevel: {
    fontSize: 12,
    color: '#FF5722',
    fontWeight: 'bold',
  },
  referralProgressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  referralProgressFill: {
    height: '100%',
    backgroundColor: '#FF5722',
    borderRadius: 4,
  },
  referralTiersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  referralTierText: {
    fontSize: 10,
    color: '#666',
  },
  referralTierInfo: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
    width: '100%',
    backgroundColor: 'transparent',
  },
  categoryHeaderWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingTop: 8,
  },
  categoryHeader: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  categoryHeaderBadge: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginLeft: 10,
  },
  categoryHeaderBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  categoriesTabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
    width: '100%',
  },
  categoryTab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedCategoryTab: {
    borderBottomWidth: 0,
  },
  categoryTabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#999',
  },
  selectedCategoryTabText: {
    color: '#6A3DE8',
    fontWeight: '700',
  },
  categoryActiveIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
    height: 2,
    backgroundColor: '#6A3DE8',
    borderRadius: 1,
  },
  earningGridContainer: {
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 16,
    width: '100%',
  },
  earningCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    margin: 4,
    width: '47%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  earningCardLocked: {
    opacity: 0.8,
    position: 'relative',
    overflow: 'hidden',
  },
  earningIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  earningTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 6,
  },
  earningDescription: {
    fontSize: 13,
    color: '#777',
    marginBottom: 8,
    lineHeight: 18,
  },
  earningRewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  earningRewardText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#B8860B',
    marginLeft: 4,
  },
  earningRewardUnit: {
    fontSize: 12,
    fontWeight: '400',
    color: '#B8860B',
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  unlockText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 8,
    marginBottom: 16,
  },
  seeAllButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6A3DE8',
    marginRight: 4,
  },
});

export default EarningsHubScreen; 