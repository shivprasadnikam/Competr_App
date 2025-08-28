import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Animated, Modal } from 'react-native';
import ApiService from '../services/ApiService';

export default function MatchScreen({ route, navigation }) {
  const { players, matchType, scoreTarget = 11, matchId } = route.params || {};
  const isSingles = matchType === 'SINGLES';

  // Player/Team names
  const teamAName = isSingles ? (players?.[0] || 'Player 1') : 'Team A';
  const teamBName = isSingles ? (players?.[1] || 'Player 2') : 'Team B';

  // Match state
  const [points, setPoints] = useState([0, 0]);
  const [serving, setServing] = useState(0);
  const [servesLeft, setServesLeft] = useState(scoreTarget === 21 ? 5 : 2);
  const [matchStartTime] = useState(new Date());
  const [isMatchEnded, setIsMatchEnded] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [currentMatchId, setCurrentMatchId] = useState(matchId);

  // Animations
  const [scoreAnimA] = useState(new Animated.Value(1));
  const [scoreAnimB] = useState(new Animated.Value(1));
  const [pulseAnim] = useState(new Animated.Value(1));

  // Create match if no matchId provided
  useEffect(() => {
    const createMatchIfNeeded = async () => {
      if (!currentMatchId && players && matchType) {
        try {
          const matchResponse = await ApiService.createMatch(players, matchType);
          setCurrentMatchId(matchResponse.matchId || matchResponse.id);
        } catch (error) {
          console.error('Failed to create match:', error);
          // Continue without matchId - will save result without backend match
        }
      }
    };
    createMatchIfNeeded();
  }, []);

  // Pulse animation for serving indicator
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [serving]);

  // Score animation
  const animateScore = (team) => {
    const anim = team === 0 ? scoreAnimA : scoreAnimB;
    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1.3,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(anim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const switchServe = () => {
    if (servesLeft <= 1) {
      setServing(1 - serving);
      setServesLeft(scoreTarget === 21 ? 5 : 2);
    } else {
      setServesLeft(servesLeft - 1);
    }
  };

  const saveMatchResult = async (matchData) => {
    try {
      await ApiService.saveMatchResult(matchData);
      console.log('Match result saved successfully');
    } catch (error) {
      console.error('Failed to save match result:', error);
      // Don't show error to user as match is already completed
    }
  };

  const addPoint = (team) => {
    const newPoints = [...points];
    newPoints[team]++;
    setPoints(newPoints);
    animateScore(team);
    switchServe();

    // Check for winner
    if (newPoints[team] >= scoreTarget && !isMatchEnded) {
      setIsMatchEnded(true);
      const winner = team === 0 ? teamAName : teamBName;
      const matchEndTime = new Date();
      const duration = Math.round((matchEndTime - matchStartTime) / 1000 / 60); // duration in minutes
      
      // Prepare match result data
      const resultData = {
        players: players || [teamAName, teamBName],
        scores: newPoints,
        winner: team,
        winnerName: winner,
        matchType,
        scoreTarget,
        duration,
        startTime: matchStartTime.toISOString(),
        endTime: matchEndTime.toISOString(),
        matchId: currentMatchId
      };
      
      // Save match result to backend
      saveMatchResult(resultData);
      
      // Show custom result modal
      setMatchResult(resultData);
      setShowResultModal(true);
    }
  };

  const subtractPoint = (team) => {
    if (points[team] === 0) return;

    const newPoints = [...points];
    newPoints[team]--;
    setPoints(newPoints);

    // Reverse the serve switch (simplified logic)
    if (servesLeft >= (scoreTarget === 21 ? 5 : 2)) {
      setServing(1 - serving);
      setServesLeft((scoreTarget === 21 ? 5 : 2) - 1);
    } else {
      setServesLeft(servesLeft + 1);
    }
  };

  const resetScore = () => {
    Alert.alert(
      'Reset Score',
      'Reset both scores to 0?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'default',
          onPress: () => {
            setPoints([0, 0]);
            setServing(0);
            setServesLeft(scoreTarget === 21 ? 5 : 2);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Animated.View style={[styles.serveIndicator, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={styles.serveText}>🏓 {serving === 0 ? teamAName : teamBName}</Text>
          <Text style={styles.serveSubtext}>{servesLeft} serve{servesLeft === 1 ? '' : 's'} left</Text>
        </Animated.View>
      </View>

      {/* Main Score Area */}
      <View style={styles.scoreArea}>
        {/* Team A */}
        <View style={[styles.playerContainer, serving === 0 && styles.servingPlayer]}>
          <Text style={[styles.playerName, serving === 0 && styles.servingPlayerName]}>
            {teamAName}
          </Text>
          <Animated.Text style={[styles.playerScore, { transform: [{ scale: scoreAnimA }] }]}>
            {points[0]}
          </Animated.Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[styles.pointButton, styles.pointButtonPrimary]}
              onPress={() => addPoint(0)}
              activeOpacity={0.8}
            >
              <Text style={styles.pointButtonText}>+1</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.pointButton, styles.pointButtonSecondary]}
              onPress={() => subtractPoint(0)}
              activeOpacity={0.8}
            >
              <Text style={styles.pointButtonTextSecondary}>Undo</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* VS Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.vsText}>VS</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Team B */}
        <View style={[styles.playerContainer, serving === 1 && styles.servingPlayer]}>
          <Text style={[styles.playerName, serving === 1 && styles.servingPlayerName]}>
            {teamBName}
          </Text>
          <Animated.Text style={[styles.playerScore, { transform: [{ scale: scoreAnimB }] }]}>
            {points[1]}
          </Animated.Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[styles.pointButton, styles.pointButtonPrimary]}
              onPress={() => addPoint(1)}
              activeOpacity={0.8}
            >
              <Text style={styles.pointButtonText}>+1</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.pointButton, styles.pointButtonSecondary]}
              onPress={() => subtractPoint(1)}
              activeOpacity={0.8}
            >
              <Text style={styles.pointButtonTextSecondary}>Undo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.resetButton} onPress={resetScore} activeOpacity={0.8}>
          <Text style={styles.resetButtonText}>Reset Score</Text>
        </TouchableOpacity>
      </View>

      {/* Match Result Modal */}
      <Modal
        visible={showResultModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowResultModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.resultCard, { transform: [{ scale: pulseAnim }] }]}>
            {/* Trophy/Winner Section */}
            <View style={styles.trophySection}>
              <Text style={styles.trophyIcon}>🏆</Text>
              <Text style={styles.winnerText}>
                {matchResult?.winnerName} Wins!
              </Text>
              <Text style={styles.congratsText}>Congratulations!</Text>
            </View>

            {/* Match Details */}
            <View style={styles.matchDetails}>
              <View style={styles.scoreSection}>
                <Text style={styles.finalScoreLabel}>Final Score</Text>
                <View style={styles.scoreDisplay}>
                  <View style={[styles.playerScoreCard, matchResult?.winner === 0 && styles.winnerScoreCard]}>
                    <Text style={[styles.playerNameResult, matchResult?.winner === 0 && styles.winnerNameResult]}>
                      {teamAName}
                    </Text>
                    <Text style={[styles.finalScore, matchResult?.winner === 0 && styles.winnerFinalScore]}>
                      {matchResult?.scores[0]}
                    </Text>
                  </View>
                  
                  <Text style={styles.vsResult}>VS</Text>
                  
                  <View style={[styles.playerScoreCard, matchResult?.winner === 1 && styles.winnerScoreCard]}>
                    <Text style={[styles.playerNameResult, matchResult?.winner === 1 && styles.winnerNameResult]}>
                      {teamBName}
                    </Text>
                    <Text style={[styles.finalScore, matchResult?.winner === 1 && styles.winnerFinalScore]}>
                      {matchResult?.scores[1]}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Match Stats */}
              <View style={styles.statsSection}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Duration</Text>
                  <Text style={styles.statValue}>{matchResult?.duration} min</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Match Type</Text>
                  <Text style={styles.statValue}>{matchResult?.matchType}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Target Score</Text>
                  <Text style={styles.statValue}>{matchResult?.scoreTarget} pts</Text>
                </View>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.resultActions}>
              <TouchableOpacity
                style={[styles.resultBtn, styles.historyBtn]}
                onPress={() => {
                  setShowResultModal(false);
                  navigation.navigate('MatchHistory');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.resultBtnText}>📊 View History</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.resultBtn, styles.newMatchBtn]}
                onPress={() => {
                  setShowResultModal(false);
                  navigation.navigate('MatchCreation');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.resultBtnText}>🏓 New Match</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.resultBtn, styles.homeBtn]}
                onPress={() => {
                  setShowResultModal(false);
                  navigation.navigate('Home');
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.resultBtnText, { color: '#64748b' }]}>🏠 Home</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    alignItems: 'center',
  },
  serveIndicator: {
    backgroundColor: '#0f0f10ff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: '#1a1b1dff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  serveText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
  },
  serveSubtext: {
    fontSize: 12,
    color: '#e0f2fe',
    textAlign: 'center',
    marginTop: 2,
  },
  scoreArea: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  playerContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginVertical: 4,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  servingPlayer: {
    borderColor: '#0d0d0dff',
    backgroundColor: '#f0f9ff',
    transform: [{ scale: 1.01 }],
  },
  playerName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 6,
    textAlign: 'center',
  },
  servingPlayerName: {
    color: '#000000ff',
  },
  playerScore: {
    fontSize: 36,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: 'System',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 6,
    width: '100%',
  },
  pointButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  pointButtonPrimary: {
    backgroundColor: '#111211ff',
  },
  pointButtonSecondary: {
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  pointButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  pointButtonTextSecondary: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  divider: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  dividerLine: {
    width: 60,
    height: 2,
    backgroundColor: '#e2e8f0',
    marginVertical: 8,
  },
  vsText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#94a3b8',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 20,
  },
  resetButton: {
    backgroundColor: '#000000ff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  // Match Result Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  trophySection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  trophyIcon: {
    fontSize: 60,
    marginBottom: 12,
  },
  winnerText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 4,
  },
  congratsText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  matchDetails: {
    marginBottom: 24,
  },
  scoreSection: {
    marginBottom: 20,
  },
  finalScoreLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 12,
  },
  scoreDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playerScoreCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  winnerScoreCard: {
    backgroundColor: '#f0f9ff',
    borderColor: '#0d0d0dff',
    transform: [{ scale: 1.05 }],
  },
  playerNameResult: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
    textAlign: 'center',
  },
  winnerNameResult: {
    color: '#000000ff',
    fontWeight: '700',
  },
  finalScore: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1e293b',
    textAlign: 'center',
  },
  winnerFinalScore: {
    color: '#000000ff',
  },
  vsResult: {
    fontSize: 16,
    fontWeight: '700',
    color: '#94a3b8',
    marginHorizontal: 16,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
  },
  resultActions: {
    gap: 12,
  },
  resultBtn: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  historyBtn: {
    backgroundColor: '#111211ff',
  },
  newMatchBtn: {
    backgroundColor: '#000000ff',
  },
  homeBtn: {
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  resultBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
