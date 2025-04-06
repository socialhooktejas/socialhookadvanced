/**
 * Download Manager Component
 * 
 * This component displays and manages downloads initiated from the browser.
 * It shows download progress, allows pausing/resuming/canceling downloads,
 * and provides access to downloaded files.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ProgressBarAndroid,
  ProgressViewIOS,
  Platform,
  Alert,
} from 'react-native';
import { useBrowser } from '../../contexts/BrowserContext';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import RNFetchBlob from 'rn-fetch-blob';

// Helper to format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Helper to format elapsed time
const formatElapsedTime = (milliseconds) => {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
};

const DownloadManager = () => {
  const { downloads, updateDownload } = useBrowser();
  const [hasPermission, setHasPermission] = useState(false);
  
  // Check for storage permission
  useEffect(() => {
    const checkPermission = async () => {
      const permission = Platform.OS === 'ios'
        ? PERMISSIONS.IOS.MEDIA_LIBRARY
        : PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
      
      const result = await request(permission);
      setHasPermission(result === RESULTS.GRANTED);
    };
    
    checkPermission();
  }, []);
  
  // Request storage permission
  const requestPermission = async () => {
    const permission = Platform.OS === 'ios'
      ? PERMISSIONS.IOS.MEDIA_LIBRARY
      : PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
    
    const result = await request(permission);
    setHasPermission(result === RESULTS.GRANTED);
    
    if (result !== RESULTS.GRANTED) {
      Alert.alert(
        'Permission Required',
        'Storage permission is required to download files.',
        [{ text: 'OK' }]
      );
    }
  };
  
  // Start download
  const startDownload = async (download) => {
    if (!hasPermission) {
      await requestPermission();
      if (!hasPermission) return;
    }
    
    updateDownload(download.id, { status: 'downloading' });
    
    const dirs = RNFetchBlob.fs.dirs;
    const downloadDir = Platform.OS === 'ios'
      ? dirs.DocumentDir
      : dirs.DownloadDir;
    
    try {
      RNFetchBlob.config({
        path: `${downloadDir}/${download.filename}`,
        fileCache: true,
        appendExt: download.filename.split('.').pop(),
        addAndroidDownloads: {
          useDownloadManager: true,
          notification: true,
          title: download.filename,
          description: 'Downloading file...',
          mime: download.mimeType || 'application/octet-stream',
        },
      })
      .fetch('GET', download.url)
      .progress((received, total) => {
        const progress = received / total;
        updateDownload(download.id, { progress });
      })
      .then((res) => {
        updateDownload(download.id, {
          status: 'completed',
          progress: 1,
          filePath: res.path(),
          completedAt: Date.now(),
        });
        
        if (Platform.OS === 'ios') {
          // For iOS, we need to save to media library
          RNFetchBlob.ios.openDocument(res.path());
        }
      })
      .catch((error) => {
        updateDownload(download.id, {
          status: 'failed',
          error: error.message,
        });
      });
    } catch (error) {
      updateDownload(download.id, {
        status: 'failed',
        error: error.message,
      });
    }
  };
  
  // Pause download
  const pauseDownload = (downloadId) => {
    // Not implemented in this demo - would require a more sophisticated download library
    updateDownload(downloadId, { status: 'paused' });
  };
  
  // Resume download
  const resumeDownload = (download) => {
    // Not implemented in this demo - would require a more sophisticated download library
    startDownload(download);
  };
  
  // Cancel download
  const cancelDownload = (downloadId) => {
    // Not implemented in this demo - would require a more sophisticated download library
    updateDownload(downloadId, { status: 'canceled' });
  };
  
  // Open downloaded file
  const openFile = (filePath) => {
    if (Platform.OS === 'ios') {
      RNFetchBlob.ios.openDocument(filePath);
    } else {
      RNFetchBlob.android.actionViewIntent(filePath);
    }
  };
  
  // Render progress indicator
  const renderProgress = (progress) => {
    if (Platform.OS === 'ios') {
      return <ProgressViewIOS progress={progress} progressTintColor="#FF5722" />;
    } else {
      return <ProgressBarAndroid styleAttr="Horizontal" progress={progress} color="#FF5722" />;
    }
  };
  
  // Render download item
  const renderDownloadItem = ({ item }) => {
    const isActive = item.status === 'downloading';
    const isPaused = item.status === 'paused';
    const isCompleted = item.status === 'completed';
    const isFailed = item.status === 'failed';
    
    const elapsedTime = isCompleted && item.completedAt
      ? formatElapsedTime(item.completedAt - item.startTime)
      : formatElapsedTime(Date.now() - item.startTime);
    
    return (
      <View style={styles.downloadItem}>
        <View style={styles.downloadHeader}>
          <MaterialIcons
            name={
              isFailed ? 'error' :
              isCompleted ? 'check-circle' :
              'file-download'
            }
            size={24}
            color={
              isFailed ? '#F44336' :
              isCompleted ? '#4CAF50' :
              '#FF5722'
            }
            style={styles.downloadIcon}
          />
          
          <Text style={styles.downloadTitle} numberOfLines={1}>
            {item.filename}
          </Text>
          
          {!isCompleted && !isFailed && (
            <View style={styles.downloadActions}>
              {isActive ? (
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => pauseDownload(item.id)}
                >
                  <MaterialIcons name="pause" size={20} color="#555" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => resumeDownload(item)}
                >
                  <MaterialIcons name="play-arrow" size={20} color="#555" />
                </TouchableOpacity>
              )}
              
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => cancelDownload(item.id)}
              >
                <MaterialIcons name="close" size={20} color="#555" />
              </TouchableOpacity>
            </View>
          )}
          
          {isCompleted && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => openFile(item.filePath)}
            >
              <MaterialIcons name="open-in-new" size={20} color="#555" />
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.downloadInfo}>
          {!isCompleted && !isFailed && (
            <View style={styles.progressContainer}>
              {renderProgress(item.progress)}
              <Text style={styles.progressText}>
                {Math.round(item.progress * 100)}%
              </Text>
            </View>
          )}
          
          <View style={styles.downloadDetails}>
            <Text style={styles.downloadStatus}>
              {isFailed ? 'Failed' :
               isCompleted ? 'Completed' :
               isPaused ? 'Paused' : 'Downloading'}
            </Text>
            
            {item.size && (
              <Text style={styles.downloadSize}>
                {formatFileSize(item.size)}
              </Text>
            )}
            
            <Text style={styles.downloadTime}>
              {elapsedTime}
            </Text>
          </View>
        </View>
      </View>
    );
  };
  
  // Render empty state
  const renderEmptyState = () => {
    return (
      <View style={styles.emptyContainer}>
        <MaterialIcons name="cloud-download" size={48} color="#DDD" />
        <Text style={styles.emptyText}>No downloads yet</Text>
        <Text style={styles.emptySubtext}>
          Files you download will appear here
        </Text>
      </View>
    );
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Downloads</Text>
        
        {!hasPermission && (
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
          >
            <Text style={styles.permissionButtonText}>
              Grant Storage Permission
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      <FlatList
        data={downloads}
        renderItem={renderDownloadItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmptyState}
        style={styles.downloadList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  permissionButton: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  permissionButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '500',
  },
  downloadList: {
    maxHeight: 240,
  },
  downloadItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  downloadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  downloadIcon: {
    marginRight: 12,
  },
  downloadTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  downloadActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 4,
    marginLeft: 8,
  },
  downloadInfo: {
    marginLeft: 36,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 12,
    color: '#555',
    marginLeft: 8,
    width: 40,
  },
  downloadDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  downloadStatus: {
    fontSize: 12,
    color: '#555',
    marginRight: 8,
  },
  downloadSize: {
    fontSize: 12,
    color: '#888',
    marginRight: 8,
  },
  downloadTime: {
    fontSize: 12,
    color: '#888',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#555',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default DownloadManager; 