import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Image,
  FlatList,
  StatusBar,
  Dimensions,
  Animated,
  ActivityIndicator,
  Platform,
  SafeAreaView,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// Sample server data
const FREE_SERVERS = [
  { id: 'f1', country: 'United States', city: 'New York', flag: '🇺🇸', ping: 120, load: 78 },
  { id: 'f2', country: 'Netherlands', city: 'Amsterdam', flag: '🇳🇱', ping: 85, load: 65 },
  { id: 'f3', country: 'Germany', city: 'Frankfurt', flag: '🇩🇪', ping: 90, load: 72 },
  { id: 'f4', country: 'Singapore', city: 'Singapore', flag: '🇸🇬', ping: 150, load: 55 },
  { id: 'f5', country: 'Canada', city: 'Toronto', flag: '🇨🇦', ping: 110, load: 62 },
];

const PREMIUM_SERVERS = [
  { id: 'p1', country: 'United States', city: 'Los Angeles', flag: '🇺🇸', ping: 75, load: 45, streaming: true },
  { id: 'p2', country: 'United Kingdom', city: 'London', flag: '🇬🇧', ping: 60, load: 40, streaming: true },
  { id: 'p3', country: 'Japan', city: 'Tokyo', flag: '🇯🇵', ping: 100, load: 35, streaming: true },
  { id: 'p4', country: 'France', city: 'Paris', flag: '🇫🇷', ping: 55, load: 30, streaming: true },
  { id: 'p5', country: 'Australia', city: 'Sydney', flag: '🇦🇺', ping: 140, load: 25, streaming: true },
  { id: 'p6', country: 'Switzerland', city: 'Zurich', flag: '🇨🇭', ping: 65, load: 20, streaming: true },
  { id: 'p7', country: 'Italy', city: 'Milan', flag: '🇮🇹', ping: 70, load: 38, streaming: true },
  { id: 'p8', country: 'South Korea', city: 'Seoul', flag: '🇰🇷', ping: 95, load: 42, streaming: true },
];

// Protocols for advanced settings
const VPN_PROTOCOLS = [
  { id: 'auto', name: 'Automatic', description: 'Selects the best protocol based on your network' },
  { id: 'openvpn_udp', name: 'OpenVPN (UDP)', description: 'Best balance of speed and security' },
  { id: 'openvpn_tcp', name: 'OpenVPN (TCP)', description: 'More reliable but potentially slower' },
  { id: 'wireguard', name: 'WireGuard®', description: 'Newest, fastest protocol with strong security' },
  { id: 'ikev2', name: 'IKEv2', description: 'Good for mobile connections and switching networks' },
];

// Sample proxy data
const PROXY_TYPES = [
  { id: 'http', name: 'HTTP', port: 8080, icon: 'web' },
  { id: 'https', name: 'HTTPS', port: 8443, icon: 'shield' },
  { id: 'socks4', name: 'SOCKS4', port: 1080, icon: 'transit-connection-variant' },
  { id: 'socks5', name: 'SOCKS5', port: 1080, icon: 'transit-connection' },
];

const SAMPLE_PROXIES = [
  { id: 'px1', address: '103.83.252.75', port: 8080, type: 'http', country: '🇺🇸 United States', speed: 85, anonymity: 'Elite', lastChecked: '5 min ago' },
  { id: 'px2', address: '185.162.229.7', port: 80, type: 'http', country: '🇬🇧 United Kingdom', speed: 92, anonymity: 'Anonymous', lastChecked: '10 min ago' },
  { id: 'px3', address: '77.73.241.154', port: 8080, type: 'https', country: '🇩🇪 Germany', speed: 78, anonymity: 'Elite', lastChecked: '15 min ago' },
  { id: 'px4', address: '115.127.162.234', port: 8080, type: 'http', country: '🇸🇬 Singapore', speed: 70, anonymity: 'Anonymous', lastChecked: '20 min ago' },
  { id: 'px5', address: '186.10.80.122', port: 3128, type: 'https', country: '🇨🇱 Chile', speed: 65, anonymity: 'Transparent', lastChecked: '25 min ago' },
];

const VpnScreen: React.FC = () => {
  const navigation = useNavigation();
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [connecting, setConnecting] = useState<boolean>(false);
  const [selectedServer, setSelectedServer] = useState<any>(FREE_SERVERS[0]);
  const [showPremium, setShowPremium] = useState<boolean>(false);
  const [dataSent, setDataSent] = useState<string>('0 MB');
  const [dataReceived, setDataReceived] = useState<string>('0 MB');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [selectedProtocol, setSelectedProtocol] = useState(VPN_PROTOCOLS[0]);
  const [killSwitch, setKillSwitch] = useState<boolean>(false);
  const [splitTunneling, setSplitTunneling] = useState<boolean>(false);
  const [autoConnect, setAutoConnect] = useState<boolean>(false);
  const [multiHop, setMultiHop] = useState<boolean>(false);
  
  // Animation for the connected status ring
  const connectingAnimation = React.useRef(new Animated.Value(0)).current;
  const connectionRingScale = React.useRef(new Animated.Value(1)).current;
  const connectionInnerPulse = React.useRef(new Animated.Value(0.8)).current;
  
  // Add new state variables for proxy functionality
  const [showProxySettings, setShowProxySettings] = useState<boolean>(false);
  const [proxyEnabled, setProxyEnabled] = useState<boolean>(false);
  const [selectedProxyType, setSelectedProxyType] = useState(PROXY_TYPES[0]);
  const [proxies, setProxies] = useState(SAMPLE_PROXIES);
  const [selectedProxy, setSelectedProxy] = useState<any>(null);
  const [customProxyAddress, setCustomProxyAddress] = useState<string>('');
  const [customProxyPort, setCustomProxyPort] = useState<string>('');
  const [autoRotateProxy, setAutoRotateProxy] = useState<boolean>(false);
  const [proxyRotationInterval, setProxyRotationInterval] = useState<number>(30); // minutes
  const [fetchingProxies, setFetchingProxies] = useState<boolean>(false);
  const [proxyFilterAnonymity, setProxyFilterAnonymity] = useState<string>('All');
  const [proxyFilterCountry, setProxyFilterCountry] = useState<string>('All');
  
  // Add state for manual proxy input modal
  const [showProxyInputModal, setShowProxyInputModal] = useState<boolean>(false);
  const [proxyInputText, setProxyInputText] = useState<string>('');
  
  useEffect(() => {
    // Start the connecting animation when status changes
    if (connecting) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(connectingAnimation, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(connectingAnimation, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
      
      // Pulsing animation for the connection ring
      Animated.loop(
        Animated.sequence([
          Animated.timing(connectionRingScale, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(connectionRingScale, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
      
      // Inner pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(connectionInnerPulse, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(connectionInnerPulse, {
            toValue: 0.8,
            duration: 1200,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      // Stop animations
      connectingAnimation.stopAnimation();
      connectionRingScale.stopAnimation();
      connectionInnerPulse.stopAnimation();
      
      // Set inner pulse to consistent value based on connection state
      Animated.timing(connectionInnerPulse, {
        toValue: isConnected ? 1 : 0.9,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
    
    // Simulate data transfer when connected
    let dataInterval: NodeJS.Timeout;
    if (isConnected) {
      dataInterval = setInterval(() => {
        const sentMB = parseFloat(dataSent.split(' ')[0]);
        const receivedMB = parseFloat(dataReceived.split(' ')[0]);
        setDataSent(`${(sentMB + 0.5).toFixed(1)} MB`);
        setDataReceived(`${(receivedMB + 1.2).toFixed(1)} MB`);
      }, 3000);
    }
    
    return () => {
      if (dataInterval) clearInterval(dataInterval);
    };
  }, [connecting, isConnected, dataSent, dataReceived]);
  
  // Handle connect/disconnect
  const handleConnectionToggle = () => {
    if (isConnected) {
      // Disconnect immediately
      setIsConnected(false);
      setDataSent('0 MB');
      setDataReceived('0 MB');
    } else {
      // Start connecting animation
      setConnecting(true);
      
      // Simulate connection delay
      setTimeout(() => {
        setConnecting(false);
        setIsConnected(true);
      }, 2500);
    }
  };
  
  // Render server item
  const renderServerItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.serverItem,
        selectedServer.id === item.id && styles.selectedServerItem
      ]}
      onPress={() => setSelectedServer(item)}
    >
      <View style={styles.serverItemFlag}>
        <Text style={styles.serverItemFlagText}>{item.flag}</Text>
      </View>
      
      <View style={styles.serverItemDetails}>
        <Text style={styles.serverItemCountry}>{item.country}</Text>
        <Text style={styles.serverItemCity}>{item.city}</Text>
      </View>
      
      <View style={styles.serverItemMetrics}>
        <View style={styles.serverItemMetric}>
          <Text style={styles.serverItemMetricValue}>{item.ping}</Text>
          <Text style={styles.serverItemMetricLabel}>ms</Text>
        </View>
        
        <View style={styles.serverItemLoadContainer}>
          <View style={[
            styles.serverItemLoad, 
            { 
              width: `${item.load}%`,
              backgroundColor: item.load > 70 ? '#EA4335' : item.load > 50 ? '#FBBC05' : '#34A853'
            }
          ]} />
          <Text style={styles.serverItemLoadText}>{item.load}%</Text>
        </View>
      </View>
      
      {item.streaming && (
        <View style={styles.streamingBadge}>
          <MaterialIcons name="play-circle-filled" size={12} color="#FFFFFF" />
          <Text style={styles.streamingText}>Stream</Text>
        </View>
      )}
      
      {selectedServer.id === item.id && (
        <MaterialIcons name="check-circle" size={24} color="#4A00E0" style={styles.selectedIcon} />
      )}
    </TouchableOpacity>
  );
  
  // Render protocol item
  const renderProtocolItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.protocolItem,
        selectedProtocol.id === item.id && styles.selectedProtocolItem
      ]}
      onPress={() => setSelectedProtocol(item)}
    >
      <View style={styles.protocolInfo}>
        <Text style={styles.protocolName}>{item.name}</Text>
        <Text style={styles.protocolDescription}>{item.description}</Text>
      </View>
      
      {selectedProtocol.id === item.id && (
        <MaterialIcons name="check-circle" size={22} color="#4A00E0" />
      )}
    </TouchableOpacity>
  );
  
  // Render toggle setting
  const renderToggleSetting = (
    title: string,
    description: string,
    value: boolean,
    onValueChange: (value: boolean) => void,
    isPremium: boolean = false
  ) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <View style={styles.settingTitleContainer}>
          <Text style={styles.settingTitle}>{title}</Text>
          {isPremium && (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumBadgeText}>PRO</Text>
            </View>
          )}
        </View>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>
      
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#D1D1D6', true: '#A569FF' }}
        thumbColor={value ? '#4A00E0' : '#F4F4F4'}
        disabled={isPremium && !showPremium}
      />
    </View>
  );
  
  // Replace the handleImportProxyList function with this new implementation
  const handleImportProxyList = () => {
    setShowProxyInputModal(true);
  };
  
  // Add a new function to process the manually entered proxies
  const processProxyInput = () => {
    if (!proxyInputText.trim()) {
      Alert.alert('Error', 'Please enter at least one proxy');
      return;
    }
    
    // Parse the text content (assuming format with IP:PORT format, one per line)
    const lines = proxyInputText.split('\n');
    const importedProxies = lines
      .filter(line => line.trim().length > 0)
      .map((line, index) => {
        // Basic parsing assuming format is IP:PORT or IP PORT
        const parts = line.includes(':') ? line.split(':') : line.split(/\s+/);
        
        if (parts.length >= 2) {
          const address = parts[0].trim();
          const port = parseInt(parts[1].trim(), 10);
          
          // Only add valid IPs and ports
          if (isValidIP(address) && !isNaN(port)) {
            return {
              id: `imported-${Date.now()}-${index}`,
              address,
              port,
              type: selectedProxyType.id,
              country: 'Unknown',
              speed: Math.floor(Math.random() * 30) + 60, // Random speed between 60-90
              anonymity: 'Unknown',
              lastChecked: 'Just imported'
            };
          }
        }
        return null;
      })
      .filter(proxy => proxy !== null);
    
    if (importedProxies.length > 0) {
      setProxies([...importedProxies, ...proxies]);
      Alert.alert('Success', `Successfully imported ${importedProxies.length} proxies`);
      setShowProxyInputModal(false);
      setProxyInputText('');
    } else {
      Alert.alert('Error', 'No valid proxies found in the input');
    }
  };
  
  // Add this function to validate IP addresses
  const isValidIP = (ip) => {
    const pattern = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
    if (!pattern.test(ip)) return false;
    
    const parts = ip.split('.');
    return parts.every(part => parseInt(part, 10) >= 0 && parseInt(part, 10) <= 255);
  };
  
  // Add this function to simulate fetching proxies from online sources
  const fetchOpenProxies = () => {
    setFetchingProxies(true);
    
    // Simulate API call delay
    setTimeout(() => {
      // Generate some random proxies
      const newProxies = Array(10).fill(0).map((_, index) => {
        const countries = ['🇺🇸 USA', '🇪🇺 EU', '🇯🇵 Japan', '🇬🇧 UK', '🇨🇦 Canada', '🇧🇷 Brazil', '🇷🇺 Russia'];
        const types = ['http', 'https', 'socks4', 'socks5'];
        const anonymityLevels = ['Elite', 'Anonymous', 'Transparent'];
        
        return {
          id: `fetched-${Date.now()}-${index}`,
          address: Array(4).fill(0).map(() => Math.floor(Math.random() * 256)).join('.'),
          port: Math.floor(Math.random() * 10000) + 1000,
          type: types[Math.floor(Math.random() * types.length)],
          country: countries[Math.floor(Math.random() * countries.length)],
          speed: Math.floor(Math.random() * 50) + 50,
          anonymity: anonymityLevels[Math.floor(Math.random() * anonymityLevels.length)],
          lastChecked: 'Just now'
        };
      });
      
      setProxies([...newProxies, ...proxies]);
      setFetchingProxies(false);
    }, 2000);
  };
  
  // Add this function to render proxy items
  const renderProxyItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.proxyItem,
        selectedProxy && selectedProxy.id === item.id && styles.selectedProxyItem
      ]}
      onPress={() => setSelectedProxy(item)}
    >
      <View style={styles.proxyItemHeader}>
        <View style={styles.proxyAddressContainer}>
          <MaterialCommunityIcons 
            name={getProxyIcon(item.type)} 
            size={16} 
            color="#4A00E0" 
          />
          <Text style={styles.proxyAddress}>
            {item.address}:{item.port}
          </Text>
        </View>
        
        <View style={[
          styles.proxyBadge, 
          { 
            backgroundColor: 
              item.anonymity === 'Elite' ? '#4CAF50' :
              item.anonymity === 'Anonymous' ? '#2196F3' : '#FF9800'
          }
        ]}>
          <Text style={styles.proxyBadgeText}>{item.anonymity}</Text>
        </View>
      </View>
      
      <View style={styles.proxyItemDetails}>
        <Text style={styles.proxyCountry}>{item.country}</Text>
        
        <View style={styles.proxyMetricsContainer}>
          <View style={styles.proxySpeedContainer}>
            <Text style={styles.proxySpeedLabel}>Speed:</Text>
            <View style={styles.proxySpeedBarContainer}>
              <View style={[
                styles.proxySpeedBar, 
                {
                  width: `${item.speed}%`,
                  backgroundColor: 
                    item.speed > 80 ? '#4CAF50' :
                    item.speed > 50 ? '#FFC107' : '#F44336'
                }
              ]} />
            </View>
            <Text style={styles.proxySpeedValue}>{item.speed}%</Text>
          </View>
          
          <Text style={styles.proxyLastChecked}>{item.lastChecked}</Text>
        </View>
      </View>
      
      {selectedProxy && selectedProxy.id === item.id && (
        <View style={styles.proxySelectedIndicator}>
          <MaterialIcons name="check-circle" size={24} color="#4A00E0" />
        </View>
      )}
    </TouchableOpacity>
  );
  
  // Helper function for proxy icons
  const getProxyIcon = (type) => {
    switch(type) {
      case 'http': return 'web';
      case 'https': return 'shield';
      case 'socks4': return 'transit-connection-variant';
      case 'socks5': return 'transit-connection';
      default: return 'web';
    }
  };
  
  return (
    <View style={styles.container}>
      <StatusBar 
        barStyle="light-content"
        backgroundColor="#4A00E0" 
        translucent={true}
      />
      
      {/* Header - More compact */}
      <LinearGradient
        colors={['#4A00E0', '#8E2DE2']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>SocialHook VPN</Text>
          </View>
          
          <TouchableOpacity style={styles.headerRightButton}>
            <MaterialIcons name="settings" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Enhanced Connection Status Card */}
        <LinearGradient
          colors={
            isConnected ? ['#E8F5E9', '#C8E6C9'] : 
            connecting ? ['#FFF8E1', '#FFECB3'] : 
            ['#FFEBEE', '#FFCDD2']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.connectionStatusGradient}
        >
          <View style={styles.connectionStatus}>
            <View style={styles.connectionTopSection}>
              <Animated.View 
                style={[
                  styles.connectionRingOuter,
                  { 
                    borderColor: isConnected ? '#34A853' : connecting ? '#FBBC05' : '#EA4335',
                    transform: [{ scale: connecting ? connectionRingScale : 1 }]
                  }
                ]}
              >
                <Animated.View 
                  style={[
                    styles.connectionRingMiddle,
                    { 
                      borderColor: isConnected ? '#34A85380' : connecting ? '#FBBC0580' : '#EA433580',
                      transform: [{ scale: connectionInnerPulse }]
                    }
                  ]}
                >
                  <Animated.View 
                    style={[
                      styles.connectionCircle,
                      { 
                        backgroundColor: isConnected ? '#34A853' : connecting ? '#FBBC05' : '#EA4335',
                        opacity: connecting ? connectingAnimation : 1
                      }
                    ]}
                  >
                    {connecting ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <MaterialCommunityIcons 
                        name={isConnected ? "shield-check" : "shield-off"} 
                        size={36} 
                        color="#FFFFFF" 
                      />
                    )}
                  </Animated.View>
                </Animated.View>
              </Animated.View>
              
              <View style={styles.connectionInfo}>
                <Text style={styles.connectionStatusText}>
                  {connecting ? 'Connecting...' : isConnected ? 'Connected' : 'Not Connected'}
                </Text>
                <Text style={styles.connectionServer}>
                  {isConnected || connecting ? `${selectedServer.flag} ${selectedServer.country} - ${selectedServer.city}` : 'Not Protected'}
                </Text>
                
                {/* Connection Protocol with dropdown selector */}
                <TouchableOpacity 
                  style={styles.protocolSelector}
                  onPress={() => setShowAdvanced(!showAdvanced)}
                >
                  <MaterialCommunityIcons 
                    name={selectedProtocol.id === 'wireguard' ? 'shield-lock' : 
                          selectedProtocol.id === 'openvpn_udp' ? 'shield-check' : 
                          selectedProtocol.id === 'openvpn_tcp' ? 'shield-account' : 'shield'} 
                    size={14} 
                    color="#4A00E0" 
                  />
                  <Text style={styles.protocolText}>{selectedProtocol.name}</Text>
                  <MaterialIcons 
                    name={showAdvanced ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
                    size={16} 
                    color="#4A00E0" 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Quick Security Features */}
            <View style={styles.securityFeaturesRow}>
              <TouchableOpacity 
                style={[styles.securityFeature, killSwitch && styles.securityFeatureActive]}
                onPress={() => setKillSwitch(!killSwitch)}
              >
                <MaterialCommunityIcons 
                  name="power-plug-off" 
                  size={16} 
                  color={killSwitch ? "#4A00E0" : "#999"} 
                />
                <Text style={[styles.securityFeatureText, killSwitch && styles.securityFeatureTextActive]}>
                  Kill Switch
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.securityFeature, splitTunneling && styles.securityFeatureActive]}
                onPress={() => setSplitTunneling(!splitTunneling)}
              >
                <MaterialCommunityIcons 
                  name="call-split" 
                  size={16} 
                  color={splitTunneling ? "#4A00E0" : "#999"} 
                />
                <Text style={[styles.securityFeatureText, splitTunneling && styles.securityFeatureTextActive]}>
                  Split Tunnel
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.securityFeature, autoConnect && styles.securityFeatureActive]}
                onPress={() => setAutoConnect(!autoConnect)}
              >
                <MaterialCommunityIcons 
                  name="network" 
                  size={16} 
                  color={autoConnect ? "#4A00E0" : "#999"} 
                />
                <Text style={[styles.securityFeatureText, autoConnect && styles.securityFeatureTextActive]}>
                  Auto-Connect
                </Text>
              </TouchableOpacity>
            </View>
            
            {/* Enhanced Connection Button */}
            <LinearGradient
              colors={
                isConnected ? 
                  ['#FF5252', '#D32F2F', '#B71C1C'] : 
                  connecting ? 
                    ['#FFD54F', '#FFC107', '#FF8F00'] : 
                    ['#66BB6A', '#4CAF50', '#2E7D32']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.connectionButtonGradient}
            >
              <View style={styles.buttonInnerShadow}>
                <TouchableOpacity
                  style={styles.connectionButton}
                  onPress={handleConnectionToggle}
                  disabled={connecting}
                >
                  <Text style={styles.connectionButtonText}>
                    {connecting ? 'CONNECTING...' : isConnected ? 'DISCONNECT' : 'CONNECT'}
                  </Text>
                  <View style={styles.buttonIconContainer}>
                    <MaterialCommunityIcons 
                      name="power" 
                      size={24} 
                      color="#FFFFFF" 
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </LinearGradient>
            
            {/* Advanced Protocol Selection - Conditionally rendered */}
            {showAdvanced && (
              <View style={styles.advancedProtocolsContainer}>
                <Text style={styles.protocolsTitle}>Connection Protocol</Text>
                <View style={styles.protocolsGrid}>
                  {VPN_PROTOCOLS.map(protocol => (
                    <TouchableOpacity
                      key={protocol.id}
                      style={[
                        styles.protocolOption,
                        selectedProtocol.id === protocol.id && styles.protocolOptionActive
                      ]}
                      onPress={() => {
                        setSelectedProtocol(protocol);
                        setShowAdvanced(false);
                      }}
                    >
                      <MaterialCommunityIcons 
                        name={protocol.id === 'wireguard' ? 'shield-lock' : 
                              protocol.id === 'openvpn_udp' ? 'shield-check' : 
                              protocol.id === 'openvpn_tcp' ? 'shield-account' : 
                              protocol.id === 'ikev2' ? 'shield-key' : 'shield'} 
                        size={16} 
                        color={selectedProtocol.id === protocol.id ? "#4A00E0" : "#666"} 
                      />
                      <Text style={[
                        styles.protocolOptionText,
                        selectedProtocol.id === protocol.id && styles.protocolOptionTextActive
                      ]}>
                        {protocol.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </View>
        </LinearGradient>
        
        {/* Enhanced Data Usage Stats - only show when connected */}
        {isConnected && (
          <View style={styles.dataUsageContainer}>
            <LinearGradient
              colors={['#E8F0FE', '#D4E4FA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.dataUsageGradient}
            >
              <View style={styles.dataUsageItem}>
                <View style={styles.dataUsageIconContainer}>
                  <MaterialCommunityIcons name="arrow-up" size={20} color="#4A00E0" />
                </View>
                <Text style={styles.dataUsageValue}>{dataSent}</Text>
                <Text style={styles.dataUsageLabel}>Sent</Text>
              </View>
              
              <View style={styles.dataUsageDivider} />
              
              <View style={styles.dataUsageItem}>
                <View style={styles.dataUsageIconContainer}>
                  <MaterialCommunityIcons name="arrow-down" size={20} color="#34A853" />
                </View>
                <Text style={styles.dataUsageValue}>{dataReceived}</Text>
                <Text style={styles.dataUsageLabel}>Received</Text>
              </View>
              
              <View style={styles.dataUsageDivider} />
              
              <View style={styles.dataUsageItem}>
                <View style={styles.dataUsageIconContainer}>
                  <MaterialCommunityIcons name="clock-outline" size={20} color="#FBBC05" />
                </View>
                <Text style={styles.dataUsageValue}>00:12:45</Text>
                <Text style={styles.dataUsageLabel}>Duration</Text>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Server Selection */}
        <View style={styles.serversContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Select Server</Text>
            <TouchableOpacity 
              style={styles.toggleButton}
              onPress={() => setShowPremium(!showPremium)}
            >
              <LinearGradient
                colors={showPremium ? ['#4A00E0', '#8E2DE2'] : ['#F0E6FF', '#F0E6FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.toggleButtonGradient}
              >
                <Text style={[styles.toggleButtonText, !showPremium && styles.toggleButtonTextInactive]}>
                  {showPremium ? 'Show Free' : 'Show Premium'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          
          {/* Quick Connect Buttons */}
          <View style={styles.quickConnectContainer}>
            <TouchableOpacity 
              style={styles.quickConnectButton}
              onPress={() => setSelectedServer(FREE_SERVERS[0])}
            >
              <MaterialIcons name="flash-on" size={18} color="#4A00E0" />
              <Text style={styles.quickConnectText}>Fastest</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickConnectButton}
              onPress={() => {
                const servers = showPremium ? PREMIUM_SERVERS : FREE_SERVERS;
                const randomIndex = Math.floor(Math.random() * servers.length);
                setSelectedServer(servers[randomIndex]);
              }}
            >
              <MaterialIcons name="shuffle" size={18} color="#4A00E0" />
              <Text style={styles.quickConnectText}>Random</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.quickConnectButton, !showPremium && styles.quickConnectDisabled]}
              onPress={() => {
                if (showPremium) {
                  const streamingServers = PREMIUM_SERVERS.filter(s => s.streaming);
                  setSelectedServer(streamingServers[0]);
                }
              }}
              disabled={!showPremium}
            >
              <MaterialIcons name="movie" size={18} color={showPremium ? "#4A00E0" : "#C7C7C7"} />
              <Text style={[styles.quickConnectText, !showPremium && styles.quickConnectTextDisabled]}>Streaming</Text>
            </TouchableOpacity>
          </View>
          
          {/* Server List */}
          <FlatList
            data={showPremium ? PREMIUM_SERVERS : FREE_SERVERS}
            renderItem={renderServerItem}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            style={styles.serversList}
            scrollEnabled={false} // Disable scrolling within the FlatList itself
          />
          
          {/* Premium Upgrade Banner - only show when viewing free servers */}
          {!showPremium && (
            <TouchableOpacity style={styles.upgradeContainer}>
              <LinearGradient
                colors={['#4A00E0', '#8E2DE2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.upgradeBanner}
              >
                <View style={styles.upgradeContent}>
                  <View style={styles.upgradeBadge}>
                    <MaterialCommunityIcons name="crown" size={24} color="#FFD700" />
                  </View>
                  <View style={styles.upgradeTextContainer}>
                    <Text style={styles.upgradeTitle}>Upgrade to Premium</Text>
                    <Text style={styles.upgradeDescription}>Access 50+ premium servers, faster speeds, and no ads</Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={24} color="#FFFFFF" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>

        {/* Add Proxy Settings Card */}
        <View style={styles.sectionCard}>
          <TouchableOpacity 
            style={styles.sectionHeader}
            onPress={() => setShowProxySettings(!showProxySettings)}
          >
            <View style={styles.sectionTitleContainer}>
              <MaterialCommunityIcons name="lan" size={20} color="#4A00E0" />
              <Text style={styles.sectionTitle}>Proxy Settings</Text>
            </View>
            
            <View style={styles.sectionHeaderRight}>
              <Switch
                value={proxyEnabled}
                onValueChange={setProxyEnabled}
                trackColor={{ false: '#D1D1D6', true: '#A569FF' }}
                thumbColor={proxyEnabled ? '#4A00E0' : '#F4F4F4'}
                style={styles.compactSwitch}
              />
              <MaterialIcons 
                name={showProxySettings ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
                size={24} 
                color="#4A00E0" 
              />
            </View>
          </TouchableOpacity>
          
          {showProxySettings && (
            <View style={styles.proxySettingsContainer}>
              {/* Enhanced Proxy Status Card */}
              <View style={styles.proxyStatusCard}>
                <LinearGradient
                  colors={['#F0E6FF', '#E6D9FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={styles.proxyStatusGradient}
                >
                  <View style={styles.proxyStatusContent}>
                    <View style={styles.proxyStatusIconContainer}>
                      <MaterialCommunityIcons 
                        name={proxyEnabled ? "connection" : "connection-off"}
                        size={26} 
                        color={proxyEnabled ? "#4A00E0" : "#9E9E9E"} 
                      />
                    </View>
                    
                    <View style={styles.proxyStatusInfo}>
                      <Text style={styles.proxyStatusTitle}>
                        {proxyEnabled ? "Proxy Enabled" : "Proxy Disabled"}
                      </Text>
                      <Text style={styles.proxyStatusDescription}>
                        {selectedProxy 
                          ? `Using ${selectedProxy.address}:${selectedProxy.port}` 
                          : "No proxy selected"}
                      </Text>
                      
                      {autoRotateProxy && (
                        <View style={styles.proxyRotationBadge}>
                          <MaterialCommunityIcons name="sync" size={12} color="#4A00E0" />
                          <Text style={styles.proxyRotationText}>
                            Auto-rotating every {proxyRotationInterval} min
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </LinearGradient>
              </View>

              {/* Proxy Type Selector - Enhanced with icons and better layout */}
              <Text style={styles.proxySettingsLabel}>Proxy Type</Text>
              <View style={styles.proxyTypeGrid}>
                {PROXY_TYPES.map(type => (
                  <TouchableOpacity
                    key={type.id}
                    style={[
                      styles.proxyTypeCard,
                      selectedProxyType.id === type.id && styles.proxyTypeCardSelected
                    ]}
                    onPress={() => setSelectedProxyType(type)}
                  >
                    <View style={[
                      styles.proxyTypeIconContainer, 
                      selectedProxyType.id === type.id && styles.proxyTypeIconContainerSelected
                    ]}>
                      <MaterialCommunityIcons 
                        name={type.icon} 
                        size={20} 
                        color={selectedProxyType.id === type.id ? '#FFFFFF' : '#4A00E0'} 
                      />
                    </View>
                    <Text style={[
                      styles.proxyTypeName,
                      selectedProxyType.id === type.id && styles.proxyTypeNameSelected
                    ]}>
                      {type.name}
                    </Text>
                    <Text style={styles.proxyTypePort}>Port: {type.port}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              {/* Auto-rotation Setting - Enhanced with better layout */}
              <View style={styles.proxySettingCard}>
                <View style={styles.proxySettingInfo}>
                  <Text style={styles.proxySettingTitle}>Auto-rotate Proxies</Text>
                  <Text style={styles.proxySettingDescription}>
                    Automatically switch between proxies for enhanced privacy
                  </Text>
                </View>
                <Switch
                  value={autoRotateProxy}
                  onValueChange={setAutoRotateProxy}
                  trackColor={{ false: '#D1D1D6', true: '#A569FF' }}
                  thumbColor={autoRotateProxy ? '#4A00E0' : '#F4F4F4'}
                />
              </View>
              
              {/* Add rotation interval selector when auto-rotate is enabled */}
              {autoRotateProxy && (
                <View style={styles.intervalSelector}>
                  <Text style={styles.intervalLabel}>Rotation Interval:</Text>
                  <View style={styles.intervalOptions}>
                    {[5, 15, 30, 60].map(minutes => (
                      <TouchableOpacity
                        key={minutes}
                        style={[
                          styles.intervalOption,
                          proxyRotationInterval === minutes && styles.intervalOptionSelected
                        ]}
                        onPress={() => setProxyRotationInterval(minutes)}
                      >
                        <Text style={[
                          styles.intervalOptionText,
                          proxyRotationInterval === minutes && styles.intervalOptionTextSelected
                        ]}>
                          {minutes} min
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
              
              {/* Proxy Management Buttons - Enhanced with better visual design */}
              <View style={styles.proxyActionsCard}>
                <TouchableOpacity 
                  style={[styles.proxyActionButton, styles.importButton]}
                  onPress={handleImportProxyList}
                >
                  <LinearGradient
                    colors={['#4A00E0', '#6C3CE3']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.actionButtonGradient}
                  >
                    <MaterialCommunityIcons name="file-import" size={20} color="#FFFFFF" />
                    <Text style={styles.proxyActionButtonText}>Import List</Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.proxyActionButton, styles.findButton]}
                  onPress={fetchOpenProxies}
                  disabled={fetchingProxies}
                >
                  <LinearGradient
                    colors={['#2196F3', '#1976D2']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.actionButtonGradient}
                  >
                    {fetchingProxies ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <MaterialCommunityIcons name="cloud-download" size={20} color="#FFFFFF" />
                    )}
                    <Text style={styles.proxyActionButtonText}>
                      {fetchingProxies ? 'Fetching...' : 'Find Proxies'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.proxyActionButton, styles.clearButton]}
                  onPress={() => setProxies([])}
                  disabled={proxies.length === 0}
                >
                  <LinearGradient
                    colors={['#F44336', '#D32F2F']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.actionButtonGradient}
                  >
                    <MaterialCommunityIcons name="delete" size={20} color="#FFFFFF" />
                    <Text style={styles.proxyActionButtonText}>Clear All</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              
              {/* Proxy List with better visibility */}
              <View style={styles.proxyListCard}>
                <View style={styles.proxyListHeader}>
                  <View style={styles.proxyListTitleContainer}>
                    <MaterialCommunityIcons name="view-list" size={18} color="#4A00E0" />
                    <Text style={styles.proxyListTitle}>Available Proxies</Text>
                  </View>
                  <View style={styles.proxyListCountBadge}>
                    <Text style={styles.proxyListCountText}>{proxies.length}</Text>
                  </View>
                </View>
                
                {proxies.length > 0 ? (
                  <FlatList
                    data={proxies}
                    renderItem={renderProxyItem}
                    keyExtractor={item => item.id}
                    style={styles.proxyList}
                    showsVerticalScrollIndicator={true}
                    ItemSeparatorComponent={() => <View style={styles.proxyItemSeparator} />}
                  />
                ) : (
                  <View style={styles.emptyProxyContainer}>
                    <MaterialCommunityIcons name="lan-disconnect" size={48} color="#CCCCCC" />
                    <Text style={styles.emptyProxyText}>No proxies available</Text>
                    <Text style={styles.emptyProxySubtext}>
                      Import a list or fetch open proxies to get started
                    </Text>
                  </View>
                )}
              </View>
              
              {/* One-tap Proxy Switch - Enhanced with better visibility */}
              {selectedProxy && (
                <View style={styles.proxyActionFooter}>
                  <LinearGradient
                    colors={['#4A00E0', '#8E2DE2']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.proxyConnectButtonGradient}
                  >
                    <TouchableOpacity
                      style={styles.proxyConnectButton}
                      onPress={() => {
                        setProxyEnabled(true);
                        // Here would be actual proxy connection logic
                        alert(`Connected to proxy: ${selectedProxy.address}:${selectedProxy.port}`);
                      }}
                    >
                      <MaterialCommunityIcons name="connection" size={20} color="#FFFFFF" />
                      <Text style={styles.proxyConnectButtonText}>
                        Connect to Selected Proxy
                      </Text>
                    </TouchableOpacity>
                  </LinearGradient>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>
      
      {/* Add this Manual Proxy Input Modal */}
      <Modal
        visible={showProxyInputModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowProxyInputModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Proxies</Text>
              <TouchableOpacity onPress={() => setShowProxyInputModal(false)}>
                <MaterialIcons name="close" size={24} color="#5F6368" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalDescription}>
              Enter proxy addresses (one per line) in IP:PORT format
            </Text>
            
            <TextInput
              style={styles.proxyTextInput}
              value={proxyInputText}
              onChangeText={setProxyInputText}
              multiline
              placeholder="Example:\n103.83.252.75:8080\n185.162.229.7:80"
              placeholderTextColor="#9AA0A6"
              numberOfLines={6}
              textAlignVertical="top"
            />
            
            <View style={styles.modalButtonsContainer}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setShowProxyInputModal(false)}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalConfirmButton]}
                onPress={processProxyInput}
              >
                <Text style={styles.modalConfirmButtonText}>Import</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    paddingBottom: 6,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 50,
  },
  headerCenter: {
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  headerRightButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingTop: 16,
  },
  connectionStatusGradient: {
    marginBottom: 16,
    borderRadius: 20,
    marginHorizontal: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    overflow: 'hidden',
  },
  connectionStatus: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  connectionTopSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  connectionInfo: {
    flex: 1,
    marginLeft: 16,
  },
  connectionRingOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  connectionRingMiddle: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  connectionCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  connectionStatusText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333333',
    marginBottom: 4,
  },
  connectionServer: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  protocolSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(74, 0, 224, 0.1)',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  protocolText: {
    fontSize: 12,
    color: '#4A00E0',
    fontWeight: '500',
    marginHorizontal: 4,
  },
  securityFeaturesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  securityFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  securityFeatureActive: {
    backgroundColor: 'rgba(74, 0, 224, 0.1)',
    borderColor: 'rgba(74, 0, 224, 0.3)',
  },
  securityFeatureText: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
    marginLeft: 4,
  },
  securityFeatureTextActive: {
    color: '#4A00E0',
  },
  connectionButtonGradient: {
    borderRadius: 16,
    width: '100%',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    overflow: 'hidden',
  },
  buttonInnerShadow: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  connectionButton: {
    paddingVertical: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  connectionButtonText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  buttonIconContainer: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    marginLeft: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  advancedProtocolsContainer: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  protocolsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 12,
  },
  protocolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  protocolOption: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EEEEEE',
  },
  protocolOptionActive: {
    backgroundColor: 'rgba(74, 0, 224, 0.1)',
    borderColor: 'rgba(74, 0, 224, 0.3)',
  },
  protocolOptionText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    marginLeft: 6,
  },
  protocolOptionTextActive: {
    color: '#4A00E0',
    fontWeight: '600',
  },
  dataUsageContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    overflow: 'hidden',
  },
  dataUsageGradient: {
    flexDirection: 'row',
    padding: 16,
    justifyContent: 'space-between',
    borderRadius: 20,
  },
  dataUsageItem: {
    flex: 1,
    alignItems: 'center',
  },
  dataUsageIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    marginBottom: 8,
  },
  dataUsageValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333333',
    marginVertical: 4,
  },
  dataUsageLabel: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
  },
  dataUsageDivider: {
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    height: '100%',
  },
  serversContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  toggleButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  toggleButtonGradient: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  toggleButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  toggleButtonTextInactive: {
    color: '#4A00E0',
  },
  quickConnectContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  quickConnectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#F0E6FF',
    borderRadius: 16,
    marginRight: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  quickConnectDisabled: {
    backgroundColor: '#F5F5F5',
  },
  quickConnectText: {
    fontSize: 13,
    color: '#4A00E0',
    fontWeight: '500',
    marginLeft: 4,
  },
  quickConnectTextDisabled: {
    color: '#AAAAAA',
  },
  serversList: {
    marginBottom: 16,
  },
  serverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  selectedServerItem: {
    borderColor: '#4A00E0',
    backgroundColor: '#F9F5FF',
    elevation: 2,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  serverItemFlag: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  serverItemFlagText: {
    fontSize: 20,
  },
  serverItemDetails: {
    flex: 1,
  },
  serverItemCountry: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333333',
  },
  serverItemCity: {
    fontSize: 13,
    color: '#666666',
  },
  serverItemMetrics: {
    alignItems: 'flex-end',
  },
  serverItemMetric: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serverItemMetricValue: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333333',
  },
  serverItemMetricLabel: {
    fontSize: 12,
    color: '#666666',
    marginLeft: 2,
  },
  serverItemLoadContainer: {
    width: 50,
    height: 4,
    backgroundColor: '#EEEEEE',
    borderRadius: 2,
    marginTop: 4,
    overflow: 'hidden',
  },
  serverItemLoad: {
    height: '100%',
  },
  serverItemLoadText: {
    fontSize: 10,
    color: '#666666',
    marginTop: 2,
    textAlign: 'right',
  },
  streamingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF5722',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  streamingText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '500',
    marginLeft: 2,
  },
  selectedIcon: {
    position: 'absolute',
    bottom: 8,
    right: 8,
  },
  upgradeContainer: {
    marginVertical: 16,
  },
  upgradeBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  upgradeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  upgradeBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  upgradeTextContainer: {
    flex: 1,
  },
  upgradeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  upgradeDescription: {
    fontSize: 13,
    color: '#E0E0E0',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  sectionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  proxySettingsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  proxyStatusCard: {
    marginVertical: 12,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  proxyStatusGradient: {
    borderRadius: 12,
  },
  proxyStatusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  proxyStatusIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  proxyStatusInfo: {
    flex: 1,
  },
  proxyStatusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#202124',
  },
  proxyStatusDescription: {
    fontSize: 13,
    color: '#5F6368',
    marginTop: 2,
  },
  proxyRotationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 0, 224, 0.1)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  proxyRotationText: {
    fontSize: 11,
    color: '#4A00E0',
    marginLeft: 4,
  },
  proxySettingsLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#202124',
    marginTop: 16,
    marginBottom: 10,
  },
  proxyTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  proxyTypeCard: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E1E3E5',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  proxyTypeCardSelected: {
    borderColor: '#4A00E0',
    backgroundColor: '#F0E6FF',
  },
  proxyTypeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 0, 224, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  proxyTypeIconContainerSelected: {
    backgroundColor: '#4A00E0',
  },
  proxyTypeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#202124',
    marginBottom: 2,
  },
  proxyTypeNameSelected: {
    color: '#4A00E0',
  },
  proxyTypePort: {
    fontSize: 12,
    color: '#5F6368',
  },
  proxySettingCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E3E5',
  },
  proxySettingInfo: {
    flex: 1,
    marginRight: 16,
  },
  proxySettingTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#202124',
  },
  proxySettingDescription: {
    fontSize: 12,
    color: '#5F6368',
    marginTop: 2,
  },
  intervalSelector: {
    marginBottom: 16,
  },
  intervalLabel: {
    fontSize: 13,
    color: '#5F6368',
    marginBottom: 8,
  },
  intervalOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  intervalOption: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    backgroundColor: '#F1F3F4',
    borderRadius: 20,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  intervalOptionSelected: {
    backgroundColor: '#4A00E0',
  },
  intervalOptionText: {
    fontSize: 12,
    color: '#5F6368',
  },
  intervalOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  proxyActionsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  proxyActionButton: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  proxyActionButtonText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
    marginLeft: 4,
  },
  proxyListCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E1E3E5',
    marginBottom: 16,
  },
  proxyListHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F4',
    backgroundColor: '#F8F9FA',
  },
  proxyListTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  proxyListTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#202124',
    marginLeft: 6,
  },
  proxyListCountBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4A00E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  proxyListCountText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  proxyList: {
    maxHeight: 300,
    padding: 8,
  },
  proxyItem: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: '#E1E3E5',
  },
  selectedProxyItem: {
    borderColor: '#4A00E0',
    backgroundColor: '#F0E6FF',
    borderWidth: 2,
  },
  proxyActionFooter: {
    marginTop: 8,
  },
  proxyConnectButtonGradient: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#4A00E0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  proxyConnectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  proxyConnectButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#202124',
  },
  modalDescription: {
    fontSize: 14,
    color: '#5F6368',
    marginBottom: 12,
  },
  proxyTextInput: {
    borderWidth: 1,
    borderColor: '#E1E3E5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#202124',
    height: 120,
    backgroundColor: '#F8F9FA',
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
  },
  modalButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginLeft: 8,
  },
  modalCancelButton: {
    backgroundColor: '#F1F3F4',
  },
  modalConfirmButton: {
    backgroundColor: '#4A00E0',
  },
  modalCancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#5F6368',
  },
  modalConfirmButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});

export default VpnScreen; 