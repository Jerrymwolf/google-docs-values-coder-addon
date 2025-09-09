/**
 * Open Coding Values Detection Module
 * Inductive discovery of values from text through AI-human partnership
 */

// Seed values for initial pattern recognition - these will grow through open coding
const SEED_VALUES_PATTERNS = {
  // Moral/Ethical domain
  'moral_behavior': {
    indicators: ['right thing', 'moral', 'ethical', 'principle', 'conscience', 'values'],
    questions: ['What moral principle is being demonstrated?', 'What ethical stance is evident?']
  },
  
  // Relational domain
  'interpersonal_behavior': {
    indicators: ['respect', 'treat', 'relationship', 'others', 'people', 'team', 'colleague'],
    questions: ['How are relationships being valued?', 'What interpersonal values are shown?']
  },
  
  // Professional domain  
  'work_behavior': {
    indicators: ['work', 'job', 'professional', 'quality', 'standards', 'performance'],
    questions: ['What professional values are evident?', 'What work-related principles are shown?']
  },
  
  // Personal character domain
  'character_traits': {
    indicators: ['honest', 'authentic', 'genuine', 'true', 'character', 'integrity'],
    questions: ['What character values are being demonstrated?', 'What personal principles are evident?']
  },
  
  // Action/Decision domain
  'decision_behavior': {
    indicators: ['decision', 'choice', 'action', 'responsibility', 'accountable', 'consequences'],
    questions: ['What values guided this decision?', 'What principles influenced this action?']
  }
};

function scanForValues(selectedText) {
  if (!selectedText || selectedText.trim().length === 0) {
    return { values: [], error: 'No text provided for analysis' };
  }
  
  // Step 1: Identify potential value domains through pattern recognition
  const valueDomains = identifyValueDomains(selectedText);
  
  // Step 2: Extract potential value concepts inductively
  const emergentValues = extractEmergentValues(selectedText, valueDomains);
  
  // Step 3: Generate open-ended value hypotheses
  const valueHypotheses = generateValueHypotheses(selectedText, emergentValues);
  
  // Step 4: Get existing values from user's coding history for comparison
  const userValues = getUserDefinedValues();
  
  // Step 5: Combine and score all potential values
  const allValues = [...valueHypotheses, ...matchExistingValues(selectedText, userValues)];
  
  // Sort by confidence and prepare for human discussion
  allValues.sort((a, b) => b.confidence - a.confidence);
  
  return {
    values: allValues.slice(0, 8), // Show more options for open coding
    valueDomains: valueDomains,
    emergentConcepts: emergentValues,
    openCodingQuestions: generateOpenCodingQuestions(selectedText, allValues),
    textLength: selectedText.length,
    requiresDiscussion: true // Always true for open coding
  };
}

function identifyValueDomains(text) {
  const lowerText = text.toLowerCase();
  const activeDomains = [];
  
  for (const [domain, patterns] of Object.entries(SEED_VALUES_PATTERNS)) {
    let domainScore = 0;
    const matchedIndicators = [];
    
    for (const indicator of patterns.indicators) {
      if (lowerText.includes(indicator)) {
        domainScore += 1;
        matchedIndicators.push(indicator);
      }
    }
    
    if (domainScore > 0) {
      activeDomains.push({
        domain: domain,
        strength: domainScore / patterns.indicators.length,
        matchedIndicators: matchedIndicators,
        questions: patterns.questions
      });
    }
  }
  
  return activeDomains.sort((a, b) => b.strength - a.strength);
}

function extractEmergentValues(text, domains) {
  const emergentConcepts = [];
  const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
  
  // Look for value-laden language
  const valueCues = [
    'important', 'matter', 'care', 'believe', 'principle', 'right', 'wrong',
    'should', 'ought', 'must', 'never', 'always', 'value', 'priority',
    'commitment', 'dedication', 'passion', 'conviction'
  ];
  
  const moralLanguage = [
    'honest', 'fair', 'just', 'ethical', 'moral', 'trustworthy', 'reliable',
    'loyal', 'respectful', 'kind', 'compassionate', 'responsible', 'accountable'
  ];
  
  const actionWords = [
    'help', 'support', 'serve', 'protect', 'defend', 'stand', 'fight',
    'refuse', 'accept', 'choose', 'decide', 'commit', 'sacrifice'
  ];
  
  // Extract potential value concepts
  const valueWords = words.filter(word => 
    valueCues.includes(word) || 
    moralLanguage.includes(word) || 
    actionWords.includes(word)
  );
  
  // Analyze context around value words
  valueWords.forEach(word => {
    const contextMatch = text.match(new RegExp(`.{0,50}${word}.{0,50}`, 'i'));
    if (contextMatch) {
      emergentConcepts.push({
        concept: word,
        context: contextMatch[0],
        potentialValue: inferValueFromContext(word, contextMatch[0])
      });
    }
  });
  
  return emergentConcepts;
}

function inferValueFromContext(word, context) {
  // Inductive inference of what value this word might represent
  const contextLower = context.toLowerCase();
  
  // Pattern-based inference
  if (contextLower.includes('team') || contextLower.includes('together')) {
    return 'Collaboration/Teamwork';
  }
  if (contextLower.includes('quality') || contextLower.includes('excellence')) {
    return 'Quality/Excellence';
  }
  if (contextLower.includes('people') || contextLower.includes('others')) {
    return 'Service/Care for Others';
  }
  if (contextLower.includes('truth') || contextLower.includes('honest')) {
    return 'Honesty/Truthfulness';
  }
  if (contextLower.includes('right thing') || contextLower.includes('principle')) {
    return 'Moral Principle';
  }
  
  // Default to the word itself as a potential value
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function generateValueHypotheses(text, emergentValues) {
  const hypotheses = [];
  
  // Generate hypotheses based on emergent concepts
  emergentValues.forEach(concept => {
    hypotheses.push({
      name: concept.potentialValue,
      confidence: 0.6, // Medium confidence for inductive discovery
      definition: `Tentative: ${concept.potentialValue} as evidenced in the text`,
      textEvidence: concept.context,
      suggestedRating: suggestInitialRating(text, concept.potentialValue),
      rationale: `Emerged from analysis of "${concept.concept}" in context`,
      isEmergent: true,
      needsDefinition: true,
      discussionPoints: [
        `Is "${concept.potentialValue}" the right label for this value?`,
        `How would you define this value based on this behavior?`,
        `What other behaviors might demonstrate this value?`
      ]
    });
  });
  
  // Add general open-ended hypothesis
  hypotheses.push({
    name: '[Open Coding - Define New Value]',
    confidence: 0.8, // High confidence that there IS a value, even if we haven't named it
    definition: 'A value is being demonstrated that needs to be defined through discussion',
    textEvidence: text.substring(0, 100) + '...',
    suggestedRating: '+1',
    rationale: 'Human review required to identify and define the value being enacted',
    isOpenCoding: true,
    needsDefinition: true,
    discussionPoints: [
      'What value do you see being demonstrated in this text?',
      'How would you define this value?',
      'What makes this behavior significant?',
      'How does this connect to the person\'s deeper principles?'
    ]
  });
  
  return hypotheses;
}

function getUserDefinedValues() {
  try {
    const properties = PropertiesService.getScriptProperties();
    const userValues = JSON.parse(properties.getProperty('USER_DEFINED_VALUES') || '{}');
    const customValues = JSON.parse(properties.getProperty('CUSTOM_VALUES') || '{}');
    
    return { ...userValues, ...customValues };
  } catch (error) {
    return {};
  }
}

function matchExistingValues(text, userValues) {
  const matches = [];
  
  for (const [valueName, valueData] of Object.entries(userValues)) {
    let confidence = 0;
    let evidence = [];
    
    // Check against user-defined keywords
    if (valueData.keywords) {
      for (const keyword of valueData.keywords) {
        if (text.toLowerCase().includes(keyword.toLowerCase())) {
          confidence += 0.4;
          evidence.push(`Keyword: "${keyword}"`);
        }
      }
    }
    
    // Check against user-defined patterns
    if (valueData.patterns) {
      for (const pattern of valueData.patterns) {
        const regex = new RegExp(pattern, 'i');
        const match = text.match(regex);
        if (match) {
          confidence += 0.6;
          evidence.push(`Pattern: "${match[0]}"`);
        }
      }
    }
    
    if (confidence > 0) {
      matches.push({
        name: valueName,
        confidence: Math.min(confidence, 1.0),
        definition: valueData.definition || 'User-defined value',
        textEvidence: evidence.join('; '),
        suggestedRating: suggestInitialRating(text, valueName),
        rationale: 'Matches previously identified value pattern',
        isUserDefined: true,
        discussionPoints: [
          `Does this match your understanding of "${valueName}"?`,
          `Should we refine the definition of this value?`,
          `Are there other indicators we should add?`
        ]
      });
    }
  }
  
  return matches;
}

function generateOpenCodingQuestions(text, potentialValues) {
  const questions = [
    'What values do you see being demonstrated in this text?',
    'What principles seem to be guiding the behavior described?',
    'What does this tell us about what matters to this person?',
    'How would you characterize the underlying values at play?'
  ];
  
  // Add domain-specific questions
  if (text.toLowerCase().includes('decision') || text.toLowerCase().includes('choice')) {
    questions.push('What values influenced this decision-making process?');
  }
  
  if (text.toLowerCase().includes('conflict') || text.toLowerCase().includes('difficult')) {
    questions.push('What values were tested or revealed by this challenging situation?');
  }
  
  if (text.toLowerCase().includes('team') || text.toLowerCase().includes('others')) {
    questions.push('What values guide this person\'s relationships with others?');
  }
  
  return questions;
}

function suggestInitialRating(text, valueName) {
  const lowerText = text.toLowerCase();
  
  // Positive indicators
  if (lowerText.includes('always') || lowerText.includes('consistently') || lowerText.includes('committed')) {
    return '+2';
  }
  
  // Negative indicators
  if (lowerText.includes('never') || lowerText.includes('refused') || lowerText.includes('ignored')) {
    return '-2';
  }
  
  // Compromising indicators
  if (lowerText.includes('sometimes') || lowerText.includes('when convenient') || lowerText.includes('if easy')) {
    return '+1';
  }
  
  // Indifferent indicators
  if (lowerText.includes('whatever') || lowerText.includes('don\'t care') || lowerText.includes('not my problem')) {
    return '0';
  }
  
  // Default to positive enacting for detected values
  return '+1';
}

function generateRationale(text, valueName) {
  const rating = suggestInitialRating(text, valueName);
  
  switch (rating) {
    case '+2':
      return 'Strong, consistent demonstration of value; not +3 because no extraordinary personal cost evident; not +1 because shows active commitment beyond minimum';
    case '+1':
      return 'Some evidence of value enactment; not +2 because lacks consistent demonstration; not 0 because shows engagement with the value';
    case '0':
      return 'Neutral stance toward value; not +1 because lacks clear enactment; not -1 because no active violation evident';
    case '-1':
      return 'Failure to enact value through inaction; not 0 because shows disengagement; not -2 because not actively violating';
    case '-2':
      return 'Active violation of value; not -1 because goes beyond mere inaction; not -3 because lacks systematic undermining';
    default:
      return 'Initial assessment based on textual evidence; requires human review for final rating';
  }
}

function detectRole(text) {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('i ') || lowerText.includes('my ') || lowerText.includes('me ')) {
    return 'interviewee';
  } else if (lowerText.includes('supervisor') || lowerText.includes('boss') || lowerText.includes('manager')) {
    return 'supervisor';
  } else if (lowerText.includes('colleague') || lowerText.includes('peer') || lowerText.includes('teammate')) {
    return 'peer';
  }
  
  return 'unknown';
}

function addCustomValue(valueName, definition) {
  if (!valueName || !definition) {
    return { error: 'Value name and definition are required' };
  }
  
  // Store in script properties for persistence
  const properties = PropertiesService.getScriptProperties();
  const customValues = JSON.parse(properties.getProperty('CUSTOM_VALUES') || '{}');
  
  customValues[valueName] = {
    definition: definition,
    keywords: extractKeywords(definition),
    patterns: generatePatterns(definition),
    isCustom: true
  };
  
  properties.setProperty('CUSTOM_VALUES', JSON.stringify(customValues));
  
  return { success: true, message: `Custom value "${valueName}" added successfully` };
}

function extractKeywords(definition) {
  const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
  const words = definition.toLowerCase().split(/\W+/);
  return words.filter(word => word.length > 2 && !stopWords.includes(word));
}

function generatePatterns(definition) {
  const keywords = extractKeywords(definition);
  return keywords.map(keyword => new RegExp(keyword, 'i'));
}