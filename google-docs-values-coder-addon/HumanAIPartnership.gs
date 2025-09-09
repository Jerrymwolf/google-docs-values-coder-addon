/**
 * Human-AI Partnership Workflows
 * Orchestrates collaborative value identification and validation
 */

function initiatePartnershipWorkflow(selectedText) {
  try {
    const workflow = {
      sessionId: generateSessionId(),
      phase: 'discovery',
      selectedText: selectedText,
      timestamp: new Date().toISOString(),
      aiAnalysis: null,
      humanInput: null,
      collaborativeResult: null,
      validationSteps: []
    };
    
    // Step 1: AI Analysis
    workflow.aiAnalysis = performAIAnalysis(selectedText);
    
    // Step 2: Prepare for human collaboration
    workflow.collaborationPrompt = generateCollaborationPrompt(workflow.aiAnalysis);
    
    // Store workflow session
    storeWorkflowSession(workflow);
    
    return {
      success: true,
      workflow: workflow,
      nextStep: 'human_review',
      chatInterface: initializeChatInterface({
        text: selectedText,
        detectedValues: workflow.aiAnalysis.values,
        emergentValues: workflow.aiAnalysis.emergentConcepts,
        valueDomains: workflow.aiAnalysis.valueDomains,
        openCodingQuestions: workflow.aiAnalysis.openCodingQuestions
      })
    };
    
  } catch (error) {
    console.error('Error initiating partnership workflow:', error);
    return { error: error.toString() };
  }
}

function performAIAnalysis(selectedText) {
  // Comprehensive AI analysis for open coding
  const valuesAnalysis = scanForValues(selectedText);
  
  return {
    timestamp: new Date().toISOString(),
    text: selectedText,
    textLength: selectedText.length,
    values: valuesAnalysis.values || [],
    valueDomains: valuesAnalysis.valueDomains || [],
    emergentConcepts: valuesAnalysis.emergentConcepts || [],
    openCodingQuestions: valuesAnalysis.openCodingQuestions || [],
    linguisticAnalysis: performLinguisticAnalysis(selectedText),
    contextualCues: extractContextualCues(selectedText),
    uncertainties: identifyUncertainties(valuesAnalysis),
    confidence: calculateOverallConfidence(valuesAnalysis)
  };
}

function performLinguisticAnalysis(text) {
  const analysis = {
    modalVerbs: [],
    valueLanguage: [],
    emotionalIndicators: [],
    actionWords: [],
    decisionLanguage: []
  };
  
  const lowerText = text.toLowerCase();
  
  // Modal verbs indicating obligation, necessity, or possibility
  const modalVerbs = ['must', 'should', 'ought', 'need', 'have to', 'supposed to', 'required', 'expected'];
  modalVerbs.forEach(modal => {
    if (lowerText.includes(modal)) {
      const match = text.match(new RegExp(`.{0,30}${modal}.{0,30}`, 'i'));
      if (match) analysis.modalVerbs.push(match[0].trim());
    }
  });
  
  // Value-laden language
  const valueWords = ['important', 'matter', 'care', 'believe', 'value', 'principle', 'right', 'wrong', 'good', 'bad'];
  valueWords.forEach(word => {
    if (lowerText.includes(word)) {
      const match = text.match(new RegExp(`.{0,20}${word}.{0,20}`, 'i'));
      if (match) analysis.valueLanguage.push(match[0].trim());
    }
  });
  
  // Emotional indicators
  const emotions = ['felt', 'angry', 'proud', 'disappointed', 'satisfied', 'worried', 'excited', 'frustrated'];
  emotions.forEach(emotion => {
    if (lowerText.includes(emotion)) {
      const match = text.match(new RegExp(`.{0,20}${emotion}.{0,20}`, 'i'));
      if (match) analysis.emotionalIndicators.push(match[0].trim());
    }
  });
  
  // Action words
  const actions = ['decided', 'chose', 'acted', 'refused', 'accepted', 'fought', 'defended', 'stood up', 'walked away'];
  actions.forEach(action => {
    const actionRegex = new RegExp(action.replace(' ', '\\s+'), 'i');
    if (actionRegex.test(lowerText)) {
      const match = text.match(new RegExp(`.{0,20}${action}.{0,20}`, 'i'));
      if (match) analysis.actionWords.push(match[0].trim());
    }
  });
  
  return analysis;
}

function extractContextualCues(text) {
  const cues = {
    roleIndicators: [],
    situationalPressures: [],
    stakeholders: [],
    consequences: [],
    timeFrames: []
  };
  
  const lowerText = text.toLowerCase();
  
  // Role indicators
  const roles = ['manager', 'supervisor', 'boss', 'colleague', 'team', 'employee', 'customer', 'client'];
  roles.forEach(role => {
    if (lowerText.includes(role)) {
      cues.roleIndicators.push(role);
    }
  });
  
  // Situational pressures
  const pressures = ['deadline', 'pressure', 'urgent', 'crisis', 'emergency', 'difficult', 'challenging'];
  pressures.forEach(pressure => {
    if (lowerText.includes(pressure)) {
      const match = text.match(new RegExp(`.{0,30}${pressure}.{0,30}`, 'i'));
      if (match) cues.situationalPressures.push(match[0].trim());
    }
  });
  
  // Consequences
  const consequences = ['result', 'outcome', 'consequence', 'impact', 'effect', 'happened', 'led to'];
  consequences.forEach(consequence => {
    if (lowerText.includes(consequence)) {
      const match = text.match(new RegExp(`.{0,30}${consequence}.{0,30}`, 'i'));
      if (match) cues.consequences.push(match[0].trim());
    }
  });
  
  return cues;
}

function identifyUncertainties(valuesAnalysis) {
  const uncertainties = [];
  
  // Low confidence values
  if (valuesAnalysis.values) {
    valuesAnalysis.values.forEach(value => {
      if (value.confidence < 0.7) {
        uncertainties.push({
          type: 'low_confidence_value',
          item: value.name,
          confidence: value.confidence,
          reason: 'Low confidence in value detection'
        });
      }
    });
  }
  
  // Multiple competing interpretations
  if (valuesAnalysis.values && valuesAnalysis.values.length > 3) {
    uncertainties.push({
      type: 'multiple_interpretations',
      count: valuesAnalysis.values.length,
      reason: 'Multiple potential values detected - human interpretation needed'
    });
  }
  
  // Emergent concepts without clear definitions
  if (valuesAnalysis.emergentConcepts) {
    valuesAnalysis.emergentConcepts.forEach(concept => {
      uncertainties.push({
        type: 'undefined_concept',
        concept: concept.potentialValue,
        reason: 'Emergent concept needs human definition'
      });
    });
  }
  
  return uncertainties;
}

function calculateOverallConfidence(valuesAnalysis) {
  if (!valuesAnalysis.values || valuesAnalysis.values.length === 0) {
    return 0.3; // Low confidence when no values detected
  }
  
  const avgConfidence = valuesAnalysis.values.reduce((sum, v) => sum + v.confidence, 0) / valuesAnalysis.values.length;
  
  // Adjust based on number of uncertainties
  const uncertaintyPenalty = Math.min(0.2, (valuesAnalysis.uncertainties?.length || 0) * 0.05);
  
  return Math.max(0.1, avgConfidence - uncertaintyPenalty);
}

function generateCollaborationPrompt(aiAnalysis) {
  let prompt = "Let's work together to identify and understand the values in this text!\n\n";
  
  prompt += `**Text Analysis Summary:**\n`;
  prompt += `• Found ${aiAnalysis.values.length} potential values\n`;
  prompt += `• Identified ${aiAnalysis.valueDomains.length} value domains\n`;
  prompt += `• Detected ${aiAnalysis.emergentConcepts.length} emergent concepts\n`;
  prompt += `• Overall confidence: ${Math.round(aiAnalysis.confidence * 100)}%\n\n`;
  
  if (aiAnalysis.uncertainties.length > 0) {
    prompt += `**Areas needing your expertise:**\n`;
    aiAnalysis.uncertainties.slice(0, 3).forEach(uncertainty => {
      prompt += `• ${uncertainty.reason}\n`;
    });
    prompt += "\n";
  }
  
  prompt += "**Your role in this partnership:**\n";
  prompt += "• Interpret context and meaning\n";
  prompt += "• Validate or refine AI suggestions\n";
  prompt += "• Define values based on behavior\n";
  prompt += "• Determine appropriate behavioral ratings\n\n";
  
  prompt += "What values do you see in this behavior?";
  
  return prompt;
}

function processHumanFeedback(sessionId, humanFeedback) {
  try {
    const workflow = getWorkflowSession(sessionId);
    if (!workflow) {
      return { error: 'Workflow session not found' };
    }
    
    // Store human input
    workflow.humanInput = {
      timestamp: new Date().toISOString(),
      proposedValues: humanFeedback.proposedValues || [],
      definitions: humanFeedback.definitions || {},
      ratings: humanFeedback.ratings || {},
      rejectedSuggestions: humanFeedback.rejectedSuggestions || [],
      additionalContext: humanFeedback.additionalContext || '',
      confidence: humanFeedback.confidence || 0.8
    };
    
    // Move to synthesis phase
    workflow.phase = 'synthesis';
    
    // Perform AI-human synthesis
    workflow.collaborativeResult = synthesizeResults(workflow.aiAnalysis, workflow.humanInput);
    
    // Add validation steps
    workflow.validationSteps = generateValidationSteps(workflow.collaborativeResult);
    
    // Update stored session
    updateWorkflowSession(workflow);
    
    return {
      success: true,
      workflow: workflow,
      nextStep: 'validation',
      collaborativeResult: workflow.collaborativeResult
    };
    
  } catch (error) {
    console.error('Error processing human feedback:', error);
    return { error: error.toString() };
  }
}

function synthesizeResults(aiAnalysis, humanInput) {
  const synthesis = {
    finalValues: [],
    agreedValues: [],
    humanOverrides: [],
    newDefinitions: {},
    consensusRatings: {},
    learningPoints: []
  };
  
  // Process human-proposed values
  humanInput.proposedValues.forEach(humanValue => {
    const aiMatch = aiAnalysis.values.find(aiValue => 
      aiValue.name.toLowerCase().includes(humanValue.toLowerCase()) ||
      humanValue.toLowerCase().includes(aiValue.name.toLowerCase())
    );
    
    if (aiMatch) {
      // Agreement between AI and human
      synthesis.agreedValues.push({
        name: humanValue,
        aiConfidence: aiMatch.confidence,
        humanConfidence: humanInput.confidence,
        consensusConfidence: (aiMatch.confidence + humanInput.confidence) / 2,
        definition: humanInput.definitions[humanValue] || aiMatch.definition,
        source: 'ai_human_agreement'
      });
    } else {
      // Human identified value not detected by AI
      synthesis.humanOverrides.push({
        name: humanValue,
        humanConfidence: humanInput.confidence,
        definition: humanInput.definitions[humanValue],
        source: 'human_discovery',
        aiMissed: true
      });
      
      // Add learning point
      synthesis.learningPoints.push({
        type: 'ai_improvement',
        note: `AI missed "${humanValue}" - should learn to detect similar patterns`,
        context: aiAnalysis.text
      });
    }
  });
  
  // Process human rejections
  humanInput.rejectedSuggestions.forEach(rejectedValue => {
    const aiValue = aiAnalysis.values.find(v => v.name === rejectedValue);
    if (aiValue) {
      synthesis.learningPoints.push({
        type: 'false_positive',
        note: `AI incorrectly suggested "${rejectedValue}" with ${aiValue.confidence} confidence`,
        context: aiValue.textEvidence,
        reason: humanInput.rejectionReasons?.[rejectedValue] || 'Human disagreement'
      });
    }
  });
  
  // Combine all final values
  synthesis.finalValues = [...synthesis.agreedValues, ...synthesis.humanOverrides];
  
  // Process ratings
  synthesis.finalValues.forEach(value => {
    const humanRating = humanInput.ratings[value.name];
    if (humanRating) {
      synthesis.consensusRatings[value.name] = {
        rating: humanRating,
        source: 'human_judgment',
        justification: humanInput.ratingJustifications?.[value.name] || 'Human assessment'
      };
    }
  });
  
  return synthesis;
}

function generateValidationSteps(collaborativeResult) {
  const steps = [];
  
  // Step 1: Definition validation
  collaborativeResult.finalValues.forEach(value => {
    if (!value.definition || value.definition.includes('Tentative')) {
      steps.push({
        type: 'definition_needed',
        value: value.name,
        instruction: `Please provide a clear definition for "${value.name}" based on the observed behavior`,
        priority: 'high'
      });
    }
  });
  
  // Step 2: Rating validation
  collaborativeResult.finalValues.forEach(value => {
    if (!collaborativeResult.consensusRatings[value.name]) {
      steps.push({
        type: 'rating_needed',
        value: value.name,
        instruction: `Please rate the behavioral enactment of "${value.name}" on the -3 to +3 scale`,
        priority: 'high'
      });
    }
  });
  
  // Step 3: Cross-validation
  if (collaborativeResult.finalValues.length > 1) {
    steps.push({
      type: 'cross_validation',
      instruction: 'Review all identified values together - do they make sense as a complete picture?',
      priority: 'medium'
    });
  }
  
  // Step 4: Behavioral evidence validation
  steps.push({
    type: 'evidence_validation',
    instruction: 'Confirm that the behavioral evidence supports the identified values and ratings',
    priority: 'medium'
  });
  
  return steps;
}

function generateSessionId() {
  return 'session_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9);
}

function storeWorkflowSession(workflow) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const sessions = JSON.parse(properties.getProperty('WORKFLOW_SESSIONS') || '{}');
    sessions[workflow.sessionId] = workflow;
    
    // Keep only last 10 sessions to manage storage
    const sessionKeys = Object.keys(sessions);
    if (sessionKeys.length > 10) {
      const sortedKeys = sessionKeys.sort();
      sortedKeys.slice(0, sessionKeys.length - 10).forEach(key => {
        delete sessions[key];
      });
    }
    
    properties.setProperty('WORKFLOW_SESSIONS', JSON.stringify(sessions));
  } catch (error) {
    console.error('Error storing workflow session:', error);
  }
}

function getWorkflowSession(sessionId) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const sessions = JSON.parse(properties.getProperty('WORKFLOW_SESSIONS') || '{}');
    return sessions[sessionId] || null;
  } catch (error) {
    console.error('Error getting workflow session:', error);
    return null;
  }
}

function updateWorkflowSession(workflow) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const sessions = JSON.parse(properties.getProperty('WORKFLOW_SESSIONS') || '{}');
    sessions[workflow.sessionId] = workflow;
    properties.setProperty('WORKFLOW_SESSIONS', JSON.stringify(sessions));
  } catch (error) {
    console.error('Error updating workflow session:', error);
  }
}

function finalizeCollaborativeCoding(sessionId, finalValidation) {
  try {
    const workflow = getWorkflowSession(sessionId);
    if (!workflow) {
      return { error: 'Workflow session not found' };
    }
    
    // Create final coding result
    const finalCoding = {
      sessionId: sessionId,
      timestamp: new Date().toISOString(),
      text: workflow.selectedText,
      values: workflow.collaborativeResult.finalValues,
      ratings: workflow.collaborativeResult.consensusRatings,
      methodology: 'human_ai_collaborative',
      validation: finalValidation,
      learningPoints: workflow.collaborativeResult.learningPoints
    };
    
    // Track value emergence for all finalized values
    finalCoding.values.forEach(value => {
      if (value.definition) {
        trackValueEmergence(
          value.name,
          value.definition,
          workflow.selectedText,
          'collaborative_session'
        );
      }
    });
    
    // Update calibration engine with learning points
    if (workflow.collaborativeResult.learningPoints.length > 0) {
      updateCalibrationFromLearning(workflow.collaborativeResult.learningPoints, workflow.selectedText);
    }
    
    // Store final result
    storeFinalCoding(finalCoding);
    
    return {
      success: true,
      finalCoding: finalCoding,
      message: 'Collaborative coding completed successfully'
    };
    
  } catch (error) {
    console.error('Error finalizing collaborative coding:', error);
    return { error: error.toString() };
  }
}

function updateCalibrationFromLearning(learningPoints, context) {
  learningPoints.forEach(point => {
    if (point.type === 'ai_improvement') {
      // Record as a correction for the calibration engine
      learnFromCorrection(
        { value: null }, // AI missed the value
        { value: { name: point.note.match(/"([^"]+)"/)?.[1] } },
        { text: context }
      );
    } else if (point.type === 'false_positive') {
      // Record as a false positive
      learnFromCorrection(
        { value: { name: point.note.match(/"([^"]+)"/)?.[1] } },
        { value: null }, // Human rejected the value
        { text: context }
      );
    }
  });
}

function storeFinalCoding(finalCoding) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const codings = JSON.parse(properties.getProperty('FINAL_CODINGS') || '[]');
    
    codings.push(finalCoding);
    
    // Keep only last 100 codings
    if (codings.length > 100) {
      codings.splice(0, codings.length - 100);
    }
    
    properties.setProperty('FINAL_CODINGS', JSON.stringify(codings));
  } catch (error) {
    console.error('Error storing final coding:', error);
  }
}