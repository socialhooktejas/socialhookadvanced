// src/components/DatingCard/types.ts

export interface UserProfile {
    id: string;
    name: string;
    age: number;
    bio: string;
    distance: number;
    images: string[];
    interests: string[];
    occupation?: string;
    education?: string;
    location?: string;
    about?: string;
    lastActive?: string;
    verified?: boolean;
    compatibilityScore?: number;
    zodiacSign?: string;
    height?: string;
    lookingFor?: 'relationship' | 'casual' | 'friendship' | 'unsure';
    communicationStyle?: string[];
    languages?: string[];
    lifestyle?: {
      drinking?: 'never' | 'socially' | 'regularly';
      smoking?: 'never' | 'socially' | 'regularly';
      exercise?: 'never' | 'sometimes' | 'regularly' | 'active';
      pets?: string[];
      diet?: string;
    };
    spotifyArtists?: string[];
    instagramPhotos?: string[];
  }
  
  export interface MatchResult {
    isMatch: boolean;
    matchType: 'love' | 'friendship' | null;
    profile: UserProfile | null;
  }
  
  export interface DatingCardProps {
    profiles: UserProfile[];
    onSwipeLeft: (profile: UserProfile) => void;
    onSwipeRight: (profile: UserProfile) => void;
    onSelectLove?: (profile: UserProfile) => void;
    onSelectFriendship?: (profile: UserProfile) => void;
    onProfileView?: (profile: UserProfile) => void;
    onSuperLike?: (profile: UserProfile) => void;
    onReportUser?: (profile: UserProfile, reason: string) => void;
    onBlockUser?: (profile: UserProfile) => void;
    onShareProfile?: (profile: UserProfile) => void;
    userLocation?: { latitude: number; longitude: number };
    cardContainerStyle?: any;
    emptyStateComponent?: React.ReactNode;
    isPremiumUser?: boolean;
    theme?: 'light' | 'dark';
    blurPhotos?: boolean;
  }