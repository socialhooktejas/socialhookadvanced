import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
  Image,
  Alert,
  Dimensions,
  ViewStyle
} from 'react-native';
import { useNavigation } from '../utils/navigationCompatibility';
import { StackNavigationProp } from '@react-navigation/stack';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import LinearGradient from 'react-native-linear-gradient';

const { width: screenWidth } = Dimensions.get('window');

// Game state types
type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';
type GameStatus = 'playing' | 'finished';

interface Player {
  id: number;
  name: string;
  color: PlayerColor;
  isUser: boolean;
  avatar?: any;
  points?: number;
  tokens: {
    id: number;
    position: number; // -1 means in home, 0-56 for board positions
    isHome: boolean;
    isSafe: boolean;
  }[];
}

interface BoardProps {
  players: Player[];
  onTokenSelect: (playerId: number, tokenId: number) => void;
}

interface DiceProps {
  diceValue: number;
  onRoll: () => void;
  disabled: boolean;
}

interface ProfileProps {
  player: Player;
  isActive: boolean;
}

// Board position mapping to coordinates
const boardPositions = [
  // Starting positions for each color (0-3)
  { x: 6, y: 13 }, // Red start (0)
  { x: 13, y: 8 }, // Green start (1)
  { x: 8, y: 1 }, // Yellow start (2)
  { x: 1, y: 6 }, // Blue start (3)

  // Main path positions (4-51)
  // Bottom row (right to left)
  { x: 14, y: 6 }, { x: 13, y: 6 }, { x: 12, y: 6 }, { x: 11, y: 6 }, { x: 10, y: 6 },
  // Right column (bottom to top)
  { x: 8, y: 5 }, { x: 8, y: 4 }, { x: 8, y: 3 }, { x: 8, y: 2 }, { x: 8, y: 1 },
  // Top row (right to left)
  { x: 7, y: 0 }, { x: 6, y: 0 }, { x: 5, y: 0 }, { x: 4, y: 0 }, { x: 3, y: 0 },
  // Left column (top to bottom)
  { x: 2, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 3 }, { x: 0, y: 4 }, { x: 0, y: 5 },
  // Bottom row (left to right)
  { x: 0, y: 6 }, { x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 },
  // Middle column (bottom to top)
  { x: 6, y: 7 }, { x: 6, y: 8 }, { x: 6, y: 9 }, { x: 6, y: 10 }, { x: 6, y: 11 },
  // Top row (left to right)
  { x: 6, y: 12 }, { x: 6, y: 13 }, { x: 6, y: 14 }, { x: 7, y: 14 }, { x: 8, y: 14 },
  // Right column (top to bottom)
  { x: 9, y: 13 }, { x: 10, y: 12 }, { x: 11, y: 11 }, { x: 12, y: 10 }, { x: 13, y: 9 },
  
  // Home paths for each color (52-71)
  // Red home path (52-56)
  { x: 7, y: 13 }, { x: 7, y: 12 }, { x: 7, y: 11 }, { x: 7, y: 10 }, { x: 7, y: 9 },
  // Green home path (57-61)
  { x: 13, y: 7 }, { x: 12, y: 7 }, { x: 11, y: 7 }, { x: 10, y: 7 }, { x: 9, y: 7 },
  // Yellow home path (62-66)
  { x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 }, { x: 7, y: 4 }, { x: 7, y: 5 },
  // Blue home path (67-71)
  { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 }, { x: 4, y: 7 }, { x: 5, y: 7 },
];

// Custom Ludo Board component
const LudoBoard: React.FC<BoardProps> = ({ players, onTokenSelect }) => {
  // Function to calculate position on the board
  const getPositionStyle = (position: number, _color: PlayerColor): ViewStyle => {
    if (position === -1) return {}; // Token is in home base
    
    // Convert position to grid coordinates
    const cellSize = screenWidth * 0.9 / 15; // Board is 15x15 grid
    const pos = boardPositions[position] || { x: 7, y: 7 }; // Default to center
    
    return {
      position: 'absolute',
      left: pos.x * cellSize,
      top: pos.y * cellSize,
      zIndex: 10,
    };
  };
  
  // Function to render a cell on the board
  const renderCell = (x: number, y: number, color: string | null = null, isStar: boolean = false) => {
    const cellSize = screenWidth * 0.9 / 15;
    
    return (
      <View
        key={`cell-${x}-${y}`}
        style={{
          position: 'absolute',
          left: x * cellSize,
          top: y * cellSize,
          width: cellSize,
          height: cellSize,
          backgroundColor: color || '#FFFFFF',
          borderWidth: 0.5,
          borderColor: '#000000',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {isStar && (
          <FontAwesome5 name="star" size={cellSize * 0.6} color="#FFD700" />
        )}
      </View>
    );
  };
  
  // Function to render the board grid
  const renderBoard = () => {
    const cells = [];
    
    // Render the base white board
    for (let x = 0; x < 15; x++) {
      for (let y = 0; y < 15; y++) {
        cells.push(renderCell(x, y));
      }
    }
    
    // Render colored home areas
    // Red home (top left)
    for (let x = 0; x < 6; x++) {
      for (let y = 0; y < 6; y++) {
        cells.push(renderCell(x, y, "#FF0000"));
      }
    }
    
    // Green home (top right)
    for (let x = 9; x < 15; x++) {
      for (let y = 0; y < 6; y++) {
        cells.push(renderCell(x, y, "#00C853"));
      }
    }
    
    // Yellow home (bottom right)
    for (let x = 9; x < 15; x++) {
      for (let y = 9; y < 15; y++) {
        cells.push(renderCell(x, y, "#FFD600"));
      }
    }
    
    // Blue home (bottom left)
    for (let x = 0; x < 6; x++) {
      for (let y = 9; y < 15; y++) {
        cells.push(renderCell(x, y, "#2196F3"));
      }
    }
    
    // Render home bases (inner colored squares)
    // Red home base
    for (let x = 1; x < 5; x++) {
      for (let y = 1; y < 5; y++) {
        cells.push(renderCell(x, y, '#FFFFFF'));
      }
    }
    
    // Green home base
    for (let x = 10; x < 14; x++) {
      for (let y = 1; y < 5; y++) {
        cells.push(renderCell(x, y, '#FFFFFF'));
      }
    }
    
    // Yellow home base
    for (let x = 10; x < 14; x++) {
      for (let y = 10; y < 14; y++) {
        cells.push(renderCell(x, y, '#FFFFFF'));
      }
    }
    
    // Blue home base
    for (let x = 1; x < 5; x++) {
      for (let y = 10; y < 14; y++) {
        cells.push(renderCell(x, y, '#FFFFFF'));
      }
    }
    
    // Render center area with colored triangles
    cells.push(
      <View
        key="center"
        style={{
          position: 'absolute',
          left: 6 * (screenWidth * 0.9 / 15),
          top: 6 * (screenWidth * 0.9 / 15),
          width: 3 * (screenWidth * 0.9 / 15),
          height: 3 * (screenWidth * 0.9 / 15),
          backgroundColor: '#FFFFFF',
          borderWidth: 1,
          borderColor: '#000000',
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '50%',
            backgroundColor: '#FF0000',
            transform: [{ rotate: '45deg' }, { scale: 1.5 }],
            transformOrigin: 'top left',
          }}
        />
        <View
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: '100%',
            height: '50%',
            backgroundColor: '#00C853',
            transform: [{ rotate: '-45deg' }, { scale: 1.5 }],
            transformOrigin: 'top right',
          }}
        />
        <View
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: '100%',
            height: '50%',
            backgroundColor: '#FFD600',
            transform: [{ rotate: '45deg' }, { scale: 1.5 }],
            transformOrigin: 'bottom right',
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            width: '100%',
            height: '50%',
            backgroundColor: '#2196F3',
            transform: [{ rotate: '-45deg' }, { scale: 1.5 }],
            transformOrigin: 'bottom left',
          }}
        />
      </View>
    );
    
    // Render home paths
    // Red home path
    for (let y = 9; y < 14; y++) {
      cells.push(renderCell(7, y, '#FFCDD2'));
    }
    
    // Green home path
    for (let x = 9; x < 14; x++) {
      cells.push(renderCell(x, 7, '#A5D6A7'));
    }
    
    // Yellow home path
    for (let y = 1; y < 6; y++) {
      cells.push(renderCell(7, y, '#FFF59D'));
    }
    
    // Blue home path
    for (let x = 1; x < 6; x++) {
      cells.push(renderCell(x, 7, '#90CAF9'));
    }
    
    // Add star safe spots
    cells.push(renderCell(2, 6, '#FFFFFF', true)); // Blue safe spot
    cells.push(renderCell(6, 2, '#FFFFFF', true)); // Yellow safe spot
    cells.push(renderCell(8, 12, '#FFFFFF', true)); // Red safe spot
    cells.push(renderCell(12, 8, '#FFFFFF', true)); // Green safe spot
    cells.push(renderCell(6, 8, '#FFFFFF', true)); // Middle safe spot
    cells.push(renderCell(8, 6, '#FFFFFF', true)); // Middle safe spot
    
    return cells;
  };
  
  return (
    <View style={boardStyles.container}>
      <View style={boardStyles.board}>
        {/* Render the board grid */}
        {renderBoard()}
        
        {/* Render tokens in home bases */}
        {/* Red player home base tokens */}
        <View style={boardStyles.homeBase}>
          <View style={[boardStyles.tokenContainer, { top: 2 * (screenWidth * 0.9 / 15), left: 2 * (screenWidth * 0.9 / 15) }]}>
            {players[0].tokens.map(token => (
              token.isHome && (
                <TouchableOpacity
                  key={token.id}
                  style={[boardStyles.token, boardStyles.redToken]}
                  onPress={() => onTokenSelect(players[0].id, token.id)}
                >
                  <View style={boardStyles.tokenTop} />
                </TouchableOpacity>
              )
            ))}
          </View>
        </View>
        
        {/* Green player home base tokens */}
        <View style={boardStyles.homeBase}>
          <View style={[boardStyles.tokenContainer, { top: 2 * (screenWidth * 0.9 / 15), right: 2 * (screenWidth * 0.9 / 15) }]}>
            {players[1].tokens.map(token => (
              token.isHome && (
                <TouchableOpacity
                  key={token.id}
                  style={[boardStyles.token, boardStyles.greenToken]}
                  onPress={() => onTokenSelect(players[1].id, token.id)}
                >
                  <View style={boardStyles.tokenTop} />
                </TouchableOpacity>
              )
            ))}
          </View>
        </View>
        
        {/* Yellow player home base tokens */}
        <View style={boardStyles.homeBase}>
          <View style={[boardStyles.tokenContainer, { bottom: 2 * (screenWidth * 0.9 / 15), right: 2 * (screenWidth * 0.9 / 15) }]}>
            {players[2].tokens.map(token => (
              token.isHome && (
                <TouchableOpacity
                  key={token.id}
                  style={[boardStyles.token, boardStyles.yellowToken]}
                  onPress={() => onTokenSelect(players[2].id, token.id)}
                >
                  <View style={boardStyles.tokenTop} />
                </TouchableOpacity>
              )
            ))}
          </View>
        </View>
        
        {/* Blue player home base tokens */}
        <View style={boardStyles.homeBase}>
          <View style={[boardStyles.tokenContainer, { bottom: 2 * (screenWidth * 0.9 / 15), left: 2 * (screenWidth * 0.9 / 15) }]}>
            {players[3].tokens.map(token => (
              token.isHome && (
                <TouchableOpacity
                  key={token.id}
                  style={[boardStyles.token, boardStyles.blueToken]}
                  onPress={() => onTokenSelect(players[3].id, token.id)}
                >
                  <View style={boardStyles.tokenTop} />
                </TouchableOpacity>
              )
            ))}
          </View>
        </View>
        
        {/* Tokens on the board */}
        {players.map(player => (
          player.tokens.map(token => (
            !token.isHome && (
              <TouchableOpacity
                key={`${player.id}-${token.id}`}
                style={[
                  boardStyles.token,
                  player.color === 'red' ? boardStyles.redToken : 
                  player.color === 'green' ? boardStyles.greenToken : 
                  player.color === 'yellow' ? boardStyles.yellowToken : 
                  boardStyles.blueToken,
                  getPositionStyle(token.position, player.color)
                ]}
                onPress={() => onTokenSelect(player.id, token.id)}
              >
                <View style={boardStyles.tokenTop} />
              </TouchableOpacity>
            )
          ))
        ))}
      </View>
    </View>
  );
};

// Custom Dice Roller component
const DiceRoller: React.FC<DiceProps> = ({ diceValue, onRoll, disabled }) => {
  // Function to render dice dots
  const renderDiceDots = () => {
    switch (diceValue) {
      case 1:
        return (
          <View style={diceStyles.dotsContainer}>
            <View style={[diceStyles.dot, diceStyles.centerDot]} />
          </View>
        );
      case 2:
        return (
          <View style={diceStyles.dotsContainer}>
            <View style={[diceStyles.dot, diceStyles.topLeftDot]} />
            <View style={[diceStyles.dot, diceStyles.bottomRightDot]} />
          </View>
        );
      case 3:
        return (
          <View style={diceStyles.dotsContainer}>
            <View style={[diceStyles.dot, diceStyles.topLeftDot]} />
            <View style={[diceStyles.dot, diceStyles.centerDot]} />
            <View style={[diceStyles.dot, diceStyles.bottomRightDot]} />
          </View>
        );
      case 4:
        return (
          <View style={diceStyles.dotsContainer}>
            <View style={[diceStyles.dot, diceStyles.topLeftDot]} />
            <View style={[diceStyles.dot, diceStyles.topRightDot]} />
            <View style={[diceStyles.dot, diceStyles.bottomLeftDot]} />
            <View style={[diceStyles.dot, diceStyles.bottomRightDot]} />
          </View>
        );
      case 5:
        return (
          <View style={diceStyles.dotsContainer}>
            <View style={[diceStyles.dot, diceStyles.topLeftDot]} />
            <View style={[diceStyles.dot, diceStyles.topRightDot]} />
            <View style={[diceStyles.dot, diceStyles.centerDot]} />
            <View style={[diceStyles.dot, diceStyles.bottomLeftDot]} />
            <View style={[diceStyles.dot, diceStyles.bottomRightDot]} />
          </View>
        );
      case 6:
        return (
          <View style={diceStyles.dotsContainer}>
            <View style={[diceStyles.dot, diceStyles.topLeftDot]} />
            <View style={[diceStyles.dot, diceStyles.topRightDot]} />
            <View style={[diceStyles.dot, diceStyles.middleLeftDot]} />
            <View style={[diceStyles.dot, diceStyles.middleRightDot]} />
            <View style={[diceStyles.dot, diceStyles.bottomLeftDot]} />
            <View style={[diceStyles.dot, diceStyles.bottomRightDot]} />
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={diceStyles.container}>
      <TouchableOpacity 
        style={[diceStyles.diceButton, disabled && diceStyles.disabled]}
        onPress={onRoll}
        disabled={disabled}
      >
        {diceValue === 0 ? (
          <LinearGradient
            colors={['#FFD700', '#FFA500']}
            style={diceStyles.rollGradient}
          >
            <Text style={diceStyles.rollText}>TAP</Text>
          </LinearGradient>
        ) : (
          <View style={diceStyles.dice}>
            {renderDiceDots()}
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

// Player Profile component
const PlayerProfile: React.FC<ProfileProps> = ({ player, isActive }) => {
  return (
    <View style={[
      profileStyles.container,
      isActive && profileStyles.activeContainer
    ]}>
      <View style={profileStyles.avatarContainer}>
        <Image 
          source={player.avatar || require('../assets/placeholder/images/avatar-placeholder.png.js').default}
          style={profileStyles.avatar}
        />
      </View>
      <View style={profileStyles.infoContainer}>
        <Text style={profileStyles.name}>{player.name}</Text>
        <View style={profileStyles.statusIndicator}>
          <View style={[
            profileStyles.statusDot,
            isActive ? profileStyles.activeStatusDot : profileStyles.inactiveStatusDot
          ]} />
          <View style={[
            profileStyles.statusDot,
            isActive ? profileStyles.activeStatusDot : profileStyles.inactiveStatusDot
          ]} />
          <View style={[
            profileStyles.statusDot,
            isActive ? profileStyles.activeStatusDot : profileStyles.inactiveStatusDot
          ]} />
          <View style={[
            profileStyles.statusDot,
            isActive ? profileStyles.activeStatusDot : profileStyles.inactiveStatusDot
          ]} />
        </View>
      </View>
      {player.points && (
        <View style={profileStyles.pointsContainer}>
          <FontAwesome5 name="trophy" size={12} color="#FFD700" />
          <Text style={profileStyles.pointsText}>{player.points}</Text>
        </View>
      )}
    </View>
  );
};

const LudoGameScreen = () => {
  const navigation = useNavigation<StackNavigationProp<any>>();
  const [gameStatus, setGameStatus] = useState<GameStatus>('playing');
  const [currentDiceValue, setCurrentDiceValue] = useState<number>(0);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(0);
  const [diceRollEnabled, setDiceRollEnabled] = useState<boolean>(true);
  const [gameMessage, setGameMessage] = useState<string>('Your turn! Roll the dice');
  const [players, setPlayers] = useState<Player[]>([
    {
      id: 1,
      name: 'Pranav Goyal',
      color: 'red',
      isUser: true,
      avatar: require('../assets/placeholder/images/avatar-placeholder.png.js').default,
      points: 350,
      tokens: [
        { id: 1, position: 0, isHome: false, isSafe: false },
        { id: 2, position: -1, isHome: true, isSafe: true },
        { id: 3, position: -1, isHome: true, isSafe: true },
        { id: 4, position: -1, isHome: true, isSafe: true },
      ],
    },
    {
      id: 2,
      name: 'Nirmal Thaman',
      color: 'green',
      isUser: false,
      avatar: require('../assets/placeholder/images/avatar-placeholder.png.js').default,
      points: 280,
      tokens: [
        { id: 1, position: 5, isHome: false, isSafe: false },
        { id: 2, position: -1, isHome: true, isSafe: true },
        { id: 3, position: -1, isHome: true, isSafe: true },
        { id: 4, position: -1, isHome: true, isSafe: true },
      ],
    },
    {
      id: 3,
      name: 'Player 3',
      color: 'yellow',
      isUser: false,
      tokens: [
        { id: 1, position: -1, isHome: true, isSafe: true },
        { id: 2, position: 8, isHome: false, isSafe: false },
        { id: 3, position: -1, isHome: true, isSafe: true },
        { id: 4, position: -1, isHome: true, isSafe: true },
      ],
    },
    {
      id: 4,
      name: 'Player 4',
      color: 'blue',
      isUser: false,
      tokens: [
        { id: 1, position: -1, isHome: true, isSafe: true },
        { id: 2, position: -1, isHome: true, isSafe: true },
        { id: 3, position: 12, isHome: false, isSafe: false },
        { id: 4, position: -1, isHome: true, isSafe: true },
      ],
    },
  ]);

  // Automatically handle AI player turns
  useEffect(() => {
    // If current player is AI and game is in playing state
    if (gameStatus === 'playing' && !players[currentPlayerIndex].isUser) {
      setGameMessage(`${players[currentPlayerIndex].name}'s turn`);
      
      // Add a delay to simulate AI thinking
      const aiTurnTimeout = setTimeout(() => {
        // AI rolls the dice
        const diceValue = Math.floor(Math.random() * 6) + 1;
        setCurrentDiceValue(diceValue);
        
        // Show dice result for a moment
        setTimeout(() => {
          // AI moves a token
          const aiPlayer = players[currentPlayerIndex];
          let tokenToMove = -1;
          
          // Find a token to move (simple AI logic)
          if (diceValue === 6) {
            // Try to get a token out of home if possible
            const homeTokenIndex = aiPlayer.tokens.findIndex(t => t.isHome);
            if (homeTokenIndex >= 0) {
              tokenToMove = homeTokenIndex;
            }
          }
          
          // If no home token to move with a 6, or not a 6, move any token on the board
          if (tokenToMove === -1) {
            const boardTokenIndex = aiPlayer.tokens.findIndex(t => !t.isHome);
            if (boardTokenIndex >= 0) {
              tokenToMove = boardTokenIndex;
            }
          }
          
          // Move the token if found one to move
          if (tokenToMove >= 0) {
            const token = aiPlayer.tokens[tokenToMove];
            const updatedPlayers = [...players];
            
            if (token.isHome && diceValue === 6) {
              // Move token out of home
              updatedPlayers[currentPlayerIndex].tokens[tokenToMove].isHome = false;
              updatedPlayers[currentPlayerIndex].tokens[tokenToMove].position = 0;
            } else if (!token.isHome) {
              // Move token on the board
              const newPosition = token.position + diceValue;
              updatedPlayers[currentPlayerIndex].tokens[tokenToMove].position = 
                newPosition <= 56 ? newPosition : token.position;
            }
            
            setPlayers(updatedPlayers);
          }
          
          // Move to next player, unless rolled a 6
          if (diceValue !== 6) {
            const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
            setCurrentPlayerIndex(nextPlayerIndex);
            setCurrentDiceValue(0);
            
            // Enable dice roll if next player is the user
            if (players[nextPlayerIndex].isUser) {
              setDiceRollEnabled(true);
              setGameMessage('Your turn! Roll the dice');
            }
          } else {
            // If rolled a 6, AI gets another turn
            setCurrentDiceValue(0);
            setGameMessage(`${aiPlayer.name} rolled a 6 and gets another turn!`);
          }
        }, 1000);
      }, 1500);
      
      return () => clearTimeout(aiTurnTimeout);
    }
  }, [gameStatus, currentPlayerIndex, players]);

  // Function to handle dice roll
  const handleDiceRoll = () => {
    if (!diceRollEnabled) return;
    
    setDiceRollEnabled(false);
    // Generate random number between 1-6
    const diceValue = Math.floor(Math.random() * 6) + 1;
    setCurrentDiceValue(diceValue);
    setGameMessage(`You rolled a ${diceValue}${diceValue === 6 ? '! Move a token or bring one out' : ''}`);
    
    // Check if player can move any token with this dice value
    const currentPlayer = players[currentPlayerIndex];
    const canMove = checkIfPlayerCanMove(currentPlayer, diceValue);
    
    if (!canMove) {
      // If player can't move, move to next player after a delay
      setTimeout(() => {
        const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
        setCurrentPlayerIndex(nextPlayerIndex);
        setCurrentDiceValue(0);
      }, 2000);
    }
  };
  
  // Function to check if player can move any token with current dice value
  const checkIfPlayerCanMove = (player: Player, diceValue: number) => {
    // If dice value is 6, player can bring a token out of home
    if (diceValue === 6) {
      // Check if any token is still in home
      const hasTokenInHome = player.tokens.some(token => token.isHome);
      if (hasTokenInHome) return true;
    }
    
    // Check if any token is already on the board
    const hasTokenOnBoard = player.tokens.some(token => !token.isHome);
    return hasTokenOnBoard;
  };
  
  // Function to handle token selection and movement
  const handleTokenSelection = (playerId: number, tokenId: number) => {
    // Only allow current player to move their tokens
    if (players[currentPlayerIndex].id !== playerId) {
      setGameMessage("It's not your turn!");
      return;
    }
    
    // Check if dice has been rolled
    if (currentDiceValue === 0) {
      setGameMessage("Roll the dice first!");
      return;
    }
    
    // Find the selected token
    const playerIndex = players.findIndex(p => p.id === playerId);
    const tokenIndex = players[playerIndex].tokens.findIndex(t => t.id === tokenId);
    const token = players[playerIndex].tokens[tokenIndex];
    
    // Handle token movement based on current state
    if (token.isHome) {
      // Can only move out of home with a 6
      if (currentDiceValue === 6) {
        // Create a copy of players array to modify
        const updatedPlayers = [...players];
        updatedPlayers[playerIndex].tokens[tokenIndex].isHome = false;
        updatedPlayers[playerIndex].tokens[tokenIndex].position = 0; // Starting position
        setPlayers(updatedPlayers);
        setGameMessage("Token moved out of home!");
      } else {
        setGameMessage("Need a 6 to move a token out of home!");
        return;
      }
    } else {
      // Token is already on the board, move it forward
      const newPosition = token.position + currentDiceValue;
      
      // Check if token can complete the path (simplified for now)
      if (newPosition <= 56) {
        const updatedPlayers = [...players];
        updatedPlayers[playerIndex].tokens[tokenIndex].position = newPosition;
        
        // Check if token reached home (simplified)
        if (newPosition === 56) {
          updatedPlayers[playerIndex].tokens[tokenIndex].isSafe = true;
          setGameMessage("Token reached home safely!");
        } else {
          setGameMessage("Token moved!");
        }
        
        setPlayers(updatedPlayers);
      } else {
        setGameMessage("Token can't move that far!");
        return;
      }
    }
    
    // Check if all player's tokens are safe (win condition)
    const allTokensSafe = players[playerIndex].tokens.every(t => t.isSafe);
    if (allTokensSafe) {
      setGameStatus('finished');
      setGameMessage(`${players[playerIndex].name} has won the game!`);
      return;
    }
    
    // Move to next player, unless rolled a 6
    if (currentDiceValue !== 6) {
      setTimeout(() => {
        const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
        setCurrentPlayerIndex(nextPlayerIndex);
        setCurrentDiceValue(0);
      }, 1000);
    } else {
      // If rolled a 6, player gets another turn
    setCurrentDiceValue(0);
      setDiceRollEnabled(true);
      setGameMessage("You rolled a 6! Roll again.");
    }
  };
  
  // Function to handle home button press
  const handleHomePress = () => {
    Alert.alert(
      "Leave Game",
      "Are you sure you want to leave this game?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Leave", 
          style: "destructive",
          onPress: () => navigation.goBack()
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />
      
      <LinearGradient
        colors={['#1976D2', '#0D47A1']}
        style={styles.background}
      >
        {/* Header with user info and points */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
          <TouchableOpacity 
              style={styles.backButton}
            onPress={handleHomePress}
          >
              <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          </View>
          
          <LinearGradient
            colors={['#FFD700', '#FFA500']}
            style={styles.pointsContainer}
          >
            <FontAwesome5 name="trophy" size={16} color="#FFFFFF" />
            <Text style={styles.pointsText}>350</Text>
          </LinearGradient>
          
          <TouchableOpacity style={styles.helpButton}>
            <LinearGradient
              colors={['#FFD700', '#FFA500']}
              style={styles.helpButtonGradient}
            >
              <FontAwesome5 name="question" size={18} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
        
        {gameStatus === 'finished' ? (
          // Game over screen
          <View style={styles.gameOverContainer}>
            <View style={styles.gameOverContent}>
              <LinearGradient
                colors={['#FFD700', '#FFA500']}
                style={styles.trophyContainer}
              >
                <FontAwesome5 name="trophy" size={60} color="#FFFFFF" />
              </LinearGradient>
              <Text style={styles.gameOverTitle}>GAME OVER</Text>
              <Text style={styles.gameOverSubtitle}>{gameMessage}</Text>
            
            <TouchableOpacity 
                style={styles.backToLobbyButton}
                onPress={() => navigation.goBack()}
            >
              <LinearGradient
                colors={['#4CAF50', '#2E7D32']}
                style={styles.gradientButton}
              >
                  <Text style={styles.buttonText}>BACK TO LOBBY</Text>
              </LinearGradient>
            </TouchableOpacity>
            </View>
          </View>
        ) : (
          // Game playing screen
          <View style={styles.gameContainer}>
            {/* Player Profiles */}
            <View style={styles.topPlayersContainer}>
              <PlayerProfile 
                player={players[0]} 
                isActive={currentPlayerIndex === 0}
              />
              <PlayerProfile 
                player={players[1]} 
                isActive={currentPlayerIndex === 1}
            />
            </View>
            
            {/* Game message */}
            <View style={styles.messageContainer}>
              <Text style={styles.gameMessage}>{gameMessage}</Text>
            </View>
            
            {/* Ludo board */}
            <LudoBoard 
              players={players}
              onTokenSelect={handleTokenSelection}
            />
            
            {/* Bottom player profiles */}
            <View style={styles.bottomPlayersContainer}>
              <PlayerProfile 
                player={players[2]} 
                isActive={currentPlayerIndex === 2}
              />
              <PlayerProfile 
                player={players[3]} 
                isActive={currentPlayerIndex === 3}
              />
            </View>
            
            {/* Dice roller */}
            <DiceRoller 
              diceValue={currentDiceValue}
              onRoll={handleDiceRoll}
              disabled={!diceRollEnabled || currentDiceValue !== 0 || !players[currentPlayerIndex].isUser}
            />
          </View>
        )}
      </LinearGradient>
    </SafeAreaView>
  );
};

// Main component styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  background: {
    flex: 1,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    height: 60,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  pointsText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 5,
  },
  helpButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpButtonGradient: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameContainer: {
    flex: 1,
    padding: 10,
  },
  topPlayersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  bottomPlayersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: 10,
  },
  messageContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  gameMessage: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
  },
  gameOverContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  gameOverContent: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    alignItems: 'center',
  },
  trophyContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  gameOverTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  gameOverSubtitle: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  backToLobbyButton: {
    width: '80%',
    borderRadius: 25,
    overflow: 'hidden',
    marginTop: 20,
  },
  gradientButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

// Board component styles
const boardStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  board: {
    width: screenWidth * 0.9,
    height: screenWidth * 0.9,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 4,
    borderColor: '#FFA500',
    position: 'relative',
    overflow: 'hidden',
  },
  boardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  homeBase: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  tokenContainer: {
    position: 'absolute',
    width: screenWidth * 0.2,
    height: screenWidth * 0.2,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  token: {
    width: screenWidth * 0.06,
    height: screenWidth * 0.06,
    borderRadius: screenWidth * 0.03,
    margin: 2,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  tokenTop: {
    width: '60%',
    height: '60%',
    borderRadius: screenWidth * 0.03,
    backgroundColor: '#FFFFFF',
  },
  redToken: {
    backgroundColor: '#D32F2F',
  },
  greenToken: {
    backgroundColor: '#388E3C',
  },
  yellowToken: {
    backgroundColor: '#FBC02D',
  },
  blueToken: {
    backgroundColor: '#1976D2',
  },
});

// Dice component styles
const diceStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 10,
  },
  diceButton: {
    width: 70,
    height: 70,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  disabled: {
    opacity: 0.5,
  },
  rollGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rollText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
  },
  dice: {
    width: '90%',
    height: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotsContainer: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  dot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000000',
  },
  centerDot: {
    top: '50%',
    left: '50%',
    transform: [{ translateX: -5 }, { translateY: -5 }],
  },
  topLeftDot: {
    top: '20%',
    left: '20%',
  },
  topRightDot: {
    top: '20%',
    right: '20%',
  },
  middleLeftDot: {
    top: '50%',
    left: '20%',
    transform: [{ translateY: -5 }],
  },
  middleRightDot: {
    top: '50%',
    right: '20%',
    transform: [{ translateY: -5 }],
  },
  bottomLeftDot: {
    bottom: '20%',
    left: '20%',
  },
  bottomRightDot: {
    bottom: '20%',
    right: '20%',
  },
});

// Player Profile component styles
const profileStyles = StyleSheet.create({
  container: {
    width: '48%',
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 10,
    padding: 5,
    alignItems: 'center',
  },
  activeContainer: {
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#333333',
    marginRight: 8,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusIndicator: {
    flexDirection: 'row',
    marginTop: 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 2,
  },
  activeStatusDot: {
    backgroundColor: '#00FF00',
  },
  inactiveStatusDot: {
    backgroundColor: 'rgba(0,255,0,0.3)',
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 10,
    position: 'absolute',
    bottom: 5,
    right: 5,
  },
  pointsText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 2,
  },
});

export default LudoGameScreen; 