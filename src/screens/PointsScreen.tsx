import React from 'react';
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
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const CARD_MARGIN = 8;
const CARD_WIDTH = (width - 48) / 2;

const GRADIENT_COLORS = {
  primary: '#7047EB',
  secondary: '#5C33CF',
  accent: '#FFB547',
  success: '#00C48C',
  warning: '#FF647C',
  user: '#4CAF50',
  creator: '#2196F3',
  webmaster: '#9C27B0',
  admin: '#FF9800',
};

const PointsScreen = () => {
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = React.useState<'user' | 'creator' | 'webmaster' | 'admin'>('user');

  interface EarningOption {
    title: string;
    description: string;
    icon: string;
    color: string;
  }

  const earningOptions: Record<typeof selectedCategory, EarningOption[]> = {
    user: [
      {
        title: 'Read Blogs & Articles',
        description: '2 points per blog/article read',
        icon: 'book-open-page-variant',
        color: GRADIENT_COLORS.user,
      },
      {
        title: 'Competition Rewards',
        description: '70% earnings from group competitions',
        icon: 'trophy-variant',
        color: GRADIENT_COLORS.user,
      },
      {
        title: 'Refer Friends',
        description: 'Earn points for each referral',
        icon: 'account-multiple-plus',
        color: GRADIENT_COLORS.user,
      },
      {
        title: 'Quiz Victories',
        description: '75% earnings from quiz wins',
        icon: 'head-question',
        color: GRADIENT_COLORS.user,
      },
    ],
    creator: [
      {
        title: 'Content Engagement',
        description: 'Earn from comments & shares',
        icon: 'thumb-up',
        color: GRADIENT_COLORS.creator,
      },
      {
        title: 'Top 10 Content',
        description: 'Special earnings for best content',
        icon: 'star',
        color: GRADIENT_COLORS.creator,
      },
      {
        title: 'Blog Writing',
        description: '1 point per blog read',
        icon: 'pencil',
        color: GRADIENT_COLORS.creator,
      },
      {
        title: 'Premium Content',
        description: 'Earn from paywall content',
        icon: 'lock',
        color: GRADIENT_COLORS.creator,
      },
    ],
    webmaster: [
      {
        title: 'Traffic Rewards',
        description: 'Earn from referred visits',
        icon: 'trending-up',
        color: GRADIENT_COLORS.webmaster,
      },
      {
        title: 'Ad Revenue Share',
        description: 'Share revenue from landing pages',
        icon: 'cash-multiple',
        color: GRADIENT_COLORS.webmaster,
      },
      {
        title: 'Content Distribution',
        description: 'Earn from shared platform content',
        icon: 'share-variant',
        color: GRADIENT_COLORS.webmaster,
      },
    ],
    admin: [
      {
        title: 'Group Management',
        description: 'Earnings from normal groups',
        icon: 'account-group',
        color: GRADIENT_COLORS.admin,
      },
      {
        title: 'Dynamic Groups',
        description: '30% monthly group earnings',
        icon: 'chart-timeline-variant',
        color: GRADIENT_COLORS.admin,
      },
      {
        title: 'Premium Groups',
        description: 'Revenue from subscriptions',
        icon: 'crown',
        color: GRADIENT_COLORS.admin,
      },
    ],
  };

  const renderEarningCard = ({ title, description, icon, color }: EarningOption) => (
    <View style={[styles.earningCard, { borderLeftColor: color }]}>
      <View style={styles.earningIconContainer}>
        <MaterialCommunityIcons name={icon} size={24} color={color} />
      </View>
      <View style={styles.earningContent}>
        <Text style={styles.earningTitle}>{title}</Text>
        <Text style={styles.earningDescription}>{description}</Text>
      </View>
    </View>
  );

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
  };

  const renderPointCard = ({ label, value, icon, color }: { label: string; value: number; icon: string; color: string }) => (
    <View style={[styles.pointCard, { borderLeftColor: color, borderLeftWidth: 3 }]}>
      <View style={styles.pointCardHeader}>
        <MaterialCommunityIcons name={icon} size={20} color={color} />
        <Text style={styles.pointValue}>{value.toLocaleString()}</Text>
      </View>
      <View style={styles.labelContainer}>
        <Text style={styles.pointLabel}>{label}</Text>
        <TouchableOpacity onPress={() => console.log(`Info about ${label}`)} style={styles.infoButton}>
          <MaterialCommunityIcons name="information-outline" size={16} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={GRADIENT_COLORS.primary}
        translucent
      />
      <View style={styles.headerContainer}>
        <SafeAreaView style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.title}>SocialHook Coins</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={() => console.log('Show history')} style={styles.headerButton}>
              <MaterialCommunityIcons name="history" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => console.log('Add coins')} style={styles.headerButton}>
              <MaterialCommunityIcons name="plus-circle" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.balanceContainer}>
          <View style={styles.balanceRow}>
            <MaterialCommunityIcons name="currency-usd-circle" size={40} color={GRADIENT_COLORS.accent} style={styles.coinIcon} />
            <Text style={styles.balanceValue}>{pointsData.currentPoints}</Text>
            <View style={styles.conversionContainer}>
              <MaterialCommunityIcons name="equal" size={24} color="#666" />
              <Text style={styles.conversionText}>≈ ${(pointsData.currentPoints * 0.001).toFixed(2)}</Text>
            </View>
          </View>

          <Text style={styles.usageText}>
            Use your points to purchase subscriptions, send to friends, or convert them to cash. Each 1000 points equals $1.
          </Text>

          <TouchableOpacity style={styles.convertButton}>
            <Text style={styles.convertButtonText}>Convert to Cash</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Statistics</Text>
        <View style={styles.pointsGrid}>
          {renderPointCard({ 
            label: 'Earned', 
            value: pointsData.earnedPoints,
            icon: 'star',
            color: GRADIENT_COLORS.primary
          })}
          {renderPointCard({ 
            label: 'Purchased', 
            value: pointsData.boughtPoints,
            icon: 'cart',
            color: GRADIENT_COLORS.success
          })}
          {renderPointCard({ 
            label: 'Received', 
            value: pointsData.receivedPoints,
            icon: 'gift',
            color: GRADIENT_COLORS.accent
          })}
          {renderPointCard({ 
            label: 'Spent', 
            value: pointsData.spentPoints,
            icon: 'shopping',
            color: GRADIENT_COLORS.warning
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ways to Earn</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            <TouchableOpacity 
              style={[styles.categoryButton, selectedCategory === 'user' && styles.categoryButtonActive]} 
              onPress={() => setSelectedCategory('user')}
            >
              <MaterialCommunityIcons name="account" size={16} color={selectedCategory === 'user' ? '#fff' : '#666'} />
              <Text style={[styles.categoryButtonText, selectedCategory === 'user' && styles.categoryButtonTextActive]}>
                Users
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.categoryButton, selectedCategory === 'creator' && styles.categoryButtonActive]} 
              onPress={() => setSelectedCategory('creator')}
            >
              <MaterialCommunityIcons name="pencil-box-multiple" size={16} color={selectedCategory === 'creator' ? '#fff' : '#666'} />
              <Text style={[styles.categoryButtonText, selectedCategory === 'creator' && styles.categoryButtonTextActive]}>
                Creators
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.categoryButton, selectedCategory === 'webmaster' && styles.categoryButtonActive]} 
              onPress={() => setSelectedCategory('webmaster')}
            >
              <MaterialCommunityIcons name="web" size={16} color={selectedCategory === 'webmaster' ? '#fff' : '#666'} />
              <Text style={[styles.categoryButtonText, selectedCategory === 'webmaster' && styles.categoryButtonTextActive]}>
                Webmasters
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.categoryButton, selectedCategory === 'admin' && styles.categoryButtonActive]} 
              onPress={() => setSelectedCategory('admin')}
            >
              <MaterialCommunityIcons name="shield-account" size={16} color={selectedCategory === 'admin' ? '#fff' : '#666'} />
              <Text style={[styles.categoryButtonText, selectedCategory === 'admin' && styles.categoryButtonTextActive]}>
                Community Admin
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <View style={styles.earnGrid}>
          {earningOptions[selectedCategory].map((option: EarningOption, index: number) => (
            <TouchableOpacity 
              key={index} 
              style={[
                styles.earnCard,
                index % 2 === 0 ? styles.earnCardLeft : styles.earnCardRight
              ]}
              onPress={() => console.log(option.title)}
            >
              <View style={[styles.earnIconContainer, { backgroundColor: `${option.color}15` }]}>
                <MaterialCommunityIcons name={option.icon} size={24} color={option.color} />
              </View>
              <Text style={styles.earnTitle}>{option.title}</Text>
              <Text style={styles.earnPoints}>{option.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  headerContainer: {
    backgroundColor: GRADIENT_COLORS.primary,
    paddingTop: Platform.OS === 'ios' ? 45 : StatusBar.currentHeight,
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  levelCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rankText: {
    fontSize: 16,
    color: GRADIENT_COLORS.primary,
    fontWeight: '600',
  },
  levelText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E6',
    padding: 8,
    borderRadius: 12,
  },
  streakText: {
    marginLeft: 4,
    color: GRADIENT_COLORS.accent,
    fontWeight: '600',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: GRADIENT_COLORS.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  balanceContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  coinIcon: {
    marginRight: 12,
  },
  balanceValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#333',
  },
  conversionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  conversionText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
    marginLeft: 8,
  },
  usageText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
    marginBottom: 24,
  },
  convertButton: {
    backgroundColor: GRADIENT_COLORS.primary,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  convertButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  pointsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: -CARD_MARGIN,
  },
  pointCard: {
    width: CARD_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    margin: CARD_MARGIN,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  pointCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  pointValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pointLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  infoButton: {
    padding: 4,
  },
  earnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  earnCard: {
    width: (width - 48) / 2,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    margin: 8,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  earnCardLeft: {
    marginRight: 4,
  },
  earnCardRight: {
    marginLeft: 4,
  },
  earnIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  earnTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
    textAlign: 'center',
  },
  earnPoints: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    lineHeight: 14,
  },
  categoryScroll: {
    marginHorizontal: -16,
  },
  categoryTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: GRADIENT_COLORS.primary,
  },
  categoryButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginLeft: 4,
  },
  categoryButtonTextActive: {
    color: '#fff',
  },
  earningCardsContainer: {
    marginBottom: 24,
  },
  earningCardWrapper: {
    marginBottom: 12,
  },
  earningCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  earningIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  earningContent: {
    flex: 1,
  },
  earningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  earningDescription: {
    fontSize: 14,
    color: '#666',
  },
});

export default PointsScreen;
