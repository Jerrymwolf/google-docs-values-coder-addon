/**
 * Calibration Engine
 * Learns from user corrections to improve suggestion accuracy
 */

class CalibrationEngine {
  constructor() {
    this.properties = PropertiesService.getScriptProperties();
    this.initializeCalibration();
  }
  
  initializeCalibration() {
    if (!this.properties.getProperty('USER_CORRECTIONS')) {
      this.properties.setProperty('USER_CORRECTIONS', '[]');
    }
    if (!this.properties.getProperty('VALUE_DEFINITIONS')) {
      this.properties.setProperty('VALUE_DEFINITIONS', JSON.stringify(VALUES_DATABASE));
    }
    if (!this.properties.getProperty('CONFIDENCE_WEIGHTS')) {
      this.properties.setProperty('CONFIDENCE_WEIGHTS', '{}');
    }
  }
  
  getUserCorrections() {
    return JSON.parse(this.properties.getProperty('USER_CORRECTIONS') || '[]');
  }
  
  getValueDefinitions() {
    return JSON.parse(this.properties.getProperty('VALUE_DEFINITIONS') || '{}');
  }
  
  getConfidenceWeights() {
    return JSON.parse(this.properties.getProperty('CONFIDENCE_WEIGHTS') || '{}');
  }
}

function learnFromCorrection(originalSuggestion, userChoice, context) {
  try {
    const calibration = new CalibrationEngine();
    
    const correction = {
      timestamp: new Date().toISOString(),
      originalSuggestion: originalSuggestion,
      userChoice: userChoice,
      context: {
        text: context.text,
        textLength: context.text.length,
        detectedValues: context.detectedValues || [],
        documentId: getCurrentDocumentInfo().id
      },
      correctionType: determineCorrectionType(originalSuggestion, userChoice)
    };
    
    const corrections = calibration.getUserCorrections();
    corrections.push(correction);
    
    // Keep only last 500 corrections to manage storage
    if (corrections.length > 500) {
      corrections.splice(0, corrections.length - 500);
    }
    
    calibration.properties.setProperty('USER_CORRECTIONS', JSON.stringify(corrections));
    
    // Update confidence model based on this correction
    updateConfidenceModel(correction);
    
    return { success: true, message: 'Learning from correction recorded' };
    
  } catch (error) {
    console.error('Error learning from correction:', error);
    return { error: error.toString() };
  }
}

function determineCorrectionType(original, userChoice) {
  if (original.value && userChoice.value) {
    if (original.value.name !== userChoice.value.name) {
      return 'value_change';
    } else if (original.rating !== userChoice.rating) {
      return 'rating_change';
    } else {
      return 'no_change';
    }
  }
  
  if (!original.value && userChoice.value) {
    return 'value_added';
  }
  
  if (original.value && !userChoice.value) {
    return 'value_rejected';
  }
  
  return 'unknown';
}

function updateConfidenceModel(correction) {
  try {
    const calibration = new CalibrationEngine();
    const weights = calibration.getConfidenceWeights();
    
    const contextKey = generateContextKey(correction.context);
    
    if (!weights[contextKey]) {
      weights[contextKey] = {
        totalCorrections: 0,
        valueChanges: 0,
        ratingChanges: 0,
        valueRejections: 0,
        confidenceAdjustment: 0
      };
    }
    
    const contextWeights = weights[contextKey];
    contextWeights.totalCorrections += 1;
    
    switch (correction.correctionType) {
      case 'value_change':
        contextWeights.valueChanges += 1;
        contextWeights.confidenceAdjustment -= 0.1; // Reduce confidence for value detection
        break;
      case 'rating_change':
        contextWeights.ratingChanges += 1;
        contextWeights.confidenceAdjustment -= 0.05; // Slightly reduce confidence for rating
        break;
      case 'value_rejected':
        contextWeights.valueRejections += 1;
        contextWeights.confidenceAdjustment -= 0.15; // Significantly reduce confidence
        break;
      case 'no_change':
        contextWeights.confidenceAdjustment += 0.05; // Slightly increase confidence
        break;
    }
    
    // Normalize adjustment to prevent extreme values
    contextWeights.confidenceAdjustment = Math.max(-0.5, Math.min(0.5, contextWeights.confidenceAdjustment));
    
    calibration.properties.setProperty('CONFIDENCE_WEIGHTS', JSON.stringify(weights));
    
  } catch (error) {
    console.error('Error updating confidence model:', error);
  }
}

function generateContextKey(context) {
  // Create a context key based on text characteristics
  const textLength = context.text.length;
  const wordCount = context.text.trim().split(/\s+/).length;
  const hasFirstPerson = /\b(I|me|my|myself)\b/i.test(context.text);
  const hasNegation = /\b(not|no|never|don't|doesn't|won't|can't)\b/i.test(context.text);
  
  let lengthCategory = 'short';
  if (textLength > 200) lengthCategory = 'long';
  else if (textLength > 100) lengthCategory = 'medium';
  
  return `${lengthCategory}_${hasFirstPerson ? 'firstPerson' : 'thirdPerson'}_${hasNegation ? 'negation' : 'positive'}`;
}

function adjustConfidenceScore(baseConfidence, context) {
  try {
    const calibration = new CalibrationEngine();
    const weights = calibration.getConfidenceWeights();
    
    const contextKey = generateContextKey(context);
    const contextWeights = weights[contextKey];
    
    if (!contextWeights) {
      return baseConfidence; // No adjustments available yet
    }
    
    const adjustedConfidence = baseConfidence + contextWeights.confidenceAdjustment;
    return Math.max(0, Math.min(1, adjustedConfidence)); // Keep between 0 and 1
    
  } catch (error) {
    console.error('Error adjusting confidence score:', error);
    return baseConfidence;
  }
}

function suggestRefinedDefinition(valueName, examples) {
  try {
    const calibration = new CalibrationEngine();
    const corrections = calibration.getUserCorrections();
    
    // Find corrections related to this value
    const relevantCorrections = corrections.filter(correction => 
      correction.userChoice.value && correction.userChoice.value.name === valueName
    );
    
    if (relevantCorrections.length === 0) {
      return { message: 'No user corrections available for this value yet.' };
    }
    
    // Analyze patterns in user choices
    const commonPatterns = analyzeUserPatterns(relevantCorrections);
    const distinguishers = identifyDistinguishers(valueName, corrections);
    
    const valueDefinitions = calibration.getValueDefinitions();
    const currentDefinition = valueDefinitions[valueName];
    
    return {
      currentDefinition: currentDefinition,
      suggestedRefinement: generateRefinementSuggestion(commonPatterns, examples),
      distinguishers: distinguishers,
      basedOnCorrections: relevantCorrections.length,
      confidence: calculateRefinementConfidence(relevantCorrections.length)
    };
    
  } catch (error) {
    console.error('Error suggesting refined definition:', error);
    return { error: error.toString() };
  }
}

function analyzeUserPatterns(corrections) {
  const patterns = {
    commonWords: {},
    commonPhrases: [],
    ratingTendencies: {},
    contextPreferences: {}
  };
  
  corrections.forEach(correction => {
    const text = correction.context.text.toLowerCase();
    const words = text.split(/\s+/);
    
    // Track common words
    words.forEach(word => {
      if (word.length > 3) { // Skip short words
        patterns.commonWords[word] = (patterns.commonWords[word] || 0) + 1;
      }
    });
    
    // Track rating tendencies
    const rating = correction.userChoice.rating;
    patterns.ratingTendencies[rating] = (patterns.ratingTendencies[rating] || 0) + 1;
  });
  
  return patterns;
}

function identifyDistinguishers(valueName, allCorrections) {
  const valueCorrections = allCorrections.filter(c => 
    c.userChoice.value && c.userChoice.value.name === valueName
  );
  
  const otherCorrections = allCorrections.filter(c => 
    c.userChoice.value && c.userChoice.value.name !== valueName
  );
  
  const distinguishers = [];
  
  // Find words that appear more frequently in this value's corrections
  const valueWords = {};
  const otherWords = {};
  
  valueCorrections.forEach(correction => {
    const words = correction.context.text.toLowerCase().split(/\s+/);
    words.forEach(word => {
      if (word.length > 3) {
        valueWords[word] = (valueWords[word] || 0) + 1;
      }
    });
  });
  
  otherCorrections.forEach(correction => {
    const words = correction.context.text.toLowerCase().split(/\s+/);
    words.forEach(word => {
      if (word.length > 3) {
        otherWords[word] = (otherWords[word] || 0) + 1;
      }
    });
  });
  
  // Find words that are significantly more common in this value
  for (const [word, valueCount] of Object.entries(valueWords)) {
    const otherCount = otherWords[word] || 0;
    const ratio = valueCount / (otherCount + 1); // +1 to avoid division by zero
    
    if (ratio > 2 && valueCount > 1) { // Word appears at least twice as often
      distinguishers.push({
        word: word,
        specificity: ratio,
        occurrences: valueCount
      });
    }
  }
  
  return distinguishers.sort((a, b) => b.specificity - a.specificity).slice(0, 5);
}

function generateRefinementSuggestion(patterns, examples) {
  const commonWords = Object.entries(patterns.commonWords)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([word]) => word);
  
  const suggestion = {
    keyIndicators: commonWords,
    suggestedKeywords: commonWords.filter(word => word.length > 4),
    ratingDistribution: patterns.ratingTendencies,
    refinementNote: `Based on user corrections, this value is often associated with terms: ${commonWords.join(', ')}`
  };
  
  return suggestion;
}

function calculateRefinementConfidence(correctionsCount) {
  if (correctionsCount < 3) return 'Low';
  if (correctionsCount < 10) return 'Medium';
  return 'High';
}

function openCalibration() {
  const html = HtmlService.createTemplateFromFile('Calibration');
  
  // Get calibration data for the interface
  const calibration = new CalibrationEngine();
  html.corrections = calibration.getUserCorrections();
  html.confidenceWeights = calibration.getConfidenceWeights();
  
  const htmlOutput = html.evaluate()
    .setWidth(600)
    .setHeight(700)
    .setTitle('Model Calibration');
  
  DocumentApp.getUi().showModalDialog(htmlOutput, 'Calibration Dashboard');
}

function resetCalibration() {
  try {
    const calibration = new CalibrationEngine();
    
    calibration.properties.setProperty('USER_CORRECTIONS', '[]');
    calibration.properties.setProperty('CONFIDENCE_WEIGHTS', '{}');
    
    return { success: true, message: 'Calibration data reset successfully' };
  } catch (error) {
    return { error: error.toString() };
  }
}

function getCalibrationStats() {
  try {
    const calibration = new CalibrationEngine();
    const corrections = calibration.getUserCorrections();
    const weights = calibration.getConfidenceWeights();
    
    const stats = {
      totalCorrections: corrections.length,
      valueChanges: corrections.filter(c => c.correctionType === 'value_change').length,
      ratingChanges: corrections.filter(c => c.correctionType === 'rating_change').length,
      valueRejections: corrections.filter(c => c.correctionType === 'value_rejected').length,
      noChanges: corrections.filter(c => c.correctionType === 'no_change').length,
      contextsLearned: Object.keys(weights).length,
      averageConfidenceAdjustment: calculateAverageConfidenceAdjustment(weights)
    };
    
    return stats;
  } catch (error) {
    return { error: error.toString() };
  }
}

function calculateAverageConfidenceAdjustment(weights) {
  const adjustments = Object.values(weights).map(w => w.confidenceAdjustment);
  if (adjustments.length === 0) return 0;
  
  const sum = adjustments.reduce((a, b) => a + b, 0);
  return Math.round((sum / adjustments.length) * 1000) / 1000; // Round to 3 decimals
}