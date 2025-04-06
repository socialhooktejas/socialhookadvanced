/**
 * Security Indicator Component
 * 
 * This component displays security information about the current website
 * and allows users to control security settings.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
} from 'react-native';
import { useBrowser } from '../../contexts/BrowserContext';
import {
  getUrlSecurityLevel,
  isSecureUrl,
  extractDomain,
} from '../../utils/browserUtils';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const SecurityIndicator = () => {
  const { activeTab, securitySettings, setSecuritySettings } = useBrowser();
  const [securityLevel, setSecurityLevel] = useState('secure');
  const [domain, setDomain] = useState('');
  
  // Update security info when the active tab changes
  useEffect(() => {
    if (activeTab?.url) {
      setSecurityLevel(getUrlSecurityLevel(activeTab.url));
      setDomain(extractDomain(activeTab.url) || '');
    }
  }, [activeTab?.url]);
  
  // Toggle security setting
  const toggleSetting = (setting) => {
    setSecuritySettings({
      ...securitySettings,
      [setting]: !securitySettings[setting],
    });
  };
  
  // Get security message based on security level
  const getSecurityMessage = () => {
    if (securityLevel === 'secure') {
      return 'Connection is secure';
    } else if (securityLevel === 'warning') {
      return 'Connection is not secure';
    } else {
      return 'This site may be dangerous';
    }
  };
  
  // Render security status
  const renderSecurityStatus = () => {
    return (
      <View style={styles.securityStatusContainer}>
        <View style={[
          styles.securityIconContainer,
          securityLevel === 'secure' && styles.secureIconContainer,
          securityLevel === 'warning' && styles.warningIconContainer,
          securityLevel === 'danger' && styles.dangerIconContainer,
        ]}>
          {securityLevel === 'secure' ? (
            <MaterialIcons name="lock" size={24} color="#FFF" />
          ) : securityLevel === 'warning' ? (
            <MaterialIcons name="info" size={24} color="#FFF" />
          ) : (
            <MaterialIcons name="warning" size={24} color="#FFF" />
          )}
        </View>
        
        <View style={styles.securityTextContainer}>
          <Text style={styles.domainText}>{domain}</Text>
          <Text style={[
            styles.securityMessage,
            securityLevel === 'secure' && styles.secureText,
            securityLevel === 'warning' && styles.warningText,
            securityLevel === 'danger' && styles.dangerText,
          ]}>
            {getSecurityMessage()}
          </Text>
        </View>
      </View>
    );
  };
  
  // Render security controls
  const renderSecurityControls = () => {
    return (
      <ScrollView style={styles.securityControlsContainer}>
        <Text style={styles.sectionTitle}>Privacy & Security</Text>
        
        {/* Ad Block */}
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="block" size={20} color="#555" style={styles.settingIcon} />
            <View>
              <Text style={styles.settingTitle}>Ad Blocker</Text>
              <Text style={styles.settingDescription}>Block ads and trackers</Text>
            </View>
          </View>
          <Switch
            value={securitySettings.adBlockEnabled}
            onValueChange={() => toggleSetting('adBlockEnabled')}
            trackColor={{ false: '#D1D1D1', true: '#FFCCBC' }}
            thumbColor={securitySettings.adBlockEnabled ? '#FF5722' : '#F5F5F5'}
          />
        </View>
        
        {/* JavaScript */}
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="code" size={20} color="#555" style={styles.settingIcon} />
            <View>
              <Text style={styles.settingTitle}>JavaScript</Text>
              <Text style={styles.settingDescription}>Enable JavaScript execution</Text>
            </View>
          </View>
          <Switch
            value={securitySettings.javascriptEnabled}
            onValueChange={() => toggleSetting('javascriptEnabled')}
            trackColor={{ false: '#D1D1D1', true: '#FFCCBC' }}
            thumbColor={securitySettings.javascriptEnabled ? '#FF5722' : '#F5F5F5'}
          />
        </View>
        
        {/* Cookies */}
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="cookie" size={20} color="#555" style={styles.settingIcon} />
            <View>
              <Text style={styles.settingTitle}>Cookies</Text>
              <Text style={styles.settingDescription}>Allow sites to save and read cookie data</Text>
            </View>
          </View>
          <Switch
            value={securitySettings.cookiesEnabled}
            onValueChange={() => toggleSetting('cookiesEnabled')}
            trackColor={{ false: '#D1D1D1', true: '#FFCCBC' }}
            thumbColor={securitySettings.cookiesEnabled ? '#FF5722' : '#F5F5F5'}
          />
        </View>
        
        {/* Form Data */}
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="assignment" size={20} color="#555" style={styles.settingIcon} />
            <View>
              <Text style={styles.settingTitle}>Save Form Data</Text>
              <Text style={styles.settingDescription}>Remember information entered in forms</Text>
            </View>
          </View>
          <Switch
            value={securitySettings.saveFormData}
            onValueChange={() => toggleSetting('saveFormData')}
            trackColor={{ false: '#D1D1D1', true: '#FFCCBC' }}
            thumbColor={securitySettings.saveFormData ? '#FF5722' : '#F5F5F5'}
          />
        </View>
        
        {/* Passwords */}
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="vpn-key" size={20} color="#555" style={styles.settingIcon} />
            <View>
              <Text style={styles.settingTitle}>Save Passwords</Text>
              <Text style={styles.settingDescription}>Store passwords for websites</Text>
            </View>
          </View>
          <Switch
            value={securitySettings.savePasswords}
            onValueChange={() => toggleSetting('savePasswords')}
            trackColor={{ false: '#D1D1D1', true: '#FFCCBC' }}
            thumbColor={securitySettings.savePasswords ? '#FF5722' : '#F5F5F5'}
          />
        </View>
        
        {/* Tracking Protection */}
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="security" size={20} color="#555" style={styles.settingIcon} />
            <View>
              <Text style={styles.settingTitle}>Tracking Protection</Text>
              <Text style={styles.settingDescription}>Block known trackers and fingerprinting</Text>
            </View>
          </View>
          <Switch
            value={securitySettings.trackingProtection}
            onValueChange={() => toggleSetting('trackingProtection')}
            trackColor={{ false: '#D1D1D1', true: '#FFCCBC' }}
            thumbColor={securitySettings.trackingProtection ? '#FF5722' : '#F5F5F5'}
          />
        </View>
        
        {/* Advanced Security Features Promotion */}
        <TouchableOpacity style={styles.advancedSecurityContainer}>
          <View style={styles.advancedSecurityContent}>
            <MaterialIcons name="shield" size={24} color="#FF5722" style={styles.advancedIcon} />
            <View style={styles.advancedTextContainer}>
              <Text style={styles.advancedTitle}>Advanced Security Features</Text>
              <Text style={styles.advancedDescription}>
                Enable VPN, Proxy Rotation, RAM-Only Mode and more security features
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={24} color="#888" />
          </View>
        </TouchableOpacity>
      </ScrollView>
    );
  };
  
  return (
    <View style={styles.container}>
      {renderSecurityStatus()}
      {renderSecurityControls()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    paddingBottom: 16,
  },
  securityStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  securityIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    backgroundColor: '#BDBDBD',
  },
  secureIconContainer: {
    backgroundColor: '#4CAF50',
  },
  warningIconContainer: {
    backgroundColor: '#FFC107',
  },
  dangerIconContainer: {
    backgroundColor: '#F44336',
  },
  securityTextContainer: {
    flex: 1,
  },
  domainText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  securityMessage: {
    fontSize: 14,
    color: '#555',
  },
  secureText: {
    color: '#4CAF50',
  },
  warningText: {
    color: '#FFC107',
  },
  dangerText: {
    color: '#F44336',
  },
  securityControlsContainer: {
    maxHeight: 240,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    padding: 16,
    paddingBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: '#888',
  },
  advancedSecurityContainer: {
    padding: 16,
    marginTop: 8,
    backgroundColor: '#FFF9F7',
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  advancedSecurityContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  advancedIcon: {
    marginRight: 16,
  },
  advancedTextContainer: {
    flex: 1,
  },
  advancedTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  advancedDescription: {
    fontSize: 12,
    color: '#666',
  },
});

export default SecurityIndicator; 