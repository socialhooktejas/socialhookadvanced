import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  StatusBar,
  Dimensions,
  Platform,
  FlatList,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const { width, height } = Dimensions.get('window');

// Security features data
const SECURITY_CATEGORIES = [
  {
    id: 'privacy',
    title: 'Privacy Shields',
    icon: 'incognito',
    color: '#4A00E0',
  },
  {
    id: 'anti_tracking',
    title: 'Anti-Tracking',
    icon: 'radar',
    color: '#E91E63',
  },
  {
    id: 'encryption',
    title: 'Encryption',
    icon: 'shield-lock',
    color: '#009688',
  },
  {
    id: 'network',
    title: 'Network Security',
    icon: 'web',
    color: '#FF9800',
  },
  {
    id: 'data',
    title: 'Data Protection',
    icon: 'database-lock',
    color: '#2196F3',
  },
];

// Privacy features data
const SECURITY_FEATURES = [
  // Privacy Shields
  {
    id: 'ram_incognito',
    category: 'privacy',
    title: 'RAM-Only Incognito Mode',
    description: 'Browse without leaving traces. All data is stored in RAM and purged on exit.',
    icon: 'ghost',
    isPro: false,
    isActive: false,
  },
  {
    id: 'fingerprint_block',
    category: 'privacy',
    title: 'Block Browser Fingerprinting',
    description: 'Prevent websites from creating a unique fingerprint of your browser.',
    icon: 'fingerprint',
    isPro: false,
    isActive: false,
  },
  {
    id: 'user_agent_spoof',
    category: 'privacy',
    title: 'User Agent Spoofing',
    description: 'Randomly change your browser identity to prevent tracking.',
    icon: 'incognito',
    isPro: false,
    isActive: false,
  },
  {
    id: 'canvas_fingerprint',
    category: 'privacy',
    title: 'Canvas Fingerprint Protection',
    description: 'Block websites from using HTML5 canvas to identify your device.',
    icon: 'brush',
    isPro: true,
    isActive: false,
  },
  
  // Anti-Tracking
  {
    id: 'cookie_blocker',
    category: 'anti_tracking',
    title: 'Advanced Cookie Control',
    description: 'Automatically destroy cookies after session or by domain.',
    icon: 'cookie',
    isPro: false,
    isActive: false,
  },
  {
    id: 'tracker_blocker',
    category: 'anti_tracking',
    title: 'Tracker Blocker',
    description: 'Block known tracking scripts and pixels.',
    icon: 'radar-off',
    isPro: false,
    isActive: true,
  },
  {
    id: 'script_blocker',
    category: 'anti_tracking',
    title: 'JavaScript Blocker',
    description: 'Disable JavaScript on all or specific websites.',
    icon: 'language-javascript',
    isPro: false,
    isActive: false,
  },
  {
    id: 'referrer_spoof',
    category: 'anti_tracking',
    title: 'Referrer Header Control',
    description: 'Hide or modify the HTTP referrer to prevent cross-site tracking.',
    icon: 'link-variant-off',
    isPro: true,
    isActive: false,
  },
  
  // Encryption
  {
    id: 'force_https',
    category: 'encryption',
    title: 'Force HTTPS',
    description: 'Automatically upgrade HTTP connections to secure HTTPS.',
    icon: 'lock',
    isPro: false,
    isActive: true,
  },
  {
    id: 'secure_dns',
    category: 'encryption',
    title: 'Secure DNS (DoH/DoT)',
    description: 'Encrypt DNS requests to prevent ISP snooping.',
    icon: 'dns',
    isPro: false,
    isActive: false,
  },
  {
    id: 'vault',
    category: 'encryption',
    title: 'Anti-Forensics File Vault',
    description: 'Encrypted storage with secure wipe option for sensitive files.',
    icon: 'safe',
    isPro: true,
    isActive: false,
  },
  {
    id: 'e2e_chat',
    category: 'encryption',
    title: 'E2E Encrypted Web Messages',
    description: 'Encrypt all web-based chat communications end-to-end.',
    icon: 'message-lock',
    isPro: true,
    isActive: false,
  },
  
  // Network Security
  {
    id: 'webrtc_block',
    category: 'network',
    title: 'WebRTC Protection',
    description: 'Prevent WebRTC from leaking your real IP address.',
    icon: 'access-point-network-off',
    isPro: false,
    isActive: false,
  },
  {
    id: 'ip_rotator',
    category: 'network',
    title: 'IP Address Rotator',
    description: 'Automatically change your IP address during browsing sessions.',
    icon: 'ip-network',
    isPro: true,
    isActive: false,
  },
  {
    id: 'connection_monitor',
    category: 'network',
    title: 'Connection Monitor',
    description: 'Real-time alerts for suspicious network activity.',
    icon: 'security-network',
    isPro: false,
    isActive: false,
  },
  {
    id: 'wifi_guard',
    category: 'network',
    title: 'WiFi Guard',
    description: 'Detects unsecure WiFi networks and enables additional protections.',
    icon: 'wifi-alert',
    isPro: true,
    isActive: false,
  },
  
  // Data Protection
  {
    id: 'panic_button',
    category: 'data',
    title: 'Panic Button',
    description: 'Instantly close all tabs and clear all browsing data with one tap.',
    icon: 'alarm-light',
    isPro: false,
    isActive: false,
  },
  {
    id: 'secure_wipe',
    category: 'data',
    title: 'Secure Data Wipe',
    description: 'Military-grade deletion of browsing history and cached files.',
    icon: 'eraser',
    isPro: false,
    isActive: false,
  },
  {
    id: 'auto_clear',
    category: 'data',
    title: 'Auto Clear on Exit',
    description: 'Automatically clear all browsing data when closing the app.',
    icon: 'autorenew',
    isPro: false,
    isActive: false,
  },
  {
    id: 'screenshot_block',
    category: 'data',
    title: 'Screenshot Blocker',
    description: 'Prevent screenshots within the app for total privacy.',
    icon: 'cellphone-screenshot',
    isPro: true,
    isActive: false,
  },
];

const SecuritySuiteScreen: React.FC = () => {
  const navigation = useNavigation();
  
  // State variables
  const [securityFeatures, setSecurityFeatures] = useState(SECURITY_FEATURES);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showVaultModal, setShowVaultModal] = useState(false);
  const [vaultPassword, setVaultPassword] = useState('');
  const [securityScore, setSecurityScore] = useState(0);
  const [godModeActive, setGodModeActive] = useState(false);
  
  // Security feature states
  const [isRamModeEnabled, setIsRamModeEnabled] = useState(false);
  const [isFingerPrintBlockingEnabled, setIsFingerPrintBlockingEnabled] = useState(true);
  const [isUserAgentSpoofingEnabled, setIsUserAgentSpoofingEnabled] = useState(true);
  const [isJavaScriptDisabled, setIsJavaScriptDisabled] = useState(false);
  const [isWebRTCBlocked, setIsWebRTCBlocked] = useState(true);
  const [isDNSOverHTTPSEnabled, setIsDNSOverHTTPSEnabled] = useState(true);
  const [isTrackingProtectionEnabled, setIsTrackingProtectionEnabled] = useState(true);
  const [isAutoDataWipeEnabled, setIsAutoDataWipeEnabled] = useState(false);
  const [isSecureVaultEnabled, setIsSecureVaultEnabled] = useState(false);
  
  // UI states
  const [securityLevel, setSecurityLevel] = useState('High');
  
  // Calculate security score based on active features
  useEffect(() => {
    const activeFeatures = securityFeatures.filter(feature => feature.isActive);
    const score = Math.floor((activeFeatures.length / securityFeatures.length) * 100);
    setSecurityScore(score);
    
    // God Mode is active when all features are enabled
    setGodModeActive(score >= 90);
  }, [securityFeatures]);
  
  // Calculate security score based on enabled features
  useEffect(() => {
    let score = 60; // Base score
    
    if (isRamModeEnabled) score += 10;
    if (isFingerPrintBlockingEnabled) score += 5;
    if (isUserAgentSpoofingEnabled) score += 5;
    if (isJavaScriptDisabled) score += 5;
    if (isWebRTCBlocked) score += 5;
    if (isDNSOverHTTPSEnabled) score += 5;
    if (isTrackingProtectionEnabled) score += 5;
    if (isAutoDataWipeEnabled) score += 5;
    if (isSecureVaultEnabled) score += 5;
    
    setSecurityScore(Math.min(score, 100));
    
    // Set security level based on score
    if (score >= 90) {
      setSecurityLevel('Maximum');
    } else if (score >= 75) {
      setSecurityLevel('High');
    } else if (score >= 60) {
      setSecurityLevel('Medium');
    } else {
      setSecurityLevel('Low');
    }
  }, [
    isRamModeEnabled,
    isFingerPrintBlockingEnabled,
    isUserAgentSpoofingEnabled,
    isJavaScriptDisabled,
    isWebRTCBlocked,
    isDNSOverHTTPSEnabled,
    isTrackingProtectionEnabled,
    isAutoDataWipeEnabled,
    isSecureVaultEnabled,
  ]);
  
  // Toggle feature on/off
  const toggleFeature = (id: string) => {
    const updatedFeatures = securityFeatures.map(feature => {
      if (feature.id === id) {
        // Check if it's a Pro feature and handle accordingly
        if (feature.isPro) {
          // For this demo, we'll allow toggling Pro features
          return { ...feature, isActive: !feature.isActive };
        } else {
          return { ...feature, isActive: !feature.isActive };
        }
      }
      return feature;
    });
    
    setSecurityFeatures(updatedFeatures);
    
    // Special handling for certain features
    const feature = securityFeatures.find(f => f.id === id);
    if (feature?.id === 'vault' && !feature.isActive) {
      setShowVaultModal(true);
    }
  };
  
  // Handle vault password submission
  const handleVaultPassword = () => {
    if (vaultPassword.length < 8) {
      Alert.alert('Weak Password', 'Please use a stronger password (at least 8 characters)');
      return;
    }
    
    Alert.alert('Vault Enabled', 'Your secure vault has been activated with password protection');
    setShowVaultModal(false);
    setVaultPassword('');
  };
  
  // Enable God Mode (all security features)
  const enableGodMode = () => {
    const allEnabled = securityFeatures.map(feature => ({ ...feature, isActive: true }));
    setSecurityFeatures(allEnabled);
    Alert.alert('God Mode Activated', 'Maximum security enabled across all features');
  };
  
  // Filter features by category
  const getFilteredFeatures = () => {
    if (selectedCategory === 'all') {
      return securityFeatures;
    } else {
      return securityFeatures.filter(feature => feature.category === selectedCategory);
    }
  };
  
  // Render feature item
  const renderFeatureItem = ({ item }: { item: typeof SECURITY_FEATURES[0] }) => (
    <TouchableOpacity
      style={[styles.featureCard, item.isActive && styles.featureCardActive]}
      onPress={() => toggleFeature(item.id)}
      activeOpacity={0.8}
    >
      <View style={styles.featureHeader}>
        <View style={[styles.featureIconContainer, { backgroundColor: getFeatureColor(item.category) }]}>
          <MaterialCommunityIcons name={item.icon} size={24} color="#FFFFFF" />
        </View>
        <View style={styles.featureTitleContainer}>
          <Text style={styles.featureTitle}>{item.title}</Text>
          {item.isPro && (
            <View style={styles.proTagContainer}>
              <Text style={styles.proTagText}>PRO</Text>
            </View>
          )}
        </View>
        <Switch
          value={item.isActive}
          onValueChange={() => toggleFeature(item.id)}
          trackColor={{ false: '#D1D1D6', true: '#A569FF' }}
          thumbColor={item.isActive ? '#4A00E0' : '#F4F4F4'}
        />
      </View>
      
      <Text style={styles.featureDescription}>{item.description}</Text>
      
      {item.isActive && (
        <View style={styles.activeIndicator}>
          <MaterialCommunityIcons name="shield-check" size={16} color="#4CAF50" />
          <Text style={styles.activeIndicatorText}>Active</Text>
        </View>
      )}
    </TouchableOpacity>
  );
  
  // Get color for feature based on category
  const getFeatureColor = (categoryId: string) => {
    const category = SECURITY_CATEGORIES.find(cat => cat.id === categoryId);
    return category ? category.color : '#4A00E0';
  };
  
  // Render category pill
  const renderCategoryPill = (category: {id: string, title: string, icon: string, color: string}) => (
    <TouchableOpacity
      style={[
        styles.categoryPill,
        selectedCategory === category.id && { backgroundColor: category.color },
      ]}
      onPress={() => setSelectedCategory(category.id)}
    >
      <MaterialCommunityIcons
        name={category.icon}
        size={18}
        color={selectedCategory === category.id ? '#FFFFFF' : category.color}
      />
      <Text
        style={[
          styles.categoryPillText,
          selectedCategory === category.id && { color: '#FFFFFF' },
        ]}
      >
        {category.title}
      </Text>
    </TouchableOpacity>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#1A1A2E"
        translucent={true}
      />
      
      {/* Header with gradient */}
      <LinearGradient
        colors={['#1A1A2E', '#16213E']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          
            <Text style={styles.headerTitle}>Security Suite</Text>
          
          <TouchableOpacity
            style={styles.headerRightButton}
            onPress={() => Alert.alert('Security Scan', 'Scanning for vulnerabilities...')}
          >
            <MaterialCommunityIcons name="shield-search" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
      
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* God Mode Status */}
        <View style={styles.godModeStatusContainer}>
              <MaterialCommunityIcons
                name="shield-lock"
            size={16}
                color={godModeActive ? "#FFD700" : "#AAAAAA"}
              />
              <Text style={[
                styles.godModeText,
                godModeActive && styles.godModeTextActive
              ]}>
                God Mode {godModeActive ? 'Active' : 'Inactive'}
              </Text>
          </View>
      
      {/* Security Score */}
      <View style={styles.securityScoreContainer}>
        <LinearGradient
          colors={
            securityScore >= 90 ? ['#4CAF50', '#2E7D32'] :
            securityScore >= 70 ? ['#8BC34A', '#558B2F'] :
            securityScore >= 50 ? ['#FFC107', '#FF8F00'] :
            ['#F44336', '#B71C1C']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.securityScoreGradient}
        >
          <View style={styles.securityScoreContent}>
            <View style={styles.securityScoreTextContainer}>
              <Text style={styles.securityScoreTitle}>Security Score</Text>
              <Text style={styles.securityScoreValue}>{securityScore}%</Text>
              <Text style={styles.securityScoreDescription}>
                {securityScore >= 90 ? 'Maximum Protection' :
                 securityScore >= 70 ? 'Strong Protection' :
                 securityScore >= 50 ? 'Moderate Protection' :
                 'Minimal Protection'}
              </Text>
            </View>
            
            <TouchableOpacity
              style={styles.godModeButton}
              onPress={enableGodMode}
            >
              <LinearGradient
                colors={['#E91E63', '#9C27B0']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.godModeButtonGradient}
              >
                <MaterialCommunityIcons name="shield-key" size={20} color="#FFFFFF" />
                <Text style={styles.godModeButtonText}>
                  Enable God Mode
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
      
      {/* Categories Horizontal Scroll */}
      <View style={styles.categoriesContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScrollContent}
        >
          <TouchableOpacity
            style={[
              styles.categoryPill,
              selectedCategory === 'all' && { backgroundColor: '#4A00E0' },
            ]}
            onPress={() => setSelectedCategory('all')}
          >
            <MaterialCommunityIcons
              name="view-grid"
              size={18}
              color={selectedCategory === 'all' ? '#FFFFFF' : '#4A00E0'}
            />
            <Text
              style={[
                styles.categoryPillText,
                selectedCategory === 'all' && { color: '#FFFFFF' },
              ]}
            >
              All Features
            </Text>
          </TouchableOpacity>
          
          {SECURITY_CATEGORIES.map(category => renderCategoryPill(category))}
        </ScrollView>
      </View>
      
      {/* Features List */}
        <View style={styles.featuresContainer}>
          {getFilteredFeatures().map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.featureCard, item.isActive && styles.featureCardActive]}
              onPress={() => toggleFeature(item.id)}
              activeOpacity={0.8}
            >
              <View style={styles.featureHeader}>
                <View style={[styles.featureIconContainer, { backgroundColor: getFeatureColor(item.category) }]}>
                  <MaterialCommunityIcons name={item.icon} size={24} color="#FFFFFF" />
                </View>
                <View style={styles.featureTitleContainer}>
                  <Text style={styles.featureTitle}>{item.title}</Text>
                  {item.isPro && (
                    <View style={styles.proTagContainer}>
                      <Text style={styles.proTagText}>PRO</Text>
                    </View>
                  )}
                </View>
                <Switch
                  value={item.isActive}
                  onValueChange={() => toggleFeature(item.id)}
                  trackColor={{ false: '#D1D1D6', true: '#A569FF' }}
                  thumbColor={item.isActive ? '#4A00E0' : '#F4F4F4'}
                />
              </View>
              
              <Text style={styles.featureDescription}>{item.description}</Text>
              
              {item.isActive && (
                <View style={styles.activeIndicator}>
                  <MaterialCommunityIcons name="shield-check" size={16} color="#4CAF50" />
                  <Text style={styles.activeIndicatorText}>Active</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      
      {/* Vault Password Modal */}
      <Modal
        visible={showVaultModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowVaultModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <MaterialCommunityIcons name="safe" size={28} color="#4A00E0" />
              <Text style={styles.modalTitle}>Setup Secure Vault</Text>
              <TouchableOpacity onPress={() => setShowVaultModal(false)}>
                <MaterialIcons name="close" size={24} color="#5F6368" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalDescription}>
              Create a strong password to encrypt your secure file vault. This password cannot be recovered if forgotten.
            </Text>
            
            <TextInput
              style={styles.passwordInput}
              value={vaultPassword}
              onChangeText={setVaultPassword}
              placeholder="Enter secure vault password"
              placeholderTextColor="#9AA0A6"
              secureTextEntry={true}
            />
            
            <View style={styles.passwordStrengthContainer}>
              <Text style={styles.passwordStrengthLabel}>Password Strength:</Text>
              <View style={styles.passwordStrengthBar}>
                <View
                  style={[
                    styles.passwordStrengthFill,
                    {
                      width: `${Math.min(100, vaultPassword.length * 12.5)}%`,
                      backgroundColor:
                        vaultPassword.length >= 8 ? '#4CAF50' :
                        vaultPassword.length >= 6 ? '#FFC107' : '#F44336',
                    },
                  ]}
                />
              </View>
              <Text style={styles.passwordStrengthText}>
                {vaultPassword.length >= 8 ? 'Strong' :
                 vaultPassword.length >= 6 ? 'Moderate' : 'Weak'}
              </Text>
            </View>
            
            <View style={styles.modalButtonsContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setShowVaultModal(false)}
              >
                <Text style={styles.modalCancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.modalConfirmButton,
                  vaultPassword.length < 8 && styles.modalButtonDisabled,
                ]}
                onPress={handleVaultPassword}
                disabled={vaultPassword.length < 8}
              >
                <Text style={styles.modalConfirmButtonText}>Activate Vault</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 16,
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
  headerRightButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  godModeStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingHorizontal: 16,
    backgroundColor: '#1A1A2E',
  },
  godModeText: {
    fontSize: 14,
    color: '#AAAAAA',
    marginLeft: 4,
  },
  godModeTextActive: {
    color: '#FFD700',
    fontWeight: '600',
  },
  securityScoreContainer: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  securityScoreGradient: {
    borderRadius: 16,
  },
  securityScoreContent: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  securityScoreTextContainer: {
    flex: 1,
  },
  securityScoreTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  securityScoreValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  securityScoreDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  godModeButton: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  godModeButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  godModeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  categoriesContainer: {
    marginBottom: 16,
  },
  categoriesScrollContent: {
    paddingHorizontal: 16,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginRight: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333333',
    marginLeft: 4,
  },
  featuresListContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  featureCardActive: {
    backgroundColor: '#F9F5FF',
    borderLeftWidth: 3,
    borderLeftColor: '#4A00E0',
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginRight: 8,
  },
  proTagContainer: {
    backgroundColor: '#FFC107',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  proTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  featureDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  activeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeIndicatorText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    flex: 1,
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 16,
    textAlign: 'center',
  },
  passwordInput: {
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333333',
    borderWidth: 1,
    borderColor: '#E1E3E5',
    marginBottom: 12,
  },
  passwordStrengthContainer: {
    marginBottom: 20,
  },
  passwordStrengthLabel: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 4,
  },
  passwordStrengthBar: {
    height: 6,
    backgroundColor: '#E1E3E5',
    borderRadius: 3,
    marginBottom: 4,
    overflow: 'hidden',
  },
  passwordStrengthFill: {
    height: '100%',
    borderRadius: 3,
  },
  passwordStrengthText: {
    fontSize: 12,
    color: '#666666',
    alignSelf: 'flex-end',
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginLeft: 8,
  },
  modalCancelButton: {
    backgroundColor: '#F1F3F4',
  },
  modalConfirmButton: {
    backgroundColor: '#4A00E0',
  },
  modalButtonDisabled: {
    backgroundColor: '#A8A8A8',
  },
  modalCancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
  },
  modalConfirmButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  scrollContainer: {
    flex: 1,
  },
  featuresContainer: {
    paddingHorizontal: 16,
  },
});

export default SecuritySuiteScreen; 