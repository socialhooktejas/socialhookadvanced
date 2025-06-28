import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { RootStackParamList } from '../navigation/AppNavigator';

// Define types
interface User {
  name: string;
  username: string;
  avatar: string;
  isOnline: boolean;
  isVerified: boolean;
}

interface Message {
  text: string;
  timestamp: string;
  isRead: boolean;
  isSent: boolean;
  isDelivered: boolean;
}

interface Conversation {
  id: string;
  user: User;
  lastMessage: Message;
  hasUnreadMessages: boolean;
  unreadCount?: number;
}

// Mock data for DM conversations
const CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    user: {
      name: 'Sarah Johnson',
      username: 'sarah_j',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
      isOnline: true,
      isVerified: true,
    },
    lastMessage: {
      text: 'Hey! Are you coming to the event tonight?',
      timestamp: '2m',
      isRead: false,
      isSent: true,
      isDelivered: true,
    },
    hasUnreadMessages: true,
    unreadCount: 1,
  },
  {
    id: '2',
    user: {
      name: 'Mike Chen',
      username: 'mike_tech',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
      isOnline: true,
      isVerified: false,
    },
    lastMessage: {
      text: 'Check out this new tech I found!',
      timestamp: '15m',
      isRead: true,
      isSent: true,
      isDelivered: true,
    },
    hasUnreadMessages: false,
  },
  {
    id: '3',
    user: {
      name: 'Emma Taylor',
      username: 'emma_t',
      avatar: 'https://randomuser.me/api/portraits/women/42.jpg',
      isOnline: false,
      isVerified: true,
    },
    lastMessage: {
      text: 'Thanks for the recommendation!',
      timestamp: '1h',
      isRead: true,
      isSent: true,
      isDelivered: true,
    },
    hasUnreadMessages: false,
  },
  {
    id: '4',
    user: {
      name: 'James Wilson',
      username: 'james_w',
      avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
      isOnline: false,
      isVerified: false,
    },
    lastMessage: {
      text: 'Just posted a new video, check it out!',
      timestamp: '3h',
      isRead: false,
      isSent: true,
      isDelivered: true,
    },
    hasUnreadMessages: true,
    unreadCount: 3,
  },
  {
    id: '5',
    user: {
      name: 'Olivia Garcia',
      username: 'olivia_g',
      avatar: 'https://randomuser.me/api/portraits/women/89.jpg',
      isOnline: true,
      isVerified: true,
    },
    lastMessage: {
      text: 'Can you send me those photos from yesterday?',
      timestamp: '5h',
      isRead: true,
      isSent: true,
      isDelivered: true,
    },
    hasUnreadMessages: false,
  },
  {
    id: '6',
    user: {
      name: 'Daniel Brown',
      username: 'daniel_b',
      avatar: 'https://randomuser.me/api/portraits/men/41.jpg',
      isOnline: false,
      isVerified: false,
    },
    lastMessage: {
      text: 'Let me know when you\'re free to talk',
      timestamp: 'Yesterday',
      isRead: true,
      isSent: true,
      isDelivered: true,
    },
    hasUnreadMessages: false,
  },
  {
    id: '7',
    user: {
      name: 'Sophia Martinez',
      username: 'sophia_m',
      avatar: 'https://randomuser.me/api/portraits/women/29.jpg',
      isOnline: true,
      isVerified: true,
    },
    lastMessage: {
      text: 'I saw your friend at the coffee shop today!',
      timestamp: 'Yesterday',
      isRead: true,
      isSent: true,
      isDelivered: true,
    },
    hasUnreadMessages: false,
  },
  {
    id: '8',
    user: {
      name: 'Alex Johnson',
      username: 'alex_j',
      avatar: 'https://randomuser.me/api/portraits/men/62.jpg',
      isOnline: false,
      isVerified: false,
    },
    lastMessage: {
      text: 'Are we still on for lunch tomorrow?',
      timestamp: 'Monday',
      isRead: true,
      isSent: true,
      isDelivered: true,
    },
    hasUnreadMessages: false,
  },
];

const DMListScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [searchQuery, setSearchQuery] = useState('');
  
  const handleConversationPress = (conversation: Conversation) => {
    navigation.navigate('DMChatScreen', { conversation });
  };
  
  const handleBackPress = () => {
    navigation.goBack();
  };
  
  const handleNewMessagePress = () => {
    // In a real app, this would navigate to a user selection screen
    console.log('New message button pressed');
  };
  
  const renderConversationItem = ({ item }: { item: Conversation }) => {
    return (
      <TouchableOpacity 
        style={styles.conversationItem}
        activeOpacity={0.7}
        onPress={() => handleConversationPress(item)}
      >
        {/* User Avatar with Online Indicator */}
        <View style={styles.avatarContainer}>
          <Image 
            source={{ uri: item.user.avatar }} 
            style={styles.avatar} 
          />
          {item.user.isOnline && <View style={styles.onlineIndicator} />}
        </View>
        
        {/* Conversation Details */}
        <View style={styles.conversationDetails}>
          <View style={styles.conversationHeader}>
            <View style={styles.nameContainer}>
              <Text style={styles.userName}>{item.user.name}</Text>
              {item.user.isVerified && (
                <MaterialIcons name="verified" size={14} color="#2196F3" style={styles.verifiedIcon} />
              )}
            </View>
            <Text style={styles.timestamp}>{item.lastMessage.timestamp}</Text>
          </View>
          
          <View style={styles.messagePreviewContainer}>
            <Text 
              style={[
                styles.messagePreview, 
                item.hasUnreadMessages && styles.unreadMessagePreview
              ]}
              numberOfLines={1}
            >
              {item.lastMessage.text}
            </Text>
            
            {item.hasUnreadMessages ? (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadCount}>
                  {item.unreadCount || ''}
                </Text>
              </View>
            ) : item.lastMessage.isRead ? (
              <MaterialIcons name="done-all" size={16} color="#8E8E93" />
            ) : item.lastMessage.isDelivered ? (
              <MaterialIcons name="done-all" size={16} color="#8E8E93" />
            ) : item.lastMessage.isSent ? (
              <MaterialIcons name="done" size={16} color="#8E8E93" />
            ) : null}
          </View>
        </View>
      </TouchableOpacity>
    );
  };
  
  return (
    <>
      <StatusBar 
        barStyle="dark-content" 
        backgroundColor="#FFFFFF" 
        translucent={false}
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
              <MaterialIcons name="arrow-back" size={24} color="#000000" />
            </TouchableOpacity>
            
            <Text style={styles.headerTitle}>Messages</Text>
            
            <TouchableOpacity style={styles.newMessageButton} onPress={handleNewMessagePress}>
              <MaterialIcons name="edit" size={24} color="#000000" />
            </TouchableOpacity>
          </View>
          
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <MaterialIcons name="search" size={20} color="#8E8E93" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search messages"
                placeholderTextColor="#8E8E93"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
          
          {/* Conversations List */}
          <FlatList
            data={CONVERSATIONS.filter(conversation => 
              conversation.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              conversation.lastMessage.text.toLowerCase().includes(searchQuery.toLowerCase())
            )}
            renderItem={renderConversationItem}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            style={styles.conversationsList}
            contentContainerStyle={styles.conversationsContent}
          />
        </View>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
  },
  newMessageButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 36,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
    padding: 0,
  },
  conversationsList: {
    flex: 1,
  },
  conversationsContent: {
    paddingVertical: 8,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  conversationDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginRight: 4,
  },
  verifiedIcon: {
    marginTop: 1,
  },
  timestamp: {
    fontSize: 12,
    color: '#8E8E93',
  },
  messagePreviewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  messagePreview: {
    flex: 1,
    fontSize: 14,
    color: '#8E8E93',
    marginRight: 8,
  },
  unreadMessagePreview: {
    color: '#000000',
    fontWeight: '500',
  },
  unreadBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadCount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default DMListScreen; 