import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  Animated,
  StatusBar,
  Dimensions,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

// Team colors mapping
const TEAM_COLORS = {
  IND: '#1F4B9F', // India Blue
  AUS: '#FFD700', // Australia Gold
  ENG: '#1D2B53', // England Navy
  SA: '#007A4D',  // South Africa Green
  NZ: '#000000',  // New Zealand Black
  PAK: '#01411C', // Pakistan Green
  SL: '#FFB81C',  // Sri Lanka Gold
  WI: '#990000',  // West Indies Maroon
  BAN: '#006A4E', // Bangladesh Green
  AFG: '#000000', // Afghanistan Black
};

// Types
interface ChatMessage {
  id: string;
  user: {
    id: string;
    name: string;
    avatar: string;
    isVerified: boolean;
  };
  message: string;
  timestamp: string;
  likes: number;
  isLiked: boolean;
  team?: 'IND' | 'AUS' | 'ENG' | 'SA' | 'NZ' | 'PAK' | 'SL' | 'WI' | 'BAN' | 'AFG';
  type: 'text' | 'image' | 'gif' | 'reply';
  replyTo?: ChatMessage;
}

// Enhanced dummy data with more variety
const DEMO_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    user: {
      id: '1',
      name: 'CricketFan123',
      avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
      isVerified: true,
    },
    message: 'What a shot by Kohli! Pure class! 🏏',
    timestamp: '2m ago',
    likes: 245,
    isLiked: false,
    team: 'IND',
    type: 'text',
  },
  {
    id: '2',
    user: {
      id: '2',
      name: 'AussieSupporter',
      avatar: 'https://randomuser.me/api/portraits/women/2.jpg',
      isVerified: false,
    },
    message: 'https://media.giphy.com/media/3o7TKz2eMXx7dn95FS/giphy.gif',
    timestamp: '1m ago',
    likes: 189,
    isLiked: false,
    team: 'AUS',
    type: 'gif',
  },
  {
    id: '3',
    user: {
      id: '3',
      name: 'CricketExpert',
      avatar: 'https://randomuser.me/api/portraits/men/3.jpg',
      isVerified: true,
    },
    message: 'That was a brilliant catch! 👐',
    timestamp: 'Just now',
    likes: 156,
    isLiked: false,
    team: 'IND',
    type: 'text',
    replyTo: {
      id: '1',
      user: {
        id: '1',
        name: 'CricketFan123',
        avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
        isVerified: true,
      },
      message: 'What a shot by Kohli! Pure class! 🏏',
      timestamp: '2m ago',
      likes: 245,
      isLiked: false,
      team: 'IND',
      type: 'text',
    },
  },
];

const getTeamColor = (team: keyof typeof TEAM_COLORS) => TEAM_COLORS[team];

const LiveCricketDebateScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [messages, setMessages] = useState<ChatMessage[]>(DEMO_MESSAGES);
  const [inputMessage, setInputMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Simulate loading time
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    
    // Fade in and slide up animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Simulate new messages more frequently
    const interval = setInterval(() => {
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        user: {
          id: String(Math.floor(Math.random() * 1000)),
          name: `Fan_${Math.floor(Math.random() * 1000)}`,
          avatar: `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'men' : 'women'}/${Math.floor(Math.random() * 100)}.jpg`,
          isVerified: Math.random() > 0.8,
        },
        message: getRandomMessage(),
        timestamp: 'Just now',
        likes: Math.floor(Math.random() * 100),
        isLiked: false,
        team: ['IND', 'AUS', 'ENG', 'SA', 'NZ', 'PAK', 'SL', 'WI', 'BAN', 'AFG'][Math.floor(Math.random() * 10)] as any,
        type: Math.random() > 0.7 ? 'gif' : 'text',
      };
      setMessages(prev => [...prev, newMessage]);
    }, 2000); // Faster message rate

    return () => clearInterval(interval);
  }, [fadeAnim, slideAnim]);

  const getRandomMessage = () => {
    const messages = [
      '🔥 What a match!',
      'This is intense!',
      '🏏 Brilliant shot!',
      'https://media.giphy.com/media/3o7TKz2eMXx7dn95FS/giphy.gif',
      'The atmosphere is electric! ⚡',
      'Can\'t believe what I\'m seeing!',
      'This is cricket at its best!',
      'The crowd is going wild! 🎉',
      'What a comeback!',
      'This is why we love cricket! ❤️',
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        user: {
          id: 'current-user',
          name: 'You',
          avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
          isVerified: true,
        },
        message: inputMessage.trim(),
        timestamp: 'Just now',
        likes: 0,
        isLiked: false,
        type: 'text',
      };
      setMessages(prev => [...prev, newMessage]);
      setInputMessage('');
      flatListRef.current?.scrollToEnd();
    }
  };

  const handleLikeMessage = (messageId: string) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId
          ? {
              ...msg,
              likes: msg.isLiked ? msg.likes - 1 : msg.likes + 1,
              isLiked: !msg.isLiked,
            }
          : msg
      )
    );
  };

  const handleReply = (_message: ChatMessage) => {
    // Implement reply functionality
  };

  const handleImageLoadError = (_uri: string) => {
    // Implement image load error handling
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <Animated.View 
      style={[
        styles.messageContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Pressable 
        onPress={() => {}} 
        android_ripple={{ color: 'rgba(0,0,0,0.05)' }}
        style={styles.messagePressable}
      >
        <View style={styles.messageRow}>
          <Image 
            source={{ uri: item.user.avatar }} 
            style={styles.avatar}
            onError={() => handleImageLoadError(item.user.avatar)}
          />
          <View style={styles.messageContent}>
            <View style={styles.messageHeader}>
              <View style={styles.userInfo}>
                <Text style={styles.username} numberOfLines={1}>
                  {item.user.name}
                  {item.user.isVerified && (
                    <MaterialIcons name="verified" size={14} color="#1DA1F2" style={styles.verifiedIcon} />
                  )}
                </Text>
                {item.team && (
                  <View style={[styles.teamBadge, { backgroundColor: getTeamColor(item.team) }]}>
                    <Text style={styles.teamText}>{item.team}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.timestamp}>{item.timestamp}</Text>
            </View>
            {item.replyTo && (
              <View style={styles.replyContainer}>
                <Text style={styles.replyToText} numberOfLines={1}>
                  Replying to <Text style={styles.replyName}>{item.replyTo.user.name}</Text>
                </Text>
                <Text style={styles.replyMessage} numberOfLines={1}>
                  {item.replyTo.message}
                </Text>
              </View>
            )}
            {item.type === 'gif' ? (
              <View style={styles.gifContainer}>
                {item.message.startsWith('http') ? (
                  <Image 
                    source={{ uri: item.message }} 
                    style={styles.gifMessage}
                    resizeMode="cover"
                    onError={() => handleImageLoadError(item.message)}
                  />
                ) : (
                  <Text style={styles.messageText}>{item.message}</Text>
                )}
              </View>
            ) : (
              <Text style={styles.messageText}>{item.message}</Text>
            )}
            <View style={styles.messageFooter}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleLikeMessage(item.id)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name={item.isLiked ? 'heart' : 'heart-outline'}
                  size={18}
                  color={item.isLiked ? '#FF3B30' : '#8E8E93'}
                />
                <Text style={[styles.actionText, item.isLiked && styles.likedCount]}>
                  {item.likes}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleReply(item)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name="reply" size={18} color="#8E8E93" />
                <Text style={styles.actionText}>Reply</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
                <MaterialCommunityIcons name="share-outline" size={18} color="#8E8E93" />
                <Text style={styles.actionText}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="arrow-left" size={24} color="#000000" />
      </TouchableOpacity>
      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>Live Cricket Debate</Text>
        <View style={styles.onlineIndicator}>
          <View style={styles.onlineDot} />
          <Text style={styles.onlineCount}>12.4k watching</Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.menuButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="dots-vertical" size={24} color="#000000" />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.menuButton, { marginLeft: 8 }]}
        onPress={() => navigation.navigate('CompetitionBattles')}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="sword-cross" size={24} color="#E53935" />
      </TouchableOpacity>
    </View>
  );

  const renderInput = () => (
    <View style={styles.inputContainer}>
      <View style={styles.inputWrapper}>
        <View style={styles.inputBox}>
          <TouchableOpacity 
            style={styles.toolbarButton}
            onPress={() => setShowEmojiPicker(!showEmojiPicker)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons 
              name="emoticon-outline" 
              size={22} 
              color="#007AFF" 
            />
          </TouchableOpacity>
          
          <TextInput
            style={styles.input}
            placeholder="Join the debate..."
            placeholderTextColor="#8E8E93"
            value={inputMessage}
            onChangeText={setInputMessage}
            multiline={false}
          />
          
          <TouchableOpacity 
            style={styles.toolbarButton}
            onPress={() => setShowGifPicker(!showGifPicker)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons 
              name="gif" 
              size={22} 
              color="#007AFF" 
            />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.toolbarButton}
            onPress={() => setShowImagePicker(!showImagePicker)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons 
              name="image-plus" 
              size={22} 
              color="#007AFF" 
            />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity
          style={[styles.sendButton, !inputMessage.trim() && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={!inputMessage.trim()}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="send"
            size={20}
            color={inputMessage.trim() ? '#FFFFFF' : '#8E8E93'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading debate...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      {renderHeader()}
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={10}
          removeClippedSubviews={true}
        />
      </Animated.View>
      {renderInput()}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 44 : StatusBar.currentHeight,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 10,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  headerContent: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    letterSpacing: 0.2,
  },
  onlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CD964',
    marginRight: 6,
  },
  onlineCount: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
  },
  menuButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  content: {
    flex: 1,
    backgroundColor: '#F9F9FB',
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  messageContainer: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  messagePressable: {
    borderRadius: 16,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  messageContent: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    maxWidth: '80%',
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginRight: 4,
  },
  verifiedIcon: {
    marginLeft: 2,
  },
  teamBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 4,
  },
  teamText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  timestamp: {
    fontSize: 11,
    color: '#8E8E93',
    fontWeight: '400',
  },
  messageText: {
    fontSize: 15,
    color: '#000000',
    lineHeight: 20,
    fontWeight: '400',
  },
  gifContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 4,
    backgroundColor: '#F5F5F5',
  },
  gifMessage: {
    width: width * 0.6,
    height: 150,
    borderRadius: 12,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E5EA',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    padding: 4,
  },
  actionText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
    fontWeight: '500',
  },
  likedCount: {
    color: '#FF3B30',
  },
  replyButton: {
    padding: 4,
    marginRight: 16,
  },
  moreButton: {
    padding: 4,
  },
  replyContainer: {
    backgroundColor: '#F8F9FB',
    borderRadius: 8,
    padding: 6,
    marginBottom: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  replyToText: {
    fontSize: 11,
    color: '#8E8E93',
    marginBottom: 2,
    fontWeight: '500',
  },
  replyName: {
    color: '#007AFF',
    fontWeight: '600',
  },
  replyMessage: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '400',
  },
  inputContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingHorizontal: 8,
  },
  toolbarButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 36,
    color: '#000000',
    fontSize: 15,
    fontWeight: '400',
    paddingVertical: 0,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  sendButtonDisabled: {
    backgroundColor: '#D1D1D6',
    shadowOpacity: 0,
  },
});

export default LiveCricketDebateScreen; 