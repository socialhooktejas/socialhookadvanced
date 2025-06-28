// Export all placeholder images for easy access

import placeholder from './placeholder.png.js';
import avatarPlaceholder from './avatar-placeholder.png.js';
import ludoLogoPlaceholder from './ludo-logo-placeholder.png.js';
import ludoTokenPlaceholder from './ludo-token-placeholder.png.js';
import ludoBoardPlaceholder from './ludo-board-placeholder.png.js';
import quizBgPlaceholder from './quiz-bg-placeholder.png.js';
import chessBgPlaceholder from './chess-bg-placeholder.png.js';

export default {
  default: placeholder,
  avatar: avatarPlaceholder,
  ludo: {
    logo: ludoLogoPlaceholder,
    token: ludoTokenPlaceholder,
    board: ludoBoardPlaceholder,
  },
  background: {
    quiz: quizBgPlaceholder,
    chess: chessBgPlaceholder,
  }
}; 