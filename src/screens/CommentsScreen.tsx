import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TextInput,
  TouchableOpacity,
  Keyboard,
  Animated,
  Dimensions,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  PanResponder,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../utils/theme';

const { width, height } = Dimensions.get('window');
const ANIMATION_DURATION = 300;

// Icons
const backIcon = require('../assets/icons/back.png');
const heartIcon = require('../assets/icons/heart.png');
const moreIcon = require('../assets/icons/more.png');

// Mock data for inline ads
const INLINE_ADS = [
  {
    id: 'ad-1',
    title: 'Boost your content reach',
    description: 'Get more engagement with SocialHook Premium',
    image: 'https://images.unsplash.com/photo-1493119508027-2b584f234d6c',
    cta: 'Upgrade Now',
    sponsor: 'SocialHook Premium'
  },
  {
    id: 'ad-2',
    title: 'Discover trending creators',
    description: 'Find and connect with popular content creators',
    image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf',
    cta: 'Explore',
    sponsor: 'Creator Network'
  }
];

// Mock data for comments
const MOCK_COMMENTS = [
  {
    id: '1',
    username: 'gmapsfun',
    isCreator: true,
    avatar: 'https://randomuser.me/api/portraits/women/81.jpg',
    comment: 'Location: Wharariki Beach, New Zealand',
    likes: 52200,
    time: '1w',
    isPinned: true,
    verified: true,
    replies: [
      {
        id: '1-1',
        username: 'travel_enthusiast',
        avatar: 'https://randomuser.me/api/portraits/men/54.jpg',
        comment: 'This place is on my bucket list! When is the best time to visit?',
        likes: 987,
        time: '6d',
        verified: false,
      }
    ]
  },
  {
    id: '2',
    username: 'Marius Aguinas',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    comment: 'I thought that was gta V 😂',
    likes: 52200,
    time: '1w',
    likedByCreator: true,
  },
  {
    id: '3',
    username: 'Sky Wee',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    comment: 'wow 😮',
    likes: 52200,
    time: '1w',
    likedByCreator: true,
    verified: true,
    replies: [
      {
        id: '3-1',
        username: 'photoexpert',
        avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
        comment: 'The colors in this shot are just incredible',
        likes: 1254,
        time: '6d',
        verified: false,
      },
      {
        id: '3-2',
        username: 'gmapsfun',
        isCreator: true,
        avatar: 'https://randomuser.me/api/portraits/women/81.jpg',
        comment: 'Thank you so much! Took it during golden hour with my Sony A7III',
        likes: 827,
        time: '5d',
        verified: true,
      }
    ]
  },
  {
    id: '4',
    username: 'Liam yess',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
    comment: "That's not it I've seen the same thing but also in a cave",
    likes: 52200,
    time: '1w',
  },
  {
    id: '5',
    username: 'johnsmith',
    avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
    comment: 'Absolutely stunning view! 😍',
    likes: 1023,
    time: '2d',
  },
  // Adding more comments for a fuller look
  {
    id: '6',
    username: 'travel_addict',
    avatar: 'https://randomuser.me/api/portraits/women/28.jpg',
    comment: 'Adding this to my bucket list right now! ✈️',
    likes: 876,
    time: '3d',
    verified: true,
  },
  {
    id: '7',
    username: 'photography_pro',
    avatar: 'https://randomuser.me/api/portraits/men/43.jpg',
    comment: 'What camera settings did you use for this shot? The colors are amazing!',
    likes: 654,
    time: '5d',
  },
  {
    id: '8',
    username: 'nature_lover',
    avatar: 'https://randomuser.me/api/portraits/women/51.jpg',
    comment: 'Mother nature at her finest 🌊🏝️',
    likes: 432,
    time: '1w',
  },
  {
    id: '9',
    username: 'hikingadventures',
    avatar: 'https://randomuser.me/api/portraits/men/35.jpg',
    comment: 'Is it a difficult hike to reach this spot?',
    likes: 321,
    time: '1w',
    replies: [
      {
        id: '9-1',
        username: 'gmapsfun',
        isCreator: true,
        avatar: 'https://randomuser.me/api/portraits/women/81.jpg',
        comment: 'Not too bad! About a 30 minute walk from the parking area.',
        likes: 187,
        time: '6d',
        verified: true,
      },
      {
        id: '9-2',
        username: 'adventure_guide',
        avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
        comment: 'I do tours here if anyone is interested. Perfect for all fitness levels!',
        likes: 86,
        time: '5d',
      }
    ]
  },
  {
    id: '10',
    username: 'sunset_chaser',
    avatar: 'https://randomuser.me/api/portraits/women/65.jpg',
    comment: 'The lighting is perfect! Golden hour?',
    likes: 210,
    time: '2w',
  },
  {
    id: '11',
    username: 'wanderlust_soul',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    comment: "Just showed this to my husband and we booked tickets to NZ! Can't wait! 🙌",
    likes: 543,
    time: '4d',
    verified: true,
  },
  {
    id: '12',
    username: 'beach_bum',
    avatar: 'https://randomuser.me/api/portraits/men/77.jpg',
    comment: 'The water looks so clear! Is it warm enough to swim?',
    likes: 98,
    time: '2d',
  }
];

// Create combined data with inline ads
const createCombinedData = () => {
  // Create typed interface for combined data
  type CombinedItem = 
    | (typeof MOCK_COMMENTS[0] & { isAd?: undefined }) 
    | { isAd: true; adData: typeof INLINE_ADS[0] };
    
  let combinedData: CombinedItem[] = [...MOCK_COMMENTS];
  
  // Insert ads at various positions for better distribution with more comments
  combinedData.splice(2, 0, { isAd: true, adData: INLINE_ADS[0] } as CombinedItem);
  combinedData.splice(6, 0, { isAd: true, adData: INLINE_ADS[1] } as CombinedItem);
  // Add the same ads again at different positions to have more ads
  combinedData.splice(10, 0, { isAd: true, adData: INLINE_ADS[0] } as CombinedItem);
  
  return combinedData;
};

interface RouteParams {
  commentCount?: number;
  postOwnerUsername?: string;
  postOwnerAvatar?: string;
  isPostOwnerVerified?: boolean;
  postCaption?: string;
}

const CommentsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as RouteParams || {};
  
  const {
    commentCount = 143000,
    postOwnerUsername = 'gmapsfun',
    postOwnerAvatar = 'https://randomuser.me/api/portraits/women/81.jpg',
    isPostOwnerVerified = true,
    postCaption = "The most beautiful beach I've ever seen! 🏝 #travel #NewZealand #beach"
  } = params;
  
  const [comment, setComment] = useState('');
  const [likedComments, setLikedComments] = useState<string[]>([]);
  const [expandedReplies, setExpandedReplies] = useState<string[]>([]);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [combinedData] = useState(createCombinedData());
  
  // Animation values
  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const adSlideAnim = useRef(new Animated.Value(-120)).current;
  
  // Input ref for focusing
  const inputRef = useRef<TextInput>(null);
  
  // Track gesture for swipe to dismiss
  const panY = useRef(new Animated.Value(0)).current;
  
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        // Only allow downward swipe
        if (gestureState.dy > 0) {
          panY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // If swiped down fast or far enough, dismiss
        if (gestureState.dy > 100 || gestureState.vy > 0.5) {
          Animated.timing(panY, {
            toValue: height,
            duration: 200,
            useNativeDriver: true,
          }).start(handleClose);
        } else {
          // Otherwise, snap back to position
          Animated.spring(panY, {
            toValue: 0,
            tension: 40,
            friction: 5,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;
  
  // Calculate comment screen position and height
  const adHeight = 180; // Ad height
  const topPosition = Platform.OS === 'ios' ? 45 : 25; // Top position of ad
  const adMargins = 5 + 5; // Total vertical margins of ad (top + bottom)
  const commentTopPosition = topPosition + adHeight + adMargins + 5; // Ad position + height + margins + 5px gap
  const commentHeight = height - commentTopPosition; // Screen height minus comment top position
  
  useEffect(() => {
    // Start animation when component mounts
    StatusBar.setBarStyle('light-content');
    
    // First animate ad banner in from top
    Animated.timing(adSlideAnim, {
      toValue: 0,
      duration: ANIMATION_DURATION - 100,
      useNativeDriver: true,
    }).start();
    
    // Then animate the comment section
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: ANIMATION_DURATION * 0.8,
          useNativeDriver: true,
        }),
      ]).start();
    }, 200);
    
    return () => {
      StatusBar.setBarStyle('default');
    };
  }, [slideAnim, fadeAnim, adSlideAnim]);
  
  const handleClose = () => {
    Keyboard.dismiss();
    
    // First animate ad banner out
    Animated.timing(adSlideAnim, {
      toValue: -120,
      duration: ANIMATION_DURATION - 200,
      useNativeDriver: true,
    }).start();
    
    // Then animate out the comments
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: height,
        duration: ANIMATION_DURATION * 0.8,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: ANIMATION_DURATION * 0.5,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.goBack();
    });
  };
  
  const handleLikeComment = (commentId: string) => {
    setLikedComments(prev => {
      if (prev.includes(commentId)) {
        return prev.filter(id => id !== commentId);
      } else {
        return [...prev, commentId];
      }
    });
  };
  
  const handleReply = (username: string, commentId: string) => {
    setReplyingTo(commentId);
    setComment(`@${username} `);
    inputRef.current?.focus();
  };
  
  const handleCancelReply = () => {
    setReplyingTo(null);
    setComment('');
    Keyboard.dismiss();
  };
  
  const handleSubmitComment = () => {
    if (comment.trim()) {
      // Here you would handle the comment submission to your backend
      console.log('Submitting comment:', comment, replyingTo ? `in reply to: ${replyingTo}` : '');
      setComment('');
      setReplyingTo(null);
      Keyboard.dismiss();
    }
  };
  
  const toggleReplies = (commentId: string) => {
    setExpandedReplies(prev => {
      if (prev.includes(commentId)) {
        return prev.filter(id => id !== commentId);
      } else {
        return [...prev, commentId];
      }
    });
  };
  
  const formatLikes = (likes: number) => {
    if (likes >= 1000000) {
      return `${(likes / 1000000).toFixed(1)}M`;
    } else if (likes >= 1000) {
      return `${(likes / 1000).toFixed(1)}K`;
    }
    return likes.toString();
  };
  
  const renderReplies = (replies: any[]) => {
    return replies.map((reply) => (
      <View style={styles.replyContainer} key={reply.id}>
        <Image source={{ uri: reply.avatar }} style={styles.replyAvatar} />
        
        <View style={styles.replyContent}>
          <View style={styles.commentHeader}>
            <View style={styles.usernameContainer}>
              <Text style={styles.username}>{reply.username}</Text>
              {reply.verified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓</Text>
                </View>
              )}
              {reply.isCreator && (
                <View style={styles.creatorBadge}>
                  <Text style={styles.creatorText}>Author</Text>
                </View>
              )}
            </View>
            <Text style={styles.timeText}>{reply.time}</Text>
          </View>
          
          <Text style={styles.commentText}>{reply.comment}</Text>
          
          <View style={styles.commentActions}>
            <TouchableOpacity 
              onPress={() => handleReply(reply.username, reply.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.replyText}>Reply</Text>
            </TouchableOpacity>
            <View style={styles.likeContainer}>
              <TouchableOpacity
                onPress={() => handleLikeComment(reply.id)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Image 
                  source={heartIcon} 
                  style={[
                    styles.heartIcon, 
                    likedComments.includes(reply.id) && styles.likedHeart
                  ]} 
                />
              </TouchableOpacity>
              <Text style={styles.likesText}>{formatLikes(reply.likes)}</Text>
            </View>
          </View>
        </View>
      </View>
    ));
  };
  
  const renderInlineAd = (ad: any) => (
    <View style={styles.inlineAdContainer}>
      <View style={styles.inlineAdHeader}>
        <View style={styles.inlineAdSponsorContainer}>
          <Text style={styles.inlineAdSponsoredText}>Sponsored</Text>
          <Text style={styles.inlineAdSponsorName}> · {ad.sponsor}</Text>
        </View>
        <TouchableOpacity style={styles.inlineAdOptionsButton}>
          <Text style={styles.inlineAdOptionsText}>•••</Text>
        </TouchableOpacity>
      </View>
      
      <Image 
        source={{ uri: ad.image }}
        style={styles.inlineAdImage}
        resizeMode="cover"
      />
      
      <View style={styles.inlineAdContent}>
        <Text style={styles.inlineAdTitle}>{ad.title}</Text>
        <Text style={styles.inlineAdDescription}>{ad.description}</Text>
        
        <TouchableOpacity style={styles.inlineAdCTA}>
          <Text style={styles.inlineAdCTAText}>{ad.cta}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  
  const renderItem = ({ item }: { item: any }) => {
    // Check if it's an ad item
    if (item.isAd) {
      return renderInlineAd(item.adData);
    }
    
    // Otherwise it's a regular comment
    return (
      <View style={styles.commentContainer}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        
        <View style={styles.commentContent}>
          <View style={styles.commentHeader}>
            <View style={styles.usernameContainer}>
              <Text style={styles.username}>{item.username}</Text>
              {item.verified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓</Text>
                </View>
              )}
              {item.isCreator && (
                <View style={styles.creatorBadge}>
                  <Text style={styles.creatorText}>Author</Text>
                </View>
              )}
              {item.isPinned && (
                <View style={styles.pinnedBadge}>
                  <Text style={styles.pinnedText}>Pinned</Text>
                </View>
              )}
            </View>
            <View style={styles.commentHeaderRight}>
              <Text style={styles.timeText}>{item.time}</Text>
              <TouchableOpacity 
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.moreButton}
              >
                <Image source={moreIcon} style={styles.moreIcon} />
              </TouchableOpacity>
            </View>
          </View>
          
          <Text style={styles.commentText}>{item.comment}</Text>
          
          <View style={styles.commentActions}>
            <TouchableOpacity 
              onPress={() => handleReply(item.username, item.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.replyText}>Reply</Text>
            </TouchableOpacity>
            
            {item.replies && item.replies.length > 0 && (
              <TouchableOpacity
                onPress={() => toggleReplies(item.id)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.viewRepliesButton}
              >
                <View style={styles.viewRepliesIcon} />
                <Text style={styles.viewRepliesText}>
                  {expandedReplies.includes(item.id) 
                    ? 'Hide replies' 
                    : `View ${item.replies.length} ${item.replies.length === 1 ? 'reply' : 'replies'}`
                  }
                </Text>
              </TouchableOpacity>
            )}
            
            <View style={styles.likeContainer}>
              <TouchableOpacity
                onPress={() => handleLikeComment(item.id)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Image 
                  source={heartIcon} 
                  style={[
                    styles.heartIcon, 
                    likedComments.includes(item.id) && styles.likedHeart
                  ]} 
                />
              </TouchableOpacity>
              <Text style={styles.likesText}>{formatLikes(item.likes)}</Text>
            </View>
          </View>
          
          {item.replies && item.replies.length > 0 && expandedReplies.includes(item.id) && (
            <View style={styles.repliesContainer}>
              {renderReplies(item.replies)}
            </View>
          )}
        </View>
      </View>
    );
  };
  
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <TouchableWithoutFeedback onPress={handleClose}>
          <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
        </TouchableWithoutFeedback>
        
        {/* Top ad banner */}
        <Animated.View 
          style={[
            styles.adBannerContainer,
            {
              transform: [{ translateY: adSlideAnim }],
              zIndex: 99
            }
          ]}
        >
          <View style={styles.adTopBar}>
            <View style={styles.adSponsoredContainer}>
              <Text style={styles.adSponsoredBy}>Sponsored</Text>
              <Text style={styles.adSponsorName}> · Social Hook Pro</Text>
            </View>
            <TouchableOpacity style={styles.adOptionsButton}>
              <Text style={styles.adOptionsText}>•••</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.adMainContent}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7' }}
              style={styles.adImage}
              resizeMode="cover"
            />
            
            <View style={styles.adTextContent}>
              <Text style={styles.adTitle}>Upgrade to Premium</Text>
              <Text style={styles.adDescription}>
                Get exclusive features, analytics, and premium content with Social Hook Pro.
              </Text>
              <TouchableOpacity style={styles.adCallToActionButton}>
                <Text style={styles.adCallToActionText}>Learn More</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
        
        {/* Comments overlay */}
        <Animated.View
          style={[
            styles.commentsContainer,
            {
              top: commentTopPosition,
              height: commentHeight,
              transform: [
                {
                  translateY: Animated.add(slideAnim, panY)
                }
              ]
            }
          ]}
          {...panResponder.panHandlers}
        >
          <View style={styles.handle} />
          
          <View style={styles.headerContainer}>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Image source={backIcon} style={styles.closeIcon} />
            </TouchableOpacity>
            
            <Text style={styles.commentsLabel}>Comments</Text>
            
            <View style={styles.headerRight}>
              <Text style={styles.commentsCount}>{formatLikes(commentCount)}</Text>
            </View>
          </View>
          
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.keyboardAvoidContainer}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
          >
            <FlatList
              data={combinedData}
              renderItem={renderItem}
              keyExtractor={(item, index) => 'id' in item ? item.id : `ad-${index}`}
              contentContainerStyle={styles.commentsListContainer}
              showsVerticalScrollIndicator={false}
              initialNumToRender={5}
              maxToRenderPerBatch={6}
              windowSize={5}
              removeClippedSubviews={Platform.OS !== 'ios'}
              updateCellsBatchingPeriod={30}
              scrollEventThrottle={16}
              ListHeaderComponent={() => (
                <View style={styles.captionContainer}>
                  <Image source={{ uri: postOwnerAvatar }} style={styles.captionAvatar} />
                  <View style={styles.captionContent}>
                    <View style={styles.captionHeader}>
                      <Text style={styles.username}>{postOwnerUsername}</Text>
                      {isPostOwnerVerified && (
                        <View style={styles.verifiedBadge}>
                          <Text style={styles.verifiedText}>✓</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.captionText}>{postCaption}</Text>
                    <Text style={styles.captionTime}>1d</Text>
                  </View>
                </View>
              )}
            />
            
            {replyingTo && (
              <View style={styles.replyingContainer}>
                <Text style={styles.replyingText}>
                  Replying to comment
                </Text>
                <TouchableOpacity onPress={handleCancelReply}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            )}
            
            <View style={styles.inputContainer}>
              <Image 
                source={{ uri: 'https://randomuser.me/api/portraits/men/95.jpg' }} 
                style={styles.userAvatar} 
              />
              <TextInput
                ref={inputRef}
                style={styles.input}
                placeholder="Add a comment..."
                placeholderTextColor="#8e8e8e"
                value={comment}
                onChangeText={setComment}
                multiline
              />
              <TouchableOpacity
                style={[styles.postButton, !comment.trim() && styles.postButtonDisabled]}
                onPress={handleSubmitComment}
                disabled={!comment.trim()}
              >
                <Text style={[styles.postText, !comment.trim() && styles.postTextDisabled]}>
                  Post
                </Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  backdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  // Top ad banner
  adBannerContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 45 : 25,
    left: 15,
    right: 15,
    height: 180,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 5,
    overflow: 'hidden',
    marginTop: 5,
    marginBottom: 5,
  },
  adTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ececec',
  },
  adSponsoredContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adSponsoredBy: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
  },
  adSponsorName: {
    fontSize: 11,
    color: '#262626',
    fontWeight: '600',
  },
  adOptionsButton: {
    padding: 4,
  },
  adOptionsText: {
    fontSize: 11,
    color: '#262626',
    fontWeight: 'bold',
  },
  adMainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  adImage: {
    width: '40%',
    height: '100%',
  },
  adTextContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  adTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#262626',
    marginBottom: 6,
  },
  adDescription: {
    fontSize: 12,
    color: '#666',
    marginBottom: 12,
    lineHeight: 16,
  },
  adCallToActionButton: {
    backgroundColor: colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 5,
    alignSelf: 'flex-start',
  },
  adCallToActionText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  // Comments container
  commentsContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    width: '100%',
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 10,
  },
  handle: {
    width: 32,
    height: 3,
    backgroundColor: '#ddd',
    borderRadius: 1.5,
    alignSelf: 'center',
    marginTop: 5,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ececec',
    height: 36,
  },
  commentsLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#262626',
    flex: 1,
  },
  headerRight: {
    width: 40,
    alignItems: 'flex-end',
  },
  commentsCount: {
    fontSize: 11,
    color: '#8e8e8e',
    fontWeight: '500',
  },
  closeButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeIcon: {
    width: 15,
    height: 15,
    tintColor: '#262626',
  },
  keyboardAvoidContainer: {
    flex: 1,
  },
  commentsListContainer: {
    paddingBottom: 14,
  },
  commentContainer: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  usernameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  username: {
    fontWeight: '600',
    fontSize: 12,
    color: '#262626',
    marginRight: 3,
  },
  verifiedBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3897f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
    marginRight: 3,
  },
  verifiedText: {
    color: 'white',
    fontSize: 7,
    fontWeight: 'bold',
  },
  creatorBadge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    backgroundColor: '#f0f0f0',
    marginLeft: 3,
  },
  creatorText: {
    color: '#262626',
    fontSize: 9,
    fontWeight: '500',
  },
  pinnedBadge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    backgroundColor: '#efefef',
    marginLeft: 3,
  },
  pinnedText: {
    color: '#262626',
    fontSize: 9,
    fontWeight: '500',
  },
  commentHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 11,
    color: '#8e8e8e',
  },
  moreButton: {
    marginLeft: 6,
    padding: 3,
  },
  moreIcon: {
    width: 10,
    height: 10,
    tintColor: '#8e8e8e',
  },
  commentText: {
    fontSize: 13,
    lineHeight: 17,
    color: '#262626',
    marginBottom: 5,
  },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  replyText: {
    fontSize: 11,
    color: '#8e8e8e',
    marginRight: 14,
  },
  likeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  heartIcon: {
    width: 11,
    height: 11,
    tintColor: '#8e8e8e',
    marginRight: 3,
  },
  likedHeart: {
    tintColor: '#ed4956',
  },
  likesText: {
    fontSize: 11,
    color: '#8e8e8e',
  },
  viewRepliesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 14,
  },
  viewRepliesIcon: {
    width: 12,
    height: 0.5,
    backgroundColor: '#8e8e8e',
    marginRight: 5,
  },
  viewRepliesText: {
    fontSize: 11,
    color: '#8e8e8e',
    fontWeight: '500',
  },
  replyingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#fafafa',
    borderTopWidth: 0.5,
    borderTopColor: '#ececec',
  },
  replyingText: {
    fontSize: 11,
    color: '#8e8e8e',
  },
  cancelText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: 0.5,
    borderTopColor: '#ececec',
    backgroundColor: 'white',
    height: 50,
  },
  userAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 18,
    color: '#262626',
    fontSize: 13,
    minHeight: 32,
    maxHeight: 75,
  },
  postButton: {
    marginLeft: 10,
    backgroundColor: 'transparent',
  },
  postText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: 'bold',
  },
  postButtonDisabled: {
    backgroundColor: 'transparent',
  },
  postTextDisabled: {
    color: '#c8e5fd',
  },
  captionContainer: {
    flexDirection: 'row',
    padding: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ececec',
  },
  captionAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  captionContent: {
    flex: 1,
  },
  captionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  captionText: {
    fontSize: 13,
    lineHeight: 17,
    color: '#262626',
    marginBottom: 5,
  },
  captionTime: {
    fontSize: 11,
    color: '#8e8e8e',
  },
  repliesContainer: {
    marginTop: 6,
    marginLeft: 10,
    paddingLeft: 10,
    borderLeftWidth: 1,
    borderLeftColor: '#efefef',
  },
  replyContainer: {
    flexDirection: 'row',
    paddingVertical: 6,
  },
  replyAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  replyContent: {
    flex: 1,
  },
  // Inline ad styles
  inlineAdContainer: {
    width: width - 32,
    height: 150,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: '#efefef',
    marginVertical: 6,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  inlineAdHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  inlineAdSponsorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inlineAdSponsoredText: {
    fontSize: 10,
    color: '#8e8e8e',
  },
  inlineAdSponsorName: {
    fontSize: 10,
    color: '#262626',
    fontWeight: '500',
  },
  inlineAdOptionsButton: {
    padding: 3,
  },
  inlineAdOptionsText: {
    fontSize: 11,
    color: '#8e8e8e',
  },
  inlineAdImage: {
    width: '100%',
    height: 90,
  },
  inlineAdContent: {
    padding: 8,
  },
  inlineAdTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#262626',
    marginBottom: 2,
  },
  inlineAdDescription: {
    fontSize: 11,
    color: '#8e8e8e',
    marginBottom: 5,
  },
  inlineAdCTA: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: '#3897f0',
    alignSelf: 'flex-start',
  },
  inlineAdCTAText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default CommentsScreen; 