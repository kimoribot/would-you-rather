// Would You Rather? - Fun Daily Game
// A social game where you choose between two options and see what others chose

import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  Dimensions,
  Share,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

// Fun would you rather questions
const QUESTIONS = [
  {
    id: 1,
    optionA: 'Have unlimited free flights',
    optionB: 'Have unlimited free food for life',
    category: 'travel',
  },
  {
    id: 2,
    optionA: 'Be able to talk to animals',
    optionB: 'Speak every human language',
    category: 'abilities',
  },
  {
    id: 3,
    optionA: 'Live 100 years in the past',
    optionB: 'Live 100 years in the future',
    category: 'lifestyle',
  },
  {
    id: 4,
    optionA: 'Always be 10 minutes late',
    optionB: 'Always be 20 minutes early',
    category: 'lifestyle',
  },
  {
    id: 5,
    optionA: 'Have a rewind button in life',
    optionB: 'Have a pause button in life',
    category: 'abilities',
  },
  {
    id: 6,
    optionA: 'Be famous for something terrible',
    optionB: 'Be unknown but amazing',
    category: 'lifestyle',
  },
  {
    id: 7,
    optionA: 'Have super strength',
    optionB: 'Have super speed',
    category: 'abilities',
  },
  {
    id: 8,
    optionA: 'Never use social media again',
    optionB: 'Never watch TV again',
    category: 'lifestyle',
  },
  {
    id: 9,
    optionA: 'Be the best player on a losing team',
    optionB: 'Be the worst player on a winning team',
    category: 'sports',
  },
  {
    id: 10,
    optionA: 'Have unlimited money but no travel',
    optionB: 'Travel everywhere but live minimally',
    category: 'lifestyle',
  },
  {
    id: 11,
    optionA: 'Know how you will die',
    optionB: 'Know when you will die',
    category: 'philosophical',
  },
  {
    id: 12,
    optionA: 'Be able to fly',
    optionB: 'Be invisible',
    category: 'abilities',
  },
];

interface Vote {
  questionId: number;
  choice: 'A' | 'B';
  timestamp: number;
}

export default function App() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<'A' | 'B' | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [stats, setStats] = useState<{ A: number; B: number }>({ A: 0, B: 0 });
  const [animation] = useState(new Animated.Value(0));

  const currentQuestion = QUESTIONS[currentQuestionIndex];

  // Load saved votes on mount
  useEffect(() => {
    const savedVotes = globalThis.localStorage?.getItem('wyr_votes');
    if (savedVotes) {
      const parsed = JSON.parse(savedVotes);
      setVotes(parsed);
      calculateStats(parsed);
    } else {
      // Random initial stats for demo
      setStats({
        A: Math.floor(Math.random() * 60) + 20,
        B: Math.floor(Math.random() * 60) + 20,
      });
    }
  }, []);

  // Animate on selection
  useEffect(() => {
    if (selectedChoice) {
      Animated.spring(animation, {
        toValue: 1,
        useNativeDriver: true,
        friction: 8,
      }).start();
    }
  }, [selectedChoice]);

  const calculateStats = (voteList: Vote[]) => {
    const questionVotes = voteList.filter(v => v.questionId === currentQuestion.id);
    const aCount = questionVotes.filter(v => v.choice === 'A').length;
    const bCount = questionVotes.filter(v => v.choice === 'B').length;
    const total = aCount + bCount;
    
    if (total > 0) {
      // Mix with random for demo effect
      const baseA = Math.round((aCount / total) * 100);
      const baseB = 100 - baseA;
      setStats({ A: baseA, B: baseB });
    } else {
      setStats({ A: 50, B: 50 });
    }
  };

  const handleChoice = (choice: 'A' | 'B') => {
    setSelectedChoice(choice);
    
    // Save vote
    const newVote: Vote = {
      questionId: currentQuestion.id,
      choice,
      timestamp: Date.now(),
    };
    const updatedVotes = [...votes, newVote];
    setVotes(updatedVotes);
    globalThis.localStorage?.setItem('wyr_votes', JSON.stringify(updatedVotes));
    
    // Calculate new stats
    const allAForThis = updatedVotes.filter(v => v.questionId === currentQuestion.id && v.choice === 'A').length;
    const allBForThis = updatedVotes.filter(v => v.questionId === currentQuestion.id && v.choice === 'B').length;
    const total = allAForThis + allBForThis;
    
    if (total > 0) {
      setStats({
        A: Math.round((allAForThis / total) * 100),
        B: Math.round((allBForThis / total) * 100),
      });
    }
    
    setTimeout(() => setShowResults(true), 500);
  };

  const handleNext = () => {
    setSelectedChoice(null);
    setShowResults(false);
    animation.setValue(0);
    
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setCurrentQuestionIndex(0); // Loop back
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `I'd rather ${selectedChoice === 'A' ? currentQuestion.optionA : currentQuestion.optionB'}! 🎮 What about you? #WouldYouRather`,
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const scale = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.05],
  });

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>🎭</Text>
          <Text style={styles.title}>Would You Rather?</Text>
          <Text style={styles.subtitle}>Question {currentQuestion.id} of {QUESTIONS.length}</Text>
        </View>

        {/* Question Card */}
        <View style={styles.questionContainer}>
          {!showResults ? (
            <>
              {/* Option A */}
              <Animated.View style={[styles.optionContainer, { transform: [{ scale }] }]}>
                <TouchableOpacity
                  style={[
                    styles.option,
                    selectedChoice === 'A' && styles.optionSelected,
                  ]}
                  onPress={() => handleChoice('A')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.optionText}>{currentQuestion.optionA}</Text>
                  {selectedChoice === 'A' && <View style={styles.checkmark}><Text style={styles.checkmarkText}>✓</Text></View>}
                </TouchableOpacity>
              </Animated.View>

              {/* VS */}
              <View style={styles.vsContainer}>
                <View style={styles.vsLine} />
                <Text style={styles.vsText}>OR</Text>
                <View style={styles.vsLine} />
              </View>

              {/* Option B */}
              <Animated.View style={[styles.optionContainer, { transform: [{ scale }] }]}>
                <TouchableOpacity
                  style={[
                    styles.option,
                    selectedChoice === 'B' && styles.optionSelected,
                  ]}
                  onPress={() => handleChoice('B')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.optionText}>{currentQuestion.optionB}</Text>
                  {selectedChoice === 'B' && <View style={styles.checkmark}><Text style={styles.checkmarkText}>✓</Text></View>}
                </TouchableOpacity>
              </Animated.View>
            </>
          ) : (
            // Results View
            <Animated.View style={[styles.resultsContainer, { opacity: animation }]}>
              <Text style={styles.resultsTitle}>Others Answered:</Text>
              
              {/* Result A */}
              <View style={styles.resultBarContainer}>
                <View style={styles.resultLabels}>
                  <Text style={styles.resultOptionText} numberOfLines={2}>{currentQuestion.optionA}</Text>
                  <Text style={styles.resultPercent}>{stats.A}%</Text>
                </View>
                <View style={styles.resultBarBg}>
                  <Animated.View 
                    style={[
                      styles.resultBarFill, 
                      { width: `${stats.A}%`, backgroundColor: '#ff6b6b' }
                    ]} 
                  />
                </View>
              </View>

              {/* Result B */}
              <View style={styles.resultBarContainer}>
                <View style={styles.resultLabels}>
                  <Text style={styles.resultOptionText} numberOfLines={2}>{currentQuestion.optionB}</Text>
                  <Text style={styles.resultPercent}>{stats.B}%</Text>
                </View>
                <View style={styles.resultBarBg}>
                  <Animated.View 
                    style={[
                      styles.resultBarFill, 
                      { width: `${stats.B}%`, backgroundColor: '#4ecdc4' }
                    ]} 
                  />
                </View>
              </View>

              {/* Your Choice */}
              <View style={styles.yourChoiceContainer}>
                <Text style={styles.yourChoiceText}>
                  You chose: <Text style={styles.yourChoiceHighlight}>
                    {selectedChoice === 'A' ? currentQuestion.optionA : currentQuestion.optionB}
                  </Text>
                </Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                  <Text style={styles.shareButtonText}>📤 Share</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                  <Text style={styles.nextButtonText}>Next Question →</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}
        </View>

        {/* Progress Dots */}
        <View style={styles.progressContainer}>
          {QUESTIONS.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                index === currentQuestionIndex && styles.progressDotActive,
                index < currentQuestionIndex && styles.progressDotComplete,
              ]}
            />
          ))}
        </View>

        {/* Stats Footer */}
        <View style={styles.statsFooter}>
          <Text style={styles.statsText}>
            Total votes: {votes.length} 🎉
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 10,
  },
  logo: {
    fontSize: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  questionContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  optionContainer: {
    marginVertical: 8,
  },
  option: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 20,
    padding: 24,
    minHeight: 100,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  optionSelected: {
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#ffd700',
  },
  optionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    lineHeight: 26,
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  vsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  vsLine: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 20,
  },
  vsText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultsContainer: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 24,
    padding: 24,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  resultBarContainer: {
    marginBottom: 16,
  },
  resultLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  resultOptionText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  resultPercent: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
  },
  resultBarBg: {
    height: 24,
    backgroundColor: '#eee',
    borderRadius: 12,
    overflow: 'hidden',
  },
  resultBarFill: {
    height: '100%',
    borderRadius: 12,
  },
  yourChoiceContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
  },
  yourChoiceText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  yourChoiceHighlight: {
    fontWeight: 'bold',
    color: '#667eea',
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  shareButton: {
    flex: 1,
    backgroundColor: '#4a90e2',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  nextButton: {
    flex: 1,
    backgroundColor: '#667eea',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 6,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  progressDotActive: {
    backgroundColor: '#fff',
    width: 24,
  },
  progressDotComplete: {
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  statsFooter: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  statsText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
});
