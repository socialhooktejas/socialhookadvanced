import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../utils/theme';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';

// Import icons
const backIcon = require('../assets/icons/back.png');

// Screen dimensions
const { width, height } = Dimensions.get('window');

// Sample data for analytics
const ANALYTICS_DATA = {
  contentPerformance: {
    views: [15200, 18500, 22000, 25300, 32100, 38200, 42100],
    engagement: [8.2, 8.5, 9.0, 9.3, 9.8, 10.2, 10.5],
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    bestTimeToPost: [
      { day: 'Monday', time: '6:00 PM', engagement: 12.3 },
      { day: 'Wednesday', time: '7:30 PM', engagement: 14.5 },
      { day: 'Saturday', time: '2:00 PM', engagement: 15.2 },
    ],
  },
  audienceInsights: {
    demographics: [
      { age: '13-17', percentage: 12 },
      { age: '18-24', percentage: 45 },
      { age: '25-34', percentage: 28 },
      { age: '35-44', percentage: 10 },
      { age: '45+', percentage: 5 },
    ],
    topLocations: [
      { location: 'United States', percentage: 35 },
      { location: 'India', percentage: 18 },
      { location: 'Brazil', percentage: 12 },
      { location: 'United Kingdom', percentage: 8 },
      { location: 'Canada', percentage: 7 },
    ],
    devices: [
      { type: 'Mobile', percentage: 78 },
      { type: 'Desktop', percentage: 18 },
      { type: 'Tablet', percentage: 4 },
    ],
  },
  contentStrategy: {
    topPerformingTags: [
      { tag: '#technology', uses: 28, avgEngagement: 12.5 },
      { tag: '#coding', uses: 22, avgEngagement: 11.8 },
      { tag: '#webdev', uses: 19, avgEngagement: 10.2 },
      { tag: '#programming', uses: 17, avgEngagement: 9.5 },
      { tag: '#javascript', uses: 15, avgEngagement: 8.9 },
    ],
    topContentTypes: [
      { type: 'Tutorial Videos', engagement: 14.2 },
      { type: 'Code Reviews', engagement: 12.3 },
      { type: 'Project Showcases', engagement: 11.7 },
      { type: 'Industry News', engagement: 9.4 },
      { type: 'Programming Tips', engagement: 8.8 },
    ],
    trending: [
      { topic: 'AI Development', relevance: 92, growth: '+15%' },
      { topic: 'React Native', relevance: 87, growth: '+8%' },
      { topic: 'Blockchain', relevance: 83, growth: '+12%' },
      { topic: 'Cloud Computing', relevance: 78, growth: '+5%' },
      { topic: 'Cybersecurity', relevance: 76, growth: '+9%' },
    ],
  },
  monetization: {
    revenueByContent: [
      { type: 'Sponsored', amount: 1250 },
      { type: 'Ad Revenue', amount: 950 },
      { type: 'Memberships', amount: 750 },
      { type: 'Tips', amount: 350 },
      { type: 'Merchandise', amount: 200 },
    ],
    revenueHistory: [1200, 1500, 1850, 2100, 2650, 2900, 3200],
    predictedGrowth: [3200, 3600, 4100, 4700, 5400, 6200, 7100],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
  },
};

// Analytics recommendation data
const RECOMMENDATIONS = [
  {
    id: '1',
    title: 'Increase engagement with Q&A sessions',
    description: 'Your audience responds well to interactive content. Try hosting more Q&A sessions to boost engagement by up to 25%.',
    metric: '+25% Engagement',
    icon: 'question-circle',
    color: '#4285F4',
  },
  {
    id: '2',
    title: 'Optimize posting time',
    description: 'Based on your audience activity, posting on Wednesday at 7:30 PM could increase your reach by 18%.',
    metric: '+18% Reach',
    icon: 'clock-o',
    color: '#34A853',
  },
  {
    id: '3',
    title: 'Focus on tutorial content',
    description: 'Tutorial videos outperform other content types by 35%. Consider creating more educational content.',
    metric: '+35% Performance',
    icon: 'graduation-cap',
    color: '#FBBC05',
  },
  {
    id: '4',
    title: 'Expand to US audience',
    description: 'Content tailored to US viewers could tap into a growing market and increase your monetization by 22%.',
    metric: '+22% Revenue',
    icon: 'globe',
    color: '#EA4335',
  },
];

const chartConfig = {
  backgroundColor: '#ffffff',
  backgroundGradientFrom: '#ffffff',
  backgroundGradientTo: '#ffffff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(74, 0, 224, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  style: {
    borderRadius: 16,
  },
  propsForDots: {
    r: '6',
    strokeWidth: '2',
    stroke: '#4A00E0',
  },
};

const AdvancedAnalyticsScreen = () => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [timeframe, setTimeframe] = useState('weekly'); // weekly, monthly, yearly

  useEffect(() => {
    // Simulating data loading
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Image source={backIcon} style={styles.backIcon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Advanced Analytics</Text>
      </View>
      
      <View style={styles.headerRight}>
        <TouchableOpacity style={styles.headerButton}>
          <MaterialIcons name="date-range" size={24} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerButton}>
          <MaterialIcons name="more-vert" size={24} color="#333" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTimeframeSelector = () => (
    <View style={styles.timeframeContainer}>
      <TouchableOpacity 
        style={[styles.timeframeOption, timeframe === 'weekly' && styles.timeframeActive]}
        onPress={() => setTimeframe('weekly')}
      >
        <Text style={[styles.timeframeText, timeframe === 'weekly' && styles.timeframeTextActive]}>Week</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.timeframeOption, timeframe === 'monthly' && styles.timeframeActive]}
        onPress={() => setTimeframe('monthly')}
      >
        <Text style={[styles.timeframeText, timeframe === 'monthly' && styles.timeframeTextActive]}>Month</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.timeframeOption, timeframe === 'yearly' && styles.timeframeActive]}
        onPress={() => setTimeframe('yearly')}
      >
        <Text style={[styles.timeframeText, timeframe === 'yearly' && styles.timeframeTextActive]}>Year</Text>
      </TouchableOpacity>
    </View>
  );

  const renderInsightCard = ({ item }) => (
    <LinearGradient
      colors={['#ffffff', '#f8f9ff']}
      style={styles.insightCard}
    >
      <View style={[styles.insightIconContainer, { backgroundColor: item.color + '20' }]}>
        <FontAwesome name={item.icon} size={24} color={item.color} />
      </View>
      <View style={styles.insightContent}>
        <Text style={styles.insightTitle}>{item.title}</Text>
        <Text style={styles.insightDescription}>{item.description}</Text>
      </View>
      <View style={[styles.metricBadge, { backgroundColor: item.color + '15' }]}>
        <Text style={[styles.metricText, { color: item.color }]}>{item.metric}</Text>
      </View>
    </LinearGradient>
  );

  const renderNavTabs = () => (
    <View style={styles.tabContainer}>
      <TouchableOpacity 
        style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
        onPress={() => setActiveTab('overview')}
      >
        <Text style={[styles.tabText, activeTab === 'overview' && styles.activeTabText]}>Overview</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.tab, activeTab === 'audience' && styles.activeTab]}
        onPress={() => setActiveTab('audience')}
      >
        <Text style={[styles.tabText, activeTab === 'audience' && styles.activeTabText]}>Audience</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.tab, activeTab === 'content' && styles.activeTab]}
        onPress={() => setActiveTab('content')}
      >
        <Text style={[styles.tabText, activeTab === 'content' && styles.activeTabText]}>Content</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.tab, activeTab === 'revenue' && styles.activeTab]}
        onPress={() => setActiveTab('revenue')}
      >
        <Text style={[styles.tabText, activeTab === 'revenue' && styles.activeTabText]}>Revenue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStatCards = () => (
    <View style={styles.statCardsContainer}>
      <View style={styles.statCardRow}>
        <LinearGradient 
          colors={['#4A00E0', '#8E2DE2']} 
          start={{x: 0, y: 0}} 
          end={{x: 1, y: 0}}
          style={styles.statCard}
        >
          <View style={styles.statCardContent}>
            <Text style={styles.statLabel}>Total Views</Text>
            <Text style={styles.statValue}>193.4K</Text>
            <Text style={styles.statChange}>↑ 18.2%</Text>
          </View>
          <View style={styles.statIconContainer}>
            <MaterialIcons name="visibility" size={28} color="#ffffff80" />
          </View>
        </LinearGradient>

        <LinearGradient 
          colors={['#00C6FB', '#005BEA']} 
          start={{x: 0, y: 0}} 
          end={{x: 1, y: 0}}
          style={styles.statCard}
        >
          <View style={styles.statCardContent}>
            <Text style={styles.statLabel}>Engagement</Text>
            <Text style={styles.statValue}>10.5%</Text>
            <Text style={styles.statChange}>↑ 5.3%</Text>
          </View>
          <View style={styles.statIconContainer}>
            <MaterialIcons name="thumb-up" size={28} color="#ffffff80" />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.statCardRow}>
        <LinearGradient 
          colors={['#F857A6', '#FF5858']} 
          start={{x: 0, y: 0}} 
          end={{x: 1, y: 0}}
          style={styles.statCard}
        >
          <View style={styles.statCardContent}>
            <Text style={styles.statLabel}>New Followers</Text>
            <Text style={styles.statValue}>2,845</Text>
            <Text style={styles.statChange}>↑ 12.7%</Text>
          </View>
          <View style={styles.statIconContainer}>
            <MaterialIcons name="person-add" size={28} color="#ffffff80" />
          </View>
        </LinearGradient>

        <LinearGradient 
          colors={['#11998E', '#38EF7D']} 
          start={{x: 0, y: 0}} 
          end={{x: 1, y: 0}}
          style={styles.statCard}
        >
          <View style={styles.statCardContent}>
            <Text style={styles.statLabel}>Revenue</Text>
            <Text style={styles.statValue}>$3,200</Text>
            <Text style={styles.statChange}>↑ 23.5%</Text>
          </View>
          <View style={styles.statIconContainer}>
            <MaterialIcons name="attach-money" size={28} color="#ffffff80" />
          </View>
        </LinearGradient>
      </View>
    </View>
  );

  const renderPerformanceChart = () => (
    <View style={styles.chartContainer}>
      <View style={styles.chartHeader}>
        <Text style={styles.chartTitle}>Performance Trends</Text>
        <TouchableOpacity style={styles.chartAction}>
          <MaterialIcons name="info-outline" size={20} color="#666" />
        </TouchableOpacity>
      </View>
      
      <LineChart
        data={{
          labels: ANALYTICS_DATA.contentPerformance.daysOfWeek,
          datasets: [
            {
              data: ANALYTICS_DATA.contentPerformance.views.map(v => v / 1000), // Convert to K for display
              color: (opacity = 1) => `rgba(74, 0, 224, ${opacity})`,
              strokeWidth: 2
            }
          ],
          legend: ['Views (K)']
        }}
        width={width - 32}
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
      />
    </View>
  );

  const renderRevenueChart = () => (
    <View style={styles.chartContainer}>
      <View style={styles.chartHeader}>
        <Text style={styles.chartTitle}>Revenue & Projections</Text>
        <TouchableOpacity style={styles.chartAction}>
          <MaterialIcons name="info-outline" size={20} color="#666" />
        </TouchableOpacity>
      </View>
      
      <LineChart
        data={{
          labels: ANALYTICS_DATA.monetization.months,
          datasets: [
            {
              data: ANALYTICS_DATA.monetization.revenueHistory,
              color: (opacity = 1) => `rgba(74, 0, 224, ${opacity})`,
              strokeWidth: 2
            },
            {
              data: ANALYTICS_DATA.monetization.predictedGrowth,
              color: (opacity = 1) => `rgba(255, 88, 88, ${opacity})`,
              strokeWidth: 2
            }
          ],
          legend: ['Actual', 'Projected']
        }}
        width={width - 32}
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
      />
    </View>
  );

  const renderTagsSection = () => (
    <View style={styles.tagsContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Top Performing Tags</Text>
        <TouchableOpacity style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>View All</Text>
          <MaterialIcons name="chevron-right" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.tagsList}>
        {ANALYTICS_DATA.contentStrategy.topPerformingTags.map((item, index) => (
          <View key={index} style={styles.tagItem}>
            <Text style={styles.tagName}>{item.tag}</Text>
            <View style={styles.tagMetrics}>
              <Text style={styles.tagUses}>{item.uses} uses</Text>
              <Text style={styles.tagEngagement}>{item.avgEngagement}% eng.</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderRecommendations = () => (
    <View style={styles.recommendationsContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Personalized Insights</Text>
        <TouchableOpacity style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>View All</Text>
          <MaterialIcons name="chevron-right" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={RECOMMENDATIONS}
        renderItem={renderInsightCard}
        keyExtractor={item => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.recommendationsList}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent={true} />
      {renderHeader()}
      {renderNavTabs()}
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading analytics data...</Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {renderTimeframeSelector()}
          {renderStatCards()}
          {renderPerformanceChart()}
          {renderRecommendations()}
          {renderTagsSection()}
          {renderRevenueChart()}
          
          <View style={styles.footer}/>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: StatusBar.currentHeight || 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    height: 56,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 4,
  },
  backIcon: {
    width: 24,
    height: 24,
    tintColor: '#333',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  headerRight: {
    flexDirection: 'row',
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingHorizontal: 8,
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  timeframeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  timeframeOption: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginHorizontal: 4,
    backgroundColor: '#f5f5f5',
  },
  timeframeActive: {
    backgroundColor: colors.primary + '20',
  },
  timeframeText: {
    fontSize: 14,
    color: '#666',
  },
  timeframeTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  statCardsContainer: {
    padding: 16,
  },
  statCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    width: (width - 48) / 2,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statCardContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  statChange: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  chartAction: {
    padding: 4,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionAction: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionActionText: {
    fontSize: 14,
    color: colors.primary,
    marginRight: 4,
  },
  recommendationsContainer: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  recommendationsList: {
    paddingRight: 16,
  },
  insightCard: {
    width: width * 0.85,
    borderRadius: 16,
    padding: 16,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  insightIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  insightContent: {
    marginBottom: 12,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  insightDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  metricBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  metricText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  tagsContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tagsList: {
    marginTop: 8,
  },
  tagItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tagName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  tagMetrics: {
    flexDirection: 'row',
  },
  tagUses: {
    fontSize: 12,
    color: '#666',
    marginRight: 12,
  },
  tagEngagement: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500',
  },
  footer: {
    height: 40,
  },
});

export default AdvancedAnalyticsScreen; 