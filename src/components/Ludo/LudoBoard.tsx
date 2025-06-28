import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Text,
} from 'react-native';

// Get screen dimensions to make board responsive
const { width } = Dimensions.get('window');
const BOARD_SIZE = Math.min(width - 32, 360); // Board size with some padding
const CELL_SIZE = BOARD_SIZE / 15; // 15x15 grid for the board

// Player types
type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

interface Token {
  id: number;
  position: number; // -1 means in home, 0-56 for board positions
  isHome: boolean;
  isSafe: boolean;
}

interface Player {
  id: number;
  name: string;
  color: PlayerColor;
  tokens: Token[];
}

interface LudoBoardProps {
  players: Player[];
  onTokenSelect: (playerId: number, tokenId: number) => void;
}

const LudoBoard: React.FC<LudoBoardProps> = ({ players, onTokenSelect }) => {
  // Helper function to render home bases
  const renderHomeBase = (color: PlayerColor, position: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight') => {
    const player = players.find(p => p.color === color);
    
    if (!player) return null;
    
    const positionStyles = {
      topLeft: { top: 0, left: 0 },
      topRight: { top: 0, right: 0 },
      bottomLeft: { bottom: 0, left: 0 },
      bottomRight: { bottom: 0, right: 0 },
    };
    
    const baseColor = {
      red: '#F44336',
      green: '#4CAF50',
      yellow: '#FFC107',
      blue: '#2196F3',
    }[color];
    
    const tokenPositions = [
      { top: CELL_SIZE * 1.5, left: CELL_SIZE * 1.5 },
      { top: CELL_SIZE * 1.5, right: CELL_SIZE * 1.5 },
      { bottom: CELL_SIZE * 1.5, left: CELL_SIZE * 1.5 },
      { bottom: CELL_SIZE * 1.5, right: CELL_SIZE * 1.5 },
    ];
    
    return (
      <View 
        style={[
          styles.homeBase, 
          { backgroundColor: baseColor },
          positionStyles[position]
        ]}
      >
        <View style={styles.homeInner}>
          {player.tokens.map((token, index) => (
            token.isHome && (
              <TouchableOpacity
                key={`${player.id}-${token.id}`}
                style={[
                  styles.token,
                  { backgroundColor: '#FFFFFF', borderColor: baseColor },
                  tokenPositions[index],
                ]}
                onPress={() => onTokenSelect(player.id, token.id)}
              />
            )
          ))}
        </View>
      </View>
    );
  };
  
  // Helper function to render the center area
  const renderCenterArea = () => {
    return (
      <View style={styles.centerArea}>
        <View style={[styles.centerTriangle, styles.centerTriangleRed]} />
        <View style={[styles.centerTriangle, styles.centerTriangleGreen]} />
        <View style={[styles.centerTriangle, styles.centerTriangleYellow]} />
        <View style={[styles.centerTriangle, styles.centerTriangleBlue]} />
      </View>
    );
  };
  
  // Helper function to render the path cells
  const renderPathCells = () => {
    // This is a simplified version - in a full implementation,
    // we would render all path cells and track token positions
    
    // Create vertical paths
    const verticalPaths = [];
    for (let i = 0; i < 3; i++) {
      // Left vertical path
      verticalPaths.push(
        <View 
          key={`left-${i}`} 
          style={[
            styles.pathCell, 
            { top: CELL_SIZE * (6 + i), left: CELL_SIZE * 6 }
          ]}
        />
      );
      
      // Right vertical path
      verticalPaths.push(
        <View 
          key={`right-${i}`} 
          style={[
            styles.pathCell, 
            { top: CELL_SIZE * (6 + i), left: CELL_SIZE * 8 }
          ]}
        />
      );
    }
    
    // Create horizontal paths
    const horizontalPaths = [];
    for (let i = 0; i < 3; i++) {
      // Top horizontal path
      horizontalPaths.push(
        <View 
          key={`top-${i}`} 
          style={[
            styles.pathCell, 
            { top: CELL_SIZE * 6, left: CELL_SIZE * (6 + i) }
          ]}
        />
      );
      
      // Bottom horizontal path
      horizontalPaths.push(
        <View 
          key={`bottom-${i}`} 
          style={[
            styles.pathCell, 
            { top: CELL_SIZE * 8, left: CELL_SIZE * (6 + i) }
          ]}
        />
      );
    }
    
    return (
      <>
        {verticalPaths}
        {horizontalPaths}
      </>
    );
  };
  
  // Helper function to render tokens on the board
  const renderTokensOnBoard = () => {
    // Flatten all tokens that are not in home
    const tokensOnBoard = players.flatMap(player => 
      player.tokens
        .filter(token => !token.isHome)
        .map(token => ({
          ...token,
          playerId: player.id,
          color: player.color
        }))
    );
    
    // In a full implementation, we would calculate the exact position
    // based on the token's position value. This is simplified.
    return tokensOnBoard.map(token => {
      // This is a placeholder - in a real implementation, we would
      // calculate the exact x,y position based on token.position
      const tokenPosition = calculateTokenPosition(token.position, token.color);
      
      const tokenColor = {
        red: '#F44336',
        green: '#4CAF50',
        yellow: '#FFC107',
        blue: '#2196F3',
      }[token.color];
      
      return (
        <TouchableOpacity
          key={`${token.playerId}-${token.id}`}
          style={[
            styles.token,
            { 
              backgroundColor: '#FFFFFF',
              borderColor: tokenColor,
              position: 'absolute',
              top: tokenPosition.top,
              left: tokenPosition.left,
            },
          ]}
          onPress={() => onTokenSelect(token.playerId, token.id)}
        />
      );
    });
  };
  
  // Helper function to calculate token position on board
  // This is a simplified version - in a real implementation, we would have
  // a more complex mapping of position values to x,y coordinates
  const calculateTokenPosition = (position: number, color: PlayerColor) => {
    // For this example, we'll just place tokens at the start position
    // In a real implementation, we'd have a mapping for all 52 positions
    const startPositions = {
      red: { top: CELL_SIZE * 6, left: CELL_SIZE * 1 },
      green: { top: CELL_SIZE * 1, left: CELL_SIZE * 8 },
      yellow: { top: CELL_SIZE * 8, left: CELL_SIZE * 13 },
      blue: { top: CELL_SIZE * 13, left: CELL_SIZE * 6 },
    };
    
    return startPositions[color];
  };

  return (
    <View style={styles.boardContainer}>
      <View style={styles.board}>
        {/* Render the four home bases */}
        {renderHomeBase('red', 'topLeft')}
        {renderHomeBase('green', 'topRight')}
        {renderHomeBase('yellow', 'bottomRight')}
        {renderHomeBase('blue', 'bottomLeft')}
        
        {/* Render the center area */}
        {renderCenterArea()}
        
        {/* Render path cells */}
        {renderPathCells()}
        
        {/* Render tokens on the board */}
        {renderTokensOnBoard()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  boardContainer: {
    width: BOARD_SIZE,
    height: BOARD_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  board: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E0E0E0',
    position: 'relative',
  },
  homeBase: {
    position: 'absolute',
    width: CELL_SIZE * 6,
    height: CELL_SIZE * 6,
    padding: 10,
    borderRadius: 8,
  },
  homeInner: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    position: 'relative',
  },
  token: {
    position: 'absolute',
    width: CELL_SIZE * 1.2,
    height: CELL_SIZE * 1.2,
    borderRadius: CELL_SIZE * 0.6,
    borderWidth: 2,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  centerArea: {
    position: 'absolute',
    width: CELL_SIZE * 3,
    height: CELL_SIZE * 3,
    top: CELL_SIZE * 6,
    left: CELL_SIZE * 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  centerTriangle: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftWidth: CELL_SIZE * 1.5,
    borderRightWidth: CELL_SIZE * 1.5,
    borderBottomWidth: CELL_SIZE * 1.5,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  centerTriangleRed: {
    top: 0,
    left: 0,
    borderBottomColor: '#F44336',
    transform: [{ rotate: '0deg' }],
  },
  centerTriangleGreen: {
    top: 0,
    right: 0,
    borderBottomColor: '#4CAF50',
    transform: [{ rotate: '90deg' }],
  },
  centerTriangleYellow: {
    bottom: 0,
    right: 0,
    borderBottomColor: '#FFC107',
    transform: [{ rotate: '180deg' }],
  },
  centerTriangleBlue: {
    bottom: 0,
    left: 0,
    borderBottomColor: '#2196F3',
    transform: [{ rotate: '270deg' }],
  },
  pathCell: {
    position: 'absolute',
    width: CELL_SIZE,
    height: CELL_SIZE,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
});

export default LudoBoard; 