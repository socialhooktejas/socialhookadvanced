import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  ScrollView,
  Image,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
  Modal,
  Vibration,
  PanResponder,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Slider from '@react-native-community/slider';
import { CropView } from 'react-native-image-crop-tools';

// Define navigation prop type
type ImageEditorNavigationProp = StackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const HEADER_HEIGHT = 60;
const BOTTOM_TOOLBAR_HEIGHT = 180; // Increased from 120 to give more space
const MAIN_TOOLBAR_HEIGHT = 100; // Increased from 80

interface Filter {
  id: string;
  name: string;
  preview: string;
  intensity: number;
  css: string;
  gradient?: string;
  category?: 'basic' | 'portrait' | 'landscape' | 'food' | 'monochrome' | 'vintage';
  premium?: boolean;
}

interface Adjustment {
  id: string;
  name: string;
  icon: string;
  min: number;
  max: number;
  default: number;
  value: number;
  category: 'basic' | 'color' | 'creative' | 'advanced';
  premium?: boolean;
}

interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  fontFamily: string;
  rotation: number;
  scale: number;
  opacity: number;
}

interface Effect {
  id: string;
  name: string;
  icon: string;
  preview: string;
  css: string;
  intensity: number;
}

interface DoodlePath {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
  opacity: number;
}

interface Sticker {
  id: string;
  emoji: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

interface HistoryState {
  selectedFilter: string;
  filterIntensity: number;
  adjustments: Adjustment[];
  textOverlays: TextOverlay[];
  selectedEffect: string;
  effectIntensity: number;
  doodlePaths: DoodlePath[];
  stickers: Sticker[];
}

const ImageEditorScreen = () => {
  const navigation = useNavigation<ImageEditorNavigationProp>();
  const route = useRoute();
  const { imageUri } = route.params as { imageUri: string };
  
  // State management
  const [selectedTool, setSelectedTool] = useState<'filters' | 'adjust' | 'crop' | 'text' | 'effects' | 'eraser' | 'doodle' | 'sticker'>('filters');
  const [selectedFilter, setSelectedFilter] = useState<string>('none');
  const [filterIntensity, setFilterIntensity] = useState(100);
  const [selectedEffect, setSelectedEffect] = useState<string>('none');
  const [effectIntensity, setEffectIntensity] = useState(100);
  const [showOriginal, setShowOriginal] = useState(false);
  const [adjustments, setAdjustments] = useState<Adjustment[]>([
    // Basic adjustments
    { 
      id: 'brightness', 
      name: 'Brightness', 
      icon: 'brightness-6', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'basic'
    },
    { 
      id: 'contrast', 
      name: 'Contrast', 
      icon: 'contrast', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'basic'
    },
    { 
      id: 'exposure', 
      name: 'Exposure', 
      icon: 'exposure', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'basic'
    },
    { 
      id: 'highlights', 
      name: 'Highlights', 
      icon: 'highlight', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'basic'
    },
    { 
      id: 'shadows', 
      name: 'Shadows', 
      icon: 'brightness-4', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'basic'
    },
    
    // Color adjustments
    { 
      id: 'saturation', 
      name: 'Saturation', 
      icon: 'palette', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'color'
    },
    { 
      id: 'warmth', 
      name: 'Warmth', 
      icon: 'wb-sunny', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'color'
    },
    { 
      id: 'tint', 
      name: 'Tint', 
      icon: 'color-lens', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'color'
    },
    { 
      id: 'vibrance', 
      name: 'Vibrance', 
      icon: 'tonality', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'color',
      premium: true
    },
    { 
      id: 'hue', 
      name: 'Hue', 
      icon: 'invert-colors', 
      min: -180, 
      max: 180, 
      default: 0, 
      value: 0,
      category: 'color',
      premium: true
    },
    
    // Creative adjustments
    { 
      id: 'vignette', 
      name: 'Vignette', 
      icon: 'vignette', 
      min: 0, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'creative'
    },
    { 
      id: 'grain', 
      name: 'Grain', 
      icon: 'grain', 
      min: 0, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'creative'
    },
    { 
      id: 'fade', 
      name: 'Fade', 
      icon: 'blur-on', 
      min: 0, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'creative'
    },
    { 
      id: 'clarity', 
      name: 'Clarity', 
      icon: 'texture', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'creative',
      premium: true
    },
    
    // Advanced adjustments
    { 
      id: 'sharpness', 
      name: 'Sharpness', 
      icon: 'details', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'advanced'
    },
    { 
      id: 'whiteBalance', 
      name: 'White Bal', 
      icon: 'wb-auto', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'advanced'
    },
    { 
      id: 'blacks', 
      name: 'Blacks', 
      icon: 'brightness-1', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'advanced'
    },
    { 
      id: 'whites', 
      name: 'Whites', 
      icon: 'brightness-5', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'advanced'
    },
    { 
      id: 'dehaze', 
      name: 'Dehaze', 
      icon: 'filter-drama', 
      min: -100, 
      max: 100, 
      default: 0, 
      value: 0,
      category: 'advanced',
      premium: true
    },
  ]);
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([]);
  const [doodlePaths, setDoodlePaths] = useState<DoodlePath[]>([]);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [showTextModal, setShowTextModal] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [selectedTextColor, setSelectedTextColor] = useState('#FFFFFF');
  const [selectedAdjustment, setSelectedAdjustment] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [isDoodling, setIsDoodling] = useState(false);
  const [doodleColor, setDoodleColor] = useState('#FFFFFF');
  const [doodleWidth, setDoodleWidth] = useState(5);
  const [currentDoodlePath, setCurrentDoodlePath] = useState<{ x: number; y: number }[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [showStickerModal, setShowStickerModal] = useState(false);
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<'all' | 'basic' | 'portrait' | 'landscape' | 'food' | 'monochrome' | 'vintage'>('all');
  const [selectedAdjustmentCategory, setSelectedAdjustmentCategory] = useState<'all' | 'basic' | 'color' | 'creative' | 'advanced'>('all');
  const [realTimePreview, setRealTimePreview] = useState(true);
  
  // Add zoom state and refs
  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const lastGestureDist = useRef(0);
  const lastX = useRef(0);
  const lastY = useRef(0);
  
  // History management
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // Animations
  const filterPreviewAnim = useRef(new Animated.Value(1)).current;
  const saveButtonScale = useRef(new Animated.Value(1)).current;
  const toolbarSlideAnim = useRef(new Animated.Value(0)).current;
  
  // Professional filters with enhanced visual design and categorization
  const filters: Filter[] = useMemo(() => [
    { 
      id: 'none', 
      name: 'Original', 
      preview: '📷', 
      intensity: 100, 
      css: '',
      gradient: 'linear-gradient(45deg, #666, #999)',
      category: 'basic'
    },
    // Basic filters
    { 
      id: 'vivid', 
      name: 'Vivid', 
      preview: '🌈', 
      intensity: 100, 
      css: 'saturate(1.4) contrast(1.15) brightness(1.05)',
      gradient: 'linear-gradient(45deg, #ff6b6b, #4ecdc4)',
      category: 'basic'
    },
    { 
      id: 'dramatic', 
      name: 'Dramatic', 
      preview: '🎭', 
      intensity: 100, 
      css: 'contrast(1.35) brightness(0.9) saturate(1.25) hue-rotate(5deg)',
      gradient: 'linear-gradient(45deg, #2c3e50, #fd79a8)',
      category: 'basic'
    },
    { 
      id: 'brilliant', 
      name: 'Brilliant', 
      preview: '✨', 
      intensity: 100, 
      css: 'brightness(1.1) contrast(1.2) saturate(1.3)',
      gradient: 'linear-gradient(45deg, #ffecd2, #fcb69f)',
      category: 'basic'
    },
    
    // Portrait optimized filters
    { 
      id: 'smooth', 
      name: 'Smooth', 
      preview: '👤', 
      intensity: 100, 
      css: 'brightness(1.05) contrast(1.1) saturate(1.1) blur(0.3px)',
      gradient: 'linear-gradient(45deg, #a18cd1, #fbc2eb)',
      category: 'portrait'
    },
    { 
      id: 'glow', 
      name: 'Glow', 
      preview: '🌟', 
      intensity: 100, 
      css: 'brightness(1.15) contrast(0.9) saturate(1.2) sepia(0.15)',
      gradient: 'linear-gradient(45deg, #fdcbf1, #e6dee9)',
      category: 'portrait'
    },
    { 
      id: 'soft', 
      name: 'Soft', 
      preview: '🧸', 
      intensity: 100, 
      css: 'contrast(0.95) brightness(1.1) saturate(0.9) sepia(0.1)',
      gradient: 'linear-gradient(45deg, #d5d4d0, #d5d4d0, #eeeeec)',
      category: 'portrait'
    },
    { 
      id: 'rosy', 
      name: 'Rosy', 
      preview: '🌹', 
      intensity: 100, 
      css: 'brightness(1.05) contrast(1.05) saturate(1.1) sepia(0.2) hue-rotate(330deg)',
      gradient: 'linear-gradient(45deg, #ff9a9e, #fad0c4)',
      category: 'portrait',
      premium: true
    },
    
    // Landscape optimized filters
    { 
      id: 'vista', 
      name: 'Vista', 
      preview: '🏞️', 
      intensity: 100, 
      css: 'brightness(1.15) contrast(1.25) saturate(1.4)',
      gradient: 'linear-gradient(45deg, #2af598, #009efd)',
      category: 'landscape'
    },
    { 
      id: 'sunset', 
      name: 'Sunset', 
      preview: '🌅', 
      intensity: 100, 
      css: 'brightness(1.05) contrast(1.2) saturate(1.3) sepia(0.3) hue-rotate(5deg)',
      gradient: 'linear-gradient(45deg, #f6d365, #fda085)',
      category: 'landscape'
    },
    { 
      id: 'forest', 
      name: 'Forest', 
      preview: '🌲', 
      intensity: 100, 
      css: 'brightness(0.95) contrast(1.15) saturate(1.2) hue-rotate(340deg)',
      gradient: 'linear-gradient(45deg, #0ba360, #3cba92)',
      category: 'landscape',
      premium: true
    },
    
    // Food optimized filters
    { 
      id: 'yum', 
      name: 'Yum', 
      preview: '🍕', 
      intensity: 100, 
      css: 'brightness(1.1) contrast(1.3) saturate(1.6)',
      gradient: 'linear-gradient(45deg, #f9d423, #ff4e50)',
      category: 'food'
    },
    { 
      id: 'delicious', 
      name: 'Delicious', 
      preview: '🍦', 
      intensity: 100, 
      css: 'brightness(1.15) contrast(1.15) saturate(1.3) hue-rotate(355deg)',
      gradient: 'linear-gradient(45deg, #ff9a9e, #fecfef)',
      category: 'food'
    },
    
    // Monochrome filters
    { 
      id: 'mono', 
      name: 'B&W', 
      preview: '⚫', 
      intensity: 100, 
      css: 'grayscale(1) contrast(1.15) brightness(1.05)',
      gradient: 'linear-gradient(45deg, #000, #fff)',
      category: 'monochrome'
    },
    { 
      id: 'silvertone', 
      name: 'Silver', 
      preview: '🔘', 
      intensity: 100, 
      css: 'grayscale(1) contrast(1.25) brightness(1.1) sepia(0.1)',
      gradient: 'linear-gradient(45deg, #bdc3c7, #ecf0f1)',
      category: 'monochrome'
    },
    { 
      id: 'noir', 
      name: 'Noir', 
      preview: '🖤', 
      intensity: 100, 
      css: 'grayscale(1) contrast(1.5) brightness(0.8) sepia(0.2)',
      gradient: 'linear-gradient(45deg, #2c3e50, #34495e)',
      category: 'monochrome'
    },
    { 
      id: 'duotone', 
      name: 'Duotone', 
      preview: '🔵', 
      intensity: 100, 
      css: 'grayscale(1) contrast(1.2) sepia(0.8) hue-rotate(200deg)',
      gradient: 'linear-gradient(45deg, #3498db, #8e44ad)',
      category: 'monochrome',
      premium: true
    },
    
    // Vintage filters
    { 
      id: 'vintage', 
      name: 'Vintage', 
      preview: '📸', 
      intensity: 100, 
      css: 'sepia(0.6) contrast(1.2) brightness(1.15) saturate(0.9)',
      gradient: 'linear-gradient(45deg, #d4a574, #f4e4bc)',
      category: 'vintage'
    },
    { 
      id: 'fade', 
      name: 'Fade', 
      preview: '🌫️', 
      intensity: 100, 
      css: 'contrast(0.85) brightness(1.25) saturate(0.7)',
      gradient: 'linear-gradient(45deg, #e0e0e0, #f5f5f5)',
      category: 'vintage'
    },
    { 
      id: 'cinema', 
      name: 'Cinema', 
      preview: '🎬', 
      intensity: 100, 
      css: 'contrast(1.3) brightness(0.95) saturate(1.1) sepia(0.15)',
      gradient: 'linear-gradient(45deg, #1e3c72, #2a5298)',
      category: 'vintage'
    },
    { 
      id: 'retro', 
      name: 'Retro', 
      preview: '📺', 
      intensity: 100, 
      css: 'sepia(0.4) contrast(1.3) brightness(0.9) hue-rotate(20deg)',
      gradient: 'linear-gradient(45deg, #f83600, #f9d423)',
      category: 'vintage',
      premium: true
    },
  ], []);

  // Professional effects with enhanced visual design
  const effects: Effect[] = useMemo(() => [
    { 
      id: 'none', 
      name: 'None', 
      icon: 'clear', 
      preview: '✨', 
      css: '',
      intensity: 100
    },
    { 
      id: 'blur', 
      name: 'Blur', 
      icon: 'blur-on', 
      preview: '🌫️', 
      css: 'blur(2px)',
      intensity: 100
    },
    { 
      id: 'sharpen', 
      name: 'Sharpen', 
      icon: 'details', 
      preview: '🔍', 
      css: 'contrast(1.3) brightness(1.05)',
      intensity: 100
    },
    { 
      id: 'emboss', 
      name: 'Emboss', 
      icon: 'texture', 
      preview: '🏔️', 
      css: 'contrast(2) brightness(0.8) grayscale(0.3)',
      intensity: 100
    },
    { 
      id: 'neon', 
      name: 'Neon', 
      icon: 'highlight', 
      preview: '💫', 
      css: 'saturate(2) brightness(1.3) contrast(1.5) hue-rotate(90deg)',
      intensity: 100
    },
    { 
      id: 'pixelate', 
      name: 'Pixel', 
      icon: 'apps', 
      preview: '🎮', 
      css: 'contrast(1.2) saturate(1.1)',
      intensity: 100
    },
    { 
      id: 'oil', 
      name: 'Oil Paint', 
      icon: 'brush', 
      preview: '🎨', 
      css: 'saturate(1.3) contrast(1.2) blur(0.3px)',
      intensity: 100
    },
    { 
      id: 'duotone', 
      name: 'Duotone', 
      icon: 'gradient', 
      preview: '🎭', 
      css: 'grayscale(0.5) sepia(0.8) hue-rotate(180deg)',
      intensity: 100
    },
    { 
      id: 'glitch', 
      name: 'Glitch', 
      icon: 'flash-on', 
      preview: '⚡', 
      css: 'saturate(1.5) contrast(1.5) hue-rotate(45deg)',
      intensity: 100
    },
    { 
      id: 'cinema', 
      name: 'Cinema', 
      icon: 'movie', 
      preview: '🎬', 
      css: 'contrast(1.2) brightness(0.9) saturate(1.2) sepia(0.15)',
      intensity: 100
    },
    { 
      id: 'polaroid', 
      name: 'Polaroid', 
      icon: 'camera-alt', 
      preview: '📷', 
      css: 'contrast(1.15) brightness(1.1) saturate(1.1) sepia(0.2)',
      intensity: 100
    },
    { 
      id: 'nightvision', 
      name: 'Night', 
      icon: 'nightlight', 
      preview: '🌙', 
      css: 'hue-rotate(120deg) saturate(1.5) brightness(0.8) contrast(1.5)',
      intensity: 100
    },
    { 
      id: 'thermal', 
      name: 'Thermal', 
      icon: 'whatshot', 
      preview: '🔥', 
      css: 'saturate(3) hue-rotate(290deg) contrast(1.5)',
      intensity: 100
    },
    { 
      id: 'xpro', 
      name: 'X-Pro', 
      icon: 'camera', 
      preview: '📸', 
      css: 'sepia(0.4) saturate(1.5) contrast(1.3) brightness(0.8)',
      intensity: 100
    }
  ], []);

  // History management functions
  const saveToHistory = useCallback(() => {
    const currentState: HistoryState = {
      selectedFilter,
      filterIntensity,
      adjustments: [...adjustments],
      textOverlays: [...textOverlays],
      selectedEffect,
      effectIntensity,
      doodlePaths: [...doodlePaths],
      stickers: [...stickers],
    };
    
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(currentState);
    
    // Limit history to 20 states
    if (newHistory.length > 20) {
      newHistory.shift();
    } else {
      setHistoryIndex(historyIndex + 1);
    }
    
    setHistory(newHistory);
  }, [selectedFilter, filterIntensity, adjustments, textOverlays, selectedEffect, effectIntensity, doodlePaths, stickers, history, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      setSelectedFilter(prevState.selectedFilter);
      setFilterIntensity(prevState.filterIntensity);
      setAdjustments(prevState.adjustments);
      setTextOverlays(prevState.textOverlays);
      setSelectedEffect(prevState.selectedEffect);
      setEffectIntensity(prevState.effectIntensity);
      setDoodlePaths(prevState.doodlePaths);
      setStickers(prevState.stickers);
      setHistoryIndex(historyIndex - 1);
      Vibration.vibrate(30);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      setSelectedFilter(nextState.selectedFilter);
      setFilterIntensity(nextState.filterIntensity);
      setAdjustments(nextState.adjustments);
      setTextOverlays(nextState.textOverlays);
      setSelectedEffect(nextState.selectedEffect);
      setEffectIntensity(nextState.effectIntensity);
      setDoodlePaths(nextState.doodlePaths);
      setStickers(nextState.stickers);
      setHistoryIndex(historyIndex + 1);
      Vibration.vibrate(30);
    }
  }, [history, historyIndex]);

  // Initialize history
  useEffect(() => {
    if (history.length === 0) {
      saveToHistory();
    }
  }, [history.length, saveToHistory]);

  // Handle before/after preview
  const handleBeforeAfterPreview = useCallback((show: boolean) => {
    setShowOriginal(show);
    Animated.timing(filterPreviewAnim, {
      toValue: show ? 0.6 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [filterPreviewAnim]);

  // Add function to create the image pan responder for zoom and pan
  const createImagePanResponder = useCallback(() => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2;
      },
      onPanResponderGrant: (evt) => {
        const touches = evt.nativeEvent.touches;
        
        // Store initial position for panning
        if (touches.length === 1) {
          lastX.current = translateX;
          lastY.current = translateY;
        }
        
        // Store initial distance for pinch
        if (touches.length === 2) {
          const dx = touches[0].pageX - touches[1].pageX;
          const dy = touches[0].pageY - touches[1].pageY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          lastGestureDist.current = dist;
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;
        
        // Handle pan (1 finger)
        if (touches.length === 1 && scale > 1) {
          // Only allow panning when zoomed in
          const maxOffsetX = (scale - 1) * SCREEN_WIDTH / 2;
          const maxOffsetY = (scale - 1) * (SCREEN_HEIGHT - HEADER_HEIGHT - MAIN_TOOLBAR_HEIGHT - BOTTOM_TOOLBAR_HEIGHT) / 2;
          
          // Calculate new position with boundaries
          const newX = lastX.current + gestureState.dx;
          const newY = lastY.current + gestureState.dy;
          
          // Apply constraints to keep image in view
          setTranslateX(Math.max(-maxOffsetX, Math.min(maxOffsetX, newX)));
          setTranslateY(Math.max(-maxOffsetY, Math.min(maxOffsetY, newY)));
        }
        
        // Handle pinch (2 fingers)
        if (touches.length === 2) {
          const dx = touches[0].pageX - touches[1].pageX;
          const dy = touches[0].pageY - touches[1].pageY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          // Calculate new scale factor
          const newScale = scale * (dist / lastGestureDist.current);
          
          // Apply constraints (min 0.5, max 3)
          const constrainedScale = Math.max(0.5, Math.min(3, newScale));
          setScale(constrainedScale);
          
          // Update last gesture distance
          lastGestureDist.current = dist;
          
          // Reset translation if zooming out to normal
          if (constrainedScale <= 1) {
            setTranslateX(0);
            setTranslateY(0);
          }
        }
      },
      onPanResponderRelease: () => {
        // Reset to original scale if below 1
        if (scale < 1) {
          setScale(1);
          setTranslateX(0);
          setTranslateY(0);
        }
      }
    });
  }, [scale, translateX, translateY]);

  // Function to reset zoom
  const resetZoom = useCallback(() => {
    setScale(1);
    setTranslateX(0);
    setTranslateY(0);
  }, []);

  // Generate real-time CSS filter string
  const generateFilterCSS = useCallback(() => {
    const filterParts = [];
    
    // Apply selected filter with intensity
    if (selectedFilter !== 'none') {
      const filter = filters.find(f => f.id === selectedFilter);
      if (filter?.css) {
        const intensity = filterIntensity / 100;
        if (intensity < 1) {
          // Blend with original by reducing filter strength
          const adjustedCSS = filter.css.replace(/\d*\.?\d+/g, (match) => {
            const value = parseFloat(match);
            if (value > 1) {
              return (1 + (value - 1) * intensity).toString();
            } else if (value < 1 && value > 0) {
              return (value * intensity + (1 - intensity)).toString();
            } else if (value < 0) {
              return (value * intensity).toString();
            }
            return match;
          });
          filterParts.push(adjustedCSS);
        } else {
          filterParts.push(filter.css);
        }
      }
    }

    // Apply selected effect with intensity
    if (selectedEffect !== 'none') {
      const effect = effects.find(e => e.id === selectedEffect);
      if (effect?.css) {
        const intensity = effectIntensity / 100;
        if (intensity < 1) {
          const adjustedCSS = effect.css.replace(/\d*\.?\d+/g, (match) => {
            const value = parseFloat(match);
            if (value > 1) {
              return (1 + (value - 1) * intensity).toString();
            } else if (value < 1 && value > 0) {
              return (value * intensity + (1 - intensity)).toString();
            } else if (value < 0) {
              return (value * intensity).toString();
            }
            return match;
          });
          filterParts.push(adjustedCSS);
        } else {
          filterParts.push(effect.css);
        }
      }
    }
    
    // Apply adjustments with improved precision
    adjustments.forEach(adj => {
      if (adj.value !== adj.default) {
        const normalizedValue = adj.value / 100; // Convert to decimal for easier calculations
        
        switch (adj.id) {
          case 'brightness':
            // Scale from 0.5 to 1.5 for better range
            filterParts.push(`brightness(${1 + normalizedValue})`);
            break;
          case 'contrast':
            // Scale from 0.5 to 1.5 for better range
            filterParts.push(`contrast(${1 + normalizedValue})`);
            break;
          case 'saturation':
            // Allow full desaturation to 0 and up to 2x saturation
            filterParts.push(`saturate(${Math.max(0, 1 + normalizedValue)})`);
            break;
          case 'exposure':
            // More sensitive than brightness
            filterParts.push(`brightness(${1 + normalizedValue * 1.5})`);
            break;
          case 'highlights':
            // Approximation using brightness and contrast together
            if (normalizedValue > 0) {
              filterParts.push(`brightness(${1 + normalizedValue * 0.3}) contrast(${1 + normalizedValue * 0.2})`);
            } else {
              filterParts.push(`brightness(${1 + normalizedValue * 0.2}) contrast(${1 + normalizedValue * 0.1})`);
            }
            break;
          case 'shadows':
            // Approximation using brightness and contrast together
            if (normalizedValue > 0) {
              filterParts.push(`brightness(${1 + normalizedValue * 0.2}) contrast(${1 - normalizedValue * 0.1})`);
            } else {
              filterParts.push(`brightness(${1 + normalizedValue * 0.3}) contrast(${1 - normalizedValue * 0.2})`);
            }
            break;
          case 'warmth':
            // Use sepia for warmth and bluish hue-rotate for cooling
            if (normalizedValue > 0) {
              filterParts.push(`sepia(${normalizedValue})`);
            } else {
              filterParts.push(`hue-rotate(${normalizedValue * -60}deg)`);
            }
            break;
          case 'tint':
            // Tint shifts the hue
            filterParts.push(`hue-rotate(${adj.value * 1.8}deg)`);
            break;
          case 'sharpness':
            // Approximate sharpness with contrast
            filterParts.push(`contrast(${1 + normalizedValue * 0.5})`);
            break;
          case 'vignette':
            // Vignette would need a custom implementation with box-shadow or radial-gradient
            // This is just a placeholder as CSS filters don't have vignette
            break;
          case 'vibrance':
            // Approximation using saturation but less intense on already saturated colors
            if (normalizedValue > 0) {
              filterParts.push(`saturate(${1 + normalizedValue * 0.7})`);
            } else {
              filterParts.push(`saturate(${1 + normalizedValue})`);
            }
            break;
          case 'hue':
            // Direct hue rotation
            filterParts.push(`hue-rotate(${adj.value}deg)`);
            break;
          case 'grain':
            // Approximation using contrast and brightness
            if (normalizedValue > 0) {
              // We can't really do grain with CSS filters alone
              filterParts.push(`contrast(${1 + normalizedValue * 0.05})`);
            }
            break;
          case 'fade':
            // Fade reduces contrast and increases brightness slightly
            filterParts.push(`contrast(${1 - normalizedValue * 0.5}) brightness(${1 + normalizedValue * 0.1})`);
            break;
          case 'clarity':
            // Approximation using contrast
            filterParts.push(`contrast(${1 + normalizedValue * 0.3})`);
            break;
          case 'whiteBalance':
            // Approximate with hue rotation
            filterParts.push(`hue-rotate(${normalizedValue * 30}deg)`);
            break;
          case 'blacks':
            // Approximate with brightness and contrast
            if (normalizedValue > 0) {
              filterParts.push(`brightness(${1 + normalizedValue * 0.1}) contrast(${1 + normalizedValue * 0.2})`);
            } else {
              filterParts.push(`brightness(${1 + normalizedValue * 0.2}) contrast(${1 + normalizedValue * 0.1})`);
            }
            break;
          case 'whites':
            // Approximate with brightness focusing on highlights
            filterParts.push(`brightness(${1 + normalizedValue * 0.2})`);
            break;
          case 'dehaze':
            // Approximate with contrast and brightness
            filterParts.push(`contrast(${1 + normalizedValue * 0.3}) brightness(${1 + normalizedValue * 0.1})`);
            break;
        }
      }
    });
    
    return filterParts.join(' ');
  }, [selectedFilter, filterIntensity, selectedEffect, effectIntensity, adjustments, filters, effects]);
  
  // Handle filter selection with animation
  const handleFilterSelect = useCallback((filterId: string) => {
    if (filterId === selectedFilter) return;
    
    Vibration.vibrate(50);
    
    // Animate filter transition
    Animated.sequence([
      Animated.timing(filterPreviewAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(filterPreviewAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
    
    setSelectedFilter(filterId);
    setFilterIntensity(100);
    saveToHistory();
  }, [selectedFilter, filterPreviewAnim, saveToHistory]);
  
  // Handle effect selection
  const handleEffectSelect = useCallback((effectId: string) => {
    if (effectId === selectedEffect) return;
    
    Vibration.vibrate(50);
    setSelectedEffect(effectId);
    setEffectIntensity(100);
    saveToHistory();
  }, [selectedEffect, saveToHistory]);
  
  // Update the handleAdjustmentChange function for better responsiveness
  const handleAdjustmentChange = useCallback((type: string, value: number) => {
    if (adjustmentDebounceTimer.current) {
      clearTimeout(adjustmentDebounceTimer.current);
    }
    
    // Update the local state immediately for UI responsiveness
    setAdjustments(prev => ({
      ...prev,
      [type]: value
    }));
    
    // Debounce the history save
    adjustmentDebounceTimer.current = setTimeout(() => {
      saveToHistory();
    }, 500);
  }, [saveToHistory]);

  // Handle adjustment change complete (for history)
  const handleAdjustmentChangeComplete = useCallback(() => {
    saveToHistory();
  }, [saveToHistory]);
  
  // Handle text overlay
  const handleAddText = useCallback(() => {
    setTextInput('');
    setShowTextModal(true);
  }, []);
  
  const handleSaveText = useCallback(() => {
    if (textInput.trim()) {
      const imageContainerHeight = SCREEN_HEIGHT - HEADER_HEIGHT - BOTTOM_TOOLBAR_HEIGHT;
      const newText: TextOverlay = {
        id: Date.now().toString(),
        text: textInput.trim(),
        x: SCREEN_WIDTH / 2,
        y: imageContainerHeight / 2,
        fontSize: 24,
        color: selectedTextColor,
        fontFamily: 'System',
        rotation: 0,
        scale: 1,
        opacity: 1,
      };
      setTextOverlays(prev => [...prev, newText]);
      setShowTextModal(false);
      setTextInput('');
      saveToHistory();
      Vibration.vibrate(50);
    }
  }, [textInput, selectedTextColor, saveToHistory]);

  // Handle text drag with PanResponder
  const createTextPanResponder = useCallback((textId: string) => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setSelectedTextId(textId);
        Vibration.vibrate(30);
      },
      onPanResponderMove: (evt, gestureState) => {
        const { dx, dy } = gestureState;
        setTextOverlays(prev => 
          prev.map(text => {
            if (text.id === textId) {
              return {
                ...text,
                x: Math.max(50, Math.min(SCREEN_WIDTH - 50, text.x + dx)),
                y: Math.max(50, Math.min(SCREEN_HEIGHT - HEADER_HEIGHT - BOTTOM_TOOLBAR_HEIGHT - 50, text.y + dy))
              };
            }
            return text;
          })
        );
      },
      onPanResponderRelease: () => {
        // Optional: Add snap to grid or bounds checking
      },
    });
  }, []);

  // Handle text deletion
  const handleDeleteText = useCallback((textId: string) => {
    setTextOverlays(prev => prev.filter(text => text.id !== textId));
    setSelectedTextId(null);
    saveToHistory();
  }, [saveToHistory]);
  
  // Handle save with animation
  const handleSave = useCallback(() => {
    Animated.sequence([
      Animated.timing(saveButtonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(saveButtonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setIsProcessing(true);
    
    // Simulate processing time
    setTimeout(() => {
      setIsProcessing(false);
      
      // Navigate to CreatePostScreen with the edited image
      navigation.navigate('CreatePostScreen', {
        mediaType: 'image',
        editedUri: imageUri // In a real app, this would be the processed image with all edits
      });
    }, 2000);
  }, [navigation, saveButtonScale, imageUri]);
  
  // Handle reset
  const handleReset = useCallback(() => {
    Alert.alert(
      'Reset All Changes',
      'Are you sure you want to reset all your edits? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setSelectedFilter('none');
            setFilterIntensity(100);
            setAdjustments(prev => prev.map(adj => ({ ...adj, value: adj.default })));
            setTextOverlays([]);
            setSelectedEffect('none');
            setEffectIntensity(100);
            setDoodlePaths([]);
            setStickers([]);
            setSelectedAdjustment(null);
            setSelectedTextId(null);
            saveToHistory();
            Vibration.vibrate(100);
          },
        },
      ]
    );
  }, [saveToHistory]);
  
  // Tool selection animation
  useEffect(() => {
    Animated.spring(toolbarSlideAnim, {
      toValue: selectedTool === 'adjust' ? 1 : 0,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  }, [selectedTool, toolbarSlideAnim]);
  
  // Render movable text overlay
  const renderMovableText = useCallback((textOverlay: TextOverlay) => {
    const panResponder = createTextPanResponder(textOverlay.id);
    const isSelected = selectedTextId === textOverlay.id;
    
    return (
      <Animated.View
        key={textOverlay.id}
        style={[
          styles.movableTextContainer,
          {
            left: textOverlay.x - 50,
            top: textOverlay.y - 12,
            transform: [
              { rotate: `${textOverlay.rotation}deg` },
              { scale: textOverlay.scale },
            ],
            opacity: textOverlay.opacity,
          },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={[
          styles.textOverlay,
          isSelected && styles.selectedTextOverlay
        ]}>
          <Text
            style={[
              styles.overlayText,
              {
                fontSize: textOverlay.fontSize,
                color: textOverlay.color,
                fontFamily: textOverlay.fontFamily,
              },
            ]}
          >
            {textOverlay.text}
          </Text>
          {isSelected && (
            <TouchableOpacity
              style={styles.deleteTextButton}
              onPress={() => handleDeleteText(textOverlay.id)}
            >
              <MaterialIcons name="close" size={16} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    );
  }, [selectedTextId, createTextPanResponder, handleDeleteText]);

  // Render doodle path
  const renderDoodlePath = useCallback((path: DoodlePath) => {
    if (path.points.length < 2) return null;
    
    return (
      <View key={path.id} style={styles.doodlePathContainer}>
        {/* This would need a proper SVG implementation for production */}
        <View style={styles.doodlePath}>
          {path.points.map((point, index) => (
            <View
              key={index}
              style={[
                styles.doodlePoint,
                {
                  left: point.x - path.width / 2,
                  top: point.y - path.width / 2,
                  width: path.width,
                  height: path.width,
                  backgroundColor: path.color,
                  opacity: path.opacity,
                },
              ]}
            />
          ))}
        </View>
      </View>
    );
  }, []);

  // Render current doodle being drawn
  const renderCurrentDoodle = useCallback(() => {
    if (currentDoodlePath.length < 2) return null;
    
    return (
      <View style={styles.doodlePathContainer}>
        <View style={styles.doodlePath}>
          {currentDoodlePath.map((point, index) => (
            <View
              key={index}
              style={[
                styles.doodlePoint,
                {
                  left: point.x - doodleWidth / 2,
                  top: point.y - doodleWidth / 2,
                  width: doodleWidth,
                  height: doodleWidth,
                  backgroundColor: doodleColor,
                  opacity: 0.8,
                },
              ]}
            />
          ))}
        </View>
      </View>
    );
  }, [currentDoodlePath, doodleWidth, doodleColor]);

  // Create sticker pan responder
  const createStickerPanResponder = useCallback((stickerId: string) => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setSelectedStickerId(stickerId);
        Vibration.vibrate(30);
      },
      onPanResponderMove: (evt, gestureState) => {
        const { dx, dy } = gestureState;
        setStickers(prev => 
          prev.map(sticker => {
            if (sticker.id === stickerId) {
              return {
                ...sticker,
                x: Math.max(25, Math.min(SCREEN_WIDTH - 25, sticker.x + dx)),
                y: Math.max(25, Math.min(SCREEN_HEIGHT - HEADER_HEIGHT - BOTTOM_TOOLBAR_HEIGHT - 25, sticker.y + dy))
              };
            }
            return sticker;
          })
        );
      },
      onPanResponderRelease: () => {
        saveToHistory();
      },
    });
  }, [saveToHistory]);

  // Sticker deletion handler
  const handleDeleteSticker = useCallback((stickerId: string) => {
    setStickers(prev => prev.filter(sticker => sticker.id !== stickerId));
    setSelectedStickerId(null);
    saveToHistory();
  }, [saveToHistory]);

  // Render movable sticker
  const renderMovableSticker = useCallback((sticker: Sticker) => {
    const panResponder = createStickerPanResponder(sticker.id);
    const isSelected = selectedStickerId === sticker.id;
    
    return (
      <Animated.View
        key={sticker.id}
        style={[
          styles.movableStickerContainer,
          {
            left: sticker.x - 25,
            top: sticker.y - 25,
            transform: [
              { rotate: `${sticker.rotation}deg` },
              { scale: sticker.scale },
            ],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={[
          styles.stickerOverlay,
          isSelected && styles.selectedStickerOverlay
        ]}>
          <Text style={styles.stickerEmoji}>{sticker.emoji}</Text>
          {isSelected && (
            <TouchableOpacity
              style={styles.deleteStickerButton}
              onPress={() => handleDeleteSticker(sticker.id)}
            >
              <MaterialIcons name="close" size={12} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    );
  }, [selectedStickerId, createStickerPanResponder, handleDeleteSticker]);

  // Doodle functionality
  const createDoodlePanResponder = useCallback(() => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => selectedTool === 'doodle',
      onMoveShouldSetPanResponder: () => selectedTool === 'doodle',
      onPanResponderGrant: (evt) => {
        if (selectedTool === 'doodle') {
          const { locationX, locationY } = evt.nativeEvent;
          setCurrentDoodlePath([{ x: locationX, y: locationY }]);
          setIsDoodling(true);
          Vibration.vibrate(20);
        }
      },
      onPanResponderMove: (evt) => {
        if (selectedTool === 'doodle' && isDoodling) {
          const { locationX, locationY } = evt.nativeEvent;
          setCurrentDoodlePath(prev => [...prev, { x: locationX, y: locationY }]);
        }
      },
      onPanResponderRelease: () => {
        if (selectedTool === 'doodle' && isDoodling && currentDoodlePath.length > 1) {
          const newPath: DoodlePath = {
            id: Date.now().toString(),
            points: [...currentDoodlePath],
            color: doodleColor,
            width: doodleWidth,
            opacity: 1,
          };
          setDoodlePaths(prev => [...prev, newPath]);
          setCurrentDoodlePath([]);
          setIsDoodling(false);
          saveToHistory();
        }
      },
    });
  }, [selectedTool, isDoodling, currentDoodlePath, doodleColor, doodleWidth, saveToHistory]);

  // Eraser functionality
  const handleEraser = useCallback(() => {
    Alert.alert(
      'Clear All',
      'What would you like to clear?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Text Only', 
          onPress: () => {
            setTextOverlays([]);
            saveToHistory();
          }
        },
        { 
          text: 'Doodles Only', 
          onPress: () => {
            setDoodlePaths([]);
            saveToHistory();
          }
        },
        { 
          text: 'Stickers Only', 
          onPress: () => {
            setStickers([]);
            saveToHistory();
          }
        },
        {
          text: 'Everything',
          style: 'destructive',
          onPress: () => {
            setTextOverlays([]);
            setDoodlePaths([]);
            setStickers([]);
            saveToHistory();
          },
        },
      ]
    );
  }, [saveToHistory]);

  // Sticker functionality
  const handleAddSticker = useCallback((emoji: string) => {
    const imageContainerHeight = SCREEN_HEIGHT - HEADER_HEIGHT - BOTTOM_TOOLBAR_HEIGHT;
    const newSticker: Sticker = {
      id: Date.now().toString(),
      emoji,
      x: SCREEN_WIDTH / 2,
      y: imageContainerHeight / 2,
      scale: 1,
      rotation: 0,
    };
    setStickers(prev => [...prev, newSticker]);
    setShowStickerModal(false);
    saveToHistory();
    Vibration.vibrate(50);
  }, [saveToHistory]);

  // Add a real-time preview toggle function
  const toggleRealTimePreview = useCallback(() => {
    setRealTimePreview(prev => !prev);
    Vibration.vibrate(30);
  }, []);

  // Use a debounce timer for adjustments to prevent too many re-renders
  const adjustmentDebounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // States for crop feature
  const [isCropMode, setIsCropMode] = useState(false);
  const [cropAspectRatio, setCropAspectRatio] = useState<{ width: number; height: number } | null>(null);
  const [_cropRotation, _setCropRotation] = useState(0);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);

  // Create a ref for the crop view
  const cropViewRef = useRef<any>(null);

  // Function to handle crop completion
  const handleCropComplete = useCallback(async () => {
    if (cropViewRef.current) {
      try {
        setIsProcessing(true);
        const cropResult = await cropViewRef.current.saveImage(100);
        // cropResult contains the path to the cropped image
        setCroppedImage(cropResult);
        setIsProcessing(false);
        setIsCropMode(false);
        saveToHistory();
        Vibration.vibrate(50);
      } catch (error) {
        console.error('Error cropping image:', error);
        setIsProcessing(false);
        Alert.alert('Error', 'Failed to crop image.');
      }
    }
  }, [saveToHistory]);

  // Handle crop cancellation
  const handleCropCancel = useCallback(() => {
    setIsCropMode(false);
    setCropAspectRatio(null);
    _setCropRotation(0);
    Vibration.vibrate(20);
  }, []);

  // Handle crop rotation
  const handleCropRotate = useCallback(() => {
    _setCropRotation((prevRotation: number) => (prevRotation + 90) % 360);
    Vibration.vibrate(20);
  }, []);

  // Modify the tool selection to handle crop tool
  const handleToolSelect = useCallback((toolId: string) => {
    if (toolId === 'crop') {
      setIsCropMode(true);
      setCropAspectRatio(null); // Start with free crop
      Vibration.vibrate(50);
    } else if (toolId === 'eraser') {
      handleEraser();
      Vibration.vibrate(50);
    } else if (toolId === 'sticker') {
      setShowStickerModal(true);
      Vibration.vibrate(50);
    } else {
      setSelectedTool(toolId as any);
      Vibration.vibrate(50);
      
      // Reset category selections when switching tools
      if (toolId === 'filters') {
        setSelectedFilterCategory('all');
      } else if (toolId === 'adjust') {
        setSelectedAdjustmentCategory('all');
      }
    }
  }, [handleEraser]);

  // Add crop presets
  const cropPresets = [
    { name: 'Free', width: 0, height: 0, icon: 'crop-free' },
    { name: 'Square', width: 1, height: 1, icon: 'crop-square' },
    { name: '3:2', width: 3, height: 2, icon: 'crop-landscape' },
    { name: '2:3', width: 2, height: 3, icon: 'crop-portrait' },
    { name: '4:3', width: 4, height: 3, icon: 'crop-landscape' },
    { name: '3:4', width: 3, height: 4, icon: 'crop-portrait' },
    { name: '16:9', width: 16, height: 9, icon: 'crop-16-9' },
    { name: '9:16', width: 9, height: 16, icon: 'crop-portrait' },
    { name: '5:4', width: 5, height: 4, icon: 'crop-landscape' },
    { name: '4:5', width: 4, height: 5, icon: 'crop-portrait' },
  ];

  // Make the effects panel scrollable too
  {selectedTool === 'effects' && (
    <ScrollView style={styles.effectsPanel} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 20}}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.effectsScrollContent}
      >
        {effects.map((effect) => (
          <TouchableOpacity
            key={effect.id}
            style={[
              styles.effectItem,
              selectedEffect === effect.id && styles.effectItemActive,
            ]}
            onPress={() => handleEffectSelect(effect.id)}
          >
            <View style={[
              styles.effectPreview,
              selectedEffect === effect.id && styles.effectPreviewActive,
            ]}>
              <MaterialIcons name={effect.icon as any} size={24} color="#fff" />
              <Text style={styles.effectEmoji}>{effect.preview}</Text>
            </View>
            <Text style={[
              styles.effectName,
              selectedEffect === effect.id && styles.effectNameActive,
            ]}>
              {effect.name}
            </Text>
            {selectedEffect === effect.id && (
              <View style={styles.effectActiveIndicator} />
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      {selectedEffect !== 'none' && (
        <View style={styles.intensityContainer}>
          <View style={styles.intensityHeader}>
            <MaterialIcons name="auto-awesome" size={16} color="#fff" />
            <Text style={styles.intensityLabel}>Effect Intensity</Text>
          </View>
          <Slider
            style={styles.intensitySlider}
            minimumValue={0}
            maximumValue={100}
            value={effectIntensity}
            onValueChange={(value) => {
              setEffectIntensity(value);
              // Optional haptic feedback for better UX
              if (Math.round(value) % 10 === 0) {
                Vibration.vibrate(10);
              }
            }}
            onSlidingComplete={saveToHistory}
            minimumTrackTintColor="#3498db"
            maximumTrackTintColor="rgba(255,255,255,0.3)"
            thumbTintColor="#fff"
          />
          <Text style={styles.intensityValue}>{Math.round(effectIntensity)}%</Text>
        </View>
      )}
    </ScrollView>
  )}

  // Make text panel scrollable
  {selectedTool === 'text' && (
    <ScrollView style={styles.textPanel} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 20}}>
      <View style={styles.textControls}>
        <TouchableOpacity style={styles.addTextButton} onPress={handleAddText}>
          <MaterialIcons name="add" size={18} color="#000" />
          <Text style={styles.addTextButtonText}>Add Text</Text>
        </TouchableOpacity>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.textColorsContainer}
        >
          {[
            '#FFFFFF', '#000000', '#FF3B30', '#FF9500', '#FFCC02',
            '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D92',
          ].map((color) => (
            <TouchableOpacity
              key={color}
              style={[
                styles.colorButton,
                { backgroundColor: color },
                selectedTextColor === color && styles.colorButtonActive,
              ]}
              onPress={() => setSelectedTextColor(color)}
            />
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  )}

  // Make doodle panel scrollable
  {selectedTool === 'doodle' && (
    <ScrollView style={styles.doodlePanel} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 20}}>
      <View style={styles.doodleControls}>
        <View style={styles.doodleColorContainer}>
          <Text style={styles.doodleLabel}>Color</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.doodleColorsContainer}
          >
            {[
              '#FFFFFF', '#000000', '#FF3B30', '#FF9500', '#FFCC02',
              '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D92',
            ].map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.doodleColorButton,
                  { backgroundColor: color },
                  doodleColor === color && styles.doodleColorButtonActive,
                ]}
                onPress={() => setDoodleColor(color)}
              />
            ))}
          </ScrollView>
        </View>
        
        <View style={styles.doodleWidthContainer}>
          <Text style={styles.doodleLabel}>Size</Text>
          <Slider
            style={styles.doodleWidthSlider}
            minimumValue={2}
            maximumValue={20}
            value={doodleWidth}
            onValueChange={setDoodleWidth}
            minimumTrackTintColor="#fff"
            maximumTrackTintColor="rgba(255,255,255,0.3)"
          />
          <Text style={styles.doodleWidthValue}>{Math.round(doodleWidth)}px</Text>
        </View>
      </View>
    </ScrollView>
  )}

  // Remove misplaced JSX blocks
  
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" translucent={false} />
      
      {/* Enhanced Header */}
      <SafeAreaView style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.headerButton} 
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.headerMiddle}>
            <TouchableOpacity
              style={[
                styles.headerButton,
                historyIndex <= 0 && styles.headerButtonDisabled
              ]}
              onPress={undo}
              disabled={historyIndex <= 0}
            >
              <MaterialIcons 
                name="undo" 
                size={22} 
                color={historyIndex <= 0 ? '#555' : '#fff'} 
              />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.headerButton,
                historyIndex >= history.length - 1 && styles.headerButtonDisabled
              ]}
              onPress={redo}
              disabled={historyIndex >= history.length - 1}
            >
              <MaterialIcons 
                name="redo" 
                size={22} 
                color={historyIndex >= history.length - 1 ? '#555' : '#fff'} 
              />
            </TouchableOpacity>
            
            {/* Reset button (replacing Before/After) */}
            <TouchableOpacity
              style={styles.headerButton}
              onPress={handleReset}
            >
              <MaterialIcons name="refresh" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <Animated.View style={[
            {transform: [{scale: saveButtonScale}]}
          ]}>
            <TouchableOpacity 
              style={[
                styles.saveButton,
                isProcessing && styles.saveButtonDisabled
              ]}
              onPress={handleSave}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>
      </SafeAreaView>
      
      {/* Image Container with Crop Support */}
      {!isCropMode ? (
        <View style={styles.imageContainer} {...(selectedTool === 'doodle' ? createDoodlePanResponder().panHandlers : createImagePanResponder().panHandlers)}>
          <Animated.View 
            style={[
              styles.imageWrapper,
              { 
                opacity: filterPreviewAnim,
                transform: [
                  { scale: scale },
                  { translateX: translateX },
                  { translateY: translateY }
                ]
              }
            ]}
          >
            <Image
              source={{ uri: croppedImage || imageUri }}
              style={[
                styles.editImage,
                {
                  filter: showOriginal ? undefined : generateFilterCSS(),
                } as any
              ]}
              resizeMode="contain"
            />
            
            {/* Text Overlays */}
            {textOverlays.map((textOverlay) => renderMovableText(textOverlay))}
            
            {/* Doodle Paths */}
            {doodlePaths.map((path) => renderDoodlePath(path))}
            {isDoodling && currentDoodlePath.length > 1 && renderCurrentDoodle()}
            
            {/* Stickers */}
            {stickers.map((sticker) => renderMovableSticker(sticker))}
          </Animated.View>
          
          {/* Zoom controls */}
          <View style={styles.zoomControls}>
            <TouchableOpacity 
              style={styles.zoomButton}
              onPress={() => setScale(Math.max(0.5, scale - 0.2))}
            >
              <MaterialIcons name="remove" size={24} color="#fff" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.zoomButton}
              onPress={resetZoom}
            >
              <MaterialIcons name="aspect-ratio" size={22} color="#fff" />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.zoomButton}
              onPress={() => setScale(Math.min(3, scale + 0.2))}
            >
              <MaterialIcons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.cropContainer}>
          <CropView
            ref={cropViewRef}
            sourceUrl={croppedImage || imageUri}
            style={styles.cropView}
            aspectRatio={cropAspectRatio ? (cropAspectRatio.width / cropAspectRatio.height) as any : undefined}
            onImageCrop={(res) => {
              // Handle different response formats from the library
              const imageUri = typeof res === 'string' ? res : 
                              res && typeof res === 'object' && 'uri' in res ? res.uri : null;
              setCroppedImage(imageUri);
              setIsProcessing(false);
              setIsCropMode(false);
              saveToHistory();
            }}
          />
        </View>
      )}

      {/* Enhanced Main Toolbar with New Tools */}
      <View style={styles.mainToolbar}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.mainToolbarContent}
          decelerationRate="fast"
          snapToInterval={70}
        >
          {[
            { id: 'filters', name: 'Filters', icon: 'photo-filter', description: 'Apply professional photo filters' },
            { id: 'adjust', name: 'Adjust', icon: 'tune', description: 'Fine-tune image with professional controls' },
            { id: 'effects', name: 'Effects', icon: 'auto-awesome', description: 'Add creative effects to your image' },
            { id: 'crop', name: 'Crop', icon: 'crop', description: 'Resize and crop your image' },
            { id: 'text', name: 'Text', icon: 'title', description: 'Add customizable text overlays' },
            { id: 'eraser', name: 'Eraser', icon: 'clear', description: 'Remove unwanted elements' },
            { id: 'doodle', name: 'Draw', icon: 'brush', description: 'Draw and annotate on your image' },
            { id: 'sticker', name: 'Sticker', icon: 'emoji-emotions', description: 'Add stickers and emojis' },
          ].map((tool) => (
            <TouchableOpacity
              key={tool.id}
              style={[
                styles.mainToolButton,
                (tool.id === 'crop' && isCropMode) || (selectedTool === tool.id && !isCropMode) 
                  ? styles.mainToolButtonActive 
                  : null,
              ]}
              onPress={() => handleToolSelect(tool.id)}
              accessibilityLabel={tool.name}
              accessibilityHint={tool.description}
            >
              <View style={[
                styles.mainToolIconContainer,
                (tool.id === 'crop' && isCropMode) || (selectedTool === tool.id && !isCropMode)
                  ? styles.mainToolIconContainerActive
                  : null,
              ]}>
                <MaterialIcons 
                  name={tool.icon as any} 
                  size={22} 
                  color={(tool.id === 'crop' && isCropMode) || (selectedTool === tool.id && !isCropMode) ? '#000' : '#fff'} 
                />
              </View>
              <Text style={[
                styles.mainToolText,
                (tool.id === 'crop' && isCropMode) || (selectedTool === tool.id && !isCropMode)
                  ? styles.mainToolTextActive
                  : null,
              ]}>
                {tool.name}
              </Text>
              {((tool.id === 'crop' && isCropMode) || (selectedTool === tool.id && !isCropMode)) && (
                <View style={styles.mainToolActiveIndicator} />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Enhanced Bottom Panel for Tool Options */}
      <View style={styles.bottomPanel}>
        {/* Crop Panel */}
        {isCropMode && (
          <View style={styles.cropPanel}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cropPresetsContainer}
            >
              {cropPresets.map((preset) => (
                <TouchableOpacity
                  key={preset.name}
                  style={[
                    styles.cropPresetButton,
                    (cropAspectRatio === null && preset.width === 0 && preset.height === 0) || 
                    (cropAspectRatio && typeof cropAspectRatio === 'object' && 
                     cropAspectRatio.width === preset.width && 
                     cropAspectRatio.height === preset.height) ? 
                    styles.cropPresetButtonActive : null
                  ]}
                  onPress={() => {
                    setCropAspectRatio(
                      preset.width === 0 && preset.height === 0 
                        ? null 
                        : { width: preset.width, height: preset.height }
                    );
                    Vibration.vibrate(20);
                  }}
                >
                  <MaterialIcons 
                    name={preset.icon as any} 
                    size={22} 
                    color={
                      (cropAspectRatio === null && preset.width === 0 && preset.height === 0) || 
                      (cropAspectRatio && typeof cropAspectRatio === 'object' && 
                       cropAspectRatio.width === preset.width && 
                       cropAspectRatio.height === preset.height)
                        ? '#fff' 
                        : 'rgba(255,255,255,0.7)'
                    } 
                  />
                  <Text style={[
                    styles.cropPresetText,
                    (cropAspectRatio === null && preset.width === 0 && preset.height === 0) || 
                    (cropAspectRatio && typeof cropAspectRatio === 'object' && 
                     cropAspectRatio.width === preset.width && 
                     cropAspectRatio.height === preset.height) ? 
                    styles.cropPresetTextActive : null
                  ]}>
                    {preset.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.cropActionsContainer}>
              <TouchableOpacity 
                style={styles.cropActionButton}
                onPress={handleCropCancel}
              >
                <MaterialIcons name="close" size={24} color="#fff" />
                <Text style={styles.cropActionText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.cropActionButton}
                onPress={handleCropRotate}
              >
                <MaterialIcons name="rotate-right" size={24} color="#fff" />
                <Text style={styles.cropActionText}>Rotate</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.cropActionButton, styles.cropActionApply]}
                onPress={handleCropComplete}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator size="small" color="#000" />
                ) : (
                  <>
                    <MaterialIcons name="check" size={24} color="#000" />
                    <Text style={styles.cropActionApplyText}>Apply</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Existing tool panels */}
        {selectedTool === 'filters' && !isCropMode && (
          <ScrollView style={styles.filtersPanel} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 20}}>
            {/* Filter Category Selector */}
            <View style={styles.filterCategoryContainer}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterCategoriesContent}
              >
                {['all', 'basic', 'portrait', 'landscape', 'food', 'monochrome', 'vintage'].map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.filterCategoryTab,
                      selectedFilterCategory === category && styles.filterCategoryTabActive
                    ]}
                    onPress={() => setSelectedFilterCategory(category as any)}
                  >
                    <Text style={[
                      styles.filterCategoryText,
                      selectedFilterCategory === category && styles.filterCategoryTextActive
                    ]}>
                      {category === 'all' ? 'All' : 
                       category === 'basic' ? 'Basic' :
                       category === 'portrait' ? 'Portrait' :
                       category === 'landscape' ? 'Landscape' :
                       category === 'food' ? 'Food' :
                       category === 'monochrome' ? 'B&W' : 'Vintage'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            
            {/* Filters by category */}
            <View style={styles.filtersContainer}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filtersScrollContent}
              >
                {filters
                  .filter(filter => selectedFilterCategory === 'all' || filter.category === selectedFilterCategory)
                  .map((filter) => (
                    <TouchableOpacity
                      key={filter.id}
                      style={[
                        styles.filterItem,
                        selectedFilter === filter.id && styles.filterItemActive,
                      ]}
                      onPress={() => handleFilterSelect(filter.id)}
                    >
                      <View style={[
                        styles.filterPreview,
                        selectedFilter === filter.id && styles.filterPreviewActive,
                      ]}>
                        {imageUri && (
                          <View style={styles.filterPreviewImageContainer}>
                            <Image
                              source={{ uri: imageUri }}
                              style={[
                                styles.filterPreviewImage,
                                {
                                  filter: filter.css || undefined,
                                } as any
                              ]}
                            />
                            <View style={[
                              styles.filterGradientOverlay,
                              { background: filter.gradient } as any
                            ]}>
                              <Text style={styles.filterEmoji}>{filter.preview}</Text>
                            </View>
                          </View>
                        )}
                      </View>
                      <Text style={[
                        styles.filterName,
                        selectedFilter === filter.id && styles.filterNameActive,
                      ]}>
                        {filter.name}
                      </Text>
                      {filter.premium && (
                        <View style={styles.premiumBadge}>
                          <MaterialIcons name="stars" size={10} color="#FFD700" />
                        </View>
                      )}
                      {selectedFilter === filter.id && (
                        <View style={styles.filterActiveIndicator} />
                      )}
                    </TouchableOpacity>
                  ))}
              </ScrollView>
            </View>
            
            {selectedFilter !== 'none' && (
              <View style={styles.intensityContainer}>
                <View style={styles.intensityHeader}>
                  <MaterialIcons name="tune" size={16} color="#fff" />
                  <Text style={styles.intensityLabel}>Intensity</Text>
                </View>
                <Slider
                  style={styles.intensitySlider}
                  minimumValue={0}
                  maximumValue={100}
                  value={filterIntensity}
                  onValueChange={(value) => {
                    setFilterIntensity(value);
                    // Optional: add haptic feedback for better UX
                    if (Math.round(value) % 10 === 0) {
                      Vibration.vibrate(10);
                    }
                  }}
                  onSlidingComplete={saveToHistory}
                  minimumTrackTintColor="#3498db"
                  maximumTrackTintColor="rgba(255,255,255,0.3)"
                  thumbTintColor="#fff"
                />
                <Text style={styles.intensityValue}>{Math.round(filterIntensity)}%</Text>
              </View>
            )}
          </ScrollView>
        )}

        {selectedTool === 'effects' && !isCropMode && (
          <ScrollView style={styles.effectsPanel} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 20}}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.effectsScrollContent}
            >
              {effects.map((effect) => (
                <TouchableOpacity
                  key={effect.id}
                  style={[
                    styles.effectItem,
                    selectedEffect === effect.id && styles.effectItemActive,
                  ]}
                  onPress={() => handleEffectSelect(effect.id)}
                >
                  <View style={[
                    styles.effectPreview,
                    selectedEffect === effect.id && styles.effectPreviewActive,
                  ]}>
                    <MaterialIcons name={effect.icon as any} size={24} color="#fff" />
                    <Text style={styles.effectEmoji}>{effect.preview}</Text>
                  </View>
                  <Text style={[
                    styles.effectName,
                    selectedEffect === effect.id && styles.effectNameActive,
                  ]}>
                    {effect.name}
                  </Text>
                  {selectedEffect === effect.id && (
                    <View style={styles.effectActiveIndicator} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            {selectedEffect !== 'none' && (
              <View style={styles.intensityContainer}>
                <View style={styles.intensityHeader}>
                  <MaterialIcons name="auto-awesome" size={16} color="#fff" />
                  <Text style={styles.intensityLabel}>Effect Intensity</Text>
                </View>
                <Slider
                  style={styles.intensitySlider}
                  minimumValue={0}
                  maximumValue={100}
                  value={effectIntensity}
                  onValueChange={(value) => {
                    setEffectIntensity(value);
                    // Optional haptic feedback for better UX
                    if (Math.round(value) % 10 === 0) {
                      Vibration.vibrate(10);
                    }
                  }}
                  onSlidingComplete={saveToHistory}
                  minimumTrackTintColor="#3498db"
                  maximumTrackTintColor="rgba(255,255,255,0.3)"
                  thumbTintColor="#fff"
                />
                <Text style={styles.intensityValue}>{Math.round(effectIntensity)}%</Text>
              </View>
            )}
          </ScrollView>
        )}

        {selectedTool === 'adjust' && !isCropMode && (
          <ScrollView style={styles.adjustPanel} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 20}}>
            {/* Adjustment Category Selector */}
            <View style={styles.adjustmentCategoryContainer}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.adjustmentCategoriesContent}
              >
                {['all', 'basic', 'color', 'creative', 'advanced'].map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.adjustmentCategoryTab,
                      selectedAdjustmentCategory === category && styles.adjustmentCategoryTabActive
                    ]}
                    onPress={() => setSelectedAdjustmentCategory(category as any)}
                  >
                    <Text style={[
                      styles.adjustmentCategoryText,
                      selectedAdjustmentCategory === category && styles.adjustmentCategoryTextActive
                    ]}>
                      {category === 'all' ? 'All' : 
                       category === 'basic' ? 'Basic' :
                       category === 'color' ? 'Color' :
                       category === 'creative' ? 'Creative' : 'Advanced'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.adjustScrollContent}
            >
              {adjustments
                .filter(adj => selectedAdjustmentCategory === 'all' || adj.category === selectedAdjustmentCategory)
                .map((adjustment) => (
                  <TouchableOpacity
                    key={adjustment.id}
                    style={[
                      styles.adjustmentItem,
                      selectedAdjustment === adjustment.id && styles.adjustmentItemActive,
                      adjustment.value !== adjustment.default && styles.adjustmentItemModified,
                    ]}
                    onPress={() => setSelectedAdjustment(
                      selectedAdjustment === adjustment.id ? null : adjustment.id
                    )}
                  >
                    <View style={[
                      styles.adjustmentIconContainer,
                      selectedAdjustment === adjustment.id && styles.adjustmentIconContainerActive,
                      adjustment.value !== adjustment.default && styles.adjustmentIconContainerModified,
                    ]}>
                      <MaterialIcons 
                        name={adjustment.icon as any} 
                        size={18} 
                        color={
                          selectedAdjustment === adjustment.id ? '#000' :
                          adjustment.value !== adjustment.default ? '#fff' : '#888'
                        } 
                      />
                    </View>
                    <Text style={[
                      styles.adjustmentName,
                      selectedAdjustment === adjustment.id && styles.adjustmentNameActive,
                      adjustment.value !== adjustment.default && styles.adjustmentNameModified,
                    ]}>
                      {adjustment.name}
                    </Text>
                    {adjustment.premium && (
                      <View style={styles.premiumBadge}>
                        <MaterialIcons name="stars" size={10} color="#FFD700" />
                      </View>
                    )}
                    {adjustment.value !== adjustment.default && (
                      <View style={styles.adjustmentValueIndicator}>
                        <Text style={styles.adjustmentValueText}>
                          {adjustment.value > 0 ? `+${Math.round(adjustment.value)}` : Math.round(adjustment.value)}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
            </ScrollView>
            
            {selectedAdjustment && (
              <View style={styles.adjustmentSliderContainer}>
                {(() => {
                  const adjustment = adjustments.find(a => a.id === selectedAdjustment);
                  if (!adjustment) return null;
                  
                  return (
                    <>
                      <View style={styles.adjustmentSliderHeader}>
                        <Text style={styles.adjustmentSliderTitle}>{adjustment.name}</Text>
                        <View style={styles.adjustmentSliderActions}>
                          <TouchableOpacity
                            style={[
                              styles.realTimePreviewToggle,
                              realTimePreview && styles.realTimePreviewToggleActive
                            ]}
                            onPress={toggleRealTimePreview}
                          >
                            <MaterialIcons 
                              name="visibility" 
                              size={14} 
                              color={realTimePreview ? '#fff' : 'rgba(255,255,255,0.5)'} 
                            />
                            <Text style={[
                              styles.realTimePreviewText,
                              realTimePreview && styles.realTimePreviewTextActive
                            ]}>
                              Live
                            </Text>
                          </TouchableOpacity>
                          <Text style={styles.adjustmentSliderValue}>
                            {adjustment.value > 0 ? `+${Math.round(adjustment.value)}` : Math.round(adjustment.value)}
                          </Text>
                          <TouchableOpacity
                            onPress={() => {
                              handleAdjustmentChange(adjustment.id, adjustment.default);
                              handleAdjustmentChangeComplete();
                              Vibration.vibrate(20);
                            }}
                            style={styles.resetAdjustmentButton}
                          >
                            <MaterialIcons name="refresh" size={14} color="#fff" />
                          </TouchableOpacity>
                        </View>
                      </View>
                      <Slider
                        style={styles.adjustmentSlider}
                        minimumValue={adjustment.min}
                        maximumValue={adjustment.max}
                        value={adjustment.value}
                        onValueChange={(value) => {
                          handleAdjustmentChange(adjustment.id, value);
                          // Only apply changes in real-time if real-time preview is enabled
                          if (realTimePreview && Math.abs(value - adjustment.value) > 5) {
                            // Debounce to avoid too many updates
                            if (adjustmentDebounceTimer.current) {
                              clearTimeout(adjustmentDebounceTimer.current);
                            }
                            adjustmentDebounceTimer.current = setTimeout(() => {
                              // Apply without saving to history
                              // This is just a preview
                            }, 100);
                          }
                        }}
                        onSlidingComplete={handleAdjustmentChangeComplete}
                        minimumTrackTintColor="#3498db"
                        maximumTrackTintColor="rgba(255,255,255,0.3)"
                        thumbTintColor="#fff"
                      />
                      <View style={styles.sliderLabels}>
                        <Text style={styles.sliderMinLabel}>{adjustment.min}</Text>
                        <Text style={styles.sliderZeroLabel}>0</Text>
                        <Text style={styles.sliderMaxLabel}>{adjustment.max}</Text>
                      </View>
                      
                      {/* Tips for adjustment usage - made more compact */}
                      <View style={styles.adjustmentTipContainer}>
                        <MaterialIcons name="lightbulb-outline" size={12} color="rgba(255,255,255,0.7)" />
                        <Text style={styles.adjustmentTip} numberOfLines={2} ellipsizeMode="tail">
                          {adjustment.id === 'brightness' ? 'Adjust overall lightness of the image' :
                           adjustment.id === 'contrast' ? 'Increase difference between light and dark areas' : 
                           adjustment.id === 'saturation' ? 'Control color intensity' :
                           adjustment.id === 'exposure' ? 'Adjust light sensitivity' : 
                           adjustment.id === 'highlights' ? 'Recover detail in bright areas' :
                           adjustment.id === 'shadows' ? 'Reveal detail in dark areas' :
                           adjustment.id === 'warmth' ? 'Add orange tint (warm) or blue tint (cool)' :
                           adjustment.id === 'tint' ? 'Shift overall color hue' :
                           adjustment.id === 'sharpness' ? 'Enhance edge definition' :
                           adjustment.id === 'vignette' ? 'Darken the edges of your image' :
                           adjustment.id === 'vibrance' ? 'Boost colors while protecting skin tones' :
                           adjustment.id === 'hue' ? 'Shift all colors around the color wheel' :
                           adjustment.id === 'grain' ? 'Add film-like texture' :
                           adjustment.id === 'fade' ? 'Create a nostalgic, soft look' :
                           adjustment.id === 'clarity' ? 'Enhance texture and detail' :
                           adjustment.id === 'whiteBalance' ? 'Correct color temperature' :
                           adjustment.id === 'blacks' ? 'Adjust the darkest areas' :
                           adjustment.id === 'whites' ? 'Control the brightest areas' :
                           adjustment.id === 'dehaze' ? 'Remove atmospheric haze' :
                           'Adjust to taste'}
                        </Text>
                      </View>
                    </>
                  );
                })()}
              </View>
            )}
          </ScrollView>
        )}

        {selectedTool === 'doodle' && (
          <ScrollView style={styles.doodlePanel} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 20}}>
            <View style={styles.doodleControls}>
              <View style={styles.doodleColorContainer}>
                <Text style={styles.doodleLabel}>Color</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.doodleColorsContainer}
                >
                  {[
                    '#FFFFFF', '#000000', '#FF3B30', '#FF9500', '#FFCC02',
                    '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D92',
                  ].map((color) => (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.doodleColorButton,
                        { backgroundColor: color },
                        doodleColor === color && styles.doodleColorButtonActive,
                      ]}
                      onPress={() => setDoodleColor(color)}
                    />
                  ))}
                </ScrollView>
              </View>
              
              <View style={styles.doodleWidthContainer}>
                <Text style={styles.doodleLabel}>Size</Text>
                <Slider
                  style={styles.doodleWidthSlider}
                  minimumValue={2}
                  maximumValue={20}
                  value={doodleWidth}
                  onValueChange={setDoodleWidth}
                  minimumTrackTintColor="#fff"
                  maximumTrackTintColor="rgba(255,255,255,0.3)"
                />
                <Text style={styles.doodleWidthValue}>{Math.round(doodleWidth)}px</Text>
              </View>
            </View>
          </ScrollView>
        )}

        {selectedTool === 'text' && (
          <ScrollView style={styles.textPanel} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 20}}>
            <View style={styles.textControls}>
              <TouchableOpacity style={styles.addTextButton} onPress={handleAddText}>
                <MaterialIcons name="add" size={18} color="#000" />
                <Text style={styles.addTextButtonText}>Add Text</Text>
              </TouchableOpacity>
              
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.textColorsContainer}
              >
                {[
                  '#FFFFFF', '#000000', '#FF3B30', '#FF9500', '#FFCC02',
                  '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D92',
                ].map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorButton,
                      { backgroundColor: color },
                      selectedTextColor === color && styles.colorButtonActive,
                    ]}
                    onPress={() => setSelectedTextColor(color)}
                  />
                ))}
              </ScrollView>
            </View>
          </ScrollView>
        )}
      </View>

      {/* Text Input Modal */}
      <Modal
        visible={showTextModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTextModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.textModal}>
            <View style={styles.textModalHeader}>
              <TouchableOpacity onPress={() => setShowTextModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Add Text</Text>
              <TouchableOpacity onPress={handleSaveText}>
                <Text style={styles.modalSaveText}>Done</Text>
              </TouchableOpacity>
            </View>
            
            <TextInput
              style={styles.textInput}
              value={textInput}
              onChangeText={setTextInput}
              placeholder="Enter your text..."
              placeholderTextColor="#888"
              multiline
              autoFocus
            />
          </View>
        </View>
      </Modal>

      {/* Sticker Selection Modal */}
      <Modal
        visible={showStickerModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowStickerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.stickerModal}>
            <View style={styles.stickerModalHeader}>
              <TouchableOpacity onPress={() => setShowStickerModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Choose Sticker</Text>
              <View style={{ width: 60 }} />
            </View>
            
            <ScrollView contentContainerStyle={styles.stickerGrid}>
              {[
                '😀', '😂', '🥰', '😍', '🤩', '😎', '🥳', '😊',
                '❤️', '💕', '💖', '💯', '🔥', '✨', '🌟', '⭐',
                '🎉', '🎊', '🎈', '🎁', '🌈', '☀️', '🌙', '⚡',
                '💪', '👍', '✌️', '🤘', '👌', '🙌', '👏', '🤝',
                '🐶', '🐱', '🦄', '🐸', '🐝', '🦋', '🌸', '🌺',
                '🍕', '🍔', '🍟', '🍦', '🍰', '🎂', '☕', '🥤',
              ].map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={styles.stickerOption}
                  onPress={() => handleAddSticker(emoji)}
                >
                  <Text style={styles.stickerOptionEmoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    height: HEADER_HEIGHT,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
  },
  headerMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    minWidth: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  saveButtonText: {
    color: '#000',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  
  // Image Container
  imageContainer: {
    flex: 1,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageWrapper: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT - HEADER_HEIGHT - MAIN_TOOLBAR_HEIGHT - BOTTOM_TOOLBAR_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  editImage: {
    width: '100%',
    height: '100%',
  },
  textOverlay: {
    position: 'absolute',
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayText: {
    textAlign: 'center',
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  
  // Main Toolbar
  mainToolbar: {
    backgroundColor: '#1a1a1a',
    height: MAIN_TOOLBAR_HEIGHT,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    paddingTop: 8,
    paddingBottom: 10,
  },
  mainToolbarContent: {
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'space-around',
    flexDirection: 'row',
    height: '100%',
  },
  mainToolButton: {
    alignItems: 'center',
    width: 60,
    position: 'relative',
    marginHorizontal: 2,
  },
  mainToolButtonActive: {
    transform: [{ scale: 1.05 }],
  },
  mainToolIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  mainToolIconContainerActive: {
    backgroundColor: '#3498db',
    shadowColor: '#3498db',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  mainToolText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  mainToolTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  mainToolActiveIndicator: {
    position: 'absolute',
    bottom: -8,
    left: '50%',
    marginLeft: -3,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3498db',
  },
  
  // Bottom Panel
  bottomPanel: {
    backgroundColor: '#1a1a1a',
    height: BOTTOM_TOOLBAR_HEIGHT, // Using our new increased height
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  
  // Filters Panel
  filtersPanel: {
    flex: 1,
  },
  filtersScrollContent: {
    paddingHorizontal: 16,
    gap: 14,
    alignItems: 'center',
  },
  filterItem: {
    alignItems: 'center',
    width: 65,
    position: 'relative',
  },
  filterItemActive: {
    transform: [{ scale: 1.05 }],
  },
  filterPreview: {
    width: 55,
    height: 55,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 6,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: '#333',
  },
  filterPreviewActive: {
    borderColor: '#fff',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  filterPreviewImage: {
    width: '100%',
    height: '100%',
  },
  filterName: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  filterNameActive: {
    color: '#fff',
    fontWeight: '700',
  },
  
  // Effects Panel
  effectsPanel: {
    flex: 1,
    paddingTop: 8, // Reduced from original for better spacing
  },
  effectsScrollContent: {
    paddingHorizontal: 16,
    gap: 14,
    alignItems: 'center',
  },
  effectItem: {
    alignItems: 'center',
    width: 65,
    position: 'relative',
  },
  effectItemActive: {
    transform: [{ scale: 1.05 }],
  },
  effectPreview: {
    width: 55,
    height: 55,
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
  },
  effectPreviewActive: {
    borderColor: '#fff',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  effectName: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  effectNameActive: {
    color: '#fff',
    fontWeight: '700',
  },
  effectEmoji: {
    fontSize: 12,
    marginTop: 2,
  },
  effectActiveIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#fff',
  },
  
  // Intensity Container
  intensityContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    marginTop: 12,
    flexDirection: 'column',
  },
  intensityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  intensityLabel: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '600',
  },
  intensitySlider: {
    width: '100%',
    height: 40,
  },
  intensityValue: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '700',
    alignSelf: 'center',
    marginTop: 4,
  },
  
  // Adjustments Panel
  adjustPanel: {
    flex: 1,
    paddingTop: 12,
  },
  adjustScrollContent: {
    paddingHorizontal: 16,
    gap: 12,
    alignItems: 'center',
  },
  adjustmentItem: {
    alignItems: 'center',
    width: 60,
    position: 'relative',
  },
  adjustmentItemActive: {
    transform: [{ scale: 1.05 }],
  },
  adjustmentItemModified: {
    // Style for modified items
  },
  adjustmentIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  adjustmentIconContainerActive: {
    backgroundColor: '#fff',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  adjustmentIconContainerModified: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: '#fff',
  },
  adjustmentName: {
    fontSize: 10,
    color: '#888',
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  adjustmentNameActive: {
    color: '#fff',
  },
  adjustmentNameModified: {
    color: '#fff',
  },
  adjustmentIndicator: {
    position: 'absolute',
    top: 0,
    right: 8,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
  adjustmentSliderContainer: {
    paddingHorizontal: 16,
    paddingTop: 10, // Reduced from 16
    paddingBottom: 8, // Reduced from 12
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    marginTop: 10, // Reduced from 12
  },
  adjustmentSliderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8, // Reduced from 12
  },
  adjustmentSliderTitle: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '700',
    flex: 1,
  },
  adjustmentSliderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  adjustmentSliderValue: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '700',
    minWidth: 30,
    textAlign: 'right',
  },
  resetAdjustmentButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustmentSlider: {
    width: '100%',
    height: 40,
  },
  
  // Doodle Panel
  doodlePanel: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  doodleControls: {
    gap: 16,
  },
  doodleColorContainer: {
    gap: 8,
  },
  doodleLabel: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  doodleColorsContainer: {
    gap: 10,
    alignItems: 'center',
  },
  doodleColorButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  doodleColorButtonActive: {
    borderColor: '#fff',
    borderWidth: 3,
    transform: [{ scale: 1.1 }],
  },
  doodleWidthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  doodleWidthSlider: {
    flex: 1,
    height: 30,
  },
  doodleWidthValue: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '700',
    minWidth: 35,
    textAlign: 'right',
  },
  
  // Doodle Rendering
  doodlePathContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  doodlePath: {
    flex: 1,
  },
  doodlePoint: {
    position: 'absolute',
    borderRadius: 50,
  },
  
  // Text Panel
  textPanel: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  textControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addTextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 18,
    marginRight: 12,
  },
  addTextButtonText: {
    color: '#000',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
    letterSpacing: 0.3,
  },
  textColorsContainer: {
    gap: 10,
    alignItems: 'center',
  },
  colorButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  colorButtonActive: {
    borderColor: '#fff',
    borderWidth: 2,
    transform: [{ scale: 1.1 }],
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  textModal: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34,
    minHeight: 180,
  },
  textModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  modalCancelText: {
    color: '#888',
    fontSize: 15,
    fontWeight: '600',
  },
  modalTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  modalSaveText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  textInput: {
    color: '#fff',
    fontSize: 16,
    paddingHorizontal: 20,
    paddingVertical: 20,
    minHeight: 100,
    textAlignVertical: 'top',
    fontWeight: '500',
  },
  
  // Sticker Modal
  stickerModal: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34,
    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  stickerModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  stickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 15,
  },
  stickerOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stickerOptionEmoji: {
    fontSize: 24,
  },
  
  // Movable Elements
  movableTextContainer: {
    position: 'absolute',
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedTextOverlay: {
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 4,
    padding: 4,
  },
  deleteTextButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  movableStickerContainer: {
    position: 'absolute',
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickerOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  selectedStickerOverlay: {
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 25,
    padding: 4,
  },
  stickerEmoji: {
    fontSize: 32,
  },
  deleteStickerButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Original filter styles
  originalFilterPreview: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  originalFilterOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  enhancedFilterPreview: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  filterGradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterEmoji: {
    fontSize: 16,
  },
  filterActiveIndicator: {
    position: 'absolute',
    bottom: -2,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#3498db',
    borderRadius: 1,
  },
  filterPreviewImageContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 8,
  },
  premiumBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  
  // Filter Category styles
  filterCategoryContainer: {
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  filterCategoriesContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  filterCategoryTab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  filterCategoryTabActive: {
    backgroundColor: '#3498db',
  },
  filterCategoryText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
  },
  filterCategoryTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  filtersContainer: {
    paddingTop: 12,
  },
  
  // Adjustment Category styles
  adjustmentCategoryContainer: {
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  adjustmentCategoriesContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  adjustmentCategoryTab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  adjustmentCategoryTabActive: {
    backgroundColor: '#3498db',
  },
  adjustmentCategoryText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
  },
  adjustmentCategoryTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  adjustmentValueIndicator: {
    position: 'absolute',
    top: -10,
    right: 2,
    backgroundColor: '#3498db',
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 1,
    minWidth: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustmentValueText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sliderMinLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
  },
  sliderMaxLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
  },
  beforeAfterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
  },
  beforeAfterText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  realTimePreviewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    gap: 4,
  },
  realTimePreviewToggleActive: {
    backgroundColor: 'rgba(52, 152, 219, 0.5)',
  },
  realTimePreviewText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
  },
  realTimePreviewTextActive: {
    color: '#fff',
  },
  sliderZeroLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '700',
  },
  adjustmentTipContainer: {
    marginTop: 8, // Reduced from 12
    flexDirection: 'row',
    alignItems: 'center', 
    gap: 4, // Reduced from 6
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 6, // Reduced from 8
    borderRadius: 8,
  },
  adjustmentTip: {
    fontSize: 10, // Reduced from 11
    color: 'rgba(255,255,255,0.7)',
    flex: 1,
  },
  cropContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cropView: {
    width: '100%',
    height: SCREEN_HEIGHT - HEADER_HEIGHT - MAIN_TOOLBAR_HEIGHT - BOTTOM_TOOLBAR_HEIGHT,
    backgroundColor: '#000',
  },
  cropPanel: {
    backgroundColor: '#1a1a1a',
    height: BOTTOM_TOOLBAR_HEIGHT,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 12,
  },
  cropPresetsContainer: {
    paddingHorizontal: 16,
    gap: 10,
    alignItems: 'center',
  },
  cropPresetButton: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  cropPresetButtonActive: {
    backgroundColor: '#3498db',
  },
  cropPresetText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
    fontWeight: '500',
  },
  cropPresetTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  cropActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  cropActionButton: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  cropActionApply: {
    backgroundColor: '#fff',
  },
  cropActionText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  cropActionApplyText: {
    fontSize: 12,
    color: '#000',
    fontWeight: '700',
  },
  zoomControls: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    flexDirection: 'column',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  zoomButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ImageEditorScreen; 
