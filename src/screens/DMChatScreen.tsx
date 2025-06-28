import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Animated,
  Keyboard,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { RootStackParamList } from '../navigation/AppNavigator';

// Define types
interface Message {
  id: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  isSent: boolean;
  isDelivered: boolean;
  isSender: boolean;
}

interface User {
  name: string;
  username: string;
  avatar: string;
  isOnline: boolean;
  isVerified: boolean;
}

interface Conversation {
  id: string;
  user: User;
  lastMessage: {
    text: string;
    timestamp: string;
    isRead: boolean;
    isSent: boolean;
    isDelivered: boolean;
  };
  hasUnreadMessages: boolean;
  unreadCount?: number;
}

interface AttachmentOption {
  icon: string;
  color: string;
  label: string;
}

// Mock data for messages
const generateMessages = (conversationId?: string): Message[] => {
  const baseMessages: Message[] = [
    {
      id: '1',
      text: 'Hey, how are you doing?',
      timestamp: '10:30 AM',
      isRead: true,
      isSent: true,
      isDelivered: true,
      isSender: false,
    },
    {
      id: '2',
      text: 'I\'m good, thanks! Just finished that project we were talking about.',
      timestamp: '10:32 AM',
      isRead: true,
      isSent: true,
      isDelivered: true,
      isSender: true,
    },
    {
      id: '3',
      text: 'That\'s great! Can you share some details about it?',
      timestamp: '10:33 AM',
      isRead: true,
      isSent: true,
      isDelivered: true,
      isSender: false,
    },
    {
      id: '4',
      text: 'Sure! I implemented a new feature that allows users to customize their profiles with themes and backgrounds.',
      timestamp: '10:35 AM',
      isRead: true,
      isSent: true,
      isDelivered: true,
      isSender: true,
    },
    {
      id: '5',
      text: 'That sounds amazing! I\'d love to see it sometime.',
      timestamp: '10:36 AM',
      isRead: true,
      isSent: true,
      isDelivered: true,
      isSender: false,
    },
    {
      id: '6',
      text: 'Definitely! I can show you tomorrow if you\'re free.',
      timestamp: '10:38 AM',
      isRead: true,
      isSent: true,
      isDelivered: true,
      isSender: true,
    },
    {
      id: '7',
      text: 'Perfect! Let\'s meet at the coffee shop around 2pm?',
      timestamp: '10:40 AM',
      isRead: true,
      isSent: true,
      isDelivered: true,
      isSender: false,
    },
    {
      id: '8',
      text: 'Sounds good to me!',
      timestamp: '10:41 AM',
      isRead: true,
      isSent: true,
      isDelivered: true,
      isSender: true,
    },
    {
      id: '9',
      text: 'Great! See you then.',
      timestamp: '10:42 AM',
      isRead: false,
      isSent: true,
      isDelivered: true,
      isSender: false,
    },
  ];
  
  // Add more messages based on conversation ID to make each chat unique
  if (conversationId === '1') {
    baseMessages.push({
      id: '10',
      text: 'By the way, are you coming to the event tonight?',
      timestamp: '10:45 AM',
      isRead: false,
      isSent: true,
      isDelivered: true,
      isSender: false,
    });
  } else if (conversationId === '2') {
    baseMessages.push({
      id: '10',
      text: 'Check out this new tech I found!',
      timestamp: '10:45 AM',
      isRead: false,
      isSent: true,
      isDelivered: true,
      isSender: false,
    });
  }
  
  return baseMessages;
};

const DMChatScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'DMChatScreen'>>();
  const { conversation } = route.params || {};
  const [messages, setMessages] = useState<Message[]>(generateMessages(conversation?.id));
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showAttachmentOptions, setShowAttachmentOptions] = useState(false);
  
  const flatListRef = useRef<FlatList<Message>>(null);
  const inputRef = useRef<TextInput>(null);
  const attachmentAnimation = useRef(new Animated.Value(0)).current;
  
  const scrollToBottom = () => {
    if (flatListRef.current && messages.length > 0) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  };

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setShowAttachmentOptions(false);
        scrollToBottom();
      }
    );
    
    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);
  
  const handleBackPress = () => {
    navigation.goBack();
  };
  
  const handleSendMessage = () => {
    if (inputText.trim() === '') return;
    
    const newMessage = {
      id: Date.now().toString(),
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false,
      isSent: true,
      isDelivered: false,
      isSender: true,
    };
    
    setMessages([...messages, newMessage]);
    setInputText('');
    
    // Simulate message being delivered and read
    setTimeout(() => {
      setMessages(prevMessages => 
        prevMessages.map(msg => 
          msg.id === newMessage.id ? { ...msg, isDelivered: true } : msg
        )
      );
    }, 1000);
    
    setTimeout(() => {
      setMessages(prevMessages => 
        prevMessages.map(msg => 
          msg.id === newMessage.id ? { ...msg, isRead: true } : msg
        )
      );
    }, 2000);
    
    // Scroll to bottom after sending
    setTimeout(scrollToBottom, 100);
  };
  
  const toggleAttachmentOptions = () => {
    setShowAttachmentOptions(!showAttachmentOptions);
    Animated.timing(attachmentAnimation, {
      toValue: showAttachmentOptions ? 0 : 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };
  
  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      setInputText('');
    }
  };
  
  const renderMessageItem = ({ item, index }: { item: Message; index: number }) => {
    const isFirstInGroup = index === 0 || 
      messages[index - 1].isSender !== item.isSender;
    
    const isLastInGroup = index === messages.length - 1 || 
      messages[index + 1].isSender !== item.isSender;
    
    return (
      <View 
        style={[
          styles.messageContainer,
          item.isSender ? styles.sentMessageContainer : styles.receivedMessageContainer,
        ]}
      >
        <View 
          style={[
            styles.messageBubble,
            item.isSender ? styles.sentMessageBubble : styles.receivedMessageBubble,
            isFirstInGroup && (item.isSender ? styles.firstSentInGroup : styles.firstReceivedInGroup),
            isLastInGroup && (item.isSender ? styles.lastSentInGroup : styles.lastReceivedInGroup),
          ]}
        >
          <Text style={styles.messageText}>{item.text}</Text>
          <View style={styles.messageFooter}>
            <Text style={styles.messageTimestamp}>{item.timestamp}</Text>
            {item.isSender && (
              <View style={styles.messageStatus}>
                {item.isRead ? (
                  <MaterialIcons name="done-all" size={16} color="#4FC3F7" />
                ) : item.isDelivered ? (
                  <MaterialIcons name="done-all" size={16} color="#8E8E93" />
                ) : item.isSent ? (
                  <MaterialIcons name="done" size={16} color="#8E8E93" />
                ) : null}
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };
  
  const renderAttachmentOptions = () => {
    if (!showAttachmentOptions) return null;
    
    const options = [
      { icon: 'image', color: '#4CAF50', label: 'Gallery' },
      { icon: 'gif', color: '#9C27B0', label: 'GIF' },
    ];
    
    return (
      <Animated.View 
        style={[
          styles.attachmentOptionsContainer,
          {
            height: attachmentAnimation.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 120],
            }),
            opacity: attachmentAnimation,
          },
        ]}
      >
        <View style={styles.attachmentOptionsGrid}>
          {options.map((option, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.attachmentOption}
              activeOpacity={0.7}
            >
              <View 
                style={[
                  styles.attachmentIconContainer,
                  { backgroundColor: option.color },
                ]}
              >
                <MaterialIcons name={option.icon} size={24} color="#FFFFFF" />
              </View>
              <Text style={styles.attachmentLabel}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>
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
            
            <TouchableOpacity 
              style={styles.userInfo}
              activeOpacity={0.7}
            >
              <Image 
                source={{ uri: conversation?.user?.avatar }} 
                style={styles.userAvatar} 
              />
              <View style={styles.userTextInfo}>
                <View style={styles.userNameContainer}>
                  <Text style={styles.userName}>{conversation?.user?.name}</Text>
                  {conversation?.user?.isVerified && (
                    <MaterialIcons name="verified" size={14} color="#2196F3" style={styles.verifiedIcon} />
                  )}
                </View>
                <Text style={styles.userStatus}>
                  {conversation?.user?.isOnline ? 'Active now' : 'Active recently'}
                </Text>
              </View>
            </TouchableOpacity>
            
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerButton}>
                <MaterialIcons name="info-outline" size={24} color="#000000" />
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Messages List with Background */}
          <View style={styles.chatBackground}>
            <Image 
              source={{ uri: 'https://i.imgur.com/JFHjdNr.png' }} 
              style={styles.backgroundPattern}
              resizeMode="repeat"
            />
            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderMessageItem}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.messagesContent}
              onContentSizeChange={scrollToBottom}
              onLayout={scrollToBottom}
              showsVerticalScrollIndicator={false}
            />
          </View>
          
          {/* Attachment Options */}
          {renderAttachmentOptions()}
          
          {/* Message Input */}
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
          >
            <View style={styles.inputContainer}>
              <TouchableOpacity 
                style={styles.attachButton}
                activeOpacity={0.7}
                onPress={toggleAttachmentOptions}
              >
                <MaterialIcons 
                  name={showAttachmentOptions ? "close" : "photo-camera"} 
                  size={24} 
                  color="#0095F6" 
                />
              </TouchableOpacity>
              
              <View style={styles.textInputContainer}>
                <TextInput
                  ref={inputRef}
                  style={styles.textInput}
                  placeholder="Message..."
                  placeholderTextColor="#8E8E93"
                  value={inputText}
                  onChangeText={setInputText}
                  multiline
                />
              </View>
              
              {inputText.trim() !== '' ? (
                <TouchableOpacity 
                  style={styles.sendButton}
                  activeOpacity={0.7}
                  onPress={handleSendMessage}
                >
                  <LinearGradient
                    colors={['#0095F6', '#5851DB']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.sendButtonGradient}
                  >
                    <MaterialIcons name="send" size={18} color="#FFFFFF" />
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.emojiButton}>
                  <MaterialIcons name="emoji-emotions" size={24} color="#0095F6" />
                </TouchableOpacity>
              )}
            </View>
          </KeyboardAvoidingView>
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
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    height: 56,
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
    zIndex: 10,
  },
  chatBackground: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#F8F8F8',
  },
  backgroundPattern: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.06,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  userTextInfo: {
    marginLeft: 10,
  },
  userNameContainer: {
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
  userStatus: {
    fontSize: 12,
    color: '#8E8E93',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesContent: {
    padding: 8,
    paddingBottom: 16,
  },
  messageContainer: {
    marginVertical: 2,
    maxWidth: '80%',
  },
  sentMessageContainer: {
    alignSelf: 'flex-end',
  },
  receivedMessageContainer: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    padding: 12,
    borderRadius: 22,
    minWidth: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  sentMessageBubble: {
    backgroundColor: '#E9F5FF',
    borderTopRightRadius: 4,
  },
  receivedMessageBubble: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#EFEFEF',
  },
  firstSentInGroup: {
    borderTopRightRadius: 22,
  },
  lastSentInGroup: {
    borderBottomRightRadius: 22,
  },
  firstReceivedInGroup: {
    borderTopLeftRadius: 22,
  },
  lastReceivedInGroup: {
    borderBottomLeftRadius: 22,
  },
  messageText: {
    fontSize: 16,
    color: '#000000',
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
  },
  messageTimestamp: {
    fontSize: 11,
    color: '#8E8E93',
    marginRight: 4,
  },
  messageStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#EFEFEF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
  },
  attachButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  textInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F1F1',
    borderRadius: 20,
    paddingHorizontal: 12,
    marginHorizontal: 8,
    minHeight: 40,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
    padding: 0,
    paddingVertical: 8,
  },
  emojiButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonGradient: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendText: {
    color: '#0095F6',
    fontWeight: '600',
    fontSize: 16,
  },
  attachmentOptionsContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EFEFEF',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
  },
  attachmentOptionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
  },
  attachmentOption: {
    alignItems: 'center',
    marginBottom: 16,
    width: 80,
  },
  attachmentIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  attachmentLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
  },
});

export default DMChatScreen; 