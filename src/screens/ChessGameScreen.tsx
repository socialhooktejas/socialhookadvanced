import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
  StatusBar,
  Modal,
  ScrollView
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '../utils/navigationCompatibility';
import Sound from 'react-native-sound';

const { width } = Dimensions.get('window');
const BOARD_SIZE = width - 32;
const SQUARE_SIZE = BOARD_SIZE / 8;

// Chess piece types
const PAWN = 'pawn';
const ROOK = 'rook';
const KNIGHT = 'knight';
const BISHOP = 'bishop';
const QUEEN = 'queen';
const KING = 'king';

// Chess piece colors
const WHITE = 'white';
const BLACK = 'black';

// Types
type PieceType = typeof PAWN | typeof ROOK | typeof KNIGHT | typeof BISHOP | typeof QUEEN | typeof KING;
type PieceColor = typeof WHITE | typeof BLACK;

interface ChessPiece {
  type: PieceType;
  color: PieceColor;
}

interface Position {
  row: number;
  col: number;
}

interface MoveRecord {
  from: Position;
  to: Position;
  piece: ChessPiece;
  isCaptured?: boolean;
}

interface PendingPromotion {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
}

// Initial board setup
const initialBoard = [
  [
    { type: ROOK, color: BLACK },
    { type: KNIGHT, color: BLACK },
    { type: BISHOP, color: BLACK },
    { type: QUEEN, color: BLACK },
    { type: KING, color: BLACK },
    { type: BISHOP, color: BLACK },
    { type: KNIGHT, color: BLACK },
    { type: ROOK, color: BLACK }
  ],
  Array(8).fill(null).map(() => ({ type: PAWN, color: BLACK })),
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null).map(() => ({ type: PAWN, color: WHITE })),
  [
    { type: ROOK, color: WHITE },
    { type: KNIGHT, color: WHITE },
    { type: BISHOP, color: WHITE },
    { type: QUEEN, color: WHITE },
    { type: KING, color: WHITE },
    { type: BISHOP, color: WHITE },
    { type: KNIGHT, color: WHITE },
    { type: ROOK, color: WHITE }
  ]
];

// Sound effects setup
Sound.setCategory('Playback');

const moveSoundEffect = new Sound('chess_move.mp3', Sound.MAIN_BUNDLE, error => {
  if (error) console.log('Failed to load sound', error);
});

const captureSoundEffect = new Sound('chess_capture.mp3', Sound.MAIN_BUNDLE, error => {
  if (error) console.log('Failed to load sound', error);
});

const checkSoundEffect = new Sound('chess_check.mp3', Sound.MAIN_BUNDLE, error => {
  if (error) console.log('Failed to load sound', error);
});

const ChessGameScreen = () => {
  const navigation = useNavigation();
  const [board, setBoard] = useState<(ChessPiece | null)[][]>(JSON.parse(JSON.stringify(initialBoard)));
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Position[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<PieceColor>(WHITE);
  const [gameStatus, setGameStatus] = useState('active'); // active, check, checkmate, stalemate
  const [playerTime, setPlayerTime] = useState({
    [WHITE]: 300, // 5 minutes in seconds
    [BLACK]: 300
  });
  const [capturedPieces, setCapturedPieces] = useState({
    [WHITE]: [] as ChessPiece[],
    [BLACK]: [] as ChessPiece[]
  });
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>([]);
  const [lastMove, setLastMove] = useState<MoveRecord | null>(null);
  const [inCheck, setInCheck] = useState({ [WHITE]: false, [BLACK]: false });
  const [gameOver, setGameOver] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [showPromotionModal, setShowPromotionModal] = useState(false);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const boardAnimation = useRef(new Animated.Value(0)).current;
  const moveAnimation = useRef(new Animated.Value(0)).current;
  const aiTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Animate board entry
  useEffect(() => {
    Animated.spring(boardAnimation, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true
    }).start();
  }, [boardAnimation]);
  
  // Timer effect
  useEffect(() => {
    if (gameStatus === 'active' && !gameOver) {
      timerRef.current = setInterval(() => {
        setPlayerTime(prev => ({
          ...prev,
          [currentPlayer]: Math.max(0, prev[currentPlayer] - 1)
        }));
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [currentPlayer, gameStatus, gameOver]);
  
  // Check for timer expiration
  useEffect(() => {
    if (playerTime[currentPlayer] === 0 && !gameOver) {
      setGameStatus('timeout');
      setGameOver(true);
      Alert.alert(
        'Time\'s Up!',
        `${currentPlayer === WHITE ? 'Black' : 'White'} wins by timeout!`,
        [{ text: 'OK' }]
      );
    }
  }, [playerTime, currentPlayer, gameOver]);

  // AI move effect
  useEffect(() => {
    if (currentPlayer === BLACK && !gameOver && gameStatus === 'active') {
      setAiThinking(true);
      
      // Simulate AI thinking time
      aiTimeoutRef.current = setTimeout(() => {
        makeAIMove();
        setAiThinking(false);
      }, 1500);
    }
    
    return () => {
      if (aiTimeoutRef.current) {
        clearTimeout(aiTimeoutRef.current);
      }
    };
  }, [currentPlayer, gameOver, gameStatus, makeAIMove]);
  
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };
  
  const getPieceIcon = (piece: ChessPiece): string => {
    if (!piece) return 'question';
    
    const { type } = piece;
    
    switch (type) {
      case PAWN:
        return 'chess-pawn';
      case ROOK:
        return 'chess-rook';
      case KNIGHT:
        return 'chess-knight';
      case BISHOP:
        return 'chess-bishop';
      case QUEEN:
        return 'chess-queen';
      case KING:
        return 'chess-king';
      default:
        return 'chess-pawn';
    }
  };
  
  const findKing = (boardState: (ChessPiece | null)[][], color: PieceColor): Position | null => {
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = boardState[row][col];
        if (piece && piece.type === KING && piece.color === color) {
          return { row, col };
        }
      }
    }
    return null;
  };
  
  const isKingInCheck = (boardState: (ChessPiece | null)[][], color: PieceColor): boolean => {
    const kingPosition = findKing(boardState, color);
    if (!kingPosition) return false;
    
    const { row: kingRow, col: kingCol } = kingPosition;
    const oppositeColor = color === WHITE ? BLACK : WHITE;
    
    // Check if any opponent piece can capture the king
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = boardState[row][col];
        if (piece && piece.color === oppositeColor) {
          if (isValidMove(row, col, kingRow, kingCol, boardState)) {
            return true;
          }
        }
      }
    }
    
    return false;
  };
  
  const isValidMove = (fromRow: number, fromCol: number, toRow: number, toCol: number, checkBoard: (ChessPiece | null)[][] = board): boolean => {
    const piece = checkBoard[fromRow][fromCol];
    if (!piece) return false;
    
    // Basic validation: can't capture your own pieces
    if (checkBoard[toRow][toCol] && checkBoard[toRow][toCol].color === piece.color) {
      return false;
    }
    
    // Piece-specific movement rules
    switch (piece.type) {
      case PAWN:
        return isValidPawnMove(fromRow, fromCol, toRow, toCol, piece.color, checkBoard);
      case ROOK:
        return isValidRookMove(fromRow, fromCol, toRow, toCol, checkBoard);
      case KNIGHT:
        return isValidKnightMove(fromRow, fromCol, toRow, toCol);
      case BISHOP:
        return isValidBishopMove(fromRow, fromCol, toRow, toCol, checkBoard);
      case QUEEN:
        return isValidQueenMove(fromRow, fromCol, toRow, toCol, checkBoard);
      case KING:
        return isValidKingMove(fromRow, fromCol, toRow, toCol);
      default:
        return false;
    }
  };
  
  const isValidPawnMove = (fromRow: number, fromCol: number, toRow: number, toCol: number, color: PieceColor, checkBoard: (ChessPiece | null)[][] = board): boolean => {
    const direction = color === WHITE ? -1 : 1;
    const startRow = color === WHITE ? 6 : 1;
    
    // Forward movement (no capture)
    if (fromCol === toCol) {
      // Single square forward
      if (toRow === fromRow + direction && !checkBoard[toRow][toCol]) {
        return true;
      }
      
      // Double square forward from starting position
      if (
        fromRow === startRow &&
        toRow === fromRow + 2 * direction &&
        !checkBoard[fromRow + direction][fromCol] &&
        !checkBoard[toRow][toCol]
      ) {
        return true;
      }
    }
    
    // Diagonal capture
    if (
      toRow === fromRow + direction &&
      (toCol === fromCol - 1 || toCol === fromCol + 1) &&
      checkBoard[toRow][toCol] &&
      checkBoard[toRow][toCol].color !== color
    ) {
      return true;
    }
    
    // En passant (simplified)
    if (
      lastMove &&
      lastMove.piece.type === PAWN &&
      lastMove.piece.color !== color &&
      lastMove.from.row === (color === WHITE ? 1 : 6) &&
      lastMove.to.row === (color === WHITE ? 3 : 4) &&
      lastMove.to.col === toCol &&
      toRow === fromRow + direction &&
      (toCol === fromCol - 1 || toCol === fromCol + 1) &&
      !checkBoard[toRow][toCol]
    ) {
      return true;
    }
    
    return false;
  };
  
  const isValidRookMove = (fromRow: number, fromCol: number, toRow: number, toCol: number, checkBoard: (ChessPiece | null)[][] = board): boolean => {
    // Rook moves horizontally or vertically
    if (fromRow !== toRow && fromCol !== toCol) {
      return false;
    }
    
    // Check if path is clear
    if (fromRow === toRow) {
      // Horizontal move
      const start = Math.min(fromCol, toCol) + 1;
      const end = Math.max(fromCol, toCol);
      
      for (let col = start; col < end; col++) {
        if (checkBoard[fromRow][col]) {
          return false; // Path is blocked
        }
      }
    } else {
      // Vertical move
      const start = Math.min(fromRow, toRow) + 1;
      const end = Math.max(fromRow, toRow);
      
      for (let row = start; row < end; row++) {
        if (checkBoard[row][fromCol]) {
          return false; // Path is blocked
        }
      }
    }
    
    return true;
  };
  
  const isValidKnightMove = (fromRow: number, fromCol: number, toRow: number, toCol: number): boolean => {
    // Knight moves in L-shape: 2 squares in one direction and 1 square perpendicular
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
  };
  
  const isValidBishopMove = (fromRow: number, fromCol: number, toRow: number, toCol: number, checkBoard: (ChessPiece | null)[][] = board): boolean => {
    // Bishop moves diagonally
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    if (rowDiff !== colDiff) {
      return false;
    }
    
    // Check if path is clear
    const rowDir = toRow > fromRow ? 1 : -1;
    const colDir = toCol > fromCol ? 1 : -1;
    
    let row = fromRow + rowDir;
    let col = fromCol + colDir;
    
    while (row !== toRow && col !== toCol) {
      if (checkBoard[row][col]) {
        return false; // Path is blocked
      }
      row += rowDir;
      col += colDir;
    }
    
    return true;
  };
  
  const isValidQueenMove = (fromRow: number, fromCol: number, toRow: number, toCol: number, checkBoard: (ChessPiece | null)[][] = board): boolean => {
    // Queen combines rook and bishop moves
    return (
      isValidRookMove(fromRow, fromCol, toRow, toCol, checkBoard) ||
      isValidBishopMove(fromRow, fromCol, toRow, toCol, checkBoard)
    );
  };
  
  const isValidKingMove = (fromRow: number, fromCol: number, toRow: number, toCol: number): boolean => {
    // King moves one square in any direction
    const rowDiff = Math.abs(toRow - fromRow);
    const colDiff = Math.abs(toCol - fromCol);
    
    // Basic king move
    if (rowDiff <= 1 && colDiff <= 1) {
      return true;
    }
    
    // Castling (simplified)
    if (rowDiff === 0 && Math.abs(toCol - fromCol) === 2) {
      // More complete castling logic would go here
      return true;
    }
    
    return false;
  };
  
  const wouldMoveResultInCheck = (fromRow: number, fromCol: number, toRow: number, toCol: number, boardState: (ChessPiece | null)[][] = board): boolean => {
    // Create a copy of the board
    const newBoard = JSON.parse(JSON.stringify(boardState));
    
    // Make the move on the copy
    const piece = newBoard[fromRow][fromCol];
    newBoard[toRow][toCol] = piece;
    newBoard[fromRow][fromCol] = null;
    
    // Check if the player's king would be in check after the move
    return isKingInCheck(newBoard, piece.color);
  };
  
  const calculateValidMoves = (row: number, col: number, boardState: (ChessPiece | null)[][] = board): Position[] => {
    const piece = boardState[row][col];
    if (!piece || piece.color !== currentPlayer) {
      return [];
    }
    
    const moves = [];
    
    // Check all possible destinations
    for (let toRow = 0; toRow < 8; toRow++) {
      for (let toCol = 0; toCol < 8; toCol++) {
        if (isValidMove(row, col, toRow, toCol, boardState)) {
          // Check if the move would leave the king in check
          if (!wouldMoveResultInCheck(row, col, toRow, toCol, boardState)) {
            moves.push({ row: toRow, col: toCol });
          }
        }
      }
    }
    
    return moves;
  };
  
  const checkGameStatus = (boardState: (ChessPiece | null)[][], nextPlayer: PieceColor) => {
    // Check if the next player is in check
    const isCheck = isKingInCheck(boardState, nextPlayer);
    
    // Update check status
    setInCheck(prev => ({
      ...prev,
      [nextPlayer]: isCheck
    }));
    
    if (isCheck) {
      // Play check sound
      checkSoundEffect.play();
      
      // Check if it's checkmate
      let hasValidMove = false;
      
      // Look for any valid move that gets the player out of check
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const piece = boardState[row][col];
          if (piece && piece.color === nextPlayer) {
            // See if this piece has any valid moves
            for (let toRow = 0; toRow < 8; toRow++) {
              for (let toCol = 0; toCol < 8; toCol++) {
                if (isValidMove(row, col, toRow, toCol, boardState)) {
                  // Check if this move would get out of check
                  const testBoard = JSON.parse(JSON.stringify(boardState));
                  testBoard[toRow][toCol] = testBoard[row][col];
                  testBoard[row][col] = null;
                  
                  if (!isKingInCheck(testBoard, nextPlayer)) {
                    hasValidMove = true;
                    break;
                  }
                }
              }
              if (hasValidMove) break;
            }
          }
          if (hasValidMove) break;
        }
        if (hasValidMove) break;
      }
      
      if (!hasValidMove) {
        // Checkmate
        setGameStatus('checkmate');
        setGameOver(true);
        setTimeout(() => {
          Alert.alert(
            'Checkmate!',
            `${nextPlayer === WHITE ? 'Black' : 'White'} wins!`,
            [{ text: 'OK' }]
          );
        }, 500);
        return;
      } else {
        setGameStatus('check');
      }
    } else {
      // Check for stalemate - player is not in check but has no valid moves
      let hasValidMove = false;
      
      // Look for any valid move
      outer: for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const piece = boardState[row][col];
          if (piece && piece.color === nextPlayer) {
            // See if this piece has any valid moves
            for (let toRow = 0; toRow < 8; toRow++) {
              for (let toCol = 0; toCol < 8; toCol++) {
                if (isValidMove(row, col, toRow, toCol, boardState)) {
                  // Check if this move would result in check
                  const testBoard = JSON.parse(JSON.stringify(boardState));
                  testBoard[toRow][toCol] = testBoard[row][col];
                  testBoard[row][col] = null;
                  
                  if (!isKingInCheck(testBoard, nextPlayer)) {
                    hasValidMove = true;
                    break outer;
                  }
                }
              }
            }
          }
        }
      }
      
      if (!hasValidMove) {
        // Stalemate
        setGameStatus('stalemate');
        setGameOver(true);
        setTimeout(() => {
          Alert.alert(
            'Stalemate!',
            'The game is a draw.',
            [{ text: 'OK' }]
          );
        }, 500);
        return;
      } else {
        setGameStatus('active');
      }
    }
  };
  
  const makeAIMove = React.useCallback(() => {
    // Simple AI that picks a random valid move
    const possibleMoves: {
      from: Position;
      to: Position;
      piece: ChessPiece;
      score: number;
    }[] = [];
    
    // Collect all possible moves for AI (BLACK)
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.color === BLACK) {
          const moves = calculateValidMoves(row, col);
          
          moves.forEach(move => {
            possibleMoves.push({
              from: { row, col },
              to: { row: move.row, col: move.col },
              piece,
              score: evaluateMove(row, col, move.row, move.col)
            });
          });
        }
      }
    }
    
    if (possibleMoves.length > 0) {
      // Sort by score (descending) and pick one of the top 3 moves
      possibleMoves.sort((a, b) => b.score - a.score);
      const randomIndex = Math.min(2, possibleMoves.length - 1);
      const selectedMove = possibleMoves[Math.floor(Math.random() * randomIndex)];
      
      // Make the selected move
      const { from, to, piece } = selectedMove;
      const newBoard = JSON.parse(JSON.stringify(board));
      
      // Check if capturing a piece
      if (newBoard[to.row][to.col]) {
        const capturedPiece = newBoard[to.row][to.col];
        if (capturedPiece) {
          setCapturedPieces(prev => ({
            ...prev,
            [BLACK]: [...prev[BLACK], capturedPiece]
          }));
          captureSoundEffect.play();
        }
      } else {
        moveSoundEffect.play();
      }
      
      // Move the piece
      newBoard[to.row][to.col] = piece;
      newBoard[from.row][from.col] = null;
      
      // Pawn promotion
      if (piece.type === PAWN && to.row === 7) {
        newBoard[to.row][to.col] = { type: QUEEN, color: BLACK };
      }
      
      // Record the move
      const moveRecord: MoveRecord = {
        from: { row: from.row, col: from.col },
        to: { row: to.row, col: to.col },
        piece,
        isCaptured: !!board[to.row][to.col]
      };
      
      setLastMove(moveRecord);
      setMoveHistory(prev => [...prev, moveRecord]);
      
      setBoard(newBoard);
      
      // Check game status and switch player
      setCurrentPlayer(WHITE);
      checkGameStatus(newBoard, WHITE);
    }
  }, [board, calculateValidMoves, evaluateMove, checkGameStatus]);
  
  const evaluateMove = (fromRow: number, fromCol: number, toRow: number, toCol: number): number => {
    let score = 0;
    const piece = board[fromRow][fromCol];
    
    // Piece values
    const pieceValues = {
      [PAWN]: 10,
      [KNIGHT]: 30,
      [BISHOP]: 30,
      [ROOK]: 50,
      [QUEEN]: 90,
      [KING]: 900
    };
    
    // Favor captures based on piece value
    if (board[toRow][toCol]) {
      score += pieceValues[board[toRow][toCol].type];
    }
    
    // Central control for pawns and knights
    if (piece.type === PAWN || piece.type === KNIGHT) {
      const distFromCenter = Math.abs(3.5 - toRow) + Math.abs(3.5 - toCol);
      score += (4 - distFromCenter) * 2;
    }
    
    // Avoid moving the same piece repeatedly
    const lastHistoryMove = moveHistory.length > 0 ? moveHistory[moveHistory.length - 1] : null;
    if (lastHistoryMove && lastHistoryMove.to.row === fromRow && lastHistoryMove.to.col === fromCol) {
      score -= 5;
    }
    
    // Random factor to add variety
    score += Math.floor(Math.random() * 10);
    
    return score;
  };
  
  const handlePawnPromotion = (pieceType: PieceType) => {
    if (!pendingPromotion) return;
    
    const { fromRow, fromCol, toRow, toCol } = pendingPromotion;
    const newBoard = JSON.parse(JSON.stringify(board));
    
    // Update the piece type
    newBoard[toRow][toCol] = {
      type: pieceType,
      color: currentPlayer
    };
    
    newBoard[fromRow][fromCol] = null;
    
    setBoard(newBoard);
    setShowPromotionModal(false);
    setPendingPromotion(null);
    
    // Switch player
    const nextPlayer = currentPlayer === WHITE ? BLACK : WHITE;
    setCurrentPlayer(nextPlayer);
    
    // Check game status
    checkGameStatus(newBoard, nextPlayer);
  };
  
  const handleSquarePress = (row: number, col: number) => {
    // If game is over, do nothing
    if (gameOver || aiThinking) return;
    
    // If AI's turn, do nothing
    if (currentPlayer === BLACK) return;
    
    // If no piece is selected and there's a piece at the clicked square
    if (!selectedPiece && board[row][col] && board[row][col]?.color === currentPlayer) {
      const moves = calculateValidMoves(row, col);
      setSelectedPiece({ row, col });
      setValidMoves(moves);
      
      // Animate the selected piece
      Animated.sequence([
        Animated.timing(moveAnimation, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true
        }),
        Animated.timing(moveAnimation, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true
        })
      ]).start();
      
      return;
    }
    
    // If a piece is already selected
    if (selectedPiece) {
      // Check if the clicked square is a valid move
      const isValid = validMoves.some(
        move => move.row === row && move.col === col
      );
      
      if (isValid) {
        const piece = board[selectedPiece.row][selectedPiece.col];
        
        // Check for pawn promotion
        if (
          piece && piece.type === PAWN &&
          ((piece.color === WHITE && row === 0) || (piece.color === BLACK && row === 7))
        ) {
          setPendingPromotion({
            fromRow: selectedPiece.row,
            fromCol: selectedPiece.col,
            toRow: row,
            toCol: col
          });
          setShowPromotionModal(true);
          return;
        }
        
        // Make the move
        const newBoard = JSON.parse(JSON.stringify(board));
        
        // If capturing a piece
        if (newBoard[row][col]) {
          const capturedPiece = newBoard[row][col];
          if (capturedPiece) {
            setCapturedPieces(prev => ({
              ...prev,
              [currentPlayer]: [...prev[currentPlayer], capturedPiece]
            }));
            captureSoundEffect.play();
          }
        } else {
          moveSoundEffect.play();
        }
        
        if (piece) {
          // Record the move
          const moveRecord: MoveRecord = {
            from: { row: selectedPiece.row, col: selectedPiece.col },
            to: { row, col },
            piece,
            isCaptured: !!board[row][col]
          };
          
          setLastMove(moveRecord);
          setMoveHistory(prev => [...prev, moveRecord]);
          
          // Move the piece
          newBoard[row][col] = piece;
          newBoard[selectedPiece.row][selectedPiece.col] = null;
          
          setBoard(newBoard);
          
          // Switch player
          const nextPlayer = currentPlayer === WHITE ? BLACK : WHITE;
          setCurrentPlayer(nextPlayer);
          
          // Check game status
          checkGameStatus(newBoard, nextPlayer);
        }
        
        // Reset selection
        setSelectedPiece(null);
        setValidMoves([]);
      } else {
        // If clicked on another own piece, select that piece instead
        if (board[row][col] && board[row][col]?.color === currentPlayer) {
          const moves = calculateValidMoves(row, col);
          setSelectedPiece({ row, col });
          setValidMoves(moves);
        } else {
          // Clicked on an invalid square, reset selection
          setSelectedPiece(null);
          setValidMoves([]);
        }
      }
    }
  };
  
  const handleResign = () => {
    Alert.alert(
      'Resign Game',
      'Are you sure you want to resign?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Resign',
          style: 'destructive',
          onPress: () => {
            setGameStatus('resigned');
            setGameOver(true);
            Alert.alert(
              'Game Over',
              `${currentPlayer === WHITE ? 'White' : 'Black'} wins by resignation!`,
              [{ text: 'OK' }]
            );
          }
        }
      ]
    );
  };
  
  const handleRestart = () => {
    setBoard(JSON.parse(JSON.stringify(initialBoard)));
    setSelectedPiece(null);
    setValidMoves([]);
    setCurrentPlayer(WHITE);
    setGameStatus('active');
    setGameOver(false);
    setPlayerTime({
      [WHITE]: 300,
      [BLACK]: 300
    });
    setCapturedPieces({
      [WHITE]: [],
      [BLACK]: []
    });
    setMoveHistory([]);
    setLastMove(null);
    setInCheck({ [WHITE]: false, [BLACK]: false });
  };
  
  const renderSquare = (row: number, col: number) => {
    const piece = board[row][col];
    const isLight = (row + col) % 2 === 0;
    const isSelected = selectedPiece && selectedPiece.row === row && selectedPiece.col === col;
    const isValidMove = validMoves.some(move => move.row === row && move.col === col);
    const isLastMoveTo = lastMove && lastMove.to.row === row && lastMove.to.col === col;
    const isLastMoveFrom = lastMove && lastMove.from.row === row && lastMove.from.col === col;
    
    return (
      <TouchableOpacity
        key={`${row}-${col}`}
        style={[
          styles.square,
          isLight ? styles.lightSquare : styles.darkSquare,
          isSelected && styles.selectedSquare,
          isLastMoveTo && styles.lastMoveToSquare,
          isLastMoveFrom && styles.lastMoveFromSquare
        ]}
        onPress={() => handleSquarePress(row, col)}
      >
        {piece && (
          <Animated.View
            style={[
              styles.pieceContainer,
              isSelected && {
                transform: [
                  {
                    scale: moveAnimation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.2]
                    })
                  }
                ]
              }
            ]}
          >
            <FontAwesome5
              name={getPieceIcon(piece)}
              size={SQUARE_SIZE * 0.6}
              color={piece.color === WHITE ? '#FFFFFF' : '#000000'}
              solid
            />
          </Animated.View>
        )}
        
        {isValidMove && (
          <View
            style={[
              styles.validMoveIndicator,
              piece ? styles.validCaptureMoveIndicator : {}
            ]}
          />
        )}
      </TouchableOpacity>
    );
  };
  
  const renderCapturedPieces = (color: PieceColor) => {
    return (
      <View style={styles.capturedPiecesRow}>
        {capturedPieces[color].map((piece, index) => (
          <FontAwesome5
            key={index}
            name={getPieceIcon(piece)}
            size={20}
            color={piece.color === WHITE ? '#FFFFFF' : '#000000'}
            solid
            style={styles.capturedPiece}
          />
        ))}
      </View>
    );
  };

  const renderPromotionModal = () => {
    return (
      <Modal
        visible={showPromotionModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPromotionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.promotionModal}>
            <Text style={styles.promotionTitle}>Promote Pawn</Text>
            
            <View style={styles.promotionOptions}>
              <TouchableOpacity
                style={styles.promotionOption}
                onPress={() => handlePawnPromotion(QUEEN)}
              >
                <FontAwesome5
                  name="chess-queen"
                  size={40}
                  color={currentPlayer === WHITE ? '#FFFFFF' : '#000000'}
                  solid
                />
                <Text style={styles.promotionText}>Queen</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.promotionOption}
                onPress={() => handlePawnPromotion(ROOK)}
              >
                <FontAwesome5
                  name="chess-rook"
                  size={40}
                  color={currentPlayer === WHITE ? '#FFFFFF' : '#000000'}
                  solid
                />
                <Text style={styles.promotionText}>Rook</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.promotionOption}
                onPress={() => handlePawnPromotion(BISHOP)}
              >
                <FontAwesome5
                  name="chess-bishop"
                  size={40}
                  color={currentPlayer === WHITE ? '#FFFFFF' : '#000000'}
                  solid
                />
                <Text style={styles.promotionText}>Bishop</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.promotionOption}
                onPress={() => handlePawnPromotion(KNIGHT)}
              >
                <FontAwesome5
                  name="chess-knight"
                  size={40}
                  color={currentPlayer === WHITE ? '#FFFFFF' : '#000000'}
                  solid
                />
                <Text style={styles.promotionText}>Knight</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />
      
      <LinearGradient
        colors={['#1a1a1a', '#333333', '#1a1a1a']}
        style={styles.background}
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.8)']}
          style={styles.overlay}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            
            <View style={styles.titleContainer}>
              <Text style={styles.title}>CHESS GAME</Text>
              {inCheck[currentPlayer] && (
                <Text style={styles.checkIndicator}>CHECK!</Text>
              )}
            </View>
            
            <TouchableOpacity
              style={styles.restartButton}
              onPress={handleRestart}
            >
              <MaterialIcons name="refresh" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          {/* Player info - Black */}
          <View style={[styles.playerInfo, styles.opponentInfo]}>
            <View style={styles.playerProfile}>
              <View style={[
                styles.playerAvatar,
                currentPlayer === BLACK && !gameOver && styles.activeAvatar
              ]}>
                <FontAwesome5 name="user" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.playerDetails}>
                <Text style={styles.playerName}>Opponent</Text>
                <Text style={styles.playerRating}>Rating: 1250</Text>
              </View>
            </View>
            
            <View style={[
              styles.playerTimer,
              currentPlayer === BLACK && !gameOver && styles.activeTimer
            ]}>
              <MaterialIcons name="timer" size={18} color="#FFFFFF" />
              <Text style={styles.timerText}>{formatTime(playerTime[BLACK])}</Text>
            </View>
          </View>
          
          {/* Captured pieces - White pieces captured by Black */}
          {renderCapturedPieces(WHITE)}
          
          {/* Chess board */}
          <Animated.View
            style={[
              styles.boardContainer,
              {
                opacity: boardAnimation,
                transform: [
                  {
                    scale: boardAnimation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.8, 1]
                    })
                  }
                ]
              }
            ]}
          >
            <View style={styles.board}>
              {Array(8).fill(null).map((_, row) => (
                <View key={row} style={styles.row}>
                  {Array(8).fill(null).map((_, col) => renderSquare(row, col))}
                </View>
              ))}
              
              {/* AI thinking indicator */}
              {aiThinking && (
                <View style={styles.aiThinkingOverlay}>
                  <Text style={styles.aiThinkingText}>AI is thinking...</Text>
                </View>
              )}
            </View>
            
            {/* Board coordinates */}
            <View style={styles.colCoordinates}>
              {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((letter, index) => (
                <Text key={index} style={styles.coordinateText}>
                  {letter}
                </Text>
              ))}
            </View>
            
            <View style={styles.rowCoordinates}>
              {[8, 7, 6, 5, 4, 3, 2, 1].map((number, index) => (
                <Text key={index} style={styles.coordinateText}>
                  {number}
                </Text>
              ))}
            </View>
          </Animated.View>
          
          {/* Captured pieces - Black pieces captured by White */}
          {renderCapturedPieces(BLACK)}
          
          {/* Player info - White */}
          <View style={[styles.playerInfo, styles.userInfo]}>
            <View style={[
              styles.playerTimer,
              currentPlayer === WHITE && !gameOver && styles.activeTimer
            ]}>
              <MaterialIcons name="timer" size={18} color="#FFFFFF" />
              <Text style={styles.timerText}>{formatTime(playerTime[WHITE])}</Text>
            </View>
            
            <View style={styles.playerProfile}>
              <View style={[
                styles.playerAvatar,
                currentPlayer === WHITE && !gameOver && styles.activeAvatar
              ]}>
                <FontAwesome5 name="user" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.playerDetails}>
                <Text style={styles.playerName}>You</Text>
                <Text style={styles.playerRating}>Rating: 1200</Text>
              </View>
            </View>
          </View>
          
          {/* Move history */}
          {moveHistory.length > 0 && (
            <View style={styles.moveHistoryContainer}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.moveHistoryContent}
              >
                {moveHistory.map((move, index) => {
                  const from = `${String.fromCharCode(97 + move.from.col)}${8 - move.from.row}`;
                  const to = `${String.fromCharCode(97 + move.to.col)}${8 - move.to.row}`;
                  const color = move.piece.color === WHITE ? 'White' : 'Black';
                  
                  return (
                    <View key={index} style={styles.moveItem}>
                      <Text style={styles.moveNumber}>{Math.floor(index / 2) + 1}.</Text>
                      <View style={styles.moveDetail}>
                        <FontAwesome5 
                          name={getPieceIcon(move.piece)} 
                          size={14} 
                          color={move.piece.color === WHITE ? '#FFFFFF' : '#000000'} 
                          solid 
                        />
                        <Text style={styles.moveText}>
                          {`${from}-${to}`}
                          {move.isCaptured ? ' x' : ''}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          )}
          
          {/* Game controls */}
          <View style={styles.gameControls}>
            <TouchableOpacity
              style={[
                styles.gameButton, 
                styles.resignButton,
                gameOver && styles.disabledButton
              ]}
              onPress={gameOver ? undefined : handleResign}
            >
              <Text style={styles.gameButtonText}>RESIGN</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.gameButton, 
                styles.offerDrawButton,
                gameOver && styles.disabledButton
              ]}
              onPress={gameOver ? undefined : () => Alert.alert('Draw Offered', 'Your opponent declined the draw offer.')}
            >
              <Text style={styles.gameButtonText}>OFFER DRAW</Text>
            </TouchableOpacity>
          </View>
          
          {/* Game status */}
          <View style={styles.gameStatusContainer}>
            <Text style={styles.gameStatusText}>
              {gameStatus === 'active' && !gameOver && `${currentPlayer === WHITE ? 'White' : 'Black'}'s turn`}
              {gameStatus === 'check' && !gameOver && `${currentPlayer === WHITE ? 'White' : 'Black'} is in check!`}
              {gameStatus === 'checkmate' && `Checkmate! ${currentPlayer === WHITE ? 'Black' : 'White'} wins!`}
              {gameStatus === 'stalemate' && 'Stalemate! Game is a draw.'}
              {gameStatus === 'resigned' && `${currentPlayer === WHITE ? 'White' : 'Black'} resigned.`}
              {gameStatus === 'timeout' && `${currentPlayer === WHITE ? 'White' : 'Black'} ran out of time.`}
            </Text>
          </View>
          
          {/* Promotion modal */}
          {renderPromotionModal()}
        </LinearGradient>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
  },
  checkIndicator: {
    color: '#FF5252',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  restartButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  opponentInfo: {
    marginBottom: 4,
  },
  userInfo: {
    marginTop: 4,
  },
  playerProfile: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeAvatar: {
    borderColor: '#4CAF50',
  },
  playerDetails: {
    justifyContent: 'center',
  },
  playerName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  playerRating: {
    color: '#BBBBBB',
    fontSize: 12,
  },
  playerTimer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  activeTimer: {
    backgroundColor: 'rgba(76, 175, 80, 0.5)',
  },
  timerText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  capturedPiecesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 16,
    marginVertical: 4,
    minHeight: 24,
  },
  capturedPiece: {
    marginHorizontal: 2,
  },
  boardContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
    position: 'relative',
  },
  board: {
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    borderWidth: 2,
    borderColor: '#8B4513',
    backgroundColor: '#8B4513',
    overflow: 'hidden',
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
    height: SQUARE_SIZE,
  },
  square: {
    width: SQUARE_SIZE,
    height: SQUARE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lightSquare: {
    backgroundColor: '#F0D9B5',
  },
  darkSquare: {
    backgroundColor: '#B58863',
  },
  selectedSquare: {
    backgroundColor: 'rgba(76, 175, 80, 0.5)',
  },
  lastMoveFromSquare: {
    backgroundColor: 'rgba(255, 235, 59, 0.3)',
  },
  lastMoveToSquare: {
    backgroundColor: 'rgba(255, 193, 7, 0.4)',
  },
  pieceContainer: {
    width: SQUARE_SIZE,
    height: SQUARE_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  validMoveIndicator: {
    position: 'absolute',
    width: SQUARE_SIZE * 0.3,
    height: SQUARE_SIZE * 0.3,
    borderRadius: SQUARE_SIZE * 0.15,
    backgroundColor: 'rgba(76, 175, 80, 0.5)',
  },
  validCaptureMoveIndicator: {
    width: SQUARE_SIZE * 0.8,
    height: SQUARE_SIZE * 0.8,
    borderRadius: SQUARE_SIZE * 0.4,
    borderWidth: 3,
    borderColor: 'rgba(244, 67, 54, 0.5)',
    backgroundColor: 'transparent',
  },
  colCoordinates: {
    flexDirection: 'row',
    width: BOARD_SIZE,
    justifyContent: 'space-around',
    paddingTop: 4,
  },
  rowCoordinates: {
    position: 'absolute',
    left: -20,
    top: 0,
    height: BOARD_SIZE,
    justifyContent: 'space-around',
  },
  coordinateText: {
    color: '#BBBBBB',
    fontSize: 12,
  },
  moveHistoryContainer: {
    height: 40,
    marginVertical: 8,
  },
  moveHistoryContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  moveItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  moveNumber: {
    color: '#BBBBBB',
    marginRight: 4,
    fontSize: 12,
  },
  moveDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moveText: {
    color: '#FFFFFF',
    marginLeft: 4,
    fontSize: 12,
  },
  gameControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  gameButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    minWidth: 120,
    alignItems: 'center',
  },
  resignButton: {
    backgroundColor: 'rgba(244, 67, 54, 0.7)',
  },
  offerDrawButton: {
    backgroundColor: 'rgba(33, 150, 243, 0.7)',
  },
  disabledButton: {
    opacity: 0.5,
  },
  gameButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  gameStatusContainer: {
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 16,
  },
  gameStatusText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  promotionModal: {
    width: '80%',
    backgroundColor: '#333333',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  promotionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  promotionOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  promotionOption: {
    alignItems: 'center',
    padding: 8,
  },
  promotionText: {
    color: '#FFFFFF',
    marginTop: 8,
  },
  aiThinkingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  aiThinkingText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ChessGameScreen; 