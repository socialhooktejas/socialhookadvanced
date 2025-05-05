import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Platform,
  Dimensions,
  Animated,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

const GRADIENT_COLORS = {
  primary: ['#7047EB', '#5C33CF'],
  secondary: ['#5C33CF', '#4A29A8'],
  accent: ['#FFB547', '#FF9800'],
  success: ['#00C48C', '#00A376'],
  warning: ['#FF647C', '#E5546C'],
  user: ['#4CAF50', '#3C8C40'],
  creator: ['#2196F3', '#1976D2'],
  webmaster: ['#9C27B0', '#7B1FA2'],
  admin: ['#FF9800', '#F57C00'],
  background: ['#21295C', '#1B2146'],
  card: ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)'],
};

const PointsScreen = () => {
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState<'user' | 'creator' | 'webmaster' | 'admin'>('user');
  const [showDailyBonus, setShowDailyBonus] = useState(true);
  const coinRotation = useRef(new Animated.Value(0)).current;
  const balanceScale = useRef(new Animated.Value(1)).current;
  
  // Animate coin spin and balance pulse effect
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(coinRotation, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true
        }),
        Animated.timing(coinRotation, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true
        })
      ])
    ).start();
    
    // Pulse animation for balance
    Animated.sequence([
      Animated.timing(balanceScale, {
        toValue: 1.05,
        duration: 300,
        useNativeDriver: true
      }),
      Animated.timing(balanceScale, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      })
    ]).start();
  }, [coinRotation, balanceScale]);

  // Transform for coin spin effect
  const spin = coinRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  interface EarningOption {
    title: string;
    description: string;
    icon: string;
    color: string[];
    pointsPerAction: number;
    actionName: string;
    isUnlocked: boolean;
  }

  const earningOptions: Record<typeof selectedCategory, EarningOption[]> = {
    user: [
      {
        title: 'Read Blogs & Articles',
        description: 'Get rewarded for staying informed',
        icon: 'menu-book',
        color: GRADIENT_COLORS.user,
        pointsPerAction: 2,
        actionName: 'per article',
        isUnlocked: true,
      },
      {
        title: 'Competition Rewards',
        description: 'Win big in group challenges',
        icon: 'emoji-events',
        color: GRADIENT_COLORS.user,
        pointsPerAction: 70,
        actionName: 'per win',
        isUnlocked: true,
      },
      {
        title: 'Refer Friends',
        description: 'Grow your network, earn coins',
        icon: 'group-add',
        color: GRADIENT_COLORS.user,
        pointsPerAction: 100,
        actionName: 'per friend',
        isUnlocked: true,
      },
      {
        title: 'Daily Check-in',
        description: 'Stay active, get rewarded',
        icon: 'fact-check',
        color: GRADIENT_COLORS.user,
        pointsPerAction: 5,
        actionName: 'daily',
        isUnlocked: true,
      },
      {
        title: 'Quiz Victories',
        description: 'Show off your knowledge',
        icon: 'quiz',
        color: GRADIENT_COLORS.user,
        pointsPerAction: 25,
        actionName: 'per quiz',
        isUnlocked: true,
      },
      {
        title: 'Watch Video Ads',
        description: 'Quick rewards for your time',
        icon: 'ondemand-video',
        color: GRADIENT_COLORS.user,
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
        color: GRADIENT_COLORS.creator,
        pointsPerAction: 0.5,
        actionName: 'per like',
        isUnlocked: true,
      },
      {
        title: 'Top 10 Content',
        description: 'Create viral posts for bonuses',
        icon: 'stars',
        color: GRADIENT_COLORS.creator,
        pointsPerAction: 200,
        actionName: 'per feature',
        isUnlocked: true,
      },
      {
        title: 'Blog Writing',
        description: 'Earn from your articles',
        icon: 'edit-note',
        color: GRADIENT_COLORS.creator,
        pointsPerAction: 1,
        actionName: 'per read',
        isUnlocked: true,
      },
      {
        title: 'Premium Content',
        description: 'Exclusive content for subscribers',
        icon: 'workspace-premium',
        color: GRADIENT_COLORS.creator,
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
        color: GRADIENT_COLORS.webmaster,
        pointsPerAction: 0.1,
        actionName: 'per visit',
        isUnlocked: true,
      },
      {
        title: 'Ad Revenue Share',
        description: 'Earn from your landing pages',
        icon: 'attach-money',
        color: GRADIENT_COLORS.webmaster,
        pointsPerAction: 60,
        actionName: '% of revenue',
        isUnlocked: true,
      },
      {
        title: 'Content Distribution',
        description: 'Spread platform content',
        icon: 'share',
        color: GRADIENT_COLORS.webmaster,
        pointsPerAction: 5,
        actionName: 'per share',
        isUnlocked: true,
      },
      {
        title: 'SEO Performance',
        description: 'Rank higher, earn more',
        icon: 'analytics',
        color: GRADIENT_COLORS.webmaster,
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
        color: GRADIENT_COLORS.admin,
        pointsPerAction: 2,
        actionName: 'per member',
        isUnlocked: true,
      },
      {
        title: 'Dynamic Groups',
        description: 'Create trending discussions',
        icon: 'insights',
        color: GRADIENT_COLORS.admin,
        pointsPerAction: 30,
        actionName: '% of earnings',
        isUnlocked: true,
      },
      {
        title: 'Premium Groups',
        description: 'Exclusive paid communities',
        icon: 'star-rate',
        color: GRADIENT_COLORS.admin,
        pointsPerAction: 250,
        actionName: 'per subscriber',
        isUnlocked: false,
      },
      {
        title: 'Moderation Actions',
        description: 'Keep platform safe & quality high',
        icon: 'security',
        color: GRADIENT_COLORS.admin,
        pointsPerAction: 5,
        actionName: 'per action',
        isUnlocked: true,
      },
    ],
  };

  const pointsData = {
    currentPoints: 1250,
    earnedPoints: 2500,
    boughtPoints: 500,
    receivedPoints: 300,
    spentPoints: 800,
    retrievedPoints: 50,
    sentPoints: 200,
    convertedPoints: 100,
    pendingConversionPoints: 300,
    level: 5,
    nextLevelPoints: 2000,
    rank: "Gold Member",
    dailyStreak: 7,
    totalTransactions: 45,
    weeklyEarnings: [120, 80, 95, 210, 150, 90, 105],
    weeklyGoal: 1000,
    currentProgress: 850,
  };

  const milestones = [
    { coins: 500, reward: 'Bronze Badge', isCompleted: true },
    { coins: 1000, reward: 'Silver Badge', isCompleted: true },
    { coins: 2000, reward: 'Gold Badge', isCompleted: false },
    { coins: 5000, reward: 'Platinum Badge', isCompleted: false },
    { coins: 10000, reward: 'Diamond Badge', isCompleted: false },
  ];

  // Render the main header with balance information
  const renderHeader = () => (
    <LinearGradient 
      colors={GRADIENT_COLORS.primary}
      style={styles.headerContainer}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
        <SafeAreaView style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.title}>SocialHook Coins</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={() => console.log('Show history')} style={styles.headerButton}>
            <MaterialIcons name="history" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => console.log('Add coins')} style={styles.headerButton}>
            <MaterialIcons name="add-circle" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        <View style={styles.balanceContainer}>
        <Animated.View style={[styles.balanceRow, { transform: [{ scale: balanceScale }] }]}>
          <Animated.View style={{ transform: [{ rotateY: spin }] }}>
            <View style={styles.coinIconContainer}>
              <MaterialIcons name="monetization-on" size={50} color="#FFD700" />
            </View>
          </Animated.View>
          <View style={styles.balanceTextContainer}>
            <Text style={styles.balanceLabel}>Your Balance</Text>
            <Text style={styles.balanceValue}>{pointsData.currentPoints.toLocaleString()}</Text>
          </View>
            <View style={styles.conversionContainer}>
            <MaterialIcons name="swap-horiz" size={20} color="#fff" />
              <Text style={styles.conversionText}>≈ ${(pointsData.currentPoints * 0.001).toFixed(2)}</Text>
            </View>
        </Animated.View>

        <View style={styles.balanceActions}>
          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={GRADIENT_COLORS.success}
              style={styles.actionButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <MaterialIcons name="add" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Buy Coins</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={GRADIENT_COLORS.accent}
              style={styles.actionButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <MaterialIcons name="send" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Send</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={['#2196F3', '#1976D2']}
              style={styles.actionButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <MaterialIcons name="account-balance-wallet" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Cashout</Text>
            </LinearGradient>
          </TouchableOpacity>
          </View>
      </View>
    </LinearGradient>
  );

  // Render earning cards
  const renderEarningCard = (option: EarningOption) => (
    <TouchableOpacity 
      style={[styles.earningCard, !option.isUnlocked && styles.lockedCard]}
      onPress={() => console.log(`Selected earning option: ${option.title}`)}
    >
      <LinearGradient
        colors={option.isUnlocked ? option.color : ['#4A4A4A', '#2A2A2A']}
        style={styles.earningCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.earningIconContainer}>
          <MaterialIcons name={option.icon as any} size={24} color="#fff" />
        </View>
        
        <View style={styles.earningContent}>
          <View style={styles.earningTitleRow}>
            <Text style={styles.earningTitle}>{option.title}</Text>
            {!option.isUnlocked && (
              <MaterialIcons name="lock" size={16} color="#aaa" />
            )}
          </View>
          
          <Text style={styles.earningDescription}>{option.description}</Text>
          
          <View style={styles.earningRewardContainer}>
            <MaterialIcons name="toll" size={16} color="#FFD700" />
            <Text style={styles.earningReward}>
              {option.pointsPerAction} coins {option.actionName}
          </Text>
          </View>
        </View>
        
        {option.isUnlocked ? (
          <TouchableOpacity style={styles.earnNowButton}>
            <Text style={styles.earnNowText}>Earn Now</Text>
            <MaterialIcons name="arrow-forward-ios" size={12} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.unlockButton}>
            <Text style={styles.unlockText}>Unlock</Text>
            <MaterialIcons name="lock-open" size={12} color="#aaa" />
          </TouchableOpacity>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
  
  // Render stats card
  const renderPointCard = ({ 
    label, 
    value, 
    icon, 
    color 
  }: { 
    label: string; 
    value: number; 
    icon: string; 
    color: string[] 
  }) => (
    <View style={styles.pointCard}>
      <LinearGradient
        colors={color}
        style={styles.pointCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.pointCardHeader}>
          <MaterialIcons name={icon as any} size={20} color="#fff" />
          <Text style={styles.pointValue}>{value.toLocaleString()}</Text>
        </View>

        <View style={styles.labelContainer}>
          <Text style={styles.pointLabel}>{label}</Text>
          <TouchableOpacity 
            onPress={() => console.log(`Info about ${label}`)} 
            style={styles.infoButton}
          >
            <MaterialIcons name="info-outline" size={16} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );

  // Render daily bonus card
  const renderDailyBonus = () => {
    if (!showDailyBonus) return null;
    
    return (
      <TouchableOpacity 
        style={styles.dailyBonusCard}
        onPress={() => {
          // Claim daily bonus logic would go here
          setShowDailyBonus(false);
        }}
      >
        <LinearGradient
          colors={GRADIENT_COLORS.accent}
          style={styles.dailyBonusGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.dailyBonusContent}>
            <View style={styles.dailyBonusIconContainer}>
              <MaterialIcons name="local-fire-department" size={40} color="#fff" />
              <View style={styles.streakBadge}>
                <Text style={styles.streakText}>{pointsData.dailyStreak}</Text>
              </View>
            </View>
            
            <View style={styles.dailyBonusInfo}>
              <Text style={styles.dailyBonusTitle}>Daily Bonus Ready!</Text>
              <Text style={styles.dailyBonusDescription}>
                {pointsData.dailyStreak < 7 
                  ? `Claim now and keep your ${pointsData.dailyStreak}-day streak going!` 
                  : 'Wow! 7-day streak bonus available!'}
              </Text>
              
              <View style={styles.dailyBonusAmount}>
                <MaterialIcons name="toll" size={20} color="#FFD700" />
                <Text style={styles.bonusValue}>
                  +{pointsData.dailyStreak < 7 ? 5 + (pointsData.dailyStreak * 2) : 25} coins
                </Text>
              </View>
            </View>
            
            <View style={styles.claimButtonContainer}>
              <MaterialIcons name="touch-app" size={24} color="#fff" />
              <Text style={styles.claimButtonText}>CLAIM</Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  // Render weekly progress
  const renderWeeklyProgress = () => {
    const progress = (pointsData.currentProgress / pointsData.weeklyGoal) * 100;
    
    return (
      <View style={styles.weeklyProgressContainer}>
        <View style={styles.weeklyProgressHeader}>
          <Text style={styles.weeklyProgressTitle}>Weekly Goal</Text>
          <Text style={styles.weeklyProgressValue}>
            {pointsData.currentProgress}/{pointsData.weeklyGoal} coins
          </Text>
        </View>
        
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarBackground} />
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
          
          {milestones.map((milestone, index) => {
            const milestonePosition = (milestone.coins / pointsData.weeklyGoal) * 100;
            if (milestonePosition <= 100) {
              return (
                <View 
                  key={index}
                  style={[
                    styles.milestoneMark,
                    { left: `${milestonePosition}%` },
                    milestone.isCompleted && styles.completedMilestone
                  ]}
                />
              );
            }
            return null;
          })}
        </View>
        
        <View style={styles.milestonesLabels}>
          {milestones.map((milestone, index) => {
            const milestonePosition = (milestone.coins / pointsData.weeklyGoal) * 100;
            if (milestonePosition <= 100) {
              return (
                <View 
                  key={index} 
                  style={[
                    styles.milestoneLabel,
                    { left: `${milestonePosition}%` }
                  ]}
                >
                  <MaterialIcons 
                    name={milestone.isCompleted ? "verified" : "circle"} 
                    size={16} 
                    color={milestone.isCompleted ? "#4CAF50" : "#aaa"} 
                  />
                  <Text style={[
                    styles.milestoneLabelText,
                    milestone.isCompleted && styles.completedMilestoneText
                  ]}>
                    {milestone.coins}
                  </Text>
                </View>
              );
            }
            return null;
          })}
        </View>
      </View>
    );
  };

  // Render earning categories
  const renderCategories = () => (
    <View style={styles.categoriesContainer}>
      <Text style={styles.sectionTitle}>Earning Categories</Text>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScrollContent}
      >
        {(['user', 'creator', 'webmaster', 'admin'] as const).map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.selectedCategoryButton
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <LinearGradient
              colors={
                selectedCategory === category 
                  ? GRADIENT_COLORS[category] 
                  : ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.1)']
              }
              style={styles.categoryGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <MaterialIcons 
                name={
                  category === 'user' ? 'person' : 
                  category === 'creator' ? 'create' :
                  category === 'webmaster' ? 'language' : 'admin-panel-settings'
                } 
                size={24} 
                color={selectedCategory === category ? '#fff' : '#aaa'} 
              />
              <Text style={[
                styles.categoryText,
                selectedCategory === category && styles.selectedCategoryText
              ]}>
                {category === 'webmaster' ? 'Web' : category.charAt(0).toUpperCase() + category.slice(1)}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />
      
      {renderHeader()}
      
      <LinearGradient
        colors={GRADIENT_COLORS.background}
        style={styles.mainContainer}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
        <View style={styles.pointsGrid}>
          {renderPointCard({ 
            label: 'Earned', 
            value: pointsData.earnedPoints,
              icon: 'emoji-events',
            color: GRADIENT_COLORS.primary
          })}
          {renderPointCard({ 
            label: 'Purchased', 
            value: pointsData.boughtPoints,
              icon: 'shopping-cart',
            color: GRADIENT_COLORS.success
          })}
          {renderPointCard({ 
            label: 'Received', 
            value: pointsData.receivedPoints,
              icon: 'call-received',
              color: GRADIENT_COLORS.creator
          })}
          {renderPointCard({ 
            label: 'Spent', 
            value: pointsData.spentPoints,
              icon: 'shopping-bag',
            color: GRADIENT_COLORS.warning
          })}
        </View>

          {renderDailyBonus()}
          
          {renderWeeklyProgress()}
          
          {renderCategories()}
          
          <View style={styles.earningOptionsContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ways to Earn</Text>
              <TouchableOpacity style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>See All</Text>
                <MaterialIcons name="chevron-right" size={16} color="#aaa" />
            </TouchableOpacity>
            </View>
            
            <View style={styles.earningOptionsGrid}>
              {earningOptions[selectedCategory].map((option, index) => (
                <View key={index} style={styles.earningCardWrapper}>
                  {renderEarningCard(option)}
                </View>
              ))}
            </View>
          </View>
          
          <View style={styles.statsContainer}>
            <Text style={styles.sectionTitle}>Your Stats</Text>
            
            <View style={styles.levelInfoContainer}>
              <View style={styles.levelBadgeContainer}>
                <LinearGradient
                  colors={GRADIENT_COLORS.accent}
                  style={styles.levelBadge}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.levelNumber}>{pointsData.level}</Text>
                </LinearGradient>
                <Text style={styles.levelLabel}>Level</Text>
        </View>

              <View style={styles.rankContainer}>
                <Text style={styles.rankLabel}>Current Rank</Text>
                <Text style={styles.rankValue}>{pointsData.rank}</Text>
                <View style={styles.levelProgressContainer}>
                  <View style={styles.levelProgressBar}>
                    <View 
              style={[
                        styles.levelProgressFill,
                        { width: `${(pointsData.currentPoints / pointsData.nextLevelPoints) * 100}%` }
              ]}
                    />
              </View>
                  <Text style={styles.nextLevelText}>
                    {pointsData.nextLevelPoints - pointsData.currentPoints} coins to Level {pointsData.level + 1}
                  </Text>
                </View>
              </View>
            </View>
        </View>
      </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#21295C',
  },
  mainContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  headerContainer: {
    paddingTop: Platform.OS === 'ios' ? 0 : StatusBar.currentHeight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
  },
  backButton: {
    marginRight: 12,
  },
  headerButton: {
    marginLeft: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  balanceContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  coinIconContainer: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  balanceValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  conversionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  conversionText: {
    color: '#fff',
    marginLeft: 4,
    fontWeight: '500',
  },
  balanceActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 6,
  },
  usageText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginVertical: 12,
    textAlign: 'center',
  },
  convertButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 10,
  },
  convertButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginRight: 4,
  },
  // Daily bonus styles
  dailyBonusCard: {
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  dailyBonusGradient: {
    borderRadius: 12,
  },
  dailyBonusContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  dailyBonusIconContainer: {
    position: 'relative',
    marginRight: 16,
  },
  streakBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: '#FF5722',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  streakText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 10,
  },
  dailyBonusInfo: {
    flex: 1,
  },
  dailyBonusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  dailyBonusDescription: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 6,
  },
  dailyBonusAmount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bonusValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 6,
  },
  claimButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  claimButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 6,
  },
  // Weekly progress styles
  weeklyProgressContainer: {
    margin: 16,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
  },
  weeklyProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  weeklyProgressTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  weeklyProgressValue: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
  },
  progressBarContainer: {
    height: 10,
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 5,
    position: 'relative',
    marginBottom: 16,
  },
  progressBarBackground: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 5,
  },
  progressBarFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 5,
  },
  milestoneMark: {
    position: 'absolute',
    width: 12,
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 6,
    top: -1,
    marginLeft: -6,
  },
  completedMilestone: {
    backgroundColor: '#FFD700',
    borderWidth: 1,
    borderColor: '#fff',
  },
  milestonesLabels: {
    position: 'relative',
    width: '100%',
    height: 20,
  },
  milestoneLabel: {
    position: 'absolute',
    alignItems: 'center',
    marginLeft: -10,
  },
  milestoneLabelText: {
    color: '#aaa',
    fontSize: 10,
  },
  completedMilestoneText: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  // Categories styles
  categoriesContainer: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  categoriesScrollContent: {
    paddingRight: 16,
  },
  categoryButton: {
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },
  selectedCategoryButton: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.7)',
  },
  categoryGradient: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    height: 70,
    width: 100,
  },
  categoryText: {
    color: '#aaa',
    marginTop: 6,
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  // Earning options styles
  earningOptionsContainer: {
    margin: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    color: '#aaa',
    marginRight: 4,
  },
  earningOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  earningCardWrapper: {
    width: '50%',
    padding: 8,
  },
  earningCard: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  lockedCard: {
    opacity: 0.8,
  },
  earningCardGradient: {
    padding: 12,
  },
  earningIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  earningContent: {
    marginVertical: 8,
  },
  earningTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  earningTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 4,
  },
  earningDescription: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginBottom: 6,
  },
  earningRewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  earningReward: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  earnNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingVertical: 6,
    marginTop: 8,
  },
  earnNowText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
    marginRight: 4,
  },
  unlockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 6,
    marginTop: 8,
  },
  unlockText: {
    color: '#aaa',
    fontWeight: '600',
    fontSize: 12,
    marginRight: 4,
  },
  // Stats styles
  statsContainer: {
    margin: 16,
  },
  levelInfoContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  levelBadgeContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  levelBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  levelNumber: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  levelLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  rankContainer: {
    flex: 1,
  },
  rankLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  rankValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  levelProgressContainer: {
    marginTop: 6,
  },
  levelProgressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 3,
    marginBottom: 6,
  },
  levelProgressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  nextLevelText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
  },
  pointsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  pointCard: {
    width: '50%',
    padding: 8,
  },
  pointCardGradient: {
    borderRadius: 12,
    padding: 12,
  },
  pointCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  pointValue: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    marginLeft: 8,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pointLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
  },
  infoButton: {
    padding: 4,
  },
});

export default PointsScreen;
