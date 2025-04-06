import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StatusBar,
  Image,
  FlatList,
  SafeAreaView,
  Alert,
  Platform,
  ToastAndroid,
  Modal,
  Switch,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useNavigation, useRoute } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';

// Define types for route params
type RouteParams = {
  searchQuery?: string;
};

// Default websites for dark web dashboard
const QUICK_LAUNCH_TILES = [
  {
    id: 'torrents',
    title: 'Torrents',
    icon: 'download-network',
    color: '#FF5722',
    urls: [
      { name: '1337x', url: 'https://1337x.to/' },
      { name: 'RARBG', url: 'https://rarbg.to/' },
      { name: 'The Pirate Bay', url: 'https://thepiratebay.org/' },
      { name: 'TorrentGalaxy', url: 'https://torrentgalaxy.to/' },
    ]
  },
  {
    id: 'reddit',
    title: 'Reddit',
    icon: 'reddit',
    color: '#FF4500',
    urls: [
      { name: 'Piracy', url: 'https://www.reddit.com/r/Piracy/' },
      { name: 'Technology', url: 'https://www.reddit.com/r/technology/' },
      { name: 'Privacy', url: 'https://www.reddit.com/r/privacy/' },
      { name: 'Freebies', url: 'https://www.reddit.com/r/freebies/' },
    ]
  },
  {
    id: 'apks',
    title: 'APKs',
    icon: 'android',
    color: '#3DDC84',
    urls: [
      { name: 'APKMirror', url: 'https://www.apkmirror.com/' },
      { name: 'APKPure', url: 'https://apkpure.com/' },
      { name: 'F-Droid', url: 'https://f-droid.org/' },
      { name: 'Mobilism', url: 'https://forum.mobilism.org/' },
    ]
  },
  {
    id: 'anime',
    title: 'Anime',
    icon: 'play-circle-outline',
    color: '#FF9800',
    urls: [
      { name: 'Nyaa', url: 'https://nyaa.si/' },
      { name: 'Crunchyroll', url: 'https://www.crunchyroll.com/' },
      { name: 'GoGoAnime', url: 'https://gogoanime.fi/' },
      { name: '9Anime', url: 'https://9anime.to/' },
    ]
  },
  {
    id: 'books',
    title: 'Books',
    icon: 'book',
    color: '#2196F3',
    urls: [
      { name: 'Z-Library', url: 'https://zlibrary.to/' },
      { name: 'Project Gutenberg', url: 'https://www.gutenberg.org/' },
      { name: 'Library Genesis', url: 'http://libgen.rs/' },
      { name: 'Internet Archive', url: 'https://archive.org/details/texts' },
    ]
  },
  {
    id: 'news',
    title: 'News',
    icon: 'newspaper',
    color: '#607D8B',
    urls: [
      { name: 'Reuters', url: 'https://www.reuters.com/' },
      { name: 'AP News', url: 'https://apnews.com/' },
      { name: 'BBC', url: 'https://www.bbc.com/news' },
      { name: 'Al Jazeera', url: 'https://www.aljazeera.com/' },
    ]
  },
  {
    id: 'tech',
    title: 'Tech',
    icon: 'developer-board',
    color: '#9C27B0',
    urls: [
      { name: 'GitHub', url: 'https://github.com/' },
      { name: 'Stack Overflow', url: 'https://stackoverflow.com/' },
      { name: 'Hacker News', url: 'https://news.ycombinator.com/' },
      { name: 'TechCrunch', url: 'https://techcrunch.com/' },
    ]
  },
  {
    id: 'movies',
    title: 'Movies',
    icon: 'movie',
    color: '#E91E63',
    urls: [
      { name: 'IMDb', url: 'https://www.imdb.com/' },
      { name: 'Rotten Tomatoes', url: 'https://www.rottentomatoes.com/' },
      { name: 'JustWatch', url: 'https://www.justwatch.com/' },
      { name: 'Trakt', url: 'https://trakt.tv/' },
    ]
  },
];

// Mirror status sample data
const MIRROR_STATUS = [
  { id: '1', name: 'The Pirate Bay', status: 'online', lastChecked: '2 min ago', url: 'https://thepiratebay.org' },
  { id: '2', name: 'RARBG', status: 'offline', lastChecked: '5 min ago', url: 'https://rarbg.to' },
  { id: '3', name: '1337x', status: 'online', lastChecked: '1 min ago', url: 'https://1337x.to' },
  { id: '4', name: 'TorrentGalaxy', status: 'online', lastChecked: '3 min ago', url: 'https://torrentgalaxy.to' },
  { id: '5', name: 'Nyaa', status: 'online', lastChecked: '7 min ago', url: 'https://nyaa.si' },
];

// RSS feed sample data
const RSS_FEEDS = [
  { id: '1', title: 'Latest HDTV Releases', source: 'RARBG', time: '15 min ago' },
  { id: '2', title: 'NordVPN Security Breach', source: 'TorrentFreak', time: '2 hours ago' },
  { id: '3', title: 'New Privacy-Focused Browser', source: 'Hacker News', time: '4 hours ago' },
  { id: '4', title: 'Top 10 Privacy Tools in 2025', source: 'PrivacyTools', time: '1 day ago' },
  { id: '5', title: 'How to Stay Anonymous Online', source: 'Digital Trends', time: '2 days ago' },
];

const ScraperScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as RouteParams;
  
  // Enhanced state variables
  const [searchQuery, setSearchQuery] = useState(params?.searchQuery || '');
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchEngine, setSearchEngine] = useState('all');
  const [activeView, setActiveView] = useState<'results' | 'dashboard'>('dashboard');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [safeSearch, setSafeSearch] = useState(true);
  const [dateRange, setDateRange] = useState('any');
  
  // Advanced search state
  const [advancedFilters, setAdvancedFilters] = useState({
    exactPhrase: '',
    mustInclude: '',
    mustExclude: '',
    fileType: 'any',
    inTitle: false,
    inUrl: false,
    siteSearch: '',
  });
  
  // Mirror status state
  const [mirrors, setMirrors] = useState(MIRROR_STATUS);
  const [rssFeeds, setRssFeeds] = useState(RSS_FEEDS);
  const [quickLaunchTiles, setQuickLaunchTiles] = useState(QUICK_LAUNCH_TILES);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Enhanced search with feedback and analytics
  const handleSearch = () => {
    if (!searchQuery.trim()) {
      Alert.alert('Search Error', 'Please enter a search query');
      return;
    }
    
    setIsLoading(true);
    setActiveView('results');
    
    // Track search analytics
    const searchData = {
      query: searchQuery,
      category: selectedCategory,
      engine: searchEngine,
      filters: advancedFilters,
      timestamp: new Date().toISOString()
    };
    
    // Log search in history
    const searchHistory = [...(getSearchHistory() || [])];
    if (searchHistory.length > 100) searchHistory.pop();
    searchHistory.unshift({
      query: searchQuery,
      category: selectedCategory,
      timestamp: Date.now()
    });
    saveSearchHistory(searchHistory);
    
    // Simulate search progress with visual feedback
    let progressValue = 0;
    const interval = setInterval(() => {
      progressValue += 0.1;
      // Update progress UI here
      if (progressValue >= 1) {
        clearInterval(interval);
        // Generate search results
        const results = generateMockResults(searchQuery);
        setSearchResults(results);
        setIsLoading(false);
        
        // Alert user when search is complete
        if (Platform.OS === 'android') {
          ToastAndroid.show(`Found ${results.length} results for "${searchQuery}"`, ToastAndroid.SHORT);
        }
      }
    }, 150);
  };
  
  // Get search history from storage
  const getSearchHistory = () => {
    // This would use AsyncStorage in a real implementation
    return [];
  };
  
  // Save search history to storage
  const saveSearchHistory = (history: any[]) => {
    // This would use AsyncStorage in a real implementation
  };
  
  // Function to refresh mirror status
  const refreshMirrorStatus = () => {
    setIsLoading(true);
    
    // Simulate refresh
    setTimeout(() => {
      const updatedMirrors = [...mirrors];
      updatedMirrors.forEach(mirror => {
        mirror.status = Math.random() > 0.3 ? 'online' : 'offline';
        mirror.lastChecked = '1 min ago';
      });
      setMirrors(updatedMirrors);
      setIsLoading(false);
      
      ToastAndroid.show('Mirror status updated', ToastAndroid.SHORT);
    }, 1500);
  };
  
  // Function to test mirror speeds
  const testMirrorSpeeds = () => {
    setIsLoading(true);
    
    // Simulate speed test
    setTimeout(() => {
      const updatedMirrors = [...mirrors];
      updatedMirrors.forEach(mirror => {
        mirror.speed = Math.floor(Math.random() * 300 + 50) + 'ms';
      });
      setMirrors(updatedMirrors);
      setIsLoading(false);
      
      ToastAndroid.show('Mirror speeds tested', ToastAndroid.SHORT);
    }, 2000);
  };
  
  // Function to render enhanced filter modal
  const renderFilterModal = () => {
    return (
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.filterModalOverlay}>
          <View style={styles.filterModalContent}>
            <View style={styles.filterModalHeader}>
              <Text style={styles.filterModalTitle}>Advanced Search</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.filterModalBody}>
              <Text style={styles.filterSectionTitle}>Search Options</Text>
              
              <View style={styles.filterInputGroup}>
                <Text style={styles.filterLabel}>Exact phrase</Text>
                <TextInput
                  style={styles.filterInput}
                  value={advancedFilters.exactPhrase}
                  onChangeText={(text) => setAdvancedFilters({...advancedFilters, exactPhrase: text})}
                  placeholder="Exact phrase match"
                  placeholderTextColor="#999"
                />
              </View>
              
              <View style={styles.filterInputGroup}>
                <Text style={styles.filterLabel}>Must include</Text>
                <TextInput
                  style={styles.filterInput}
                  value={advancedFilters.mustInclude}
                  onChangeText={(text) => setAdvancedFilters({...advancedFilters, mustInclude: text})}
                  placeholder="Must include these words"
                  placeholderTextColor="#999"
                />
              </View>
              
              <View style={styles.filterInputGroup}>
                <Text style={styles.filterLabel}>Must exclude</Text>
                <TextInput
                  style={styles.filterInput}
                  value={advancedFilters.mustExclude}
                  onChangeText={(text) => setAdvancedFilters({...advancedFilters, mustExclude: text})}
                  placeholder="Exclude these words"
                  placeholderTextColor="#999"
                />
              </View>
              
              <View style={styles.filterInputGroup}>
                <Text style={styles.filterLabel}>Site search</Text>
                <TextInput
                  style={styles.filterInput}
                  value={advancedFilters.siteSearch}
                  onChangeText={(text) => setAdvancedFilters({...advancedFilters, siteSearch: text})}
                  placeholder="Search specific site (e.g., example.com)"
                  placeholderTextColor="#999"
                />
              </View>
              
              <View style={styles.filterCheckboxGroup}>
                <Text style={styles.filterLabel}>Search in</Text>
                <View style={styles.checkboxRow}>
                  <TouchableOpacity
                    style={styles.checkbox}
                    onPress={() => setAdvancedFilters({...advancedFilters, inTitle: !advancedFilters.inTitle})}
                  >
                    <MaterialIcons 
                      name={advancedFilters.inTitle ? "check-box" : "check-box-outline-blank"} 
                      size={24} 
                      color="#FF5722" 
                    />
                    <Text style={styles.checkboxLabel}>Title only</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.checkbox}
                    onPress={() => setAdvancedFilters({...advancedFilters, inUrl: !advancedFilters.inUrl})}
                  >
                    <MaterialIcons 
                      name={advancedFilters.inUrl ? "check-box" : "check-box-outline-blank"} 
                      size={24} 
                      color="#FF5722" 
                    />
                    <Text style={styles.checkboxLabel}>URL only</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              <View style={styles.filterDropdownGroup}>
                <Text style={styles.filterLabel}>File Type</Text>
                <View style={styles.filterDropdown}>
                  <Picker
                    selectedValue={advancedFilters.fileType}
                    style={{color: '#FFF', width: '100%'}}
                    dropdownIconColor="#FFF"
                    onValueChange={(itemValue) => setAdvancedFilters({...advancedFilters, fileType: itemValue})}
                  >
                    <Picker.Item label="Any" value="any" />
                    <Picker.Item label="PDF" value="pdf" />
                    <Picker.Item label="Image" value="image" />
                    <Picker.Item label="Video" value="video" />
                    <Picker.Item label="Audio" value="audio" />
                    <Picker.Item label="Document" value="doc" />
                    <Picker.Item label="Archive" value="archive" />
                  </Picker>
                </View>
              </View>
              
              <Text style={styles.filterSectionTitle}>Sorting & Filtering</Text>
              
              <View style={styles.filterDropdownGroup}>
                <Text style={styles.filterLabel}>Sort By</Text>
                <View style={styles.filterDropdown}>
                  <Picker
                    selectedValue={sortBy}
                    style={{color: '#FFF', width: '100%'}}
                    dropdownIconColor="#FFF"
                    onValueChange={(itemValue) => setSortBy(itemValue)}
                  >
                    <Picker.Item label="Relevance" value="relevance" />
                    <Picker.Item label="Date (Newest)" value="date_desc" />
                    <Picker.Item label="Date (Oldest)" value="date_asc" />
                    <Picker.Item label="Size (Largest)" value="size_desc" />
                    <Picker.Item label="Size (Smallest)" value="size_asc" />
                    <Picker.Item label="Seeds (Highest)" value="seeds_desc" />
                  </Picker>
                </View>
              </View>
              
              <View style={styles.filterDropdownGroup}>
                <Text style={styles.filterLabel}>Date Range</Text>
                <View style={styles.filterDropdown}>
                  <Picker
                    selectedValue={dateRange}
                    style={{color: '#FFF', width: '100%'}}
                    dropdownIconColor="#FFF"
                    onValueChange={(itemValue) => setDateRange(itemValue)}
                  >
                    <Picker.Item label="Any time" value="any" />
                    <Picker.Item label="Past 24 hours" value="1d" />
                    <Picker.Item label="Past week" value="1w" />
                    <Picker.Item label="Past month" value="1m" />
                    <Picker.Item label="Past year" value="1y" />
                    <Picker.Item label="Custom range" value="custom" />
                  </Picker>
                </View>
              </View>
              
              <View style={styles.filterSwitchGroup}>
                <Text style={styles.filterLabel}>Safe Search</Text>
                <Switch
                  value={safeSearch}
                  onValueChange={setSafeSearch}
                  trackColor={{ false: '#767577', true: '#FF8A65' }}
                  thumbColor={safeSearch ? '#FF5722' : '#f4f3f4'}
                />
              </View>
            </ScrollView>
            
            <View style={styles.filterModalFooter}>
              <TouchableOpacity 
                style={[styles.filterButton, styles.filterButtonSecondary]}
                onPress={() => {
                  // Reset filters
                  setAdvancedFilters({
                    exactPhrase: '',
                    mustInclude: '',
                    mustExclude: '',
                    fileType: 'any',
                    inTitle: false,
                    inUrl: false,
                    siteSearch: '',
                  });
                  setSortBy('relevance');
                  setDateRange('any');
                  setSafeSearch(true);
                }}
              >
                <Text style={styles.filterButtonText}>Reset</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.filterButton, styles.filterButtonPrimary]}
                onPress={() => {
                  setFilterModalVisible(false);
                  handleSearch();
                }}
              >
                <Text style={styles.filterButtonText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };
  
  // Generate more realistic mock search results
  const generateMockResults = (query: string) => {
    const normalizedQuery = query.toLowerCase();
    
    // Match query against predefined categories
    const matchingTiles = QUICK_LAUNCH_TILES.filter(tile => 
      tile.title.toLowerCase().includes(normalizedQuery) ||
      tile.urls.some(url => url.name.toLowerCase().includes(normalizedQuery))
    );
    
    const mockResults = [];
    
    // Add tile matches
    if (matchingTiles.length > 0) {
      for (const tile of matchingTiles) {
        for (const url of tile.urls) {
          if (url.name.toLowerCase().includes(normalizedQuery)) {
            mockResults.push({
              id: `${tile.id}-${url.name}`,
              title: url.name,
              url: url.url,
              description: `${url.name} - Premium ${tile.title} resource with exclusive content not found on standard search engines. Verified secure access point with anonymous browsing support.`,
              category: tile.title,
              categoryColor: tile.color,
              categoryIcon: tile.icon,
              securityWarning: Math.random() > 0.7 ? 'Medium risk' : null,
              size: `${Math.floor(Math.random() * 900 + 100)} MB`,
              seeders: Math.floor(Math.random() * 1000),
              leechers: Math.floor(Math.random() * 500),
              dateAdded: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toLocaleDateString(),
              lastChecked: '2 min ago',
              fileType: ['pdf', 'mp4', 'zip', 'rar', 'mkv'][Math.floor(Math.random() * 5)]
            });
          }
        }
      }
    }
    
    // Add more realistic dark web results
    const darkWebDomains = ['.onion', '.i2p', '.bit', '.clos', '.emc'];
    const categories = ['Archive', 'Marketplace', 'Forum', 'Library', 'News', 'Search Engine'];
    const riskLevels = [null, 'Low risk', 'Medium risk', 'High risk'];
    
    // Generate 10-15 realistic looking results
    const numResults = 10 + Math.floor(Math.random() * 6);
    for (let i = 0; i < numResults; i++) {
      const darkDomain = `${query.replace(/\s+/g, '')}-${Math.random().toString(36).substring(2, 8)}${darkWebDomains[Math.floor(Math.random() * darkWebDomains.length)]}`;
      const category = categories[Math.floor(Math.random() * categories.length)];
      const riskLevel = riskLevels[Math.floor(Math.random() * riskLevels.length)];
      
      mockResults.push({
        id: `result-${Date.now()}-${i}`,
        title: `${query} ${category} - ${['Premium', 'Exclusive', 'Hidden', 'Verified', 'Secure'][Math.floor(Math.random() * 5)]} Resource`,
        url: `http://${darkDomain}`,
        description: `Secure ${category.toLowerCase()} containing exclusive information about "${query}". This resource provides advanced access to content not available on standard search engines. ${Math.random() > 0.5 ? 'Requires anonymous access via specialized browser.' : 'Verified by community members for authenticity.'}`,
        category: category,
        categoryColor: ['#FF5722', '#4CAF50', '#2196F3', '#9C27B0', '#607D8B', '#FF9800'][Math.floor(Math.random() * 6)],
        categoryIcon: ['database', 'lock', 'shield', 'web', 'file-document', 'forum'][Math.floor(Math.random() * 6)],
        securityWarning: riskLevel,
        dateAdded: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toLocaleDateString(),
        lastChecked: `${Math.floor(Math.random() * 10) + 1} hours ago`,
        metadata: {
          encryption: Math.random() > 0.5 ? 'Yes' : 'No',
          verification: ['None', 'Community', 'Official', 'Third-party'][Math.floor(Math.random() * 4)],
          contentType: ['Text', 'Mixed', 'Media', 'Archive', 'Interactive'][Math.floor(Math.random() * 5)]
        }
      });
    }
    
    return mockResults;
  };
  
  // Run search on initial load if query is provided
  useEffect(() => {
    if (params?.searchQuery) {
      handleSearch();
    }
  }, [params?.searchQuery]);
  
  // Render a mirror status item
  const renderMirrorItem = ({ item }: { item: typeof MIRROR_STATUS[0] }) => (
    <TouchableOpacity 
      style={styles.mirrorItem}
      onPress={() => navigation.navigate('BrowserScreen' as never, { url: item.url } as never)}
    >
      <View style={styles.mirrorInfo}>
        <Text style={styles.mirrorName}>{item.name}</Text>
        <Text style={styles.mirrorLastChecked}>{item.lastChecked}</Text>
      </View>
      
      <View style={[
        styles.statusIndicator, 
        { backgroundColor: item.status === 'online' ? '#4CAF50' : '#F44336' }
      ]}>
        <Text style={styles.statusText}>{item.status}</Text>
      </View>
    </TouchableOpacity>
  );
  
  // Render an RSS feed item
  const renderRssFeedItem = ({ item }: { item: typeof RSS_FEEDS[0] }) => (
    <TouchableOpacity style={styles.rssFeedItem}>
      <View style={styles.rssFeedContent}>
        <Text style={styles.rssFeedTitle}>{item.title}</Text>
        <View style={styles.rssFeedMeta}>
          <Text style={styles.rssFeedSource}>{item.source}</Text>
          <Text style={styles.rssFeedTime}>{item.time}</Text>
        </View>
      </View>
      <MaterialIcons name="chevron-right" size={24} color="#757575" />
    </TouchableOpacity>
  );
  
  // Render a quick launch tile
  const renderQuickLaunchTile = ({ item }: { item: typeof QUICK_LAUNCH_TILES[0] }) => (
    <TouchableOpacity 
      style={styles.quickLaunchTile}
      onPress={() => {
        // Show URLs for this category
        Alert.alert(
          item.title,
          'Select a site to launch:',
          item.urls.map(url => ({
            text: url.name,
            onPress: () => navigation.navigate('BrowserScreen' as never, { url: url.url } as never)
          })),
          { cancelable: true }
        );
      }}
    >
      <LinearGradient
        colors={[item.color, adjustColor(item.color, -30)]}
        style={styles.tileGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <MaterialCommunityIcons name={item.icon} size={32} color="#FFFFFF" />
        <Text style={styles.tileTitle}>{item.title}</Text>
        <Text style={styles.tileCount}>{item.urls.length} sites</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
  
  // Render a search result with enhanced display
  const renderSearchResult = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.searchResultItem}
      onPress={() => {
        // First navigate back to BrowserScreen
        navigation.navigate('BrowserScreen' as never);
        
        // Then set a timeout to ensure navigation is complete before updating the URL
        setTimeout(() => {
          // Use the route parameter to pass URL data to BrowserScreen
          navigation.setParams({ url: item.url } as never);
        }, 100);
      }}
    >
      <View style={styles.resultHeader}>
        <View style={styles.resultTitleContainer}>
          <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
          
          {item.securityWarning && (
            <View style={styles.securityWarning}>
              <MaterialIcons name="warning" size={14} color="#FFC107" />
              <Text style={styles.securityWarningText}>{item.securityWarning}</Text>
            </View>
          )}
        </View>
        
        <View style={[styles.categoryTag, { backgroundColor: item.categoryColor }]}>
          <MaterialCommunityIcons name={item.categoryIcon} size={14} color="#FFFFFF" />
          <Text style={styles.categoryTagText}>{item.category}</Text>
        </View>
      </View>
      
      <Text style={styles.resultUrl} numberOfLines={1}>{item.url}</Text>
      <Text style={styles.resultDescription} numberOfLines={3}>{item.description}</Text>
      
      {/* Display additional metadata if available */}
      <View style={styles.resultMetadata}>
        {item.dateAdded && (
          <View style={styles.metadataItem}>
            <MaterialIcons name="date-range" size={12} color="#999" />
            <Text style={styles.metadataText}>Added: {item.dateAdded}</Text>
          </View>
        )}
        
        {item.lastChecked && (
          <View style={styles.metadataItem}>
            <MaterialIcons name="update" size={12} color="#999" />
            <Text style={styles.metadataText}>Checked: {item.lastChecked}</Text>
          </View>
        )}
        
        {item.size && (
          <View style={styles.metadataItem}>
            <MaterialIcons name="data-usage" size={12} color="#999" />
            <Text style={styles.metadataText}>Size: <Text style={styles.metadataHighlight}>{item.size}</Text></Text>
          </View>
        )}
        
        {item.fileType && (
          <View style={styles.metadataItem}>
            <MaterialIcons name="attach-file" size={12} color="#999" />
            <Text style={styles.metadataText}>Type: <Text style={styles.metadataHighlight}>{item.fileType.toUpperCase()}</Text></Text>
          </View>
        )}
        
        {item.seeders !== undefined && (
          <View style={styles.metadataItem}>
            <MaterialCommunityIcons name="arrow-up" size={12} color="#4CAF50" />
            <Text style={[styles.metadataText, {color: '#4CAF50'}]}>{item.seeders}</Text>
          </View>
        )}
        
        {item.leechers !== undefined && (
          <View style={styles.metadataItem}>
            <MaterialCommunityIcons name="arrow-down" size={12} color="#F44336" />
            <Text style={[styles.metadataText, {color: '#F44336'}]}>{item.leechers}</Text>
          </View>
        )}
        
        {item.metadata && item.metadata.encryption && (
          <View style={styles.metadataItem}>
            <MaterialIcons name="lock" size={12} color="#999" />
            <Text style={styles.metadataText}>Encrypted: {item.metadata.encryption}</Text>
          </View>
        )}
        
        {item.metadata && item.metadata.verification && (
          <View style={styles.metadataItem}>
            <MaterialIcons name="verified" size={12} color="#999" />
            <Text style={styles.metadataText}>Verified: {item.metadata.verification}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
  
  // Helper function to adjust color brightness
  const adjustColor = (hex: string, amount: number): string => {
    return hex;
  };
  
  // Add the enhanced UI styles
  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#121212',
      paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      backgroundColor: '#1E1E1E',
      borderBottomWidth: 1,
      borderBottomColor: '#333',
      elevation: 4,
    },
    backButton: {
      padding: 8,
      marginRight: 8,
    },
    searchContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#333',
      borderRadius: 24,
      paddingLeft: 16,
      paddingRight: 8,
      height: 48,
    },
    searchIcon: {
      marginRight: 12,
    },
    searchInput: {
      flex: 1,
      color: '#FFF',
      fontSize: 16,
      height: '100%',
      padding: 0,
    },
    iconButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
    },
    searchButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#FF5722',
      borderRadius: 20,
      marginLeft: 4,
      elevation: 2,
    },
    menuButton: {
      marginLeft: 16,
      padding: 8,
    },
    filterButton: {
      marginLeft: 8,
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#333',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#FF5722',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#121212',
    },
    loadingText: {
      color: '#FF5722',
      fontSize: 16,
      marginTop: 16,
      fontWeight: '500',
    },
    dashboardContainer: {
      flex: 1,
    },
    filterModalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    filterModalContent: {
      width: '90%',
      maxHeight: '80%',
      backgroundColor: '#1E1E1E',
      borderRadius: 12,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: '#FF5722',
      elevation: 10,
    },
    filterModalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#FF5722',
      padding: 16,
    },
    filterModalTitle: {
      color: '#FFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
    filterModalBody: {
      padding: 16,
    },
    filterModalFooter: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: '#333',
    },
    filterSectionTitle: {
      color: '#FF5722',
      fontSize: 16,
      fontWeight: 'bold',
      marginTop: 16,
      marginBottom: 8,
    },
    filterInputGroup: {
      marginBottom: 16,
    },
    filterLabel: {
      color: '#CCC',
      fontSize: 14,
      marginBottom: 8,
    },
    filterInput: {
      backgroundColor: '#333',
      borderRadius: 8,
      padding: 12,
      color: '#FFF',
      fontSize: 14,
      borderWidth: 1,
      borderColor: '#444',
    },
    filterDropdownGroup: {
      marginBottom: 16,
    },
    filterDropdown: {
      backgroundColor: '#333',
      borderRadius: 8,
      height: 48,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: '#444',
    },
    filterSwitchGroup: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    filterCheckboxGroup: {
      marginBottom: 16,
    },
    checkboxRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    checkbox: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 16,
      marginBottom: 8,
    },
    checkboxLabel: {
      color: '#CCC',
      fontSize: 14,
      marginLeft: 8,
    },
    filterButton: {
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 8,
      marginLeft: 8,
      elevation: 3,
    },
    filterButtonPrimary: {
      backgroundColor: '#FF5722',
    },
    filterButtonSecondary: {
      backgroundColor: '#333',
      borderWidth: 1,
      borderColor: '#555',
    },
    filterButtonText: {
      color: '#FFF',
      fontSize: 14,
      fontWeight: 'bold',
    },
    section: {
      marginBottom: 24,
      backgroundColor: '#1A1A1A',
      borderRadius: 8,
      marginHorizontal: 8,
      overflow: 'hidden',
      elevation: 2,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#333',
      backgroundColor: '#212121',
    },
    sectionTitleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#FFF',
      marginLeft: 8,
    },
    sectionAction: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    sectionActionText: {
      color: '#FF5722',
      fontSize: 14,
      fontWeight: '500',
      marginLeft: 4,
    },
    tilesContainer: {
      paddingHorizontal: 8,
      paddingVertical: 8,
    },
    quickLaunchTile: {
      width: '50%',
      padding: 8,
    },
    tileGradient: {
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      justifyContent: 'center',
      height: 120,
      elevation: 4,
    },
    tileTitle: {
      color: '#FFF',
      fontSize: 16,
      fontWeight: 'bold',
      marginTop: 8,
      textShadowColor: 'rgba(0, 0, 0, 0.75)',
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 2,
    },
    tileCount: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: 12,
      marginTop: 4,
    },
    mirrorList: {
      marginHorizontal: 16,
      marginVertical: 8,
    },
    mirrorItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#333',
    },
    mirrorInfo: {
      flex: 1,
    },
    mirrorName: {
      color: '#FFF',
      fontSize: 16,
      fontWeight: '500',
    },
    mirrorLastChecked: {
      color: '#999',
      fontSize: 12,
      marginTop: 2,
    },
    statusIndicator: {
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusText: {
      color: '#FFF',
      fontSize: 12,
      fontWeight: '500',
    },
    feedsList: {
      marginHorizontal: 16,
      marginVertical: 8,
    },
    rssFeedItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#333',
    },
    rssFeedContent: {
      flex: 1,
    },
    rssFeedTitle: {
      color: '#FFF',
      fontSize: 16,
      marginBottom: 4,
    },
    rssFeedMeta: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rssFeedSource: {
      color: '#FF9800',
      fontSize: 12,
      fontWeight: '500',
      marginRight: 8,
    },
    rssFeedTime: {
      color: '#999',
      fontSize: 12,
    },
    disclaimer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#212121',
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginHorizontal: 16,
      marginBottom: 24,
      borderRadius: 8,
      borderLeftWidth: 4,
      borderLeftColor: '#757575',
    },
    disclaimerText: {
      color: '#CCC',
      fontSize: 12,
      marginLeft: 8,
      flex: 1,
    },
    searchResultsList: {
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    searchResultsHeader: {
      marginVertical: 16,
    },
    searchResultsTitle: {
      color: '#FFF',
      fontSize: 18,
      fontWeight: 'bold',
    },
    searchResultsSubtitle: {
      color: '#999',
      fontSize: 14,
      marginTop: 4,
    },
    searchResultItem: {
      backgroundColor: '#1E1E1E',
      borderRadius: 8,
      padding: 16,
      marginBottom: 12,
      borderLeftWidth: 4,
      borderLeftColor: '#FF5722',
      elevation: 2,
    },
    resultHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 4,
    },
    resultTitleContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    resultTitle: {
      color: '#FFF',
      fontSize: 16,
      fontWeight: 'bold',
      marginRight: 8,
      flex: 1,
    },
    resultUrl: {
      color: '#4CAF50',
      fontSize: 12,
      marginBottom: 8,
    },
    resultDescription: {
      color: '#CCC',
      fontSize: 14,
      lineHeight: 20,
    },
    categoryTag: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
      marginLeft: 4,
    },
    categoryTagText: {
      color: '#FFF',
      fontSize: 10,
      fontWeight: '500',
      marginLeft: 4,
    },
    securityWarning: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255, 193, 7, 0.1)',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      marginLeft: 4,
    },
    securityWarningText: {
      color: '#FFC107',
      fontSize: 10,
      fontWeight: '500',
      marginLeft: 2,
    },
    emptyResultsContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
    },
    emptyResultsText: {
      color: '#FFF',
      fontSize: 18,
      fontWeight: 'bold',
      marginTop: 16,
    },
    emptyResultsSubText: {
      color: '#999',
      fontSize: 14,
      marginTop: 8,
      textAlign: 'center',
    },
    resultMetadata: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 8,
      borderTopWidth: 1,
      borderTopColor: '#333',
      paddingTop: 8,
    },
    metadataItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 12,
      marginBottom: 4,
    },
    metadataText: {
      color: '#999',
      fontSize: 12,
      marginLeft: 4,
    },
    metadataHighlight: {
      color: '#FF9800',
    },
  });
  
  // Main render method with enhanced UI
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E1E1E" />
      
      {/* Enhanced Header with more options */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        
        <View style={styles.searchContainer}>
          <MaterialCommunityIcons 
            name="database-search" 
            size={24} 
            color="#FF5722" 
            style={styles.searchIcon}
          />
          
          <TextInput
            style={styles.searchInput}
            placeholder="Search dark web..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            autoCapitalize="none"
          />
          
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={[styles.iconButton, { marginRight: 8 }]}
              onPress={() => setSearchQuery('')}
            >
              <MaterialIcons name="clear" size={20} color="#999" />
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setFilterModalVisible(true)}
          >
            <MaterialIcons name="tune" size={22} color="#FFF" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.searchButton}
            onPress={handleSearch}
          >
            <MaterialIcons name="search" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={styles.menuButton}
          onPress={() => {
            // Show menu with options for the scraper
            Alert.alert(
              "Scraper Options", 
              "Select an option:",
              [
                { text: "Return to Browser", onPress: () => navigation.goBack() },
                { text: "Mirror Check", onPress: refreshMirrorStatus },
                { text: "Test Mirror Speeds", onPress: testMirrorSpeeds },
                { text: "Toggle View", onPress: () => setViewMode(viewMode === 'grid' ? 'list' : 'grid') },
                { text: "Advanced Search", onPress: () => setFilterModalVisible(true) },
                { text: "Cancel", style: "cancel" }
              ]
            );
          }}
        >
          <MaterialIcons name="more-vert" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>
      
      {/* Add Filter Modal */}
      {renderFilterModal()}
      
      {/* Content Area */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF5722" />
          <Text style={styles.loadingText}>Searching dark web resources...</Text>
        </View>
      ) : activeView === 'results' ? (
        <FlatList
          data={searchResults}
          renderItem={renderSearchResult}
          keyExtractor={(item) => item.id}
          style={styles.searchResultsList}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListHeaderComponent={() => (
            <View style={styles.searchResultsHeader}>
              <Text style={styles.searchResultsTitle}>
                {searchResults.length} results for "{searchQuery}"
              </Text>
              <Text style={styles.searchResultsSubtitle}>
                Advanced search with {advancedFilters.fileType !== 'any' ? advancedFilters.fileType + ' filter' : 'no filters'}
              </Text>
            </View>
          )}
          ListEmptyComponent={() => (
            <View style={styles.emptyResultsContainer}>
              <MaterialCommunityIcons name="database-search-outline" size={64} color="#555" />
              <Text style={styles.emptyResultsText}>No results found</Text>
              <Text style={styles.emptyResultsSubText}>Try adjusting your search terms or filters</Text>
            </View>
          )}
        />
      ) : (
        <ScrollView style={styles.dashboardContainer}>
          {/* Quick Launch Tiles Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <MaterialCommunityIcons name="rocket-launch" size={24} color="#FF5722" />
                <Text style={styles.sectionTitle}>Quick Launch</Text>
              </View>
              <TouchableOpacity style={styles.sectionAction}>
                <MaterialIcons name="refresh" size={20} color="#FF5722" />
                <Text style={styles.sectionActionText}>Refresh</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={quickLaunchTiles}
              renderItem={renderQuickLaunchTile}
              keyExtractor={(item) => item.id}
              numColumns={2}
              style={styles.tilesContainer}
              scrollEnabled={false}
            />
          </View>
          
          {/* Mirror Status Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <MaterialCommunityIcons name="server-network" size={24} color="#4CAF50" />
                <Text style={styles.sectionTitle}>Mirror Status</Text>
              </View>
              <TouchableOpacity 
                style={styles.sectionAction}
                onPress={refreshMirrorStatus}
              >
                <MaterialIcons name="refresh" size={20} color="#4CAF50" />
                <Text style={[styles.sectionActionText, {color: '#4CAF50'}]}>Check Now</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={mirrors}
              renderItem={renderMirrorItem}
              keyExtractor={(item) => item.id}
              style={styles.mirrorList}
              scrollEnabled={false}
            />
          </View>
          
          {/* RSS Feeds Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <MaterialCommunityIcons name="rss" size={24} color="#FF9800" />
                <Text style={styles.sectionTitle}>Latest Updates</Text>
              </View>
              <TouchableOpacity style={styles.sectionAction}>
                <MaterialIcons name="refresh" size={20} color="#FF9800" />
                <Text style={[styles.sectionActionText, {color: '#FF9800'}]}>Refresh</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={rssFeeds}
              renderItem={renderRssFeedItem}
              keyExtractor={(item) => item.id}
              style={styles.feedsList}
              scrollEnabled={false}
            />
          </View>
          
          {/* Disclaimer Section */}
          <View style={styles.disclaimer}>
            <MaterialIcons name="info" size={20} color="#757575" />
            <Text style={styles.disclaimerText}>
              This scraper searches the dark web for information. Use responsibly and at your own risk. 
              Always ensure your connection is secure and anonymous.
            </Text>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default ScraperScreen; 