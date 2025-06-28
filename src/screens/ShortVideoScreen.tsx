import React, { useState, useRef, useMemo, useCallback, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
  Animated,
  StatusBar,
  Platform,
  FlatList,
  FlatListProps,
  ScrollView,
  SafeAreaView,
  ListRenderItemInfo,
  ViewToken,
  TextInput,
  ImageBackground,
  Linking,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');
const ITEM_HEIGHT = height;

// Create AnimatedFlatList outside the component to avoid recreation on each render
const AnimatedFlatList = Animated.createAnimatedComponent(FlatList as React.ComponentType<FlatListProps<BlogArticle>>);

// Types for the content data
interface BlogArticle {
  id: string;
  title: string;
  previewText: string;
  fullContent: string;
  image: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    isVerified: boolean;
    profilePic?: string;
  };
  category: string;
  readTime: string;
  likes: number;
  comments: number;
  shares: number;
  isLiked: boolean;
  isSaved: boolean;
  tags: string[];
  timestamp: string;
  wordCount: number;
  type?: 'article' | 'news' | 'comic' | 'story' | 'confession' | 'review' | 'hotornot';
  source?: string;
  bulletPoints?: string[];
  relatedItems?: BlogArticle[];
  comicPanels?: {
    id: string;
    image: string;
    caption?: string;
  }[];
  comicCreator?: string;
  storyParts?: {
    id: string;
    title: string;
    content: string;
    image: string;
  }[];
  genre?: string;
  totalParts?: number;
  isAnonymous?: boolean;
  isVerifiedSubmission?: boolean;
  reactionCounts?: {
    shocked: number;
    laughing: number;
    support: number;
    confused: number;
    curious: number;
  };
  confessionOptions?: {
    option1: string;
    option2: string;
    votesOption1: number;
    votesOption2: number;
    option1Image?: string;
    option2Image?: string;
  };
  // Hot or Not specific fields
  hotOrNotOptions?: {
    option1: string;
    option2: string;
    votesOption1: number;
    votesOption2: number;
    option1Image: string;
    option2Image: string;
    category?: string;
  };
  // Product review specific fields
  productDetails?: {
    price: string;
    brand: string;
    stars: number; // Out of 5
    reviewCount: number;
    pros: string[];
    cons: string[];
    isAffiliate: boolean;
    affiliateLink?: string;
    purchaseLink: string;
  };
}

// Mock data for quick reads
const QUICK_READS_DATA: BlogArticle[] = [
  {
    id: '1',
    title: '5 Morning Habits That Boost Productivity',
    previewText: 'Starting your day with these 5 simple habits can dramatically increase your productivity and overall well-being. These science-backed routines take just minutes but deliver lasting benefits throughout your day.',
    fullContent: 'Starting your day with these 5 simple habits can dramatically increase your productivity and overall well-being. These science-backed routines take just minutes but deliver lasting benefits throughout your day.\n\n1. Wake up at the same time each day\nConsistency in your sleep schedule helps regulate your body\'s internal clock. By waking up at the same time daily (yes, even weekends), you\'ll fall asleep faster and enjoy better quality rest.\n\n2. Hydrate before caffeine\nAfter hours without water, your body needs hydration. Drink a full glass of water before reaching for coffee or tea. This jumpstarts metabolism and helps flush toxins.\n\n3. Move for 10 minutes\nYou don\'t need an hour-long workout. Even 10 minutes of stretching, yoga, or a brief walk outdoors signals to your brain that it\'s time to be alert and energized.\n\n4. Practice mindfulness\nJust 5 minutes of meditation, deep breathing, or journaling creates mental space before the day\'s demands begin. This reduces stress hormones and improves focus.\n\n5. Complete one small task\nAccomplishing something, however minor, creates momentum. Make your bed, clear your inbox, or prepare a healthy lunch – this "small win" mindset will carry forward.',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773',
    author: {
      id: 'author1',
      name: 'Productivity Pro',
      avatar: 'https://randomuser.me/api/portraits/women/1.jpg',
      isVerified: true,
    },
    category: 'Productivity',
    readTime: '5 min read',
    likes: 1542,
    comments: 342,
    shares: 821,
    isLiked: false,
    isSaved: false,
    tags: ['productivity', 'morning', 'habits'],
    timestamp: '2 hours ago',
    wordCount: 297,
    type: 'article'
  },
  {
    id: '2',
    title: 'Quick Tech Hacks To Save You 1 Hour Daily',
    previewText: 'These simple technology tricks can save the average professional over an hour each day. Most take less than 5 minutes to implement but deliver recurring time savings you\'ll appreciate immediately.',
    fullContent: 'These simple technology tricks can save the average professional over an hour each day. Most take less than 5 minutes to implement but deliver recurring time savings you\'ll appreciate immediately.\n\n1. Set up email filters and rules\nAutomate your inbox to sort messages by priority, sender, or topic. Important emails go to designated folders while low-priority ones skip the inbox entirely. This alone saves 15+ minutes of daily email sorting.\n\n2. Use keyboard shortcuts\nMemorizing just 5-10 common shortcuts for your most-used programs cuts hours from your weekly computer use. Print a cheat sheet until they become muscle memory.\n\n3. Enable text replacement\nCreate custom shortcuts that expand into frequently typed text blocks. Whether email signatures, common responses, or code snippets, this feature works across most devices and platforms.\n\n4. Batch notification checks\nTurn off all non-essential notifications and check apps at scheduled times. Research shows each interruption costs 23 minutes of refocused attention.\n\n5. Use browser extensions wisely\nTools like ad blockers, password managers, and reading-mode extensions streamline your online experience. Just be selective – too many extensions slow performance.\n\n6. Master search operators\nLearn advanced search techniques for Google, your email, and file systems. Finding information in seconds rather than minutes adds up quickly.',
    image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1',
    author: {
      id: 'author2',
      name: 'Tech Daily',
      avatar: 'https://randomuser.me/api/portraits/men/2.jpg',
      isVerified: true,
    },
    category: 'Technology',
    readTime: '4 min read',
    likes: 2341,
    comments: 154,
    shares: 673,
    isLiked: false,
    isSaved: false,
    tags: ['technology', 'productivity', 'hacks'],
    timestamp: '6 hours ago',
    wordCount: 267,
    type: 'article'
  },
  {
    id: '3',
    title: 'Financial Tips You Can Implement In 10 Minutes',
    previewText: 'These quick financial adjustments require minimal time but can significantly improve your financial health. Each takes less than 10 minutes to complete but provides lasting benefits to your financial well-being.',
    fullContent: 'These quick financial adjustments require minimal time but can significantly improve your financial health. Each takes less than 10 minutes to complete but provides lasting benefits to your financial well-being.\n\n1. Set up automatic savings transfers\nSchedule small, regular transfers from your checking to savings account. Even $10-25 weekly builds an emergency fund without feeling the pinch.\n\n2. Activate credit card alerts\nReceive instant notifications for every purchase over a set amount. This prevents fraud and makes you more conscious of spending patterns.\n\n3. Increase retirement contributions by 1%\nA tiny bump in your 401(k) or IRA contribution is barely noticeable in your paycheck but compounds significantly over time. Most plans let you do this online in minutes.\n\n4. Check your credit report\nUse free annual reports from major bureaus to catch errors or fraud. Set calendar reminders to check a different bureau every four months for year-round monitoring.\n\n5. Cancel one unused subscription\nReview recurring charges and eliminate services you rarely use. The average household wastes $348 annually on forgotten or underutilized subscriptions.\n\n6. Enable automatic bill pay\nLate fees and penalty interest are entirely avoidable costs. Set up automatic payments for fixed bills while scheduling calendar reminders for variable ones.',
    image: 'https://images.unsplash.com/photo-1565514158740-064f34bd6cfd',
    author: {
      id: 'author3',
      name: 'Finance Guru',
      avatar: 'https://randomuser.me/api/portraits/women/3.jpg',
      isVerified: true,
    },
    category: 'Finance',
    readTime: '3 min read',
    likes: 1876,
    comments: 231,
    shares: 542,
    isLiked: false,
    isSaved: false,
    tags: ['finance', 'money', 'tips'],
    timestamp: '1 day ago',
    wordCount: 246,
    type: 'article'
  },
  {
    id: '4',
    title: 'The Only 3 Exercises You Need For Core Strength',
    previewText: 'Forget complicated routines – these three fundamental exercises target all major abdominal muscles and strengthen your entire core with maximum efficiency and minimal time investment.',
    fullContent: 'Forget complicated routines – these three fundamental exercises target all major abdominal muscles and strengthen your entire core with maximum efficiency and minimal time investment.\n\n1. The Plank\nThis isometric hold engages not just your abs but your entire core cylinder – including deep stabilizing muscles often missed by traditional crunches. For proper form, maintain a straight line from head to heels with shoulders stacked over elbows. Start with 30-second holds and gradually increase duration.\n\nVariations to progress:\n- Side planks to target obliques\n- Plank shoulder taps for rotational stability\n- Plank leg lifts for increased challenge\n\n2. Hollow Body Hold\nThis gymnastics fundamental trains true core stability by teaching your abdominals to maintain a posterior pelvic tilt. Lie on your back, press your lower back into the floor, and extend arms and legs away from your center while keeping them off the ground. Start with 15-second holds with bent knees and progress to straight legs.\n\n3. Bird Dog\nExcellent for lower back health, the bird dog improves coordination between your upper and lower body while challenging rotational stability. On hands and knees, simultaneously extend opposite arm and leg while maintaining a neutral spine. Move slowly and with control, performing 8-10 repetitions per side.\n\nPerform this trio 2-3 times weekly, gradually increasing time or repetitions as you progress. For a complete 10-minute routine, cycle through all three exercises twice with minimal rest.',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b',
    author: {
      id: 'author4',
      name: 'Fitness Coach',
      avatar: 'https://randomuser.me/api/portraits/men/4.jpg',
      isVerified: false,
    },
    category: 'Fitness',
    readTime: '3 min read',
    likes: 3241,
    comments: 198,
    shares: 876,
    isLiked: false,
    isSaved: false,
    tags: ['fitness', 'exercise', 'core'],
    timestamp: '2 days ago',
    wordCount: 233,
    type: 'article'
  },
  {
    id: '5',
    title: 'Simple Mindfulness Practices for Busy People',
    previewText: 'You don\'t need hours of meditation to practice mindfulness. These micro-practices can be integrated into your existing routine, taking just moments but providing meaningful mental health benefits.',
    fullContent: 'You don\'t need hours of meditation to practice mindfulness. These micro-practices can be integrated into your existing routine, taking just moments but providing meaningful mental health benefits.\n\n1. The 5-5-5 Breathing Exercise\nWherever you are, take a 15-second break: inhale for 5 seconds, hold for 5 seconds, exhale for 5 seconds. This quick reset activates your parasympathetic nervous system, reducing stress hormones almost immediately.\n\n2. Single-Task One Activity Daily\nChoose one routine task (eating breakfast, walking to your car, washing dishes) and give it your complete attention. Notice sensory details and resist the urge to multitask. This trains your brain to stay present rather than constantly seeking stimulation.\n\n3. The 10-Second Body Scan\nSet random phone alarms or use transitions between activities to quickly check in with your body. Notice areas of tension and consciously release them, starting from your forehead and moving downward.\n\n4. Mindful Listening\nDuring one conversation today, practice complete attention. Make eye contact, notice when your mind wanders, and gently return focus to the speaker without planning your response while they\'re still talking.\n\n5. Three-Breath Reset\nBefore checking email, answering your phone, or entering meetings, take three full breaths. This creates a tiny buffer between activities, preventing the mental blur that comes from rushing between tasks.\n\nThe key to these practices is consistency rather than duration. Choose one technique that resonates and integrate it into an existing daily trigger, such as stopping at red lights or before checking your phone.',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773',
    author: {
      id: 'author5',
      name: 'Mindfulness Guide',
      avatar: 'https://randomuser.me/api/portraits/women/5.jpg',
      isVerified: true,
    },
    category: 'Wellness',
    readTime: '4 min read',
    likes: 2183,
    comments: 167,
    shares: 762,
    isLiked: false,
    isSaved: false,
    tags: ['mindfulness', 'mental health', 'wellness'],
    timestamp: '3 days ago',
    wordCount: 279,
    type: 'article'
  },
  // Hot News Items
  {
    id: 'news1',
    title: 'PM Announces New Climate Initiative',
    previewText: 'The Prime Minister has unveiled a groundbreaking climate action plan aimed at reducing carbon emissions by 50% before 2030 with significant investment in renewable energy.',
    fullContent: 'The Prime Minister has unveiled an ambitious climate action plan that aims to transform the nation\'s approach to environmental policy. Speaking at the Global Climate Summit, the PM announced a series of measures that will accelerate the country\'s transition to a low-carbon economy.\n\nThe initiative includes:\n• A legally binding target to reduce carbon emissions by 50% before 2030\n• $30 billion investment package for renewable energy infrastructure\n• New regulations requiring all new buildings to be zero-carbon by 2025\n• Tax incentives for businesses adopting green technologies\n• Creation of a Climate Innovation Fund to support breakthrough technologies\n\nEnvironmental groups have cautiously welcomed the announcement, though some have questioned whether the targets are ambitious enough given the accelerating pace of climate change. Industry leaders have expressed concerns about implementation timelines, with energy sector representatives calling for more clarity on transition support.\n\nThe plan represents the most comprehensive climate policy overhaul in the country\'s history and positions the nation among the global leaders in climate action. Implementation details are expected to be published in a White Paper next month.',
    image: 'https://images.unsplash.com/photo-1620321023374-d1a68fbc720d',
    author: {
      id: 'news_author1',
      name: 'Environment Today',
      avatar: 'https://randomuser.me/api/portraits/women/22.jpg',
      isVerified: true,
    },
    category: 'Politics',
    readTime: '2 min read',
    likes: 3241,
    comments: 872,
    shares: 1465,
    isLiked: false,
    isSaved: false,
    tags: ['climate', 'politics', 'environment'],
    timestamp: '5 hours ago',
    wordCount: 193,
    type: 'news',
    source: 'Global News Network',
    bulletPoints: [
      '50% emission reduction target by 2030',
      '$30B investment in renewable infrastructure',
      'New zero-carbon building regulations'
    ],
    relatedItems: []
  },
  {
    id: 'news2',
    title: 'Tech Giant Releases Revolutionary AI Tool',
    previewText: 'A major technology company has unveiled a groundbreaking artificial intelligence system capable of generating realistic videos from text prompts, raising both excitement and ethical concerns.',
    fullContent: 'One of the world\'s leading technology companies has unveiled what experts are calling a paradigm-shifting advancement in artificial intelligence technology. The new AI system, named "VideoGenAI," can create photorealistic video content from simple text descriptions, representing a quantum leap in generative AI capabilities.\n\nThe system works by combining large language models with advanced neural rendering techniques, allowing it to understand complex prompts and generate corresponding visual narratives. In demonstrations, the AI created remarkably convincing 30-second clips from prompts like "a astronaut riding a horse through a medieval village" with accurate physics, lighting, and contextual awareness.\n\nKey implications include:\n• Revolutionary changes for content creation industries including film, advertising, and social media\n• Potential to democratize video production by removing technical barriers\n• Serious concerns about deepfakes and misinformation spread\n• Questions about copyright and ownership of AI-generated content\n\nThe company has announced a phased release strategy, beginning with partnerships with professional creative studios before a wider rollout expected next year. They\'ve also implemented digital watermarking and usage restrictions to prevent misuse, though critics question whether these safeguards are sufficient.\n\nRegulatory bodies worldwide are already examining the technology, with the EU\'s AI oversight committee announcing plans to review the system under their forthcoming AI Act framework.',
    image: 'https://images.unsplash.com/photo-1677442135136-760458c1cd7a',
    author: {
      id: 'news_author2',
      name: 'Tech Insider',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
      isVerified: true,
    },
    category: 'Technology',
    readTime: '2 min read',
    likes: 5723,
    comments: 1432,
    shares: 3241,
    isLiked: false,
    isSaved: false,
    tags: ['AI', 'technology', 'innovation'],
    timestamp: '12 hours ago',
    wordCount: 226,
    type: 'news',
    source: 'TechRadar',
    bulletPoints: [
      'Creates realistic videos from text prompts',
      'Raises concerns about deepfakes',
      'Phased release with safety measures'
    ],
    relatedItems: []
  },
  {
    id: 'news3',
    title: 'Sports Update: Championship Finals Results',
    previewText: 'In a stunning upset, the underdogs claimed victory in the championship finals with a last-minute play that will go down in sports history.',
    fullContent: 'In what sports commentators are already calling one of the greatest upsets in championship history, the underdog team has claimed victory with a spectacular last-minute play that left spectators and viewers worldwide in disbelief.\n\nEntering the finals as 15-point underdogs, the team showed remarkable resilience throughout the match, keeping the score close despite being outmatched on paper. The defining moment came with just 12 seconds remaining on the clock, when their star player executed a perfectly timed move that secured the winning points.\n\nKey highlights:\n• First championship win in the team\'s 25-year history\n• Record-breaking performance by MVP scorer with 42 points\n• Defensive masterclass limited opponents\' star player to season-low numbers\n• Largest betting odds overcome in a finals since 1996\n\nThe victory celebrations extended well beyond the stadium, with thousands of fans flooding downtown streets in the team\'s home city. The championship parade is scheduled for Thursday, with city officials expecting record attendance.\n\nThis win is especially meaningful for the team\'s veteran captain, who announced this would be his final season after 15 years in the league. "We weren\'t supposed to be here, but we never stopped believing," he told reporters in the emotional post-game interview.',
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211',
    author: {
      id: 'news_author3',
      name: 'Sports Central',
      avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
      isVerified: true,
    },
    category: 'Sports',
    readTime: '2 min read',
    likes: 8937,
    comments: 2451,
    shares: 1732,
    isLiked: false,
    isSaved: false,
    tags: ['sports', 'championship', 'upset'],
    timestamp: '1 day ago',
    wordCount: 214,
    type: 'news',
    source: 'Sports Network',
    bulletPoints: [
      'Historic upset victory for underdog team',
      'MVP scored record-breaking 42 points',
      'First championship in team\'s 25-year history'
    ],
    relatedItems: []
  },
  {
    id: 'news4',
    title: 'Financial Markets React To New Regulations',
    previewText: 'Global markets experienced significant volatility following the announcement of sweeping new financial regulations targeting the banking and investment sectors.',
    fullContent: 'Financial markets worldwide experienced substantial turbulence today as regulators unveiled a comprehensive package of new rules targeting banking practices, investment strategies, and market transparency. The regulations, which represent the most significant overhaul since the 2008 financial crisis, triggered immediate reactions across all major indices.\n\nThe new regulatory framework focuses on several key areas:\n• Increased capital requirements for systemically important financial institutions\n• Stricter oversight of algorithmic trading strategies and high-frequency trading\n• New transparency rules for private equity and hedge funds\n• Enhanced consumer protections for retail investors\n• Comprehensive climate risk disclosure requirements\n\nMarket response was mixed but predominantly negative in the short term:\n• Banking sector stocks fell an average of 3.2%\n• Technology stocks showed surprising resilience, with the tech index closing up 0.8%\n• Bond yields rose significantly as investors reassessed risk\n• Gold and other safe-haven assets saw increased demand\n\nEconomic analysts are divided on the long-term implications. Proponents argue the measures will create a more stable financial system and prevent future crises, while critics warn of reduced liquidity and potential negative impacts on economic growth.\n\n"These regulations strike a necessary balance between market freedom and responsible oversight," said the Treasury Secretary in a press statement. "Our goal is ensuring markets work for everyone, not just a privileged few."',
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3',
    author: {
      id: 'news_author4',
      name: 'Financial Times',
      avatar: 'https://randomuser.me/api/portraits/women/35.jpg',
      isVerified: true,
    },
    category: 'Finance',
    readTime: '2 min read',
    likes: 2156,
    comments: 743,
    shares: 1021,
    isLiked: false,
    isSaved: false,
    tags: ['finance', 'markets', 'regulation'],
    timestamp: '3 hours ago',
    wordCount: 228,
    type: 'news',
    source: 'Bloomberg',
    bulletPoints: [
      'Banking sector stocks fell 3.2%',
      'New capital requirements for major banks',
      'Tech stocks showed resilience, rising 0.8%'
    ],
    relatedItems: []
  },
  // Comic Flicks Items
  {
    id: 'comic1',
    title: 'Modern Dating In 6 Panels',
    previewText: 'A lighthearted look at how technology has completely transformed the dating experience - from awkward app conversations to social media stalking.',
    fullContent: 'A humorous visual exploration of modern dating rituals in the digital age.',
    image: 'https://images.unsplash.com/photo-1516822003754-cca485356ecb',
    author: {
      id: 'comic_author1',
      name: 'ComicCloud',
      avatar: 'https://randomuser.me/api/portraits/women/55.jpg',
      isVerified: true,
    },
    category: 'Comics',
    readTime: '1 min read',
    likes: 8742,
    comments: 326,
    shares: 2103,
    isLiked: false,
    isSaved: false,
    tags: ['comics', 'dating', 'humor'],
    timestamp: '4 hours ago',
    wordCount: 50,
    type: 'comic',
    comicCreator: 'Sarah Thompson',
    comicPanels: [
      {
        id: 'panel1',
        image: 'https://images.unsplash.com/photo-1516822003754-cca485356ecb',
        caption: 'Dating in 2010: Actually meeting people in real life'
      },
      {
        id: 'panel2',
        image: 'https://images.unsplash.com/photo-1585999058967-8a8832da1983',
        caption: 'Dating in 2023: Endless swiping until your thumb hurts'
      },
      {
        id: 'panel3',
        image: 'https://images.unsplash.com/photo-1595781572981-d63151b232ed',
        caption: 'The pre-date social media investigation phase'
      },
      {
        id: 'panel4',
        image: 'https://images.unsplash.com/photo-1622108703259-177a9b3d5deb',
        caption: 'First date: Both checking phones between awkward silences'
      },
      {
        id: 'panel5',
        image: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5',
        caption: 'Trying to decode what their text message really means'
      },
      {
        id: 'panel6',
        image: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91',
        caption: 'When it actually works out despite all the digital confusion'
      }
    ]
  },
  {
    id: 'comic2',
    title: 'Work From Home Reality Check',
    previewText: 'The hilarious reality of working from home - from pajama meetings to pet interruptions and the eternal quest for the perfect background.',
    fullContent: 'A comic series depicting the everyday struggles and funny moments of remote work life.',
    image: 'https://images.unsplash.com/photo-1582579208810-789ef7dcd831',
    author: {
      id: 'comic_author2',
      name: 'Daily Doodles',
      avatar: 'https://randomuser.me/api/portraits/men/51.jpg',
      isVerified: true,
    },
    category: 'Comics',
    readTime: '1 min read',
    likes: 6541,
    comments: 285,
    shares: 1824,
    isLiked: false,
    isSaved: false,
    tags: ['comics', 'work', 'remote work', 'humor'],
    timestamp: '1 day ago',
    wordCount: 45,
    type: 'comic',
    comicCreator: 'Mike Reynolds',
    comicPanels: [
      {
        id: 'panel1',
        image: 'https://images.unsplash.com/photo-1582579208810-789ef7dcd831',
        caption: 'What my colleagues think my home office looks like'
      },
      {
        id: 'panel2',
        image: 'https://images.unsplash.com/photo-1605565348518-bef3e7d6fed8',
        caption: 'What my home office actually looks like'
      },
      {
        id: 'panel3',
        image: 'https://images.unsplash.com/photo-1509909756405-be0199881695',
        caption: 'When your pet decides it\'s attention time during a call'
      },
      {
        id: 'panel4',
        image: 'https://images.unsplash.com/photo-1584935955172-215a0b784c0c',
        caption: 'The constant battle between work and snacks'
      },
      {
        id: 'panel5',
        image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6',
        caption: 'Professional on top, pajamas on the bottom'
      }
    ]
  },
  {
    id: 'comic3',
    title: 'Pet Owner Problems Everyone Faces',
    previewText: 'A humorous look at the universal experiences every pet owner understands too well, from fur-covered furniture to the impossibility of a personal bathroom experience.',
    fullContent: 'A comic series celebrating the joys and challenges of living with our furry friends.',
    image: 'https://images.unsplash.com/photo-1534361960057-19889db9621e',
    author: {
      id: 'comic_author3',
      name: 'Pet Panels',
      avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
      isVerified: true,
    },
    category: 'Comics',
    readTime: '1 min read',
    likes: 9872,
    comments: 412,
    shares: 2654,
    isLiked: false,
    isSaved: false,
    tags: ['comics', 'pets', 'cats', 'dogs', 'humor'],
    timestamp: '2 days ago',
    wordCount: 40,
    type: 'comic',
    comicCreator: 'Lisa Chen',
    comicPanels: [
      {
        id: 'panel1',
        image: 'https://images.unsplash.com/photo-1534361960057-19889db9621e',
        caption: 'Buying a new couch vs. one week of pet ownership'
      },
      {
        id: 'panel2',
        image: 'https://images.unsplash.com/photo-1530126483408-aa533e55bdb2',
        caption: 'How I sleep vs. How my pet sleeps'
      },
      {
        id: 'panel3',
        image: 'https://images.unsplash.com/photo-1585064695181-aa79660ff2c3',
        caption: 'The myth of personal space with pets'
      },
      {
        id: 'panel4',
        image: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13',
        caption: 'What privacy looks like when you own a pet'
      },
      {
        id: 'panel5',
        image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb',
        caption: 'When you\'re trying to work from home'
      },
      {
        id: 'panel6',
        image: 'https://images.unsplash.com/photo-1560807707-8cc77767d783',
        caption: 'Still worth it for these moments'
      }
    ]
  },
  {
    id: 'comic4',
    title: 'Tech Evolution Through The Decades',
    previewText: 'A visual journey through our relationship with technology from the 1980s to today - how devices have shrunk while taking up more of our lives.',
    fullContent: 'A comic exploration of how technology has evolved and changed our daily habits over the decades.',
    image: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d',
    author: {
      id: 'comic_author4',
      name: 'Tech Toons',
      avatar: 'https://randomuser.me/api/portraits/men/77.jpg',
      isVerified: true,
    },
    category: 'Comics',
    readTime: '1 min read',
    likes: 7621,
    comments: 358,
    shares: 1893,
    isLiked: false,
    isSaved: false,
    tags: ['comics', 'technology', 'nostalgia', 'evolution'],
    timestamp: '5 days ago',
    wordCount: 35,
    type: 'comic',
    comicCreator: 'Alex Morgan',
    comicPanels: [
      {
        id: 'panel1',
        image: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d',
        caption: '1980s: The family computer that weighed 20 pounds'
      },
      {
        id: 'panel2',
        image: 'https://images.unsplash.com/photo-1517430816045-df4b7de11d1d',
        caption: '1990s: The dial-up internet experience'
      },
      {
        id: 'panel3',
        image: 'https://images.unsplash.com/photo-1512429234305-12fe5b0b0f07',
        caption: '2000s: When phones stopped being just phones'
      },
      {
        id: 'panel4',
        image: 'https://images.unsplash.com/photo-1496171367470-9ed9a91ea931',
        caption: '2010s: Everything gets smaller but somehow we stare more'
      },
      {
        id: 'panel5',
        image: 'https://images.unsplash.com/photo-1550439062-609e1531270e',
        caption: '2023: We now live inside the internet'
      }
    ]
  },
  // Story Snacks Items
  {
    id: 'story1',
    title: 'The Elevator: A 5-Swipe Horror Story',
    previewText: 'When the elevator stopped between floors, I thought it was just a mechanical issue. I was wrong.',
    fullContent: 'A brief horror story about an elevator ride that takes an unexpected turn.',
    image: 'https://images.unsplash.com/photo-1584813470613-5b1c1cad3d69',
    author: {
      id: 'story_author1',
      name: 'Midnight Tales',
      avatar: 'https://randomuser.me/api/portraits/men/42.jpg',
      isVerified: true
    },
    category: 'Story Snacks',
    readTime: '2 min read',
    likes: 4782,
    comments: 523,
    shares: 1205,
    isLiked: false,
    isSaved: false,
    tags: ['horror', 'suspense', 'short story'],
    timestamp: '6 hours ago',
    wordCount: 650,
    type: 'story',
    genre: 'Horror',
    totalParts: 5,
    storyParts: [
      {
        id: 'story1_part1',
        title: 'Going Up',
        content: 'I stepped into the elevator on the 20th floor, relieved to finally be heading home after a 14-hour shift. The hospital was quiet at 3 AM, and I was the only one in the elevator. I pressed the button for the parking garage and leaned against the wall, finally letting the exhaustion wash over me as the doors closed with a soft ding.',
        image: 'https://images.unsplash.com/photo-1584813470613-5b1c1cad3d69'
      },
      {
        id: 'story1_part2',
        title: 'The Stop',
        content: "Between the 12th and 11th floors, the elevator jerked to a halt. The lights flickered but stayed on. \"Great,\" I muttered, reaching for the emergency call button. As my finger touched it, the elevator made a sound I'd never heard before. Not a mechanical clank or electrical buzz, but something that sounded almost like... a whisper. The call button didn't light up when I pressed it. I tried the others. None responded.",
        image: 'https://images.unsplash.com/photo-1564174864204-47ffa13b5452'
      },
      {
        id: 'story1_part3',
        title: 'The Reflection',
        content: "That's when I noticed my reflection in the mirrored wall was slightly delayed. I raised my hand, and my reflection followed a split second too late. I blinked. My reflection didn't. Instead, it smiled – a stretched, unnatural expression I could never make. I fumbled for my phone, but there was no signal. The temperature in the elevator started to drop, my breath forming small clouds in front of me.",
        image: 'https://images.unsplash.com/photo-1518709766754-a862c41b3f9e'
      },
      {
        id: 'story1_part4',
        title: 'The Message',
        content: "Words began to appear on the mirrored surface, as if traced by an invisible finger: \"I've been waiting for someone.\" I backed into the corner, heart pounding. \"Who are you?\" I whispered. My reflection's mouth moved out of sync with mine: \"Someone who died here. In this elevator shaft. They never found me.\" The elevator creaked, and I felt a slight sensation of movement, not down toward the garage, but somehow... sideways.",
        image: 'https://images.unsplash.com/photo-1517697471339-4aa32003c11a'
      },
      {
        id: 'story1_part5',
        title: 'The Choice',
        content: "The numbers on the display panel began changing, showing impossible floors: -87, 310, ⅟₂, ∞. My reflection was now completely different from me, clothes torn, skin pale. \"You can go down to the garage,\" it said, \"or you can see where I went.\" The elevator dinged, and the doors opened to reveal not a hospital floor, but a long, dark corridor that couldn't possibly exist in the building. Behind me, the elevator panel showed two illuminated buttons: \"GARAGE\" and one I'd never seen before, simply labeled \"STAY\". What terrified me most was that I felt strangely tempted to step out into that impossible hallway...",
        image: 'https://images.unsplash.com/photo-1551276929-3f75211e0986'
      }
    ]
  },
  
  {
    id: 'story2',
    title: 'Meet-Cute: Romance In 7 Panels',
    previewText: "Sometimes love finds you when you're busy looking at your phone and about to walk into traffic.",
    fullContent: 'A charming micro-story about modern romance and chance encounters.',
    image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7',
    author: {
      id: 'story_author2',
      name: 'Heart Strings',
      avatar: 'https://randomuser.me/api/portraits/women/23.jpg',
      isVerified: true
    },
    category: 'Story Snacks',
    readTime: '3 min read',
    likes: 8471,
    comments: 687,
    shares: 2315,
    isLiked: false,
    isSaved: false,
    tags: ['romance', 'feel-good', 'short story'],
    timestamp: '1 day ago',
    wordCount: 800,
    type: 'story',
    genre: 'Romance',
    totalParts: 7,
    storyParts: [
      {
        id: 'story2_part1',
        title: 'Distracted',
        content: 'Jamie was three text messages deep into an argument with her roommate about whose turn it was to buy toilet paper when she stepped off the curb without looking. The crosswalk signal was definitely red. The taxi was definitely coming fast. And she was definitely about to become roadkill while defending her position on household supplies.',
        image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7'
      },
      {
        id: 'story2_part2',
        title: 'The Pull',
        content: "A strong hand gripped her arm and yanked her back just as the taxi blared its horn and sped through the intersection. Jamie stumbled backward, colliding with a solid chest. Her phone clattered to the sidewalk. \"Whoa there,\" said a voice above her head. \"I think the toilet paper can wait until you're safely across the street.\"",
        image: 'https://images.unsplash.com/photo-1455541029258-597a6d6a3fce'
      },
      {
        id: 'story2_part3',
        title: 'The Savior',
        content: "Jamie turned to face her rescuer, a comeback ready about privacy and reading other people's texts. But the words died in her throat. He was tall with kind eyes that crinkled at the corners when he smiled, which he was doing now. \"You read my texts,\" she said instead, which wasn't at all what she meant to say. He bent down to retrieve her phone, which miraculously wasn't cracked. \"Just the preview on your screen. Sorry. I'm Alex, by the way, not usually in the habit of text-snooping or grabbing strangers.\"",
        image: 'https://images.unsplash.com/photo-1519046875068-94bffd8bd8c9'
      },
      {
        id: 'story2_part4',
        title: 'The Coffee',
        content: "\"I'm Jamie, not usually in the habit of almost dying while texting,\" she replied, taking her phone back. Their fingers brushed, and she felt a small jolt that had nothing to do with static electricity. The crosswalk signal changed to green. \"You know,\" Alex said, \"there's a coffee shop right across this street that has excellent toilet paper in their bathrooms. Very soft. I could show you, as research for your roommate debate.\"",
        image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348'
      },
      {
        id: 'story2_part5',
        title: 'The Conversation',
        content: "One coffee turned into two. Jamie learned that Alex was a pediatric nurse who'd just finished a night shift. She told him about her graphic design job and her roommate who was actually her best friend since childhood. They discovered they'd grown up just twenty minutes apart but never met. \"So if I hadn't been looking down at my phone...\" Jamie wondered. \"And if I hadn't been running late and taken that particular route home...\" Alex added. \"Chaos theory in action,\" she smiled.",
        image: 'https://images.unsplash.com/photo-1450500418572-9a52bf1a13c6'
      },
      {
        id: 'story2_part6',
        title: 'The Goodbye',
        content: 'When they finally left the coffee shop, the sun was fully up. Jamie had completely forgotten about the toilet paper debate. Outside, they exchanged numbers—properly this time, not through a near-death experience. "I should go before my roommate sends a search party," Jamie said reluctantly. "Text me when you get home safely," Alex replied. "And look both ways before crossing." Their eyes held for a moment longer than necessary. Jamie felt something shift in her world, like puzzle pieces clicking into place.',
        image: 'https://images.unsplash.com/photo-1506869640319-fe1a24fd76dc'
      },
      {
        id: 'story2_part7',
        title: '18 Months Later',
        content: "Jamie adjusted the toilet paper in their new apartment's bathroom. Alex came up behind her, wrapping his arms around her waist. \"Still your turn to buy it next time,\" he whispered in her ear. Jamie smiled and leaned back into him. On their refrigerator was a magnet from the coffee shop where they'd had their first date, and next to it, a photo of them at the exact crosswalk where they'd met, now framed. Sometimes the universe has to almost throw you into traffic to put you on the right path.",
        image: 'https://images.unsplash.com/photo-1529502669403-c073b74fcefb'
      }
    ]
  },
  
  {
    id: 'story3',
    title: 'Time Traveler\'s Mistake: Sci-Fi Mini-Tale',
    previewText: 'Rule #1 of time travel: Don\'t change anything. Rule #2: If you accidentally change something, don\'t try to fix it yourself.',
    fullContent: 'A fast-paced science fiction micro-story about temporal interference and unintended consequences.',
    image: 'https://images.unsplash.com/photo-1501139083538-0139583c060f',
    author: {
      id: 'story_author3',
      name: 'Future Fiction',
      avatar: 'https://randomuser.me/api/portraits/men/36.jpg',
      isVerified: true
    },
    category: 'Story Snacks',
    readTime: '3 min read',
    likes: 5923,
    comments: 432,
    shares: 1824,
    isLiked: false,
    isSaved: false,
    tags: ['sci-fi', 'time travel', 'short story'],
    timestamp: '3 days ago',
    wordCount: 780,
    type: 'story',
    genre: 'Sci-Fi',
    totalParts: 6,
    storyParts: [
      {
        id: 'story3_part1',
        title: 'The Assignment',
        content: "\"Just observe. Don't interact.\" Those were my instructions for my first solo temporal observation mission to 1982. Observe how a small semiconductor company made a decision that would eventually lead to the quantum computing revolution. Take notes. Return. Simple.",
        image: 'https://images.unsplash.com/photo-1501139083538-0139583c060f'
      },
      {
        id: 'story3_part2',
        title: 'The Trip',
        content: "Time travel feels like being turned inside out while falling asleep. One moment I was in the sterile launch chamber of the Temporal Academy, and the next I was standing behind the office park where the company's founders were having their fateful lunch meeting. I checked my chrono-stabilizer: May 17, 1982, 12:42 PM. Perfect. All I had to do was use my enhanced hearing implant to eavesdrop from a distance.",
        image: 'https://images.unsplash.com/photo-1463171379579-3fdfb86d6285'
      },
      {
        id: 'story3_part3',
        title: 'The Mistake',
        content: "But as I approached, I stumbled over an uneven sidewalk. My temporal field generator—disguised as a 1980s calculator—flew from my jacket pocket and slid across the pavement, stopping right at the feet of Thomas Chen, the company's technical genius. \"Hey, what's this?\" he asked, picking it up. Before I could stop him, he had opened the casing. I watched in horror as his eyes widened, taking in technology that wouldn't be invented for another 60 years.",
        image: 'https://images.unsplash.com/photo-1539627831859-a911cf04d3cd'
      },
      {
        id: 'story3_part4',
        title: 'The Panic',
        content: "I broke another rule by using my neural transmitter to send an emergency message to the Academy. \"Temporal contamination. Request immediate extraction.\" The response was immediate: \"Denied. Fix the timeline deviation before returning.\" Chen was still examining my device with growing excitement. \"This circuit design... it's incredible. How did you miniaturize the...\" I had to act fast. Every second he spent with that technology was changing the future.",
        image: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd'
      },
      {
        id: 'story3_part5',
        title: 'The Solution',
        content: "I fell back on my emergency training. I activated the memory disruption field on my wristband and approached him. \"Excuse me, that's my prototype. Company secret.\" I extracted the device from his hands, watching his expression change from fascination to confusion as the field took effect. \"I'm sorry, what were we talking about?\" he asked. \"You were just telling your colleagues about your idea for parallel processing chips,\" I said, nudging the timeline back on course. He nodded vaguely and walked back to his lunch meeting.",
        image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e'
      },
      {
        id: 'story3_part6',
        title: 'The Return',
        content: "I activated my emergency return protocol, that sickening inside-out feeling washing over me again. But when the disorientation cleared, I wasn't in the Temporal Academy. I was standing in what appeared to be a museum. Behind glass was my \"calculator,\" labeled: \"The Chen Device: The mysterious prototype that inspired quantum computing.\" A tour guide was saying, \"No one knows who the stranger was who showed Chen this technology in 1982...\" I checked my history pad with trembling fingers. In this timeline, I was now credited as an anonymous time traveler who intentionally accelerated technological development by a decade. And the Temporal Academy? It had never been founded, because in this timeline, someone else had discovered time travel first—using principles derived from the device I had dropped.",
        image: 'https://images.unsplash.com/photo-1484589065579-248aad0d8b13'
      }
    ]
  },
  
  {
    id: 'story4',
    title: 'Last Text Message: Suspense In Brief',
    previewText: "When Angela received a text from her sister's phone, she was confused. Her sister had been dead for three days.",
    fullContent: 'A tense micro-thriller exploring grief, technology, and the unexplained.',
    image: 'https://images.unsplash.com/photo-1586105251261-72a756497a11',
    author: {
      id: 'story_author4',
      name: 'Tension Tales',
      avatar: 'https://randomuser.me/api/portraits/women/62.jpg',
      isVerified: true
    },
    category: 'Story Snacks',
    readTime: '2 min read',
    likes: 6234,
    comments: 723,
    shares: 1942,
    isLiked: false,
    isSaved: false,
    tags: ['suspense', 'thriller', 'psychological'],
    timestamp: '5 days ago',
    wordCount: 630,
    type: 'story',
    genre: 'Suspense',
    totalParts: 5,
    storyParts: [
      {
        id: 'story4_part1',
        title: 'The Notification',
        content: "The text came at 3:42 AM, precisely when all unexpected messages feel like harbingers of disaster. Angela's phone lit up the darkened bedroom: \"New Message from Kate.\" Angela stared at the notification, fully awake now and ice-cold. Her sister Kate had died in a car accident three days ago. Her phone had been destroyed in the crash.",
        image: 'https://images.unsplash.com/photo-1586105251261-72a756497a11'
      },
      {
        id: 'story4_part2',
        title: 'The Message',
        content: "For two minutes, Angela didn't open the message. When she finally did, it read: \"The code to my storage unit is 5241. Please empty it by Friday. Some things aren't what they seem. Love you.\" Angela's hands trembled. The message sounded exactly like Kate – practical, cryptic, and ending with her characteristic understated affection. But it couldn't be Kate. Angela had identified her body. Had attended the viewing just hours ago.",
        image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643'
      },
      {
        id: 'story4_part3',
        title: 'The Response',
        content: "Angela typed: \"Who is this? This isn't funny.\" The reply came instantly: \"It's complicated to explain. Just go to the storage unit. Sunrise Self Storage on Mayfield. Unit 33C.\" Angela called the number. It went straight to voicemail – Kate's voice saying she'd call back when she could. Angela tried to rationalize. Someone must have Kate's SIM card. But how would they know about a storage unit Angela herself hadn't known existed?",
        image: 'https://images.unsplash.com/photo-1533220509589-32f8eb5a035f'
      },
      {
        id: 'story4_part4',
        title: 'The Storage Unit',
        content: "Dawn found Angela standing before Unit 33C, key pad glowing in the dim light. Her finger hovered over the buttons. If the code worked, what did that mean? If it didn't... She typed 5-2-4-1. The lock clicked open. Inside was a single cardboard file box labeled \"INSURANCE\" and a burner phone taped to the top. As she reached for it, the phone rang, displaying Kate's actual number. Angela answered. \"Kate?\" The voice was her sister's, but distant, staticky. \"Angela, listen carefully. I don't have much time. The accident wasn't an accident.\"",
        image: 'https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827'
      },
      {
        id: 'story4_part5',
        title: 'The Truth',
        content: "In the box were documents – photos of Kate with a man Angela recognized as her sister's boss, financial records, and a USB drive. Kate's voice continued: \"The body you identified... we have the same birthmark, same general appearance. My boss recruited her...\" The connection crackled. \"Witness protection... had to disappear...\" More static. \"Trust only Detective Rivera...\" And then silence. As Angela stood frozen, her own phone pinged with a text from an unknown number: \"Ms. Coleman, this is Detective Rivera. I've been trying to reach you. Please don't tell anyone where you are right now. Stay put. I'm five minutes away.\" Through the storage facility's window, Angela saw a black SUV pull into the parking lot. The driver wasn't in uniform.",
        image: 'https://images.unsplash.com/photo-1557180295-76eee20ae8aa'
      }
    ]
  },
  
  // Confession Alley Items
  {
    id: 'confession1',
    title: 'Secret Office Gifter',
    previewText: 'My coworker doesn\'t know I\'m their secret gifter who\'s been leaving small presents on their desk for the past 3 months.',
    fullContent: 'I\'ve been anonymously leaving small gifts for my coworker who seemed down after their breakup. Started with coffee, then snacks, now it\'s become a whole thing with the office speculating. I feel awkward admitting it was me now that it\'s gone on so long. The gifts actually don\'t cost much, but seeing them smile makes my day better too.',
    image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f',
    author: {
      id: 'anonymous1',
      name: 'Anonymous #4728',
      avatar: 'https://images.unsplash.com/photo-1511367461989-f85a21fda167',
      isVerified: false
    },
    category: 'Confession Alley',
    readTime: '1 min read',
    likes: 3267,
    comments: 189,
    shares: 421,
    isLiked: false,
    isSaved: false,
    tags: ['work', 'confession', 'secrets'],
    timestamp: '8 hours ago',
    wordCount: 85,
    type: 'confession',
    isAnonymous: true,
    isVerifiedSubmission: true,
    reactionCounts: {
      shocked: 127,
      laughing: 348,
      support: 1543,
      confused: 42,
      curious: 892
    }
  },
  
  {
    id: 'confession2',
    title: 'Office Skills Deception',
    previewText: 'I pretended to not know how to do basic Excel functions at work so they\'d stop asking me to take on extra spreadsheet tasks.',
    fullContent: 'I have an advanced Excel certification and used to work as a data analyst, but at my new job I acted confused when asked to create pivot tables or vlookups. Now they never ask me to help with the monthly reports and I have so much less stress while everyone thinks I\'m "just not a numbers person." I feel slightly guilty, but I was hired for creative work, not spreadsheets.',
    image: 'https://images.unsplash.com/photo-1542626991-cbc4e32524cc',
    author: {
      id: 'anonymous2',
      name: 'Anonymous #8015',
      avatar: 'https://images.unsplash.com/photo-1511367461989-f85a21fda167',
      isVerified: false
    },
    category: 'Confession Alley',
    readTime: '1 min read',
    likes: 5891,
    comments: 342,
    shares: 1243,
    isLiked: false,
    isSaved: false,
    tags: ['work', 'confession', 'office life'],
    timestamp: '2 days ago',
    wordCount: 78,
    type: 'confession',
    isAnonymous: true,
    isVerifiedSubmission: true,
    reactionCounts: {
      shocked: 251,
      laughing: 2763,
      support: 1887,
      confused: 142,
      curious: 431
    }
  },
  
  {
    id: 'confession3',
    title: 'Text Ex Dilemma',
    previewText: 'My ex texted "I miss you" last night after 6 months of no contact. Should I respond or ignore it completely?',
    fullContent: 'My relationship ended messily when I found out they were emotionally cheating. After 6 months of healing and no contact, I got a text at 1 AM saying "I miss you" and "I\'ve changed." I\'m in a better place now but part of me is curious if they really have changed. The other part knows this is probably a bad idea. What would you do?',
    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3',
    author: {
      id: 'anonymous3',
      name: 'Anonymous #3372',
      avatar: 'https://images.unsplash.com/photo-1511367461989-f85a21fda167',
      isVerified: false
    },
    category: 'Confession Alley',
    readTime: '1 min read',
    likes: 4327,
    comments: 728,
    shares: 532,
    isLiked: false,
    isSaved: false,
    tags: ['relationships', 'advice', 'ex'],
    timestamp: '1 day ago',
    wordCount: 92,
    type: 'confession',
    isAnonymous: true,
    isVerifiedSubmission: true,
    reactionCounts: {
      shocked: 156,
      laughing: 247,
      support: 2143,
      confused: 178,
      curious: 864
    },
    confessionOptions: {
      option1: 'Text them back',
      option2: 'Ignore and block',
      votesOption1: 2347,
      votesOption2: 7892,
      option1Image: 'https://images.unsplash.com/photo-1565994001341-ad3014de3e00',
      option2Image: 'https://images.unsplash.com/photo-1612531810375-4.7ba259104b5'
    }
  },
  
  {
    id: 'confession4',
    title: 'Accidental Salary Discovery',
    previewText: 'I accidentally saw my boss\'s salary and now I can\'t unsee it or stop thinking about how underpaid I am.',
    fullContent: 'Was helping my boss with a tech issue on her laptop when a compensation email opened. Her salary is literally 11x mine even though I do most of the client work. I\'ve been a top performer for 3 years but only got a 3% raise last review. Now I feel completely unmotivated and am actively job hunting. Should I use this as leverage or just find somewhere that values me more?',
    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3',
    author: {
      id: 'anonymous4',
      name: 'Anonymous #9157',
      avatar: 'https://images.unsplash.com/photo-1511367461989-f85a21fda167',
      isVerified: false
    },
    category: 'Confession Alley',
    readTime: '1 min read',
    likes: 8743,
    comments: 954,
    shares: 1823,
    isLiked: false,
    isSaved: false,
    tags: ['work', 'salary', 'career advice'],
    timestamp: '5 hours ago',
    wordCount: 89,
    type: 'confession',
    isAnonymous: true,
    isVerifiedSubmission: true,
    reactionCounts: {
      shocked: 3241,
      laughing: 1247,
      support: 3743,
      confused: 178,
      curious: 864
    },
    confessionOptions: {
      option1: 'Use as negotiation leverage',
      option2: 'Find a new job silently',
      votesOption1: 3198,
      votesOption2: 6754,
      option1Image: 'https://images.unsplash.com/photo-1554224155-8d04cb21ed6c',
      option2Image: 'https://images.unsplash.com/photo-1611095973763-414019e72400'
    }
  },
  // Add Product Review Cards data
  {
    id: 'review1',
    title: 'Wireless Noise-Cancelling Headphones',
    previewText: 'Premium sound quality with excellent noise cancellation, comfortable for extended wear, and impressive battery life. Perfect for commuters and work-from-home professionals.',
    fullContent: 'These wireless noise-cancelling headphones deliver exceptional audio performance with rich, detailed sound and powerful bass response. The active noise cancellation technology effectively blocks out ambient noise, making them ideal for busy offices, commuting, or air travel.\n\nThe ear cups are well-padded with premium materials that remain comfortable even after hours of use. The adjustable headband provides a secure fit without uncomfortable pressure. Battery life exceeds most competitors at nearly 30 hours of continuous playback with noise cancellation enabled.\n\nConnectivity is reliable with Bluetooth 5.0, and I experienced minimal latency when watching videos. The companion app offers extensive EQ customization options and firmware updates. Voice calls are clear, with the multiple built-in microphones doing an excellent job of isolating your voice from background noise.\n\nBuild quality is excellent with premium materials throughout, though they don\'t fold completely flat which makes them slightly less portable than some alternatives. The included carrying case is sturdy and provides good protection.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
    author: {
      id: 'reviewer1',
      name: 'Tech Reviewer',
      avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
      isVerified: true,
    },
    category: 'Product Reviews',
    readTime: '3 min read',
    likes: 3452,
    comments: 187,
    shares: 942,
    isLiked: false,
    isSaved: false,
    tags: ['tech', 'audio', 'headphones'],
    timestamp: '3 days ago',
    wordCount: 185,
    type: 'review',
    productDetails: {
      price: '$249.99',
      brand: 'SoundMaster',
      stars: 4.5,
      reviewCount: 1245,
      pros: [
        'Exceptional sound quality',
        'Industry-leading noise cancellation',
        'Comfortable for extended wear',
        '30+ hour battery life',
        'Premium build quality'
      ],
      cons: [
        'Higher price point than competitors',
        'Doesn\'t fold flat for travel',
        'Limited color options',
        'Ear cups get warm during extended use'
      ],
      isAffiliate: true,
      affiliateLink: 'https://example.com/affiliate/headphones',
      purchaseLink: 'https://example.com/buy/headphones'
    }
  },
  
  {
    id: 'review2',
    title: 'Ultra-Slim Fitness Tracker',
    previewText: 'Accurate fitness tracking in a minimalist design with excellent battery life. Perfect balance of features and simplicity without breaking the bank.',
    fullContent: 'This fitness tracker strikes an impressive balance between functionality and simplicity. Unlike bulkier smartwatches, it maintains a slim profile while still offering comprehensive health monitoring.\n\nThe device tracks steps, distance, calories burned, heart rate, and sleep patterns with surprising accuracy for its price point. I compared its step counting and heart rate monitoring against medical-grade equipment and found it to be within 5% accuracy consistently.\n\nThe always-on display is bright enough to read outdoors, and the touch interface is responsive even with sweaty fingers during workouts. Water resistance is rated for 50 meters, making it suitable for swimming and showering.\n\nWhat truly stands out is the battery life - a full 10 days of use between charges even with heart rate monitoring enabled. The proprietary charging cable is the only downside, as you\'ll need to buy replacements from the manufacturer if you lose it.\n\nThe companion app is clean and intuitive, presenting your health data in easy-to-understand graphs with helpful insights. It syncs quickly and reliably with both Android and iOS devices.',
    image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd6b0',
    author: {
      id: 'reviewer2',
      name: 'Fitness Gadget Pro',
      avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
      isVerified: true,
    },
    category: 'Product Reviews',
    readTime: '4 min read',
    likes: 2187,
    comments: 154,
    shares: 735,
    isLiked: false,
    isSaved: false,
    tags: ['fitness', 'wearables', 'tech'],
    timestamp: '1 week ago',
    wordCount: 214,
    type: 'review',
    productDetails: {
      price: '$89.99',
      brand: 'FitTech',
      stars: 4.7,
      reviewCount: 2843,
      pros: [
        'Slim, lightweight design',
        'Accurate fitness tracking',
        'Exceptional 10-day battery life',
        'Water resistant to 50m',
        'Affordable price point'
      ],
      cons: [
        'Proprietary charging cable',
        'Limited notification options',
        'No built-in GPS',
        'Basic display compared to smartwatches'
      ],
      isAffiliate: true,
      affiliateLink: 'https://example.com/affiliate/fitnesstracker',
      purchaseLink: 'https://example.com/buy/fitnesstracker'
    }
  },

  {
    id: 'review3',
    title: 'Portable Espresso Maker',
    previewText: 'Barista-quality espresso anywhere you go, with no electricity or batteries required. Compact design perfect for travelers, campers, and office workers.',
    fullContent: "This hand-powered portable espresso maker has completely transformed my travel coffee experience. The device is impressively compact at just 6 inches tall and weighing only 12 ounces, easily fitting in a backpack, briefcase, or even a large purse.\n\nDespite its small size, it produces authentic espresso with proper crema using nothing but manual pressure. The extraction process involves filling the water chamber, adding ground coffee to the filter basket, and then pumping the piston to generate pressure. It takes about 30 seconds of pumping to produce 1.5 ounces of espresso.\n\nThe build quality is excellent, with high-grade plastic and stainless steel components that have survived multiple camping trips. All parts are easy to clean with a quick rinse, and the device comes apart for more thorough cleaning when needed.\n\nThe espresso quality rivals what you'd get from many café machines, with rich flavor and proper crema, assuming you use the right grind and good beans. It's suitable for both standard ground espresso coffee and ESE pods for convenience.\n\nThe only notable drawbacks are the small water capacity, meaning you'll need to refill for multiple shots, and the need for hot water from another source as it doesn't heat the water itself.",
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085',
    author: {
      id: 'reviewer3',
      name: 'Coffee Enthusiast',
      avatar: 'https://randomuser.me/api/portraits/men/41.jpg',
      isVerified: false,
    },
    category: 'Product Reviews',
    readTime: '3 min read',
    likes: 4762,
    comments: 214,
    shares: 1243,
    isLiked: false,
    isSaved: false,
    tags: ['coffee', 'travel', 'kitchen'],
    timestamp: '5 days ago',
    wordCount: 240,
    type: 'review',
    productDetails: {
      price: '$64.95',
      brand: 'EspressoGo',
      stars: 4.8,
      reviewCount: 3127,
      pros: [
        'Truly portable design',
        'No electricity or batteries needed',
        'Produces authentic espresso with crema',
        'Durable construction',
        'Easy to clean'
      ],
      cons: [
        'Small water capacity',
        'Requires separate hot water source',
        'Manual pumping might be tiring for some',
        'Limited to single espresso shots'
      ],
      isAffiliate: false,
      purchaseLink: 'https://example.com/buy/portableespresso'
    }
  },
  {
    id: 'hotornot1',
    title: 'Which Vacation Spot Is Hotter?',
    previewText: 'Vote on your dream travel destination between these two gorgeous locations. The results might surprise you!',
    fullContent: 'The battle of dream vacation spots! Which of these stunning locations would you rather visit? Left: Santorini, Greece with its iconic blue domed churches and white-washed buildings perched on dramatic cliffs overlooking the Aegean Sea. Right: Bali, Indonesia with its lush tropical beaches, vibrant culture, and infinity pools overlooking rice terraces.',
    image: 'https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b',
    author: {
      id: 'hotornot_author1',
      name: 'Travel Picks',
      avatar: 'https://randomuser.me/api/portraits/men/72.jpg',
      isVerified: true,
    },
    category: 'Hot or Not',
    readTime: '1 min read',
    likes: 8742,
    comments: 1253,
    shares: 3104,
    isLiked: false,
    isSaved: false,
    tags: ['travel', 'hotornot', 'vacation'],
    timestamp: '2 hours ago',
    wordCount: 85,
    type: 'hotornot',
    hotOrNotOptions: {
      option1: 'Santorini, Greece',
      option2: 'Bali, Indonesia',
      votesOption1: 15243,
      votesOption2: 18762,
      option1Image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff',
      option2Image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4',
      category: 'Travel'
    }
  },
  {
    id: 'hotornot2',
    title: 'Which Phone Design Looks Better?',
    previewText: 'Vote on your preferred smartphone design aesthetic. Do you prefer sleek minimalism or eye-catching colors?',
    fullContent: 'The eternal tech design debate continues! Which smartphone design philosophy do you prefer? Left: The sleek, minimalist phone with premium metal and glass construction in classic black - all about subtle elegance. Right: The bold, gradient color phone with unique textures and eye-catching design elements - making a statement wherever you go.',
    image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5',
    author: {
      id: 'hotornot_author2',
      name: 'Tech Style',
      avatar: 'https://randomuser.me/api/portraits/women/42.jpg',
      isVerified: true,
    },
    category: 'Hot or Not',
    readTime: '1 min read',
    likes: 6327,
    comments: 2891,
    shares: 1287,
    isLiked: false,
    isSaved: false,
    tags: ['technology', 'hotornot', 'phones'],
    timestamp: '5 hours ago',
    wordCount: 97,
    type: 'hotornot',
    hotOrNotOptions: {
      option1: 'Sleek Minimalist',
      option2: 'Bold Colors',
      votesOption1: 24318,
      votesOption2: 19472,
      option1Image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd',
      option2Image: 'https://images.unsplash.com/photo-1591815302525-756a9bcc3425',
      category: 'Tech'
    }
  },
  {
    id: 'hotornot4',
    title: 'Which Workout Style Is Better?',
    previewText: 'The fitness debate that divides gym-goers: Is HIIT or steady-state cardio better for fat loss? Vote for your preferred method!',
    fullContent: 'The fitness world continues to debate the most effective workout style for fat loss. High-Intensity Interval Training (HIIT) involves short bursts of intense exercise alternated with recovery periods, while steady-state cardio maintains a consistent moderate intensity for longer durations. Both have passionate advocates and scientific support.',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438',
    author: {
      id: 'fitness_expert1',
      name: 'FitnessPro',
      avatar: 'https://randomuser.me/api/portraits/men/62.jpg',
      isVerified: true
    },
    category: 'Fitness',
    readTime: '1 min read',
    likes: 4381,
    comments: 912,
    shares: 743,
    isLiked: false,
    isSaved: false,
    tags: ['fitness', 'workout', 'exercise', 'debate'],
    timestamp: '8 hours ago',
    wordCount: 120,
    type: 'hotornot',
    hotOrNotOptions: {
      option1: 'HIIT Training',
      option2: 'Steady-State Cardio',
      votesOption1: 6423,
      votesOption2: 5291,
      option1Image: 'https://images.unsplash.com/photo-1434682881908-b43d0467b798',
      option2Image: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c',
      category: 'Fitness'
    }
  },
  
  {
    id: 'hotornot5',
    title: 'The Great Phone Debate',
    previewText: 'Are you Team iPhone or Team Android? Cast your vote in the eternal smartphone rivalry!',
    fullContent: 'The smartphone divide continues with passionate users on both sides. iPhones offer seamless ecosystem integration and consistent performance, while Android provides customization options and hardware variety. Your preference reveals more than just tech taste.',
    image: 'https://images.unsplash.com/photo-1553701879-4aa576804f65',
    author: {
      id: 'tech_expert1',
      name: 'TechInsider',
      avatar: 'https://randomuser.me/api/portraits/women/42.jpg',
      isVerified: true
    },
    category: 'Technology',
    readTime: '1 min read',
    likes: 8764,
    comments: 2341,
    shares: 1298,
    isLiked: false,
    isSaved: false,
    tags: ['technology', 'smartphones', 'debate', 'consumer'],
    timestamp: '4 hours ago',
    wordCount: 105,
    type: 'hotornot',
    hotOrNotOptions: {
      option1: 'iPhone',
      option2: 'Android',
      votesOption1: 8932,
      votesOption2: 9845,
      option1Image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5',
      option2Image: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b',
      category: 'Technology'
    }
  },
];

// Utility functions
const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

// Format timestamp to relative time (e.g., "2 hours ago")
const formatTimestamp = (timestamp: string): string => {
  // For simplicity, just return the timestamp string
  // In a real app, you'd implement proper time formatting
  return timestamp;
};

// Content type enum
enum ContentType {
  Article,
  News,
  Comic,
  Story,
  Confession,
  Review,
  HotOrNot
}

// Create a common header component for all content types
const ContentHeader = ({ type, onBack, onSearch }: { type: string, onBack: () => void, onSearch: () => void }) => {
  const [featureEnabled, setFeatureEnabled] = useState(false);
  const [isGlowing, setIsGlowing] = useState(false);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const lastTapRef = useRef<number>(0);
  
  // Function to handle scroll events and make button glow
  useLayoutEffect(() => {
    if (featureEnabled) {
      const interval = setInterval(() => {
        // Toggle glow effect when feature is enabled and content is scrolled
        setIsGlowing(prev => !prev);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setIsGlowing(false);
    }
  }, [featureEnabled]);
  
  // Handle button tap with double-tap detection
  const handleButtonTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      // Double tap detected - navigate to Competition Battles screen
      navigation.navigate('CompetitionBattles');
    } else {
      // Single tap - toggle feature
      setFeatureEnabled(prev => !prev);
    }
    
    lastTapRef.current = now;
  };
  // Convert specific content types to proper post types
  const getPostType = (contentType: string) => {
    // Map category names to standard post types
    switch(contentType) {
      case 'Productivity':
      case 'Technology':
      case 'Finance':
      case 'Fitness':
      case 'Wellness':
        return 'Article';
      case 'Politics':
      case 'Sports':
        return 'News';
      case 'Comics':
        return 'Comic';
      case 'Story Snacks':
        return 'Story';
      case 'Confession Alley':
        return 'Confession';
      case 'Product Reviews':
        return 'Review';
      default:
        return type;
    }
  };

  return (
    <View style={styles.contentHeader}>
      <TouchableOpacity 
        style={styles.headerBackButton}
        onPress={onBack}
      >
        <MaterialIcons name="arrow-back" size={28} color="#fff" />
      </TouchableOpacity>
      
      <View style={styles.headerCenterContainer}>
        <View style={styles.contentTypeTag}>
          <Text style={styles.contentTypeText}>{getPostType(type)}</Text>
        </View>
      </View>
      
      <View style={styles.headerRightContainer}>
        <TouchableOpacity 
          style={styles.headerSearchButton}
          onPress={onSearch}
        >
          <MaterialIcons name="search" size={24} color="#fff" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.headerFeatureButton, featureEnabled && isGlowing && styles.glowingButton]}
          onPress={handleButtonTap}
        >
          <MaterialIcons name="emoji-events" size={24} color={featureEnabled ? "#FFD700" : "#fff"} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Fix ContentFooter to position at absolute bottom
const ContentFooter = ({ item, onLike, onComment, onShare, onSave }: { 
  item: BlogArticle, 
  onLike: (id: string) => void, 
  onComment: (item: BlogArticle) => void, 
  onShare: (item: BlogArticle) => void, 
  onSave: (id: string) => void 
}) => {
  return (
    <View style={styles.contentFooter}>
      <View style={styles.footerInnerContainer}>
        <TouchableOpacity 
          style={styles.footerButton}
          onPress={() => onLike(item.id)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons 
            name={item.isLiked ? "heart" : "heart-outline"} 
            size={26} 
            color={item.isLiked ? "#FF375F" : "#fff"} 
          />
          <Text style={[styles.footerButtonText, item.isLiked && styles.footerButtonTextHighlighted]}>
            {formatNumber(item.likes)}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.footerButton}
          onPress={() => onComment(item)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="comment-outline" size={26} color="#fff" />
          <Text style={styles.footerButtonText}>{formatNumber(item.comments)}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.footerButton}
          onPress={() => onShare(item)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="share-outline" size={26} color="#fff" />
          <Text style={styles.footerButtonText}>{formatNumber(item.shares)}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.footerButton}
          onPress={() => onSave(item.id)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons 
            name={item.isSaved ? "bookmark" : "bookmark-outline"} 
            size={26} 
            color={item.isSaved ? "#4CAF50" : "#fff"} 
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Convert renderStoryItem to a proper React component
const StoryItem = ({ item, _scrollX }: { item: BlogArticle; _scrollX: Animated.Value }) => {
  const [currentPart, setCurrentPart] = useState(0);
  const totalParts = item.storyParts?.length || 0;
  
  const handleBack = () => {
    console.log("Back button pressed");
  };
  
  const handleSearch = () => {
    console.log("Search button pressed");
  };
  
  const handleLike = (id: string) => {
    console.log(`Liked story ${id}`);
  };
  
  const handleComment = (item: BlogArticle) => {
    console.log(`Comment on story: ${item.title}`);
  };
  
  const handleShare = (item: BlogArticle) => {
    console.log(`Share story: ${item.title}`);
  };
  
  const handleSave = (id: string) => {
    console.log(`Saved story ${id}`);
  };
  
  const nextPart = () => {
    if (currentPart < totalParts - 1) {
      setCurrentPart(currentPart + 1);
    }
  };

  const prevPart = () => {
    if (currentPart > 0) {
      setCurrentPart(currentPart - 1);
    }
  };

  if (!item.storyParts || item.storyParts.length === 0) {
    return (
      <View style={styles.storyContainer}>
        <ContentHeader type="Story" onBack={handleBack} onSearch={handleSearch} />
        <Text style={styles.errorText}>Story content unavailable</Text>
        <ContentFooter 
          item={item} 
          onLike={handleLike}
          onComment={handleComment}
          onShare={handleShare}
          onSave={handleSave}
        />
      </View>
    );
  }

  const currentStoryPart = item.storyParts[currentPart];

  return (
    <View style={styles.storyContainer}>
      <ContentHeader type="Story" onBack={handleBack} onSearch={handleSearch} />
      
      <View style={styles.storyProgressContainer}>
        {item.storyParts.map((_, index) => (
          <View 
            key={index}
            style={[
              styles.storyProgressDot,
              { 
                backgroundColor: index === currentPart ? '#F05A28' : '#D9D9D9',
                width: index === currentPart ? 22 : 8
              }
            ]}
          />
        ))}
      </View>
      
      <Text style={styles.storyPartTitle}>{currentStoryPart.title}</Text>
      
      <ScrollView 
        style={styles.storyContentScrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 85}} // Ensure content doesn't overlap footer
      >
        <View style={styles.storyImageContainer}>
          <Image 
            source={{ uri: currentStoryPart.image }} 
            style={styles.storyImage}
            resizeMode="cover"
          />
        </View>
        
        <View style={styles.storyContentContainer}>
          <Text style={styles.storyContent}>{currentStoryPart.content}</Text>
        </View>
      </ScrollView>
      
      <View style={styles.storyNavigation}>
        <TouchableOpacity 
          style={[styles.storyNavButton, currentPart === 0 && styles.storyNavButtonDisabled]}
          onPress={prevPart}
          disabled={currentPart === 0}
        >
          <Ionicons name="chevron-back" size={24} color={currentPart === 0 ? "#999" : "#fff"} />
          <Text style={[styles.storyNavText, currentPart === 0 && styles.storyNavTextDisabled]}>Previous</Text>
        </TouchableOpacity>
        
        <Text style={styles.storyPartCounter}>{currentPart + 1}/{totalParts}</Text>
        
        <TouchableOpacity 
          style={[styles.storyNavButton, currentPart === totalParts - 1 && styles.storyNavButtonDisabled]}
          onPress={nextPart}
          disabled={currentPart === totalParts - 1}
        >
          <Text style={[styles.storyNavText, currentPart === totalParts - 1 && styles.storyNavTextDisabled]}>Next</Text>
          <Ionicons name="chevron-forward" size={24} color={currentPart === totalParts - 1 ? "#999" : "#fff"} />
        </TouchableOpacity>
      </View>
      
      <ContentFooter 
        item={item} 
        onLike={handleLike}
        onComment={handleComment}
        onShare={handleShare}
        onSave={handleSave}
      />
    </View>
  );
};

// Convert renderConfessionItem to a proper React component
const ConfessionItem = ({ item }: { item: BlogArticle }) => {
  // State to track which option the user has voted for (if any)
  const [userVote, setUserVote] = useState<1 | 2 | null>(null);
  // State to track which reaction the user has selected (if any)
  const [userReaction, setUserReaction] = useState<string | null>(null);
  
  const handleBack = () => {
    console.log("Back button pressed");
  };
  
  const handleSearch = () => {
    console.log("Search button pressed");
  };
  
  const handleLike = (id: string) => {
    console.log(`Liked confession ${id}`);
  };
  
  const handleComment = (item: BlogArticle) => {
    console.log(`Comment on confession: ${item.title}`);
  };
  
  const handleShare = (item: BlogArticle) => {
    console.log(`Share confession: ${item.title}`);
  };
  
  const handleSave = (id: string) => {
    console.log(`Saved confession ${id}`);
  };
  
  // Handle voting on confession options
  const handleVote = (optionNumber: 1 | 2) => {
    setUserVote(optionNumber);
    // In a real app, would update server data here
    console.log(`Voted for option ${optionNumber} on confession ${item.id}`);
  };
  
  // Handle user reaction selection
  const handleReaction = (reactionType: string) => {
    setUserReaction(reactionType);
    // In a real app, would update server data here
    console.log(`Reacted with ${reactionType} to confession ${item.id}`);
  };

  return (
    <View style={styles.confessionContainer}>
      <ContentHeader type="Confession" onBack={handleBack} onSearch={handleSearch} />
      
      {/* Anonymous Author Header */}
      <View style={styles.anonymousAuthorContainer}>
        <Image source={{ uri: item.author.avatar }} style={styles.anonymousAvatar} />
        <View style={styles.anonymousAuthorInfo}>
          <Text style={styles.anonymousAuthorName}>{item.author.name}</Text>
          <Text style={styles.confessionTimestamp}>{item.timestamp}</Text>
        </View>
      </View>
      
      <ScrollView style={{flex: 1}} showsVerticalScrollIndicator={false}>
        {/* Confession Card */}
        <View style={styles.confessionCardContainer}>
          <Text style={styles.confessionTitle}>{item.title}</Text>
          
          <Text style={styles.confessionContent}>{item.fullContent}</Text>
          
          {/* What Would You Do Section - Inside the card container */}
          {item.confessionOptions && (
            <View style={styles.whatWouldYouDoContainer}>
              <Text style={styles.whatWouldYouDoTitle}>What would you do?</Text>
              
              <View style={styles.confessionOptionsRow}>
                <TouchableOpacity 
                  style={[
                    styles.confessionOptionButton, 
                    userVote === 1 && styles.selectedConfessionOption
                  ]}
                  onPress={() => handleVote(1)}
                >
                  <Text style={[styles.confessionOptionText, userVote === 1 && styles.selectedOptionText]}>
                      {item.confessionOptions.option1}
                    </Text>
                    <View style={styles.voteCountContainer}>
                      <MaterialIcons 
                        name="how-to-vote" 
                        size={14} 
                        color={userVote === 1 ? "#fff" : "#888"} 
                      />
                      <Text style={[styles.voteCount, userVote === 1 && styles.selectedVoteCount]}>
                        {formatNumber(item.confessionOptions.votesOption1)}
                      </Text>
                  </View>
                </TouchableOpacity>
                
                <View style={styles.confessionOptionDivider}>
                  <Text style={styles.optionSeparatorText}>OR</Text>
                </View>
                
                <TouchableOpacity 
                  style={[
                    styles.confessionOptionButton, 
                    userVote === 2 && styles.selectedConfessionOption
                  ]}
                  onPress={() => handleVote(2)}
                >
                  <Text style={[styles.confessionOptionText, userVote === 2 && styles.selectedOptionText]}>
                      {item.confessionOptions.option2}
                    </Text>
                    <View style={styles.voteCountContainer}>
                      <MaterialIcons 
                        name="how-to-vote" 
                        size={14} 
                        color={userVote === 2 ? "#fff" : "#888"} 
                      />
                      <Text style={[styles.voteCount, userVote === 2 && styles.selectedVoteCount]}>
                        {formatNumber(item.confessionOptions.votesOption2)}
                      </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          )}
          
          {/* Emoji Reactions */}
          <View style={styles.emojiReactionContainer}>
            <TouchableOpacity 
              style={[styles.emojiButton, userReaction === 'shocked' && styles.selectedEmojiButton]}
              onPress={() => handleReaction('shocked')}
            >
              <MaterialIcons name="sentiment-very-dissatisfied" size={24} color="#FFEB3B" />
              <Text style={styles.reactionCount}>
                {item.reactionCounts?.shocked.toLocaleString() || 0}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.emojiButton, userReaction === 'laughing' && styles.selectedEmojiButton]}
              onPress={() => handleReaction('laughing')}
            >
              <MaterialIcons name="sentiment-very-satisfied" size={24} color="#FFEB3B" />
              <Text style={styles.reactionCount}>
                {item.reactionCounts?.laughing.toLocaleString() || 0}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.emojiButton, userReaction === 'support' && styles.selectedEmojiButton]}
              onPress={() => handleReaction('support')}
            >
              <MaterialIcons name="favorite" size={24} color="#F44336" />
              <Text style={styles.reactionCount}>
                {item.reactionCounts?.support.toLocaleString() || 0}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.emojiButton, userReaction === 'confused' && styles.selectedEmojiButton]}
              onPress={() => handleReaction('confused')}
            >
              <MaterialIcons name="sentiment-neutral" size={24} color="#FFEB3B" />
              <Text style={styles.reactionCount}>
                {item.reactionCounts?.confused.toLocaleString() || 0}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.emojiButton, userReaction === 'curious' && styles.selectedEmojiButton]}
              onPress={() => handleReaction('curious')}
            >
              <MaterialIcons name="psychology" size={24} color="#2196F3" />
              <Text style={styles.reactionCount}>
                {item.reactionCounts?.curious.toLocaleString() || 0}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Add bottom space to prevent footer overlap */}
        <View style={{height: 85}} />
      </ScrollView>
      
      <ContentFooter 
        item={item} 
        onLike={handleLike}
        onComment={handleComment}
        onShare={handleShare}
        onSave={handleSave}
      />
    </View>
  );
};

// Convert renderReviewItem to a proper React component
const ReviewItem = ({ item }: { item: BlogArticle }) => {
  const [expanded, setExpanded] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [userRating, setUserRating] = useState(0);
  
  // Determine review type from the category field
  const getReviewType = () => {
    if (!item.category) return 'product';
    
    const category = item.category.toLowerCase();
    if (category.includes('movie') || category.includes('film')) return 'movie';
    if (category.includes('series') || category.includes('tv') || category.includes('show')) return 'series';
    if (category.includes('game')) return 'game';
    if (category.includes('tech') || category.includes('gadget')) return 'tech';
    if (category.includes('food') || category.includes('restaurant')) return 'food';
    return 'product';
  };
  
  const reviewType = getReviewType();
  
  const handleBack = () => {
    console.log("Back button pressed");
  };
  
  const handleSearch = () => {
    console.log("Search button pressed");
  };
  
  const handleLike = (id: string) => {
    console.log(`Liked review ${id}`);
  };
  
  const handleComment = (item: BlogArticle) => {
    console.log(`Comment on review: ${item.title}`);
  };
  
  const handleShare = (item: BlogArticle) => {
    console.log(`Share review: ${item.title}`);
  };
  
  const handleSave = (id: string) => {
    console.log(`Saved review ${id}`);
  };
  
  // Toggle expanded state for detailed review
  const toggleExpanded = () => {
    setExpanded(!expanded);
  };
  
  // Render the star rating
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <MaterialIcons key={`star-${i}`} name="star" size={22} color="#FFD700" />
        );
      } else if (i === fullStars && halfStar) {
        stars.push(
          <MaterialIcons key={`star-${i}`} name="star-half" size={22} color="#FFD700" />
        );
      } else {
        stars.push(
          <MaterialIcons key={`star-${i}`} name="star-border" size={22} color="#FFD700" />
        );
      }
    }
    
    return (
      <View style={styles.starsContainer}>
        <View style={styles.starsRow}>
        {stars}
        {item.productDetails?.reviewCount && (
          <Text style={styles.reviewCount}>
            ({item.productDetails.reviewCount})
          </Text>
        )}
        </View>
      </View>
    );
  };

  // If no product details are available, show an error
  if (!item.productDetails) {
    return (
      <View style={styles.reviewContainer}>
        <ContentHeader type="Review" onBack={handleBack} onSearch={handleSearch} />
        <Text style={styles.errorText}>Product details unavailable</Text>
        <ContentFooter 
          item={item} 
          onLike={handleLike}
          onComment={handleComment}
          onShare={handleShare}
          onSave={handleSave}
        />
      </View>
    );
  }

  // Generate icons based on review type
  const renderTypeIcon = () => {
    switch (reviewType) {
      case 'movie':
        return <MaterialIcons name="movie" size={16} color="#FF5722" />;
      case 'series':
        return <MaterialIcons name="tv" size={16} color="#9C27B0" />;
      case 'game':
        return <MaterialIcons name="videogame-asset" size={16} color="#2196F3" />;
      case 'tech':
        return <MaterialIcons name="devices" size={16} color="#00BCD4" />;
      case 'food':
        return <MaterialIcons name="restaurant" size={16} color="#4CAF50" />;
      default:
        return <MaterialIcons name="shopping-bag" size={16} color="#FF9800" />;
    }
  };

  // Render different content based on review type
  const renderSpecificDetails = () => {
    switch (reviewType) {
      case 'movie':
        return (
          <View style={styles.movieDetails}>
            <View style={styles.detailRow}>
              <MaterialIcons name="schedule" size={14} color="#aaa" />
              <Text style={styles.detailText}>124 min</Text>
              <MaterialIcons name="date-range" size={14} color="#aaa" style={{marginLeft: 12}} />
              <Text style={styles.detailText}>2023</Text>
              <MaterialIcons name="theaters" size={14} color="#aaa" style={{marginLeft: 12}} />
              <Text style={styles.detailText}>Action, Drama</Text>
            </View>
            <View style={styles.directorCastRow}>
              <Text style={styles.directorLabel}>Director: <Text style={styles.directorName}>Christopher Nolan</Text></Text>
              <Text style={styles.castLabel}>Cast: <Text style={styles.castNames}>Leonardo DiCaprio, Joseph Gordon-Levitt</Text></Text>
            </View>
          </View>
        );
      case 'series':
        return (
          <View style={styles.seriesDetails}>
            <View style={styles.detailRow}>
              <MaterialIcons name="schedule" size={14} color="#aaa" />
              <Text style={styles.detailText}>3 Seasons</Text>
              <MaterialIcons name="date-range" size={14} color="#aaa" style={{marginLeft: 12}} />
              <Text style={styles.detailText}>2021-2023</Text>
              <MaterialIcons name="theaters" size={14} color="#aaa" style={{marginLeft: 12}} />
              <Text style={styles.detailText}>Drama, Thriller</Text>
            </View>
            <View style={styles.directorCastRow}>
              <Text style={styles.directorLabel}>Creator: <Text style={styles.directorName}>Noah Hawley</Text></Text>
              <Text style={styles.castLabel}>Cast: <Text style={styles.castNames}>Elisabeth Moss, Joseph Fiennes</Text></Text>
            </View>
          </View>
        );
      case 'game':
        return (
          <View style={styles.gameDetails}>
            <View style={styles.detailRow}>
              <MaterialIcons name="devices" size={14} color="#aaa" />
              <Text style={styles.detailText}>PS5, Xbox, PC</Text>
              <MaterialIcons name="date-range" size={14} color="#aaa" style={{marginLeft: 12}} />
              <Text style={styles.detailText}>2023</Text>
              <MaterialIcons name="category" size={14} color="#aaa" style={{marginLeft: 12}} />
              <Text style={styles.detailText}>RPG, Open World</Text>
            </View>
            <View style={styles.developerRow}>
              <Text style={styles.developerLabel}>Developer: <Text style={styles.developerName}>CD Projekt RED</Text></Text>
              <Text style={styles.publisherLabel}>Publisher: <Text style={styles.publisherName}>CD Projekt</Text></Text>
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  const handleRatingChange = (newRating: number) => {
    setUserRating(newRating);
    // Here you would typically save the rating to your backend
    console.log(`User rated ${item.title} with ${newRating} stars`);
  };

  return (
    <View style={styles.reviewContainer}>
      {/* Background image with overlay */}
      <Image 
        source={{ uri: item.image }}
        style={styles.backgroundImage}
        blurRadius={20}
      />
      <View style={styles.backgroundOverlay} />
      
      <ContentHeader type="Review" onBack={handleBack} onSearch={handleSearch} />
      
      <ScrollView 
        style={styles.reviewScrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 100}} // Added more padding
      >
        {/* Instagram-style Review Card */}
        <View style={styles.instagramReviewCard}>
          {/* Author/Reviewer header */}
          <View style={styles.reviewerHeader}>
            <Image 
              source={{ uri: item.author.avatar }} 
              style={styles.reviewerAvatar} 
            />
            <View style={styles.reviewerInfo}>
              <View style={styles.reviewerNameRow}>
                <Text style={styles.reviewerName}>{item.author.name}</Text>
                {item.author.isVerified && (
                  <MaterialIcons name="verified" size={14} color="#1DA1F2" style={{marginLeft: 4}} />
                )}
              </View>
              <View style={styles.reviewTypeRow}>
                {renderTypeIcon()}
                <Text style={styles.reviewTypeText}>{reviewType.charAt(0).toUpperCase() + reviewType.slice(1)} Review</Text>
                <Text style={styles.reviewTimestamp}> • {item.timestamp}</Text>
              </View>
            </View>
          </View>
          
          {/* Main image - full width */}
          <View style={styles.reviewImageContainer}>
            <Image 
              source={{ uri: item.image }} 
              style={styles.reviewImage}
              resizeMode="cover"
            />
            
            {/* Price tag overlay - if applicable */}
            {item.productDetails.price && (
              <View style={styles.priceBadge}>
                <Text style={styles.priceText}>{item.productDetails.price}</Text>
              </View>
            )}
            
            {/* Rating badge */}
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>{item.productDetails.stars}</Text>
              <MaterialIcons name="star" size={12} color="#FFD700" />
            </View>
            
            {/* Affiliate Badge if applicable */}
            {item.productDetails.isAffiliate && (
              <View style={styles.affiliateBadge}>
                <Text style={styles.affiliateText}>Affiliate</Text>
              </View>
            )}
          </View>
          
          {/* Title and brand */}
          <View style={styles.reviewTitleContainer}>
            <Text style={styles.reviewTitle}>{item.title}</Text>
            <Text style={styles.reviewBrand}>{item.productDetails.brand}</Text>
            
            <View style={styles.starsAndRateContainer}>
          {renderStars(item.productDetails.stars)}
          
              {/* Rate this button */}
          <TouchableOpacity 
                style={styles.rateButton}
                onPress={() => setShowRating(!showRating)}
          >
                <Text style={styles.rateButtonText}>
                  {showRating ? 'Hide Rating' : 'Rate This'}
            </Text>
            <MaterialIcons 
                  name={showRating ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
                  size={20} 
              color="#fff"
            />
          </TouchableOpacity>
            </View>
            
            {/* Specific details based on review type */}
            {renderSpecificDetails()}
            
            {/* Rating selector */}
            {showRating && (
              <RatingSelector 
                initialRating={userRating} 
                onRatingChange={handleRatingChange} 
              />
            )}
          </View>
          
          {/* Preview Text */}
          <View style={styles.reviewDescriptionContainer}>
            <Text style={styles.reviewDescription} numberOfLines={expanded ? undefined : 1}>
              {expanded ? item.fullContent : item.previewText}
            </Text>
            
            {/* Expandable button */}
            <TouchableOpacity onPress={toggleExpanded} style={styles.readMoreButtonInline}>
              <Text style={styles.readMoreLink}>
                {expanded ? 'Show less' : 'Read more'}
              </Text>
            </TouchableOpacity>
          </View>
          
          {/* Action Buttons */}
          <View style={styles.reviewActionButtons}>
          <TouchableOpacity 
              style={styles.checkPriceButton}
              onPress={() => item.productDetails && Linking.openURL(item.productDetails.purchaseLink)}
            >
              <Text style={styles.checkPriceButtonText}>Check Price</Text>
              <MaterialIcons name="shopping-cart" size={16} color="#fff" style={{marginLeft: 5}} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.shareButton}
              onPress={() => handleShare(item)}
            >
              <Text style={styles.shareButtonText}>Share</Text>
              <MaterialIcons name="share" size={16} color="#fff" style={{marginLeft: 5}} />
          </TouchableOpacity>
          </View>
          
          {/* Pros and Cons - shown when expanded */}
          {expanded && item.productDetails.pros && item.productDetails.cons && (
            <View style={styles.prosConsContainer}>
              <View style={styles.prosContainer}>
                <Text style={styles.prosConsTitle}>Pros</Text>
                {item.productDetails.pros.map((pro, index) => (
                  <View key={`pro-${index}`} style={styles.proItem}>
                    <MaterialIcons name="check-circle" size={16} color="#4CAF50" />
                    <Text style={styles.proText}>{pro}</Text>
                  </View>
                ))}
              </View>
              
              <View style={styles.consContainer}>
                <Text style={styles.prosConsTitle}>Cons</Text>
                {item.productDetails.cons.map((con, index) => (
                  <View key={`con-${index}`} style={styles.conItem}>
                    <MaterialIcons name="cancel" size={16} color="#F44336" />
                    <Text style={styles.conText}>{con}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
      
      {/* Instagram-style footer */}
      <View style={styles.instagramFooter}>
        <View style={styles.instagramFooterActions}>
          <TouchableOpacity 
            style={styles.instagramFooterButton}
            onPress={() => handleLike(item.id)}
          >
            <MaterialCommunityIcons 
              name={item.isLiked ? "heart" : "heart-outline"} 
              size={26} 
              color={item.isLiked ? "#FF375F" : "#fff"} 
            />
            <Text style={styles.instagramActionCount}>{formatNumber(item.likes)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.instagramFooterButton}
            onPress={() => handleComment(item)}
          >
            <MaterialCommunityIcons name="comment-outline" size={26} color="#fff" />
            <Text style={styles.instagramActionCount}>{formatNumber(item.comments)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.instagramFooterButton}
            onPress={() => handleShare(item)}
          >
            <MaterialCommunityIcons name="share-outline" size={26} color="#fff" />
          </TouchableOpacity>
          
          <View style={{flex: 1}} />
          
          <TouchableOpacity 
            style={styles.instagramFooterButton}
            onPress={() => handleSave(item.id)}
          >
            <MaterialCommunityIcons 
              name={item.isSaved ? "bookmark" : "bookmark-outline"} 
              size={26} 
              color={item.isSaved ? "#4CAF50" : "#fff"} 
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// Convert renderDefaultArticleItem to a proper React component
const DefaultArticleItem = ({ item }: { item: BlogArticle }) => {
  const [expanded, setExpanded] = useState(false);
  
  const handleBack = () => {
    console.log("Back button pressed");
  };
  
  const handleSearch = () => {
    console.log("Search button pressed");
  };
  
  const handleLike = (id: string) => {
    console.log(`Liked article ${id}`);
  };
  
  const handleComment = (item: BlogArticle) => {
    console.log(`Comment on article: ${item.title}`);
  };
  
  const handleShare = (item: BlogArticle) => {
    console.log(`Share article: ${item.title}`);
  };
  
  const handleSave = (id: string) => {
    console.log(`Saved article ${id}`);
  };

  return (
    <View style={styles.articleContainer}>
      {/* Background image with overlay */}
      <Image 
        source={{ uri: item.image }}
        style={styles.backgroundImage}
        blurRadius={20}
      />
      <View style={styles.backgroundOverlay} />
      
      <ContentHeader type={item.category} onBack={handleBack} onSearch={handleSearch} />
      
      {/* Title Section */}
      <Text style={styles.articleTitle}>{item.title}</Text>
      
      {/* Image section below title */}
      <View style={styles.instagramImageContainer}>
        <Image source={{ uri: item.image }} style={styles.instagramImage} resizeMode="cover" />
      </View>
      
      {/* Author Info */}
      <View style={styles.authorContainer}>
        <Image source={{ uri: item.author.avatar }} style={styles.authorAvatar} />
        <View style={styles.authorTextContainer}>
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Text style={styles.authorName}>{item.author.name}</Text>
            {item.author.isVerified && (
              <MaterialIcons name="verified" size={16} color="#1DA1F2" style={{marginLeft: 4}} />
            )}
          </View>
          <Text style={styles.articleTimestamp}>{item.timestamp}</Text>
        </View>
      </View>
      
      {/* Content Preview - use ScrollView to ensure content is visible */}
      <ScrollView 
        style={styles.previewContentContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 60}} // Reduced padding to prevent overlap
      >
        <Text style={styles.previewText} numberOfLines={expanded ? undefined : 4}>
          {expanded ? item.fullContent : item.previewText}
        </Text>
        
        {/* Right-aligned Read More button with background image */}
        <View style={styles.readMoreButtonContainer}>
        <TouchableOpacity 
            style={styles.readMoreButton} 
          onPress={() => setExpanded(!expanded)}
        >
            <View style={styles.readMoreOverlay} />
            <Text style={styles.readMoreText}>{expanded ? 'Show Less' : 'Read More'}</Text>
            <MaterialIcons 
              name={expanded ? "expand-less" : "expand-more"} 
              size={16} 
              color="#fff" 
              style={{marginLeft: 4, zIndex: 2}} 
            />
        </TouchableOpacity>
        </View>
      </ScrollView>
      
      {/* Footer with social actions - positioned absolute at bottom */}
      <View style={styles.stickyFooter}>
        <View style={styles.compactFooterContainer}>
          <TouchableOpacity 
            style={styles.compactFooterButton}
            onPress={() => handleLike(item.id)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons 
              name={item.isLiked ? "heart" : "heart-outline"} 
              size={22} 
              color={item.isLiked ? "#FF375F" : "#fff"} 
            />
            <Text style={[styles.compactFooterText, item.isLiked && styles.footerButtonTextHighlighted]}>
              {formatNumber(item.likes)}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.compactFooterButton}
            onPress={() => handleComment(item)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="comment-outline" size={22} color="#fff" />
            <Text style={styles.compactFooterText}>{formatNumber(item.comments)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.compactFooterButton}
            onPress={() => handleShare(item)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="share-outline" size={22} color="#fff" />
            <Text style={styles.compactFooterText}>{formatNumber(item.shares)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.compactFooterButton}
            onPress={() => handleSave(item.id)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons 
              name={item.isSaved ? "bookmark" : "bookmark-outline"} 
              size={22} 
              color={item.isSaved ? "#4CAF50" : "#fff"} 
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// Now update the usage of these functions to call the components
// Function to render story items (wrapper around the component)
const renderStoryItem = (item: BlogArticle, _scrollX: Animated.Value) => {
  return <StoryItem item={item} _scrollX={_scrollX} />;
};

// Function to render confession items (wrapper around the component)
const renderConfessionItem = (item: BlogArticle) => {
  return <ConfessionItem item={item} />;
};

// Function to render review items (wrapper around the component)
const renderReviewItem = (item: BlogArticle) => {
  return <ReviewItem item={item} />;
};

// Function to render default article items (wrapper around the component)
const renderDefaultArticleItem = (item: BlogArticle) => {
  return <DefaultArticleItem item={item} />;
};

// Add the NewsItem component
const NewsItem = ({ item }: { item: BlogArticle }) => {
  const [expanded, setExpanded] = useState(false);
  
  const handleBack = () => {
    console.log("Back button pressed");
  };
  
  const handleSearch = () => {
    console.log("Search button pressed");
  };
  
  const handleLike = (id: string) => {
    console.log(`Liked news ${id}`);
  };
  
  const handleComment = (item: BlogArticle) => {
    console.log(`Comment on news: ${item.title}`);
  };
  
  const handleShare = (item: BlogArticle) => {
    console.log(`Share news: ${item.title}`);
  };
  
  const handleSave = (id: string) => {
    console.log(`Saved news ${id}`);
  };

  return (
    <View style={styles.newsContainer}>
      {/* Background image with overlay */}
      <Image 
        source={{ uri: item.image }}
        style={styles.backgroundImage}
        blurRadius={20}
      />
      <View style={styles.backgroundOverlay} />
      
      <ContentHeader type="News" onBack={handleBack} onSearch={handleSearch} />
      
      <ScrollView style={styles.newsContentScroll} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 60 }} // Reduced padding
      >
        <View style={styles.newsContentContainer}>
          <View style={styles.newsSourceContainer}>
            <Text style={styles.newsSource}>{item.source}</Text>
            <Text style={styles.newsTimestamp}>{item.timestamp}</Text>
          </View>
          
          <Text style={styles.newsHeadline}>{item.title}</Text>
          
          <View style={styles.newsImageContainer}>
            <Image source={{ uri: item.image }} style={styles.newsImage} />
            <View style={styles.newsGradientOverlay} />
          </View>
          
          {/* Only show bullet points instead of description */}
          {item.bulletPoints && (
            <View style={styles.bulletPointsContainer}>
              {item.bulletPoints.map((point, index) => (
                <View key={index} style={styles.bulletPoint}>
                  <View style={styles.bulletDot} />
                  <Text style={styles.bulletText}>{point}</Text>
                </View>
              ))}
            </View>
          )}
          
          {/* Read More button */}
          <View style={styles.readMoreButtonContainer}>
          <TouchableOpacity 
              style={styles.readMoreButton} 
            onPress={() => setExpanded(!expanded)}
            activeOpacity={0.8}
          >
              <View style={styles.readMoreOverlay} />
              <Text style={styles.readMoreText}>
                {expanded ? 'Show Less' : 'Read Full Story'}
            </Text>
              <MaterialIcons 
                name={expanded ? "expand-less" : "expand-more"} 
                size={16} 
                color="#fff" 
                style={{marginLeft: 4, zIndex: 2}} 
              />
          </TouchableOpacity>
          </View>
          
          {/* Full content shown only when expanded */}
          {expanded && (
            <View style={styles.expandedContentContainer}>
              <Text style={styles.expandedContentText}>
                {item.fullContent}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      
      {/* Footer with social actions - positioned absolute at bottom */}
      <View style={styles.stickyFooter}>
        <View style={styles.compactFooterContainer}>
          <TouchableOpacity 
            style={styles.compactFooterButton}
            onPress={() => handleLike(item.id)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons 
              name={item.isLiked ? "heart" : "heart-outline"} 
              size={22} 
              color={item.isLiked ? "#FF375F" : "#fff"} 
            />
            <Text style={[styles.compactFooterText, item.isLiked && styles.footerButtonTextHighlighted]}>
              {formatNumber(item.likes)}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.compactFooterButton}
            onPress={() => handleComment(item)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="comment-outline" size={22} color="#fff" />
            <Text style={styles.compactFooterText}>{formatNumber(item.comments)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.compactFooterButton}
            onPress={() => handleShare(item)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="share-outline" size={22} color="#fff" />
            <Text style={styles.compactFooterText}>{formatNumber(item.shares)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.compactFooterButton}
            onPress={() => handleSave(item.id)}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons 
              name={item.isSaved ? "bookmark" : "bookmark-outline"} 
              size={22} 
              color={item.isSaved ? "#4CAF50" : "#fff"} 
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// Add renderNewsItem function
const renderNewsItem = (item: BlogArticle) => {
  return <NewsItem item={item} />;
};

// Add ComicItem component
const ComicItem = ({ item }: { item: BlogArticle }) => {
  const [activePanelIndex, setActivePanelIndex] = useState(0);
  const panelScrollRef = useRef<FlatList>(null);
  
  const handleBack = () => {
    console.log("Back button pressed");
  };
  
  const handleSearch = () => {
    console.log("Search button pressed");
  };
  
  const handleLike = (id: string) => {
    console.log(`Liked comic ${id}`);
  };
  
  const handleComment = (item: BlogArticle) => {
    console.log(`Comment on comic: ${item.title}`);
  };
  
  const handleShare = (item: BlogArticle) => {
    console.log(`Share comic: ${item.title}`);
  };
  
  const handleSave = (id: string) => {
    console.log(`Saved comic ${id}`);
  };
  
  const nextPanel = () => {
    if (activePanelIndex < (item.comicPanels?.length || 0) - 1) {
      setActivePanelIndex(activePanelIndex + 1);
      panelScrollRef.current?.scrollToIndex({
        index: activePanelIndex + 1,
        animated: true
      });
    }
  };

  const prevPanel = () => {
    if (activePanelIndex > 0) {
      setActivePanelIndex(activePanelIndex - 1);
      panelScrollRef.current?.scrollToIndex({
        index: activePanelIndex - 1,
        animated: true
      });
    }
  };
  
  // Double tap detection for liking
  const lastTap = useRef(0);
  const handleDoubleTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTap.current < DOUBLE_TAP_DELAY) {
      handleLike(item.id);
    }
    lastTap.current = now;
  };
  
  // Render individual comic panel
  const renderComicPanel = ({ item: panel }: { item: any, index: number }) => (
    <View style={styles.comicPanelContainer}>
      <TouchableOpacity 
        activeOpacity={0.95}
        onPress={handleDoubleTap}
        style={styles.comicPanel}
      >
        <Image 
          source={{ uri: panel.image }} 
          style={styles.comicPanelImage}
          resizeMode="contain"
        />
        {panel.caption && (
          <View style={styles.comicCaptionContainer}>
            <Text style={styles.comicCaption}>{panel.caption}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );

  // Viewability configuration
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50
  }).current;
  
  const onViewableItemsChanged = useRef(({ 
    viewableItems 
  }: { 
    viewableItems: Array<ViewToken>; 
    changed: Array<ViewToken>; 
  }) => {
    if (viewableItems.length > 0 && viewableItems[0].index !== null) {
      setActivePanelIndex(viewableItems[0].index);
    }
  }).current;

  return (
    <View style={styles.comicContainer}>
      <ContentHeader type="Comic" onBack={handleBack} onSearch={handleSearch} />
      
      {/* Comic Title */}
      <View style={styles.comicTitleContainer}>
        <Text style={styles.comicTitle}>{item.title}</Text>
      </View>
      
      {/* Background Gradient */}
      <View style={styles.comicGradientBackground} />
      
      {/* Comic Panel Carousel */}
      <View style={styles.comicCarouselContainer}>
        <FlatList
          ref={panelScrollRef}
          data={item.comicPanels}
          renderItem={renderComicPanel}
          keyExtractor={(panel) => panel.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          style={styles.comicCarousel}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
        
        {/* Navigation Arrows */}
        {activePanelIndex > 0 && (
          <TouchableOpacity 
            style={styles.comicNavArrowLeft}
            onPress={prevPanel}
            activeOpacity={0.8}
          >
            <MaterialIcons name="chevron-left" size={36} color="#fff" />
          </TouchableOpacity>
        )}
        
        {item.comicPanels && activePanelIndex < item.comicPanels.length - 1 && (
          <TouchableOpacity 
            style={styles.comicNavArrowRight}
            onPress={nextPanel}
            activeOpacity={0.8}
          >
            <MaterialIcons name="chevron-right" size={36} color="#fff" />
          </TouchableOpacity>
        )}
      </View>
      
      {/* Progress Indicator Dots */}
      <View style={styles.comicProgressDotsContainer}>
        {item.comicPanels?.map((_, index) => (
          <View 
            key={index} 
            style={[
              styles.comicProgressDot,
              index === activePanelIndex && styles.comicProgressDotActive
            ]} 
          />
        ))}
      </View>
      
      {/* Extra space before footer */}
      <View style={{height: 30}} />
      
      {/* Footer with social actions */}
      <ContentFooter 
        item={item} 
        onLike={handleLike}
        onComment={handleComment}
        onShare={handleShare}
        onSave={handleSave}
      />
    </View>
  );
};

// Function to render comic items (wrapper around the component)
const renderComicItem = (item: BlogArticle) => {
  return <ComicItem item={item} />;
};

// Add HotOrNotItem component
const HotOrNotItem = ({ 
    item, 
    onLike, 
    onComment, 
    onShare, 
    onSave, 
  }: {
    item: BlogArticle;
    onLike: () => void;
    onComment: () => void;
    onShare: () => void;
    onSave: () => void;
  }) => {
    const [userVote, setUserVote] = useState<null | 'option1' | 'option2'>(null);
    const [option1Votes, setOption1Votes] = useState(item.hotOrNotOptions?.votesOption1 || 0);
    const [option2Votes, setOption2Votes] = useState(item.hotOrNotOptions?.votesOption2 || 0);
    
    const totalVotes = option1Votes + option2Votes;
    const option1Percentage = totalVotes > 0 ? Math.round((option1Votes / totalVotes) * 100) : 0;
    const option2Percentage = totalVotes > 0 ? Math.round((option2Votes / totalVotes) * 100) : 0;
    
    const handleVote = (option: 'option1' | 'option2') => {
      if (userVote === option) return; // User already voted for this option
      
      if (userVote) {
        // User is changing their vote
        if (userVote === 'option1') {
          setOption1Votes(prev => prev - 1);
        } else {
          setOption2Votes(prev => prev - 1);
        }
      }
      
      // Add the new vote
      if (option === 'option1') {
        setOption1Votes(prev => prev + 1);
      } else {
        setOption2Votes(prev => prev + 1);
      }
      
      setUserVote(option);
    };
    
    if (!item.hotOrNotOptions) {
      return (
        <View style={styles.errorContainer}>
          <Text style={{ color: '#fff' }}>Hot or Not data is missing</Text>
        </View>
      );
    }
    
    return (
      <View style={styles.fullScreenPostContainer}>
        {/* Header - uses the common ContentHeader component */}
        <ContentHeader 
          type="Hot or Not" 
          onBack={() => console.log("Back button pressed")} 
          onSearch={() => console.log("Search button pressed")}
        />
        
        <ScrollView 
          style={styles.postScrollView}
          contentContainerStyle={styles.hotOrNotScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hotOrNotTitleContainer}>
            <Text style={styles.hotOrNotTitle}>{item.title}</Text>
          </View>
          
          {/* Author Info */}
          <View style={styles.hotOrNotAuthorContainer}>
            <Image
              source={{ uri: item.author.avatar || item.author.profilePic }}
              style={styles.hotOrNotAuthorAvatar}
            />
            <View style={styles.hotOrNotAuthorInfo}>
              <View style={styles.hotOrNotAuthorNameContainer}>
                <Text style={styles.hotOrNotAuthorName}>{item.author.name}</Text>
                {item.author.isVerified && (
                  <MaterialIcons name="verified" size={16} color="#1DA1F2" style={{marginLeft: 4}} />
                )}
              </View>
              <Text style={styles.hotOrNotTimestamp}>
                {formatTimestamp(item.timestamp)}
              </Text>
            </View>
          </View>
          
          {/* Description if available */}
          {item.previewText && (
            <Text style={styles.hotOrNotDescription}>{item.previewText}</Text>
          )}
          
          {/* Voting Options */}
          <View style={styles.hotOrNotOptionsContainer}>
            {/* Option 1 */}
            <TouchableOpacity
              style={[
                styles.hotOrNotOption,
                userVote === 'option1' && styles.hotOrNotOptionSelected
              ]}
              onPress={() => handleVote('option1')}
              activeOpacity={0.9}
            >
              <Image
                source={{ uri: item.hotOrNotOptions.option1Image }}
                style={styles.hotOrNotOptionImage}
                resizeMode="cover"
              />
              <View style={styles.hotOrNotOptionOverlay}>
                <Text style={styles.hotOrNotOptionLabel}>{item.hotOrNotOptions.option1}</Text>
                <View style={styles.hotOrNotVotePercentContainer}>
                  <View 
                    style={[
                      styles.hotOrNotVotePercent,
                      { width: `${option1Percentage}%` }
                    ]}
                  />
                </View>
                <Text style={styles.hotOrNotPercentText}>{`${option1Percentage}%`}</Text>
              </View>
              {userVote === 'option1' && (
                <View style={styles.hotOrNotUserVoteIndicator}>
                  <MaterialIcons name="check-circle" size={18} color="#4CAF50" />
                </View>
              )}
            </TouchableOpacity>
            
            {/* VS Badge */}
            <View style={styles.hotOrNotVsContainer}>
              <Text style={styles.hotOrNotVsText}>VS</Text>
            </View>
            
            {/* Option 2 */}
            <TouchableOpacity
              style={[
                styles.hotOrNotOption,
                userVote === 'option2' && styles.hotOrNotOptionSelected
              ]}
              onPress={() => handleVote('option2')}
              activeOpacity={0.9}
            >
              <Image
                source={{ uri: item.hotOrNotOptions.option2Image }}
                style={styles.hotOrNotOptionImage}
                resizeMode="cover"
              />
              <View style={styles.hotOrNotOptionOverlay}>
                <Text style={styles.hotOrNotOptionLabel}>{item.hotOrNotOptions.option2}</Text>
                <View style={styles.hotOrNotVotePercentContainer}>
                  <View 
                    style={[
                      styles.hotOrNotVotePercent,
                      { width: `${option2Percentage}%` }
                    ]}
                  />
                </View>
                <Text style={styles.hotOrNotPercentText}>{`${option2Percentage}%`}</Text>
              </View>
              {userVote === 'option2' && (
                <View style={styles.hotOrNotUserVoteIndicator}>
                  <MaterialIcons name="check-circle" size={18} color="#4CAF50" />
                </View>
              )}
            </TouchableOpacity>
          </View>
          
          {/* Total Votes */}
          <View style={styles.hotOrNotTotalVotesContainer}>
            <Text style={styles.hotOrNotTotalVotesText}>
              {`${formatNumber(totalVotes)} votes`}
            </Text>
          </View>
          
          {/* Extra space to prevent footer overlap */}
          <View style={{ height: 60 }} />
        </ScrollView>
        
        {/* Use the standardized sticky footer */}
        <View style={styles.stickyFooter}>
          <View style={styles.compactFooterContainer}>
            <TouchableOpacity 
              style={styles.compactFooterButton}
              onPress={onLike}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons 
                name={item.isLiked ? "heart" : "heart-outline"} 
                size={22} 
                color={item.isLiked ? "#FF375F" : "#fff"} 
              />
              <Text style={[styles.compactFooterText, item.isLiked && styles.footerButtonTextHighlighted]}>
                {formatNumber(item.likes)}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.compactFooterButton}
              onPress={onComment}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="comment-outline" size={22} color="#fff" />
              <Text style={styles.compactFooterText}>{formatNumber(item.comments)}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.compactFooterButton}
              onPress={onShare}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="share-outline" size={22} color="#fff" />
              <Text style={styles.compactFooterText}>{formatNumber(item.shares)}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.compactFooterButton}
              onPress={onSave}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons 
                name={item.isSaved ? "bookmark" : "bookmark-outline"} 
                size={22} 
                color={item.isSaved ? "#4CAF50" : "#fff"} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

// Function to render Hot or Not items
const renderHotOrNotItem = (item: BlogArticle) => {
  const handleLike = () => {
    console.log(`Liked hot or not ${item.id}`);
  };
  
  const handleComment = () => {
    console.log(`Comment on hot or not: ${item.title}`);
  };
  
  const handleShare = () => {
    console.log(`Share hot or not: ${item.title}`);
  };
  
  const handleSave = () => {
    console.log(`Saved hot or not ${item.id}`);
  };
  
  return <HotOrNotItem 
    item={item} 
    onLike={handleLike} 
    onComment={handleComment} 
    onShare={handleShare} 
    onSave={handleSave} 
  />;
};

// Add a utility function to randomize content when loading
const getRandomizedContent = (content: BlogArticle[]): BlogArticle[] => {
  // Create a copy of the array to avoid mutating original data
  const shuffled = [...content];
  
  // Fisher-Yates shuffle algorithm
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
};

// Update QuickReadsScreen to use randomized content on load
const QuickReadsScreen = () => {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [activeIndex, setActiveIndex] = useState(0);
  const [articles, setArticles] = useState(() => getRandomizedContent(QUICK_READS_DATA));
  const [expandedArticles, setExpandedArticles] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);
  
  // Animation refs
  const scrollY = useRef(new Animated.Value(0)).current;
  
  // Initialize animation on mount using useLayoutEffect
  useLayoutEffect(() => {
    // Reset scroll position when component mounts
    scrollY.setValue(0);
    
    return () => {
      // Clean up animations on unmount
      scrollY.setValue(0);
    };
  }, [scrollY]);
  
  // Function to refresh content with new random order
  const refreshContent = useCallback(() => {
    setIsLoading(true);
    // Simulate network request
    setTimeout(() => {
      setArticles(getRandomizedContent(QUICK_READS_DATA));
      setIsLoading(false);
    }, 1000);
  }, []);
  
  // All articles in state
  const articlesData = useMemo(() => {
    return articles;
  }, [articles]);
  
  // Handle content interactions
  const handleLike = useCallback((id: string) => {
    setArticles(prevData =>
      prevData.map(item =>
        item.id === id
          ? {
              ...item,
              likes: item.isLiked ? item.likes - 1 : item.likes + 1,
              isLiked: !item.isLiked,
            }
          : item
      )
    );
  }, []);
  
  const handleSave = useCallback((id: string) => {
    setArticles(prevData =>
      prevData.map(item =>
        item.id === id
          ? {
              ...item,
              isSaved: !item.isSaved,
            }
          : item
      )
    );
  }, []);
  
  const handleShare = useCallback((item: BlogArticle) => {
    // Implement share functionality
    console.log(`Sharing article: ${item.title}`);
  }, []);
  
  const handleComment = useCallback((item: BlogArticle) => {
    // Navigate to comments screen
    console.log(`Viewing comments for: ${item.title}`);
  }, []);
  
  const handleReadMore = useCallback((id: string) => {
    setExpandedArticles(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  }, []);
  
  const handleFullArticle = useCallback((item: BlogArticle) => {
    // Navigate to full blog detail
    navigation.navigate('BlogDetailsScreen', { 
      blog: {
        id: item.id,
        title: item.title,
        image: item.image,
        author: item.author.name,
        authorAvatar: item.author.avatar,
        content: [
          {
            type: 'paragraph',
            text: item.fullContent
          }
        ],
        date: item.timestamp,
        readTime: item.readTime,
        points: item.likes,
        relatedPosts: []
      }
    });
  }, [navigation]);
  
  // Handle scroll events
  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 70,
  }).current;

  // Get item layout function for FlatList
  const getItemLayout = useCallback((data: ArrayLike<BlogArticle> | null | undefined, index: number) => {
    return {
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index
    };
  }, []);

  // Fix renderArticleItem to use correct ListRenderItem type
  const renderArticleItem = useCallback(({ item }: ListRenderItemInfo<BlogArticle>) => {
    // Don't use hooks inside callbacks
    if (item.type === 'news') {
      return renderNewsItem(item);
    } else if (item.type === 'comic') {
      return renderComicItem(item);
    } else if (item.type === 'story') {
      // Create the shared value outside the callback
      return renderStoryItem(item, scrollY);
    } else if (item.type === 'confession') {
      return renderConfessionItem(item);
    } else if (item.type === 'review') {
      return renderReviewItem(item);
    } else if (item.type === 'hotornot') {
      return renderHotOrNotItem(item);
    } else {
      // Default to article rendering
      return renderDefaultArticleItem(item);
    }
  }, [scrollY]);

  // Render empty state
  const renderEmptyComponent = useCallback(() => {
    if (isLoading) {
      return (
        <View style={styles.emptyStateContainer}>
          <MaterialIcons name="refresh" size={48} color="#1976D2" />
          <Text style={styles.emptyStateText}>Loading content...</Text>
        </View>
      );
    }
    
    return (
      <View style={styles.emptyStateContainer}>
        <MaterialIcons name="article" size={48} color="#888" />
        <Text style={styles.emptyStateText}>No content available</Text>
        <Text style={styles.emptyStateSubText}>
          Check back later for fresh content
        </Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.refreshButtonText}>Return to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }, [isLoading, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      
      <SafeAreaView style={styles.safeAreaContainer}>
        <AnimatedFlatList
          data={articlesData}
          renderItem={renderArticleItem}
          keyExtractor={(item: BlogArticle) => item.id}
          ListEmptyComponent={renderEmptyComponent}
          pagingEnabled
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          bounces={false}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          removeClippedSubviews={true}
          windowSize={3}
          maxToRenderPerBatch={2}
          updateCellsBatchingPeriod={100}
          initialNumToRender={1}
          maintainVisibleContentPosition={{
            minIndexForVisible: 0,
            autoscrollToTopThreshold: 10,
          }}
          getItemLayout={getItemLayout}
          contentContainerStyle={styles.flatListContent}
          disableVirtualization={false}
          horizontal={false}
          numColumns={1}
          disableIntervalMomentum={true}
          scrollEventThrottle={16}
          snapToAlignment="start"
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  safeAreaContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  flatListContent: {
    minHeight: ITEM_HEIGHT,
  },
  articleContainer: {
    width,
    height: ITEM_HEIGHT,
    backgroundColor: '#000',
    position: 'relative',
    paddingTop: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight ? StatusBar.currentHeight + 70 : 90,
    paddingBottom: 85, // Reduced padding at bottom
  },
  articleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    paddingHorizontal: 15,
    marginBottom: 12,
    lineHeight: 26,
    maxHeight: 80,
  },
  instagramImageContainer: {
    width: '100%',
    height: height * 0.35,
    marginBottom: 12,
    position: 'relative',
  },
  instagramImage: {
    width: '100%',
    height: '100%',
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 15,
  },
  authorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  authorTextContainer: {
    flex: 1,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 2,
  },
  articleTimestamp: {
    fontSize: 12,
    color: '#CCC',
    marginTop: 2,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 15,
  },
  articleContent: {
    fontSize: 17,
    lineHeight: 26,
    color: '#EEE',
    marginBottom: 20,
    letterSpacing: 0.3,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  progressBar: {
    flex: 1,
    height: 4,
    marginRight: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressText: {
    fontSize: 12,
    color: '#CCC',
  },
  readMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
    position: 'relative',
  },
  readMoreText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
    zIndex: 2,
  },
  readMoreBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    opacity: 0.1,
  },
  readMoreOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    opacity: 0.8,
    zIndex: 1,
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    marginTop: 'auto',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  actionText: {
    marginLeft: 5,
    fontSize: 14,
    color: '#FFF',
    fontWeight: '500',
  },
  actionTextHighlighted: {
    color: '#FF375F',
    fontWeight: '600',
  },
  newsContainer: {
    width,
    height: ITEM_HEIGHT,
    backgroundColor: '#000',
    position: 'relative',
    overflow: 'hidden',
  },
  newsContentContainer: {
    flex: 1,
    padding: 15,
    paddingTop: Platform.OS === 'ios' ? 90 : StatusBar.currentHeight ? StatusBar.currentHeight + 55 : 75,
    paddingBottom: 30, // Extra padding at bottom
  },
  newsSourceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: 'rgba(25, 118, 210, 0.2)',
    borderRadius: 8,
    padding: 8,
  },
  newsSource: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFF',
  },
  newsTimestamp: {
    fontSize: 12,
    color: '#CCC',
  },
  newsHeadline: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 18,
    lineHeight: 34,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  newsImageContainer: {
    height: 240,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  newsImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bulletPointsContainer: {
    marginBottom: 15,
    backgroundColor: 'rgba(25, 118, 210, 0.1)',
    borderRadius: 10,
    padding: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#1976D2',
  },
  bulletPoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  bulletDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1976D2',
    marginTop: 6,
    marginRight: 8,
  },
  bulletText: {
    fontSize: 16,
    color: '#FFF',
    flex: 1,
    lineHeight: 22,
  },
  newsPreview: {
    fontSize: 16,
    lineHeight: 26,
    color: '#EEE',
    marginBottom: 20,
    letterSpacing: 0.3,
  },
  newsActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 10,
  },
  fullStoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(25, 118, 210, 0.4)',
  },
  fullStoryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
  },
  swipeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  swipeText: {
    fontSize: 12,
    color: '#CCC',
    marginLeft: 4,
  },
  filterBarContainer: {
    height: 50,
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingHorizontal: 5,
    justifyContent: 'space-around',
    alignItems: 'center',
    zIndex: 10,
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  activeFilterButton: {
    backgroundColor: '#1976D2',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
  },
  activeFilterButtonText: {
    color: '#fff',
  },
  emptyStateContainer: {
    flex: 1,
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginTop: 16,
  },
  emptyStateSubText: {
    fontSize: 14,
    color: '#CCC',
    textAlign: 'center',
    marginTop: 8,
    maxWidth: '80%',
  },
  refreshButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#1976D2',
    borderRadius: 8,
  },
  refreshButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  articleContentContainer: {
    flex: 1,
    padding: 15,
    paddingTop: 0,
    justifyContent: 'space-between',
  },
  articleActionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    marginTop: 'auto',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 20,
  },
  comicContainer: {
    flex: 1,
    backgroundColor: '#000',
    width,
    height: ITEM_HEIGHT,
    position: 'relative',
    paddingBottom: 120, // Space for footer
  },
  comicTitleContainer: {
    paddingHorizontal: 15,
    paddingTop: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight ? StatusBar.currentHeight + 70 : 90,
    marginBottom: 15,
    zIndex: 5,
  },
  
  comicTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  
  comicCreator: {
    fontSize: 16,
    color: '#ccc',
    fontWeight: '500',
  },
  
  comicCarouselContainer: {
    flex: 1,
    position: 'relative',
    marginTop: 20,
    marginBottom: 80, // More space at bottom
  },
  
  comicNavArrowLeft: {
    position: 'absolute',
    left: 15,
    top: '40%', // Adjusted from 50% for better positioning
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  
  comicNavArrowRight: {
    position: 'absolute',
    right: 15,
    top: '40%', // Adjusted from 50% for better positioning
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  
  comicProgressDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 10, // Reduced margin
  },
  
  comicAuthorInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 20,
    zIndex: 5,
  },
  
  comicAuthorAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  
  comicAuthorTextContainer: {
    flex: 1,
  },
  
  comicAuthorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 2,
  },
  
  comicTimestamp: {
    fontSize: 14,
    color: '#AAA',
  },
  // Story-related styles
  storyContainer: {
    flex: 1,
    backgroundColor: '#000',
    height: height,
    width: width,
    paddingTop: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight ? StatusBar.currentHeight + 70 : 90,
    paddingBottom: 85, // Reduced padding
  },
  storyHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  storyCategoryContainer: {
    backgroundColor: '#F05A28',
    paddingHorizontal: 15,
    paddingVertical: 4,
    borderRadius: 20,
  },
  storyCategoryText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  storyProgressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
    gap: 5,
  },
  storyProgressDot: {
    height: 8,
    borderRadius: 4,
  },
  storyPartTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  storyContentScrollView: {
    flex: 1,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  storyImageContainer: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 15,
  },
  storyImage: {
    width: '100%',
    height: '100%',
  },
  storyContentContainer: {
    marginBottom: 20,
  },
  storyContent: {
    fontSize: 16,
    color: '#fff',
    lineHeight: 24,
  },
  storyNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginVertical: 15,
    marginBottom: 30, // Increased margin to separate from footer
  },
  storyNavButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  storyNavButtonDisabled: {
    opacity: 0.5,
  },
  storyNavText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
  },
  storyNavTextDisabled: {
    color: '#999',
  },
  storyPartCounter: {
    fontSize: 14,
    color: '#666',
  },
  storyFooter: {
    paddingHorizontal: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  storyAuthorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  storyGenre: {
    fontSize: 12,
    color: '#666',
  },
  storyActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#FF6347',
    textAlign: 'center',
    marginTop: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 10,
    borderRadius: 8,
  },
  authorNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  confessionContainer: {
    flex: 1,
    backgroundColor: '#000',
    width,
    height: ITEM_HEIGHT,
    paddingBottom: 85, // Reduced padding
  },
  anonymousAuthorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight ? StatusBar.currentHeight + 70 : 90,
    marginBottom: 15,
  },
  anonymousAuthorInfo: {
    flex: 1,
  },
  anonymousAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  anonymousAuthorName: {
    color: '#666',
    fontSize: 14,
  },
  selectedOptionText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  selectedVoteCount: {
    color: '#fff',
    fontWeight: 'bold',
  },
  confessionCardContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    padding: 20,
    borderRadius: 16,
    elevation: 5,
    marginHorizontal: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  confessionHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  confessionCategoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  confessionCategoryText: {
    color: '#333',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 5,
  },
  verifiedSubmissionBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
    marginLeft: 5,
  },
  verifiedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  confessionTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
  },
  confessionTimestamp: {
    color: '#999',
    fontSize: 12,
  },
  confessionContent: {
    color: '#444',
    fontSize: 16,
    lineHeight: 24,
  },
  hotOrNotContainer: {
    flex: 1,
    backgroundColor: '#111',
    position: 'relative',
    width,
    height: ITEM_HEIGHT,
  },
  
  hotOrNotScrollView: {
    flex: 1,
  },
  
  hotOrNotScrollContent: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 90 : StatusBar.currentHeight ? StatusBar.currentHeight + 55 : 75,
    paddingBottom: 20,
  },
  
  hotOrNotTitleContainer: {
    marginBottom: 12,
    marginTop: 10,
  },
  
  hotOrNotTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  
  hotOrNotCategoryTag: {
    backgroundColor: '#444',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  
  hotOrNotCategoryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  
  hotOrNotDescription: {
    fontSize: 16,
    color: '#ddd',
    marginBottom: 16,
    lineHeight: 22,
  },
  
  hotOrNotOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  
  hotOrNotOption: {
    width: '45%',
    height: 240,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  
  hotOrNotOptionSelected: {
    borderWidth: 3,
    borderColor: '#4CAF50',
  },
  
  hotOrNotOptionImage: {
    width: '100%',
    height: '100%',
  },
  
  hotOrNotOptionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
  },
  
  hotOrNotOptionLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  
  hotOrNotVotePercentContainer: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  
  hotOrNotVotePercent: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  
  hotOrNotPercentText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
  
  hotOrNotUserVoteIndicator: {
    position: 'absolute',
    top: -20,
    right: 8,
  },
  
  hotOrNotVsContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ff5722',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: -5,
    zIndex: 1,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  
  hotOrNotVsText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  
  hotOrNotTotalVotesContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  
  hotOrNotTotalVotesText: {
    color: '#aaa',
    fontSize: 14,
  },
  
  hotOrNotAuthorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  
  hotOrNotAuthorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  
  hotOrNotAuthorInfo: {
    flex: 1,
  },
  
  hotOrNotAuthorNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  hotOrNotAuthorName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  
  hotOrNotTimestamp: {
    color: '#aaa',
    fontSize: 13,
    marginTop: 2,
  },
  // Comic panel improved styles
  comicContainer: {
    flex: 1,
    backgroundColor: '#000',
    width,
    height: ITEM_HEIGHT,
    position: 'relative',
  },
  
  comicTitleContainer: {
    paddingHorizontal: 15,
    paddingTop: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight ? StatusBar.currentHeight + 70 : 90,
    marginBottom: 15,
    zIndex: 5,
  },
  
  comicTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  
  comicCarouselContainer: {
    flex: 1,
    position: 'relative',
  },
  
  comicPanelContainer: {
    width: width,
    height: height * 0.55, // Slightly reduced height
    backgroundColor: 'transparent',
    padding: 15,
  },
  
  comicPanel: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  
  comicPanelImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  
  comicNavArrowLeft: {
    position: 'absolute',
    left: 15,
    top: '40%', // Adjusted from 50% for better positioning
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  
  comicNavArrowRight: {
    position: 'absolute',
    right: 15,
    top: '40%', // Adjusted from 50% for better positioning
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  
  comicProgressDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 10, // Reduced margin
  },
  
  comicProgressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    marginHorizontal: 4,
  },
  
  comicProgressDotActive: {
    backgroundColor: '#FF375F',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  
  // Improved confession styles
  confessionContainer: {
    flex: 1,
    backgroundColor: '#000',
    width,
    height: ITEM_HEIGHT,
  },
  
  confessionCardContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    padding: 20,
    borderRadius: 16,
    elevation: 5,
    marginHorizontal: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  
  confessionTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  
  confessionContent: {
    color: '#eee',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  
  // Review styles with Instagram influence
  reviewContainer: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
    width,
    height: ITEM_HEIGHT,
  },
  
  reviewScrollContainer: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: Platform.OS === 'ios' ? 90 : StatusBar.currentHeight ? StatusBar.currentHeight + 55 : 75,
  },
  
  reviewCardContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    padding: 20,
    borderRadius: 16,
    elevation: 5,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  
  productImageContainer: {
    height: height * 0.35,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 15,
  },
  
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  
  productTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  
  productBrandPrice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  
  productBrand: {
    color: '#aaa',
    fontSize: 16,
  },
  
  productPrice: {
    color: '#FF375F',
    fontSize: 18,
    fontWeight: 'bold',
  },
  
  // Story improved styles
  storyContainer: {
    flex: 1,
    backgroundColor: '#000',
    height: height,
    width: width,
  },
  
  storyProgressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight ? StatusBar.currentHeight + 70 : 90,
    marginBottom: 15,
    gap: 5,
  },
  
  storyProgressDot: {
    height: 6,
    borderRadius: 3,
  },
  
  storyPartTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  
  comicCaptionContainer: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 8,
  },
  
  comicCaption: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  
  comicGradientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  
  comicCarousel: {
    flex: 1,
  },
  
  // Add reviewer styles that were removed but still referenced
  reviewAuthorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight ? StatusBar.currentHeight + 70 : 90,
    marginBottom: 10,
  },
  
  reviewAuthorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  reviewAuthorInfo: {
    flex: 1,
  },
  
  reviewAuthorName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  
  reviewTimestamp: {
    color: '#aaa',
    fontSize: 12,
  },
  
  // Add missing author container style
  anonymousAuthorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight ? StatusBar.currentHeight + 70 : 90,
    marginBottom: 15,
  },
  
  // Update story navigation styles
  storyNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginVertical: 10,
    position: 'absolute',
    bottom: 90, // Position above footer
    left: 0,
    right: 0,
    zIndex: 10,
  },
  
  storyNavButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },

  // Add styles for emoji reactions
  emojiReactionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingHorizontal: 10,
  },
  
  emojiButton: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  selectedEmojiButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },

  // Updated options container for confession votes
  optionTextContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  
  optionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  
  selectedOptionButton: {
    borderColor: '#4CAF50',
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
  },

  // Hot or Not styles
  hotOrNotContainer: {
    flex: 1,
    backgroundColor: '#111',
    position: 'relative',
    width,
    height: ITEM_HEIGHT,
  },
  
  hotOrNotScrollView: {
    flex: 1,
  },
  
  hotOrNotScrollContent: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 90 : StatusBar.currentHeight ? StatusBar.currentHeight + 55 : 75,
    paddingBottom: 20,
  },
  
  hotOrNotTitleContainer: {
    marginBottom: 12,
    marginTop: 10,
  },
  
  hotOrNotTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  
  hotOrNotCategoryTag: {
    backgroundColor: '#444',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  
  hotOrNotCategoryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  
  hotOrNotDescription: {
    fontSize: 16,
    color: '#ddd',
    marginBottom: 16,
    lineHeight: 22,
  },
  
  hotOrNotOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  
  hotOrNotOption: {
    width: '45%',
    height: 240,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  
  hotOrNotOptionSelected: {
    borderWidth: 3,
    borderColor: '#4CAF50',
  },
  
  hotOrNotOptionImage: {
    width: '100%',
    height: '100%',
  },
  
  hotOrNotOptionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
  },
  
  hotOrNotOptionLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  
  hotOrNotVotePercentContainer: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  
  hotOrNotVotePercent: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  
  hotOrNotPercentText: {
    color: '#fff',
    fontSize: 12,
    textAlign: 'center',
  },
  
  hotOrNotUserVoteIndicator: {
    position: 'absolute',
    top: -20,
    right: 8,
  },
  
  hotOrNotVsContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ff5722',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: -5,
    zIndex: 1,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  
  hotOrNotVsText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  
  hotOrNotTotalVotesContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  
  hotOrNotTotalVotesText: {
    color: '#aaa',
    fontSize: 14,
  },
  
  hotOrNotAuthorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  
  hotOrNotAuthorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  
  hotOrNotAuthorInfo: {
    flex: 1,
  },
  
  hotOrNotAuthorNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  hotOrNotAuthorName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  
  hotOrNotTimestamp: {
    color: '#aaa',
    fontSize: 13,
    marginTop: 2,
  },
  // Header & Footer styles for Hot or Not
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight ? StatusBar.currentHeight + 15 : 35,
    paddingBottom: 15,
    zIndex: 10,
    position: 'absolute',
    width: '100%',
    top: 0,
  },
  headerBackButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenterContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentTypeTag: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  contentTypeText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerSearchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerFeatureButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowingButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    shadowColor: "#FFD700",
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
  },
  contentFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderTopColor: 'transparent',
    paddingTop: 0,
    paddingBottom: 0,
  },
  footerInnerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 0,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 5,
    backgroundColor: 'transparent',
  },
  footerButtonText: {
    marginLeft: 5,
    fontSize: 14,
    color: '#FFF',
    fontWeight: '400',
  },
  footerButtonTextHighlighted: {
    color: '#FF375F',
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111',
    padding: 20,
  },
  // Add back the missing styles for confessions and reactions
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderWidth: 2,
    borderRadius: 15,
    marginRight: 5,
  },
  
  selectedOptionButton: {
    borderColor: '#4CAF50',
  },
  
  optionImage: {
    width: 24,
    height: 24,
    marginRight: 5,
  },
  
  optionText: {
    color: '#333',
    fontSize: 14,
    fontWeight: 'bold',
  },
  
  voteCountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 5,
  },
  
  voteCount: {
    color: '#666',
    fontSize: 12,
  },
  
  optionSeparator: {
    color: '#666',
    fontSize: 14,
    marginHorizontal: 5,
  },
  
  optionSeparatorText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  
  // Add back reaction styles
  reactionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  
  reactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
    borderWidth: 2,
    borderRadius: 10,
  },
  
  selectedReactionButton: {
    borderColor: '#FF9800',
  },
  
  reactionCount: {
    color: '#666',
    fontSize: 12,
    marginLeft: 5,
  },
  
  // Add back review styles
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  
  reviewCount: {
    color: '#ddd',
    fontSize: 14,
    marginLeft: 6,
    fontWeight: '500',
  },
  
  affiliateBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(76, 175, 80, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  
  affiliateText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  
  // Missing product review styles
  productInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  
  productTitleContainer: {
    flex: 1,
  },
  
  productTitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
  },
  
  productBrandPrice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  
  productBrand: {
    color: '#aaa',
    fontSize: 16,
  },
  
  productPrice: {
    color: '#FF375F',
    fontSize: 18,
    fontWeight: 'bold',
  },
  
  productDescription: {
    color: '#444',
    fontSize: 16,
    lineHeight: 24,
  },
  
  // Missing article and news styles
  previewContentContainer: {
    flex: 1,
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  
  previewText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#DDD',
    marginBottom: 12,
  },
  
  readMoreButtonNews: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    marginTop: 10,
    marginBottom: 20,
  },
  
  readMoreTextNews: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '600',
  },
  
  // Missing news styles
  newsContentScroll: {
    flex: 1,
  },
  
  newsGradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  
  // Missing purchase button styles
  purchaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1976D2',
    padding: 12,
    borderRadius: 24,
    marginTop: 15,
  },
  
  purchaseButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 5,
  },
  readMoreButtonContainer: {
    alignSelf: 'flex-end',
    marginVertical: 15,
  },
  
  readMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    position: 'relative',
  },
  
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    zIndex: 2,
  },
  
  readMoreBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  
  readMoreOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    zIndex: 1,
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 8,
  },
  compactFooterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingVertical: 10,
    width: '100%',
  },
  compactFooterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  compactFooterText: {
    marginLeft: 4,
    fontSize: 13,
    color: '#FFF',
    fontWeight: '400',
  },
  newsDescriptionContainer: {
    flex: 1,
  },
  newsDescription: {
    color: '#eee',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 10,
  },
  newsReadMoreContainer: {
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 20,
    marginTop: 10,
    marginBottom: 20,
  },
  fullScreenPostContainer: {
    flex: 1,
    backgroundColor: '#000',
    width,
    height: ITEM_HEIGHT,
    position: 'relative',
  },
  postScrollView: {
    flex: 1,
    paddingHorizontal: 0,
  },
  
  // Background image styles for all screens
  backgroundImage: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.15,
  },
  
  backgroundOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  
  // Updated styles for read more buttons
  readMoreButtonContainer: {
    alignSelf: 'flex-end',
    marginVertical: 15,
  },
  
  readMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    zIndex: 2,
  },
  
  readMoreOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 1,
  },
  
  // News description updates - for expanded content
  expandedContentContainer: {
    marginTop: 15,
    padding: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#1976D2',
  },
  
  expandedContentText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 24,
  },
  
  // Updated compact review card styles
  compactReviewCardContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 16,
    padding: 15,
    marginHorizontal: 15,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  
  reviewHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  
  productThumbnail: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
  },
  
  productHeaderInfo: {
    flex: 1,
    paddingRight: 8,
  },
  
  priceTag: {
    backgroundColor: 'rgba(255, 55, 95, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 55, 95, 0.4)',
  },
  
  productTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  
  productBrand: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 4,
  },
  
  productPrice: {
    color: '#FF375F',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  affiliateBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(76, 175, 80, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  
  affiliateText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  
  productDescription: {
    color: '#ddd',
    fontSize: 15,
    lineHeight: 22,
    marginVertical: 10,
  },
  
  prosConsContainer: {
    flexDirection: 'row',
    marginVertical: 10,
  },
  
  prosContainer: {
    flex: 1,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 8,
    padding: 10,
    marginRight: 5,
  },
  
  consContainer: {
    flex: 1,
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    borderRadius: 8,
    padding: 10,
    marginLeft: 5,
  },
  
  prosConsTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  
  proItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  
  proText: {
    color: '#ddd',
    fontSize: 13,
    marginLeft: 6,
    flex: 1,
  },
  
  conItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  
  conText: {
    color: '#ddd',
    fontSize: 13,
    marginLeft: 6,
    flex: 1,
  },
  
  reviewActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  
  compactPurchaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(25, 118, 210, 0.8)',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: 'rgba(25, 118, 210, 0.3)',
  },
  
  purchaseButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  reviewCount: {
    color: '#aaa',
    fontSize: 12,
    marginLeft: 5,
  },
  
  // Instagram-style review card
  instagramReviewCard: {
    width: '100%',
    backgroundColor: 'rgba(18, 18, 18, 0.85)',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
  },
  
  reviewerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  
  reviewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  
  reviewerInfo: {
    flex: 1,
  },
  
  reviewerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  reviewerName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  
  reviewTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  
  reviewTypeText: {
    color: '#bbb',
    fontSize: 13,
    marginLeft: 4,
  },
  
  reviewTimestamp: {
    color: '#999',
    fontSize: 13,
  },
  
  reviewImageContainer: {
    width: '100%',
    height: 300,
    position: 'relative',
  },
  
  reviewImage: {
    width: '100%',
    height: '100%',
  },
  
  priceBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  
  priceText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  
  ratingBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.5)',
  },
  
  ratingText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 4,
  },
  
  affiliateBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(76, 175, 80, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  
  reviewTitleContainer: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  reviewTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  
  reviewBrand: {
    color: '#bbb',
    fontSize: 15,
    marginBottom: 6,
  },
  
  reviewDescriptionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    flexWrap: 'wrap',
  },
  
  reviewDescription: {
    color: '#eee',
    fontSize: 14,
    flex: 1,
    marginRight: 5,
  },
  
  readMoreButtonInline: {
    paddingVertical: 0,
    paddingHorizontal: 5,
  },
  
  readMoreLink: {
    color: '#64B5F6',
    fontWeight: '600',
  },
  
  reviewActionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  
  checkPriceButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    flex: 1,
    marginRight: 8,
  },
  
  checkPriceButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  
  shareButton: {
    backgroundColor: '#5C6BC0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    flex: 1,
    marginLeft: 8,
  },
  
  shareButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  commentUserAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 10,
  },
  
  commentInput: {
    flex: 1,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 18,
    paddingHorizontal: 12,
    color: '#fff',
    fontSize: 14,
  },
  
  postCommentButton: {
    marginLeft: 10,
    paddingHorizontal: 5,
  },
  
  postCommentText: {
    color: '#1976D2',
    fontWeight: '600',
    fontSize: 14,
  },
  
  // Movie/series/game specific styles
  movieDetails: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  seriesDetails: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  gameDetails: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  
  detailText: {
    color: '#bbb',
    fontSize: 13,
    marginLeft: 4,
  },
  
  directorCastRow: {
    marginTop: 4,
  },
  
  directorLabel: {
    color: '#bbb',
    fontSize: 13,
    marginBottom: 2,
  },
  
  directorName: {
    color: '#fff',
    fontWeight: '500',
  },
  
  castLabel: {
    color: '#bbb',
    fontSize: 13,
  },
  
  castNames: {
    color: '#fff',
    fontWeight: '500',
  },
  
  developerRow: {
    marginTop: 4,
  },
  
  developerLabel: {
    color: '#bbb',
    fontSize: 13,
    marginBottom: 2,
  },
  
  developerName: {
    color: '#fff',
    fontWeight: '500',
  },
  
  publisherLabel: {
    color: '#bbb',
    fontSize: 13,
  },
  
  publisherName: {
    color: '#fff',
    fontWeight: '500',
  },
  
  // Instagram-style footer
  instagramFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  instagramFooterActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  instagramFooterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  
  instagramActionCount: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 6,
  },
  ratingSelector: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 15,
    padding: 15,
    marginVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  
  rateLabelText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  
  interactiveStars: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 8,
  },
  
  starTouchable: {
    padding: 5,
  },
  
  ratingValue: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 5,
  },
  rateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  rateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 5,
  },
  // Add to the StyleSheet
  reviewContentContainer: {
    padding: 15,
  },
  
  productActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginVertical: 10,
    paddingHorizontal: 15,
  },
  starsAndRateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },

  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  starsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },

  rateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.5)',
  },
  
  whatWouldYouDoContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 12,
    padding: 12,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  whatWouldYouDoTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },

  confessionOptionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  confessionOptionButton: {
    flex: 1,
    backgroundColor: 'rgba(50, 50, 50, 0.8)',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },

  selectedConfessionOption: {
    backgroundColor: 'rgba(76, 175, 80, 0.3)',
    borderColor: '#4CAF50',
  },

  confessionOptionText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
  },

  selectedOptionText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },

  selectedVoteCount: {
    color: '#4CAF50',
    fontWeight: '600',
  },

  confessionOptionDivider: {
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// Interactive rating component
const RatingSelector = ({ initialRating = 0, onRatingChange }: { initialRating: number, onRatingChange: (rating: number) => void }) => {
  const [rating, setRating] = useState(initialRating);
  
  const handleRatingPress = (selectedRating: number) => {
    setRating(selectedRating);
    if (onRatingChange) {
      onRatingChange(selectedRating);
    }
  };
  
  return (
    <View style={styles.ratingSelector}>
      <Text style={styles.rateLabelText}>Rate this item:</Text>
      <View style={styles.interactiveStars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity 
            key={`select-star-${star}`} 
            onPress={() => handleRatingPress(star)}
            style={styles.starTouchable}
          >
            <MaterialIcons 
              name={rating >= star ? "star" : "star-border"} 
              size={30} 
              color="#FFD700" 
            />
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.ratingValue}>{rating > 0 ? rating.toFixed(1) : 'Not rated'}</Text>
    </View>
  );
};

export default QuickReadsScreen; 