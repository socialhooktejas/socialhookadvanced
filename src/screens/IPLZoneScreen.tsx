import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  Dimensions,
  StatusBar,
  FlatList
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '../utils/navigationCompatibility';

// We need width for some styles calculations
const { width } = Dimensions.get('window');

// IPL Teams data
const IPL_TEAMS = [
  {
    id: 'csk',
    name: 'Chennai Super Kings',
    shortName: 'CSK',
    color: '#FFFF00',
    secondaryColor: '#0081E9',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default, // Placeholder, would be replaced with actual logo
    captain: 'MS Dhoni',
    fanCount: 28500000,
  },
  {
    id: 'mi',
    name: 'Mumbai Indians',
    shortName: 'MI',
    color: '#004BA0',
    secondaryColor: '#D1AB3E',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default,
    captain: 'Rohit Sharma',
    fanCount: 26700000,
  },
  {
    id: 'rcb',
    name: 'Royal Challengers Bangalore',
    shortName: 'RCB',
    color: '#EC1C24',
    secondaryColor: '#000000',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default,
    captain: 'Faf du Plessis',
    fanCount: 25300000,
  },
  {
    id: 'kkr',
    name: 'Kolkata Knight Riders',
    shortName: 'KKR',
    color: '#3A225D',
    secondaryColor: '#D4AF37',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default,
    captain: 'Shreyas Iyer',
    fanCount: 22100000,
  },
  {
    id: 'dc',
    name: 'Delhi Capitals',
    shortName: 'DC',
    color: '#0078BC',
    secondaryColor: '#EF1B23',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default,
    captain: 'Rishabh Pant',
    fanCount: 18900000,
  },
  {
    id: 'rr',
    name: 'Rajasthan Royals',
    shortName: 'RR',
    color: '#254AA5',
    secondaryColor: '#FF69B4',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default,
    captain: 'Sanju Samson',
    fanCount: 17500000,
  },
  {
    id: 'pbks',
    name: 'Punjab Kings',
    shortName: 'PBKS',
    color: '#ED1B24',
    secondaryColor: '#A7A9AC',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default,
    captain: 'Shikhar Dhawan',
    fanCount: 16800000,
  },
  {
    id: 'srh',
    name: 'Sunrisers Hyderabad',
    shortName: 'SRH',
    color: '#FF822A',
    secondaryColor: '#000000',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default,
    captain: 'Kane Williamson',
    fanCount: 16200000,
  },
  {
    id: 'gt',
    name: 'Gujarat Titans',
    shortName: 'GT',
    color: '#1B2133',
    secondaryColor: '#0B4973',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default,
    captain: 'Hardik Pandya',
    fanCount: 12500000,
  },
  {
    id: 'lsg',
    name: 'Lucknow Super Giants',
    shortName: 'LSG',
    color: '#A72056',
    secondaryColor: '#FFCC00',
    logo: require('../assets/placeholder/images/quiz-bg-placeholder.png.js').default,
    captain: 'KL Rahul',
    fanCount: 11800000,
  },
];

// IPL Fan Groups data
const IPL_GROUPS = [
  {
    id: '1',
    name: 'CSK Fan Club',
    teamId: 'csk',
    members: 12500,
    active: true,
    description: 'Official fan club for Chennai Super Kings supporters',
    recentActivity: 'Match discussion: CSK vs MI'
  },
  {
    id: '2',
    name: 'Mumbai Indians Warriors',
    teamId: 'mi',
    members: 11800,
    active: true,
    description: 'Mumbai Indians fans unite here',
    recentActivity: 'Player analysis: Jasprit Bumrah'
  },
  {
    id: '3',
    name: 'RCB Forever',
    teamId: 'rcb',
    members: 10900,
    active: true,
    description: 'Royal Challengers Bangalore dedicated fans',
    recentActivity: 'Highlight reel: Virat Kohli'
  },
  {
    id: '4',
    name: 'Knight Riders United',
    teamId: 'kkr',
    members: 9700,
    active: true,
    description: 'For the loyal fans of Kolkata Knight Riders',
    recentActivity: 'Poll: Best KKR captain of all time'
  },
  {
    id: '5',
    name: 'Delhi Capitals Supporters',
    teamId: 'dc',
    members: 8500,
    active: true,
    description: 'Delhi Capitals fan community',
    recentActivity: "Discussion: DC bowling attack"
  },
  {
    id: '6',
    name: 'Royals Fans',
    teamId: 'rr',
    members: 7800,
    active: true,
    description: 'Rajasthan Royals supporters group',
    recentActivity: 'Match prediction: RR vs PBKS'
  },
  {
    id: '7',
    name: 'Punjab Kings Legion',
    teamId: 'pbks',
    members: 7200,
    active: true,
    description: 'Punjab Kings fans discussion forum',
    recentActivity: 'Player spotlight: Arshdeep Singh'
  },
  {
    id: '8',
    name: 'Orange Army',
    teamId: 'srh',
    members: 6900,
    active: true,
    description: 'Sunrisers Hyderabad fan club',
    recentActivity: 'Team analysis: SRH bowling'
  },
  {
    id: '9',
    name: 'Titans Tribe',
    teamId: 'gt',
    members: 5300,
    active: true,
    description: 'Gujarat Titans supporters group',
    recentActivity: 'Match recap: GT vs LSG'
  },
  {
    id: '10',
    name: 'Super Giants Fans',
    teamId: 'lsg',
    members: 4800,
    active: true,
    description: 'Lucknow Super Giants fan community',
    recentActivity: 'Player transfer news discussion'
  },
];

// Add IPL Matches data
const IPL_MATCHES = [
  {
    id: '1',
    team1: 'mi',
    team2: 'csk',
    date: 'Today, 7:30 PM',
    venue: 'Wankhede Stadium, Mumbai',
    isLive: true,
    team1Score: '120/3 (14.2)',
    team2Score: 'Yet to bat',
  },
  {
    id: '2',
    team1: 'rcb',
    team2: 'kkr',
    date: 'Tomorrow, 7:30 PM',
    venue: 'M. Chinnaswamy Stadium, Bangalore',
    isLive: false,
  },
  {
    id: '3',
    team1: 'dc',
    team2: 'pbks',
    date: 'Apr 15, 3:30 PM',
    venue: 'Arun Jaitley Stadium, Delhi',
    isLive: false,
  },
];

// Define types for our data
interface IPLTeam {
  id: string;
  name: string;
  shortName: string;
  color: string;
  secondaryColor: string;
  logo: any;
  captain: string;
  fanCount: number;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface IPLGroup {
  id: string;
  name: string;
  teamId: string;
  members: number;
  active: boolean;
  description: string;
  recentActivity: string;
}

interface IPLMatch {
  id: string;
  team1: string;
  team2: string;
  date: string;
  venue: string;
  isLive: boolean;
  team1Score?: string;
  team2Score?: string;
}

// Stories section removed as requested

const IPLZoneScreen = () => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _navigation = useNavigation(); // Prefix with underscore since it's unused
  // Use underscore prefix for unused variables
  const [_activeTab, _setActiveTab] = useState('teams');
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
  
  const getTeamById = (id: string): IPLTeam | undefined => {
    return IPL_TEAMS.find(team => team.id === id);
  };

  // Playful header with animated elements
  const renderHeader = () => {
    // Animated header opacity based on scroll
    const headerOpacity = scrollY.interpolate({
      inputRange: [0, 100],
      outputRange: [1, 0.9],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
      <LinearGradient
          colors={['#6A11CB', '#2575FC']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
        style={styles.headerGradient}
      >
          <View style={styles.headerContent}>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>IPL ZONE</Text>
              <Text style={styles.headerSubtitle}>Catch all the action! 🏏</Text>
          </View>
          
            <View style={styles.liveUsersContainer}>
              <View style={styles.liveUserIndicator}>
                <View style={styles.liveUserDot} />
          </View>
              <Text style={styles.liveUsersText}>2.7L Live</Text>
        </View>
        </View>
        </LinearGradient>
      </Animated.View>
  );
  };
  
  // Full-screen match cards with playful design
  const renderMatchCard = ({ item }: { item: IPLMatch }) => {
    const team1 = getTeamById(item.team1);
    const team2 = getTeamById(item.team2);
    
    if (!team1 || !team2) return null;
    
    return (
      <View style={styles.matchCard}>
          <LinearGradient
          colors={[
            '#FF416C',
            '#FF4B2B'
          ]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
            style={styles.matchCardGradient}
          >
          {/* Match status indicator with playful design */}
          <View style={styles.matchCardHeader}>
            {item.isLive ? (
              <View style={styles.liveIndicatorContainer}>
                <View style={styles.liveIndicatorDot} />
                <Text style={styles.liveIndicatorText}>LIVE NOW</Text>
              </View>
            ) : (
              <View style={styles.upcomingContainer}>
                <MaterialIcons name="event" size={16} color="#FFFFFF" />
                <Text style={styles.matchDateText}>{item.date}</Text>
              </View>
            )}
            <View style={styles.venueContainer}>
                <MaterialIcons name="location-on" size={14} color="#FFFFFF" />
                <Text style={styles.matchVenueText}>{item.venue}</Text>
              </View>
              </View>
          
          {/* Teams with playful visuals */}
          <View style={styles.matchTeamsContainer}>
            <View style={styles.teamContainer}>
              <View style={[styles.teamLogoWrapper, { backgroundColor: team1.color }]}>
                <View style={styles.teamLogoContainer}>
                  <FontAwesome5 name="shield-alt" size={40} color="#FFFFFF" />
                </View>
              </View>
              <Text style={styles.teamNameText}>{team1.shortName}</Text>
              {item.team1Score && (
                <Text style={styles.teamScoreText}>{item.team1Score}</Text>
              )}
            </View>
            
              <View style={styles.vsContainer}>
              <View style={styles.vsCircle}>
                <Text style={styles.vsText}>VS</Text>
              </View>
              </View>
              
            <View style={styles.teamContainer}>
              <View style={[styles.teamLogoWrapper, { backgroundColor: team2.color }]}>
                <View style={styles.teamLogoContainer}>
                  <FontAwesome5 name="shield-alt" size={40} color="#FFFFFF" />
                </View>
              </View>
              <Text style={styles.teamNameText}>{team2.shortName}</Text>
              {item.team2Score && (
                <Text style={styles.teamScoreText}>{item.team2Score}</Text>
              )}
              </View>
            </View>
            
          {/* Watch button with playful design */}
          <TouchableOpacity 
            style={[
              styles.watchButton,
              item.isLive ? styles.liveWatchButton : {}
            ]}
          >
            <MaterialIcons 
              name={item.isLive ? "play-circle-filled" : "notifications"} 
              size={20} 
              color="#FFFFFF" 
              style={styles.watchButtonIcon}
            />
            <Text style={styles.watchButtonText}>
              {item.isLive ? 'Watch Live' : 'Remind Me'}
                </Text>
            </TouchableOpacity>
          </LinearGradient>
      </View>
    );
  };
  
  // Matches slider section with playful design
  const renderMatches = () => (
    <View style={styles.matchesSection}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleContainer}>
          <MaterialIcons name="sports-cricket" size={24} color="#FF4B2B" />
          <Text style={styles.sectionTitle}>Matches</Text>
        </View>
        <TouchableOpacity style={styles.seeAllButton}>
          <Text style={styles.seeAllText}>See All</Text>
          <MaterialIcons name="arrow-forward" size={16} color="#FF4B2B" />
        </TouchableOpacity>
      </View>
      
    <FlatList
      data={IPL_MATCHES}
      renderItem={renderMatchCard}
        keyExtractor={item => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        snapToInterval={width - 40}
        decelerationRate="fast"
        contentContainerStyle={styles.matchesListContent}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
      />
      
      <View style={styles.paginationContainer}>
        {IPL_MATCHES.map((_, i) => {
          const inputRange = [
            (i - 1) * (width - 40),
            i * (width - 40),
            (i + 1) * (width - 40),
          ];
          
          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 16, 8],
            extrapolate: 'clamp',
          });
          
          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.4, 1, 0.4],
            extrapolate: 'clamp',
          });
    
    return (
      <Animated.View 
              key={`dot-${i}`}
        style={[
                styles.paginationDot,
                { width: dotWidth, opacity },
              ]}
            />
          );
        })}
              </View>
                </View>
  );

  // Teams grid with playful Duolingo-inspired cards
  const renderTeamItem = ({ item }: { item: IPLTeam }) => {
                      const group = IPL_GROUPS.find(g => g.teamId === item.id);
    const memberCount = group ? group.members : 0;
    
    return (
      <TouchableOpacity style={styles.teamItem}>
        <View style={styles.teamItemContent}>
          {/* Team logo with playful design */}
          <View style={[styles.teamLogoBackground, { backgroundColor: item.color }]}>
            <FontAwesome5 name="shield-alt" size={30} color={item.secondaryColor} />
                </View>
          
          {/* Team info with compact design */}
          <View style={styles.teamCompactInfo}>
            <Text style={styles.teamItemName} numberOfLines={1}>
              {item.name}
            </Text>
            
            <View style={styles.teamMetaRow}>
              <View style={styles.teamMetaItem}>
                <FontAwesome5 name="users" size={10} color="#AAA" />
                <Text style={styles.teamMetaText}>
                  {(item.fanCount / 1000000).toFixed(1)}M
                </Text>
              </View>
              
              <View style={styles.teamMetaDot} />
              
              <View style={styles.teamMetaItem}>
                <FontAwesome5 name="user-friends" size={10} color="#AAA" />
                <Text style={styles.teamMetaText}>
                  {memberCount.toLocaleString()}
                </Text>
          </View>
          
              <View style={styles.teamMetaDot} />
              
              <View style={styles.teamMetaItem}>
                <FontAwesome5 name="crown" size={10} color="#AAA" />
                <Text style={styles.teamMetaText}>
                  {item.captain.split(' ')[0]}
                </Text>
              </View>
            </View>
          </View>
          
          {/* Follow button with playful design */}
          <TouchableOpacity 
            style={[styles.teamFollowButton, { backgroundColor: item.color }]}
          >
            <FontAwesome5 name="plus" size={12} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      
      <LinearGradient
        colors={['#141E30', '#243B55']}
        style={styles.background}
      >
        {renderHeader()}
        
        <Animated.ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={16}
        >
          {renderMatches()}
          
          <View style={styles.teamsSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <MaterialIcons name="groups" size={24} color="#FF4B2B" />
                <Text style={styles.sectionTitle}>Teams</Text>
          </View>
              <TouchableOpacity style={styles.filterButton}>
                <MaterialIcons name="filter-list" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={IPL_TEAMS}
              renderItem={renderTeamItem}
              keyExtractor={item => item.id}
              numColumns={1}
              scrollEnabled={false}
              contentContainerStyle={styles.teamsGrid}
            />
          </View>
        </Animated.ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141E30',
  },
  background: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerGradient: {
    paddingTop: StatusBar.currentHeight || 40,
    paddingBottom: 12,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
  },
  liveUsersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,75,43,0.3)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  liveUserIndicator: {
    marginRight: 6,
  },
  liveUserDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4B2B',
  },
  liveUsersText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingTop: (StatusBar.currentHeight || 40) + 60, // Header height + status bar
  },
  // Matches styles
  matchesSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  seeAllText: {
    color: '#FF4B2B',
    fontSize: 14,
    marginRight: 4,
  },
  matchesListContent: {
    paddingHorizontal: 20,
  },
  matchCard: {
    width: width - 40,
    marginHorizontal: 10,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  matchCardGradient: {
    padding: 16,
    borderRadius: 20,
  },
  matchCardHeader: {
    marginBottom: 16,
  },
  upcomingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  venueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  liveIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    marginRight: 4,
  },
  liveIndicatorText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  matchDateText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  matchVenueText: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.8,
    marginLeft: 4,
  },
  matchTeamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 20,
  },
  teamContainer: {
    alignItems: 'center',
    flex: 2,
  },
  teamLogoWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  teamLogoContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  teamNameText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  teamScoreText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  vsContainer: {
    flex: 1,
    alignItems: 'center',
  },
  vsCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vsText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  watchButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  watchButtonIcon: {
    marginRight: 8,
  },
  liveWatchButton: {
    backgroundColor: '#FF4B2B',
  },
  watchButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4B2B',
    marginHorizontal: 4,
  },
  // Teams section
  teamsSection: {
    paddingBottom: 24,
  },
  filterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  teamsGrid: {
    paddingHorizontal: 16,
  },
  teamItem: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  teamItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  teamLogoBackground: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  teamCompactInfo: {
    flex: 1,
  },
  teamItemName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  teamMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  teamMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  teamMetaText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginLeft: 4,
  },
  teamMetaDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#AAA',
    marginHorizontal: 6,
  },
  teamFollowButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default IPLZoneScreen; 