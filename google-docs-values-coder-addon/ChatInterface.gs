/**
 * Chat Interface
 * AI-powered discussion interface for coding decisions
 */

function initializeChatInterface(currentCoding) {
  try {
    const context = {
      selectedText: currentCoding.text || '',
      detectedValues: currentCoding.detectedValues || [],
      emergentValues: currentCoding.emergentValues || [],
      valueDomains: currentCoding.valueDomains || [],
      currentValue: currentCoding.value || null,
      currentRating: currentCoding.rating || null,
      codingHistory: getCodingHistory(),
      documentContext: getCurrentDocumentInfo(),
      openCodingQuestions: currentCoding.openCodingQuestions || [],
      requiresDiscussion: true // Always true for open coding
    };
    
    const initialPrompt = generateOpenCodingPrompt(context);
    
    return {
      success: true,
      context: context,
      initialPrompt: initialPrompt,
      openCodingQuestions: context.openCodingQuestions,
      valueDomains: context.valueDomains,
      emergentConcepts: context.emergentValues,
      chatHistory: [],
      partnershipMode: 'discovery' // Start in value discovery mode
    };
    
  } catch (error) {
    console.error('Error initializing chat interface:', error);
    return { error: error.toString() };
  }
}

function generateOpenCodingPrompt(context) {
  let prompt = "Welcome to our collaborative values discovery session! I'm here as your AI partner to help identify and define the values demonstrated in this text.\n\n";
  
  if (context.selectedText) {
    prompt += `**Selected Text:** "${context.selectedText.substring(0, 150)}${context.selectedText.length > 150 ? '...' : ''}"\n\n`;
  }
  
  if (context.valueDomains && context.valueDomains.length > 0) {
    prompt += "**I noticed potential value domains:**\n";
    context.valueDomains.forEach(domain => {
      prompt += `• ${domain.domain.replace('_', ' ')}: ${domain.matchedIndicators.join(', ')}\n`;
    });
    prompt += "\n";
  }
  
  if (context.emergentValues && context.emergentValues.length > 0) {
    prompt += "**Emerging value concepts I detected:**\n";
    context.emergentValues.forEach(concept => {
      prompt += `• "${concept.potentialValue}" (from: ${concept.concept})\n`;
    });
    prompt += "\n";
  }
  
  prompt += "**Let's explore together:**\n";
  prompt += "• What values do you see being demonstrated?\n";
  prompt += "• What principles seem to be guiding this behavior?\n";
  prompt += "• How would you define the value(s) you identify?\n\n";
  
  prompt += "I'll help by asking questions, suggesting patterns, and discussing the behavioral scale. What value do you see emerging from this text?";
  
  return prompt;
}

function generateInitialChatPrompt(context) {
  let prompt = "I'm here to help you think through your values coding decisions. ";
  
  if (context.currentValue && context.currentRating) {
    prompt += `You're considering coding "${context.currentValue.name}" as ${context.currentRating}. `;
  }
  
  prompt += "What questions do you have about this coding decision?";
  
  return prompt;
}

function generateAlternativeInterpretations(context) {
  const alternatives = [];
  
  if (!context.selectedText || !context.currentValue) {
    return alternatives;
  }
  
  const text = context.selectedText.toLowerCase();
  
  // Generate alternative value interpretations
  const detectedValues = scanForValues(context.selectedText);
  if (detectedValues.values && detectedValues.values.length > 1) {
    detectedValues.values.slice(1, 3).forEach(altValue => {
      alternatives.push({
        type: 'alternative_value',
        suggestion: `Could this also be interpreted as "${altValue.name}"?`,
        reasoning: `The text contains elements that suggest ${altValue.name}: ${altValue.textEvidence}`,
        confidence: altValue.confidence
      });
    });
  }
  
  // Generate alternative rating interpretations
  if (context.currentRating) {
    const adjacentRatings = getAdjacentRatings(context.currentRating);
    
    if (adjacentRatings.higher) {
      alternatives.push({
        type: 'rating_higher',
        suggestion: `Why not rate this as ${adjacentRatings.higher}?`,
        reasoning: generateRatingAlternativeReasoning(context.selectedText, context.currentValue.name, adjacentRatings.higher)
      });
    }
    
    if (adjacentRatings.lower) {
      alternatives.push({
        type: 'rating_lower',
        suggestion: `Could this be rated as ${adjacentRatings.lower}?`,
        reasoning: generateRatingAlternativeReasoning(context.selectedText, context.currentValue.name, adjacentRatings.lower)
      });
    }
  }
  
  // Generate contextual questions
  alternatives.push({
    type: 'contextual',
    suggestion: 'What was the broader context of this situation?',
    reasoning: 'Understanding the full context might influence how we interpret this value enactment'
  });
  
  return alternatives;
}

function generateRatingAlternativeReasoning(text, valueName, alternativeRating) {
  const scaleInfo = getScaleDefinition(alternativeRating);
  if (scaleInfo.error) return 'Alternative rating to consider';
  
  const reasons = [
    `If we consider this through the lens of "${scaleInfo.label}" (${scaleInfo.criteria})`,
    `From a ${scaleInfo.label.toLowerCase()} perspective, this text might suggest`,
    `The "${scaleInfo.criteria.toLowerCase()}" aspect could apply here if`
  ];
  
  return reasons[Math.floor(Math.random() * reasons.length)] + '...';
}

function getCodingHistory() {
  try {
    const analytics = new CodingAnalytics();
    const sessions = analytics.getCodingSessions();
    
    // Return recent sessions for context
    return sessions.slice(-10).map(session => ({
      value: session.value,
      rating: session.rating,
      timestamp: session.timestamp,
      role: session.role
    }));
    
  } catch (error) {
    console.error('Error getting coding history:', error);
    return [];
  }
}

function processChatMessage(message, context, chatHistory, partnershipMode) {
  try {
    const response = generateOpenCodingResponse(message, context, chatHistory, partnershipMode);
    
    // Update chat history
    const updatedHistory = [...chatHistory];
    updatedHistory.push({
      type: 'user',
      message: message,
      timestamp: new Date().toISOString()
    });
    updatedHistory.push({
      type: 'assistant',
      message: response.message,
      suggestions: response.suggestions || [],
      valueProposals: response.valueProposals || [],
      timestamp: new Date().toISOString()
    });
    
    // Track value emergence if a new value is being discussed
    if (response.emergentValue) {
      trackValueEmergence(
        response.emergentValue.name,
        response.emergentValue.definition,
        context.selectedText,
        'chat_discussion'
      );
    }
    
    return {
      success: true,
      response: response.message,
      suggestions: response.suggestions || [],
      valueProposals: response.valueProposals || [],
      chatHistory: updatedHistory,
      followUpQuestions: response.followUpQuestions || [],
      partnershipMode: response.partnershipMode || partnershipMode
    };
    
  } catch (error) {
    console.error('Error processing chat message:', error);
    return { error: error.toString() };
  }
}

function generateOpenCodingResponse(message, context, chatHistory, partnershipMode) {
  const lowerMessage = message.toLowerCase();
  
  // Detect what the user is trying to do
  if (isDefiningValue(message)) {
    return handleValueDefinition(message, context);
  }
  
  if (isProposingValue(message)) {
    return handleValueProposal(message, context);
  }
  
  if (isQuestioningDetection(message)) {
    return handleDetectionQuestion(message, context);
  }
  
  if (isDiscussingRating(message)) {
    return handleRatingDiscussion(message, context);
  }
  
  if (isSeekingGuidance(message)) {
    return provideOpenCodingGuidance(message, context);
  }
  
  // Default open coding response
  return generateCollaborativeResponse(message, context);
}

function isDefiningValue(message) {
  const definitionPatterns = [
    /i would define.*as/i,
    /this value means/i,
    /i think.*is about/i,
    /definition.*would be/i,
    /this represents/i
  ];
  
  return definitionPatterns.some(pattern => pattern.test(message));
}

function isProposingValue(message) {
  const proposalPatterns = [
    /i see.*value/i,
    /this shows/i,
    /i think the value is/i,
    /looks like.*to me/i,
    /this demonstrates/i
  ];
  
  return proposalPatterns.some(pattern => pattern.test(message));
}

function isQuestioningDetection(message) {
  const questionPatterns = [
    /why did.*detect/i,
    /how did.*find/i,
    /not sure about/i,
    /disagree with/i,
    /don't see/i
  ];
  
  return questionPatterns.some(pattern => pattern.test(message));
}

function isDiscussingRating(message) {
  const ratingPatterns = [
    /rating/i,
    /\+[0-9]|\-[0-9]/,
    /scale/i,
    /extraordinary|active|compromising|indifference|capitulating|violation/i
  ];
  
  return ratingPatterns.some(pattern => pattern.test(message));
}

function isSeekingGuidance(message) {
  const guidancePatterns = [
    /how do i/i,
    /what should/i,
    /help me/i,
    /not sure/i,
    /confused/i,
    /guidance/i
  ];
  
  return guidancePatterns.some(pattern => pattern.test(message));
}

function handleValueDefinition(message, context) {
  // Extract the proposed definition from the message
  const definitionMatch = message.match(/(?:define|means|is about|would be|represents)[\s:]+(.*?)(?:\.|$)/i);
  const definition = definitionMatch ? definitionMatch[1].trim() : message;
  
  let response = "That's a thoughtful definition! ";
  
  if (definition) {
    response += `So you're defining this as: "${definition}"\n\n`;
    response += "Let me help you refine this:\n";
    response += "• Is this definition specific enough to distinguish from other values?\n";
    response += "• Does it capture what makes this behavior significant?\n";
    response += "• How might this value be enacted differently in other situations?\n\n";
    response += "Would you like to refine the definition or discuss how to rate this behavior on our -3 to +3 scale?";
    
    return {
      message: response,
      emergentValue: {
        name: 'User-Defined Value',
        definition: definition
      },
      followUpQuestions: [
        'How would you refine this definition?',
        'What would stronger enactment look like?',
        'What would violation of this value look like?'
      ],
      partnershipMode: 'definition_refinement'
    };
  }
  
  return generateCollaborativeResponse(message, context);
}

function handleValueProposal(message, context) {
  // Try to extract the proposed value name
  const valuePatterns = [
    /value is ([^.]+)/i,
    /see ([^.]+) value/i,
    /shows ([^.]+)/i,
    /demonstrates ([^.]+)/i,
    /this is ([^.]+)/i
  ];
  
  let proposedValue = null;
  for (const pattern of valuePatterns) {
    const match = message.match(pattern);
    if (match) {
      proposedValue = match[1].trim();
      break;
    }
  }
  
  let response = "Interesting observation! ";
  
  if (proposedValue) {
    response += `You're identifying "${proposedValue}" as the value being demonstrated.\n\n`;
    response += "Let's explore this together:\n";
    response += `• What specific behaviors in the text show "${proposedValue}"?\n`;
    response += `• How would you define "${proposedValue}" based on this example?\n`;
    response += "• What would stronger or weaker enactment of this value look like?\n\n";
    response += "This collaborative process helps us build a rich understanding of how values manifest in behavior.";
    
    return {
      message: response,
      valueProposals: [{
        name: proposedValue,
        source: 'user_proposal',
        context: context.selectedText
      }],
      followUpQuestions: [
        `How would you define "${proposedValue}"?`,
        'What evidence supports this identification?',
        'How should we rate this enactment?'
      ],
      partnershipMode: 'value_exploration'
    };
  }
  
  return generateCollaborativeResponse(message, context);
}

function handleDetectionQuestion(message, context) {
  let response = "Great question! Let me explain my detection process:\n\n";
  
  if (context.valueDomains && context.valueDomains.length > 0) {
    response += "**I identified these value domains:**\n";
    context.valueDomains.forEach(domain => {
      response += `• ${domain.domain.replace('_', ' ')}: Found indicators like "${domain.matchedIndicators.join(', ')}"\n`;
    });
    response += "\n";
  }
  
  if (context.emergentValues && context.emergentValues.length > 0) {
    response += "**I detected these potential value concepts:**\n";
    context.emergentValues.forEach(concept => {
      response += `• "${concept.potentialValue}" from the word "${concept.concept}" in context: "${concept.context.substring(0, 50)}..."\n`;
    });
    response += "\n";
  }
  
  response += "Remember, my suggestions are starting points for our discussion. Your human insight is crucial for:\n";
  response += "• Interpreting context and meaning\n";
  response += "• Defining values accurately\n";
  response += "• Understanding cultural and situational nuances\n\n";
  response += "What do you think? Do my suggestions make sense, or do you see something different?";
  
  return {
    message: response,
    followUpQuestions: [
      'What values do you see that I might have missed?',
      'Do you disagree with any of my suggestions?',
      'How would you interpret this behavior?'
    ]
  };
}

function handleRatingDiscussion(message, context) {
  let response = "Let's work through the behavioral scale together!\n\n";
  
  response += "Our -3 to +3 scale measures the degree of values enactment:\n";
  response += "• **+3**: Extraordinary enacting (despite significant personal cost)\n";
  response += "• **+2**: Active enacting (deliberate and consistent)\n";
  response += "• **+1**: Compromising values (partial, diluted under pressure)\n";
  response += "• **0**: Indifference (apathetic stance)\n";
  response += "• **-1**: Capitulating (surrendering through inaction)\n";
  response += "• **-2**: Active violation (knowingly violating)\n";
  response += "• **-3**: Extraordinary violation (systematic undermining)\n\n";
  
  response += "Looking at this behavior, what level of enactment do you see? Consider:\n";
  response += "• Was there any personal cost or risk?\n";
  response += "• How deliberate and consistent was the behavior?\n";
  response += "• Were there pressures that made it harder to act?\n\n";
  response += "What rating feels right to you?";
  
  return {
    message: response,
    followUpQuestions: [
      'What evidence supports your rating choice?',
      'Why not one level higher or lower?',
      'What would extraordinary enactment look like?'
    ],
    partnershipMode: 'rating_discussion'
  };
}

function provideOpenCodingGuidance(message, context) {
  let response = "I'm here to guide you through the open coding process! Here's how we can work together:\n\n";
  
  response += "**Our Partnership Approach:**\n";
  response += "1. **I identify patterns** - I scan for value-laden language and behavioral indicators\n";
  response += "2. **You provide interpretation** - You understand context, meaning, and significance\n";
  response += "3. **We define together** - We collaboratively define what values mean\n";
  response += "4. **We assess together** - We discuss where this falls on the behavioral scale\n\n";
  
  response += "**For this text, let's start with:**\n";
  if (context.openCodingQuestions && context.openCodingQuestions.length > 0) {
    context.openCodingQuestions.slice(0, 3).forEach(question => {
      response += `• ${question}\n`;
    });
  }
  
  response += "\nTake your time to reflect on what you see in this behavior. What values do you think are being demonstrated?";
  
  return {
    message: response,
    followUpQuestions: context.openCodingQuestions || [
      'What values do you see in this text?',
      'What makes this behavior significant?',
      'How would you define the value being shown?'
    ]
  };
}

function generateCollaborativeResponse(message, context) {
  const responses = [
    "That's a valuable perspective! Tell me more about how you see this behavior reflecting values.",
    "I appreciate your insights. This collaborative approach helps us build richer understanding of values in action.",
    "Your human interpretation is key to this process. What aspects of this behavior seem most significant to you?",
    "Great point! How does this connect to the broader patterns of behavior or values you're seeing?"
  ];
  
  const baseResponse = responses[Math.floor(Math.random() * responses.length)];
  
  return {
    message: baseResponse + "\n\nWhat would you like to explore further about this values coding?",
    followUpQuestions: [
      'How would you define this value?',
      'What makes this behavior significant?',
      'How does this connect to other values?',
      'What rating would you assign?'
    ]
  };
}

function generateChatResponse(message, context, chatHistory) {
  const lowerMessage = message.toLowerCase();
  
  // Analyze the type of question being asked
  if (lowerMessage.includes('why') && lowerMessage.includes('not')) {
    return generateWhyNotResponse(message, context);
  }
  
  if (lowerMessage.includes('alternative') || lowerMessage.includes('other')) {
    return generateAlternativeResponse(message, context);
  }
  
  if (lowerMessage.includes('confident') || lowerMessage.includes('sure')) {
    return generateConfidenceResponse(message, context);
  }
  
  if (lowerMessage.includes('similar') || lowerMessage.includes('example')) {
    return generateSimilarExampleResponse(message, context);
  }
  
  if (lowerMessage.includes('context') || lowerMessage.includes('background')) {
    return generateContextResponse(message, context);
  }
  
  if (lowerMessage.includes('definition') || lowerMessage.includes('meaning')) {
    return generateDefinitionResponse(message, context);
  }
  
  // Default response
  return generateDefaultResponse(message, context);
}

function generateWhyNotResponse(message, context) {
  if (!context.currentValue || !context.currentRating) {
    return {
      message: "To help you think through alternative ratings, I'd need to know which value and rating you're considering.",
      followUpQuestions: ['What value are you coding?', 'What rating are you considering?']
    };
  }
  
  const adjacentRatings = getAdjacentRatings(context.currentRating);
  const currentScale = getScaleDefinition(context.currentRating);
  
  let response = `You're considering ${context.currentRating} (${currentScale.label}) for "${context.currentValue.name}". `;
  
  if (message.toLowerCase().includes('higher') && adjacentRatings.higher) {
    const higherScale = getScaleDefinition(adjacentRatings.higher);
    response += `A ${adjacentRatings.higher} rating (${higherScale.label}) would require "${higherScale.criteria.toLowerCase()}". `;
    response += `Looking at your text, do you see evidence of ${higherScale.criteria.toLowerCase()}?`;
  } else if (message.toLowerCase().includes('lower') && adjacentRatings.lower) {
    const lowerScale = getScaleDefinition(adjacentRatings.lower);
    response += `A ${adjacentRatings.lower} rating (${lowerScale.label}) would suggest "${lowerScale.criteria.toLowerCase()}". `;
    response += `Does your text better align with ${lowerScale.criteria.toLowerCase()}?`;
  } else {
    response += `What specific aspect makes you question this rating?`;
  }
  
  return {
    message: response,
    suggestions: [{
      text: 'Show me the rating scale',
      action: 'show_scale'
    }]
  };
}

function generateAlternativeResponse(message, context) {
  const alternatives = generateAlternativeInterpretations(context);
  
  let response = "Here are some alternative interpretations to consider:\n\n";
  
  alternatives.slice(0, 3).forEach((alt, index) => {
    response += `${index + 1}. ${alt.suggestion}\n   ${alt.reasoning}\n\n`;
  });
  
  response += "What do you think about these alternatives?";
  
  return {
    message: response,
    suggestions: alternatives.map(alt => ({
      text: alt.suggestion,
      reasoning: alt.reasoning
    }))
  };
}

function generateConfidenceResponse(message, context) {
  const calibrationStats = getCalibrationStats();
  
  let response = "Confidence in coding decisions comes from multiple factors:\n\n";
  response += "1. **Clear evidence** - Does the text explicitly demonstrate the value?\n";
  response += "2. **Scale alignment** - Does the behavior match the rating criteria?\n";
  response += "3. **Context clarity** - Do you understand the full situation?\n\n";
  
  if (calibrationStats && !calibrationStats.error && calibrationStats.totalCorrections > 0) {
    response += `Based on your ${calibrationStats.totalCorrections} previous corrections, `;
    
    const accuracy = ((calibrationStats.noChanges || 0) / calibrationStats.totalCorrections * 100).toFixed(1);
    response += `your initial suggestions have been accurate ${accuracy}% of the time.`;
  }
  
  return {
    message: response,
    followUpQuestions: [
      'What specific aspects make you uncertain?',
      'Would you like to see similar examples?'
    ]
  };
}

function generateSimilarExampleResponse(message, context) {
  if (!context.currentValue) {
    return {
      message: "I'd need to know which value you're asking about to provide similar examples.",
      followUpQuestions: ['Which value are you coding?']
    };
  }
  
  const scaleInfo = context.currentRating ? getScaleDefinition(context.currentRating) : null;
  
  let response = `Here are examples of "${context.currentValue.name}" at different levels:\n\n`;
  
  if (scaleInfo && scaleInfo.examples) {
    response += `**${context.currentRating} (${scaleInfo.label}):**\n`;
    scaleInfo.examples.slice(0, 2).forEach(example => {
      response += `• ${example}\n`;
    });
    response += '\n';
  }
  
  // Add examples from other ratings
  const behavioralScale = getBehavioralScale();
  const ratings = ['+2', '+1', '-1', '-2'];
  
  ratings.forEach(rating => {
    if (rating !== context.currentRating && behavioralScale[rating]) {
      response += `**${rating} (${behavioralScale[rating].label}):**\n`;
      response += `• Example: ${behavioralScale[rating].examples[0]}\n\n`;
    }
  });
  
  return {
    message: response,
    followUpQuestions: ['Does your situation match any of these patterns?']
  };
}

function generateContextResponse(message, context) {
  let response = "Context is crucial for accurate values coding. Consider these factors:\n\n";
  response += "1. **Role dynamics** - Who are the key people involved?\n";
  response += "2. **Situational pressures** - What constraints or incentives existed?\n";
  response += "3. **Organizational culture** - What values does the organization promote?\n";
  response += "4. **Personal stakes** - What did the person have to gain or lose?\n";
  response += "5. **Time factors** - Was this a quick decision or deliberate choice?\n\n";
  
  if (context.selectedText) {
    const role = detectRole(context.selectedText);
    if (role !== 'unknown') {
      response += `I notice this text appears to involve a ${role}. This perspective might influence how values are enacted.`;
    }
  }
  
  return {
    message: response,
    followUpQuestions: [
      'What was the broader situation?',
      'Who else was involved?',
      'What were the stakes?'
    ]
  };
}

function generateDefinitionResponse(message, context) {
  if (!context.currentValue) {
    return {
      message: "Which value definition would you like me to explain?",
      followUpQuestions: ['What value are you asking about?']
    };
  }
  
  let response = `**${context.currentValue.name}**\n`;
  response += `Definition: ${context.currentValue.definition}\n\n`;
  
  if (context.currentValue.examples) {
    response += "Examples:\n";
    context.currentValue.examples.forEach(example => {
      response += `• ${example}\n`;
    });
    response += '\n';
  }
  
  // Add operational indicators
  response += "Look for these indicators:\n";
  const keywords = context.currentValue.keywords || [];
  keywords.slice(0, 5).forEach(keyword => {
    response += `• References to "${keyword}"\n`;
  });
  
  return {
    message: response,
    suggestions: [{
      text: 'Show me the behavioral scale',
      action: 'show_scale'
    }]
  };
}

function generateDefaultResponse(message, context) {
  const responses = [
    "That's an interesting question. Can you tell me more about what's making you unsure?",
    "I'm here to help you think through this coding decision. What specific aspect would you like to explore?",
    "Let me help you work through this. What's your main concern about this coding?",
    "Good question! What evidence in the text is making you consider this interpretation?"
  ];
  
  return {
    message: responses[Math.floor(Math.random() * responses.length)],
    followUpQuestions: [
      'What\'s your main uncertainty?',
      'What evidence supports your thinking?',
      'Would you like to see similar examples?'
    ]
  };
}

function showChatInterface(currentCoding) {
  const chatData = initializeChatInterface(currentCoding);
  
  if (chatData.error) {
    DocumentApp.getUi().alert('Error initializing chat: ' + chatData.error);
    return;
  }
  
  const html = HtmlService.createTemplateFromFile('ChatInterface');
  html.chatData = chatData;
  
  const htmlOutput = html.evaluate()
    .setWidth(500)
    .setHeight(600)
    .setTitle('Coding Discussion Assistant');
  
  DocumentApp.getUi().showModalDialog(htmlOutput, 'Values Coding Discussion');
}