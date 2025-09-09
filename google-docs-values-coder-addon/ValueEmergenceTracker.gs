/**
 * Value Emergence Tracker
 * Tracks how values emerge and cluster through open coding sessions
 */

function trackValueEmergence(valueName, definition, context, userSource) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const emergenceData = JSON.parse(properties.getProperty('VALUE_EMERGENCE_DATA') || '{}');
    
    if (!emergenceData[valueName]) {
      emergenceData[valueName] = {
        firstSeen: new Date().toISOString(),
        definitions: [],
        contexts: [],
        refinements: [],
        relatedValues: [],
        frequency: 0,
        sources: []
      };
    }
    
    const valueData = emergenceData[valueName];
    
    // Add new definition if different
    if (!valueData.definitions.some(d => d.text === definition)) {
      valueData.definitions.push({
        text: definition,
        timestamp: new Date().toISOString(),
        source: userSource,
        context: context.substring(0, 200)
      });
    }
    
    // Add context
    valueData.contexts.push({
      text: context,
      timestamp: new Date().toISOString(),
      source: userSource
    });
    
    valueData.frequency += 1;
    valueData.sources.push(userSource);
    
    properties.setProperty('VALUE_EMERGENCE_DATA', JSON.stringify(emergenceData));
    
    // Check for clustering opportunities
    const clusters = identifyValueClusters(emergenceData);
    
    return {
      success: true,
      valueData: valueData,
      suggestedClusters: clusters.filter(c => c.values.includes(valueName))
    };
    
  } catch (error) {
    console.error('Error tracking value emergence:', error);
    return { error: error.toString() };
  }
}

function identifyValueClusters(emergenceData) {
  const clusters = [];
  const processedValues = new Set();
  
  for (const [valueName, valueData] of Object.entries(emergenceData)) {
    if (processedValues.has(valueName)) continue;
    
    const cluster = {
      primaryValue: valueName,
      values: [valueName],
      commonContexts: [],
      semanticSimilarity: [],
      suggestedSuperValue: null
    };
    
    // Find semantically similar values
    for (const [otherValueName, otherValueData] of Object.entries(emergenceData)) {
      if (otherValueName === valueName || processedValues.has(otherValueName)) continue;
      
      const similarity = calculateSemanticSimilarity(valueData, otherValueData);
      
      if (similarity > 0.6) { // Threshold for clustering
        cluster.values.push(otherValueName);
        cluster.semanticSimilarity.push({
          value: otherValueName,
          similarity: similarity
        });
        processedValues.add(otherValueName);
      }
    }
    
    processedValues.add(valueName);
    
    if (cluster.values.length > 1) {
      cluster.suggestedSuperValue = suggestSuperValue(cluster.values, emergenceData);
      clusters.push(cluster);
    }
  }
  
  return clusters;
}

function calculateSemanticSimilarity(valueData1, valueData2) {
  let similarity = 0;
  
  // Compare definitions
  const def1Words = extractKeywords(valueData1.definitions.map(d => d.text).join(' '));
  const def2Words = extractKeywords(valueData2.definitions.map(d => d.text).join(' '));
  
  const commonDefWords = def1Words.filter(word => def2Words.includes(word));
  const defSimilarity = commonDefWords.length / Math.max(def1Words.length, def2Words.length);
  similarity += defSimilarity * 0.4;
  
  // Compare contexts
  const ctx1Words = extractKeywords(valueData1.contexts.map(c => c.text).join(' '));
  const ctx2Words = extractKeywords(valueData2.contexts.map(c => c.text).join(' '));
  
  const commonCtxWords = ctx1Words.filter(word => ctx2Words.includes(word));
  const ctxSimilarity = commonCtxWords.length / Math.max(ctx1Words.length, ctx2Words.length);
  similarity += ctxSimilarity * 0.6;
  
  return Math.min(similarity, 1.0);
}

function extractKeywords(text) {
  const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being'];
  const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
  return words.filter(word => !stopWords.includes(word) && word.length > 2);
}

function suggestSuperValue(clusterValues, emergenceData) {
  // Analyze all definitions and contexts to suggest a superordinate value
  const allDefinitions = [];
  const allContexts = [];
  
  clusterValues.forEach(valueName => {
    const valueData = emergenceData[valueName];
    allDefinitions.push(...valueData.definitions.map(d => d.text));
    allContexts.push(...valueData.contexts.map(c => c.text));
  });
  
  const commonThemes = identifyCommonThemes(allDefinitions.join(' ') + ' ' + allContexts.join(' '));
  
  return {
    suggestedName: generateSuperValueName(commonThemes),
    themes: commonThemes,
    constituentValues: clusterValues,
    confidence: calculateClusterConfidence(clusterValues, emergenceData)
  };
}

function identifyCommonThemes(text) {
  const themes = [];
  const lowerText = text.toLowerCase();
  
  // Moral/ethical themes
  if (lowerText.includes('right') || lowerText.includes('moral') || lowerText.includes('ethical')) {
    themes.push('moral/ethical');
  }
  
  // Interpersonal themes
  if (lowerText.includes('others') || lowerText.includes('people') || lowerText.includes('relationship')) {
    themes.push('interpersonal');
  }
  
  // Professional themes
  if (lowerText.includes('work') || lowerText.includes('professional') || lowerText.includes('quality')) {
    themes.push('professional');
  }
  
  // Service themes
  if (lowerText.includes('help') || lowerText.includes('serve') || lowerText.includes('support')) {
    themes.push('service');
  }
  
  // Leadership themes
  if (lowerText.includes('lead') || lowerText.includes('responsibility') || lowerText.includes('decision')) {
    themes.push('leadership');
  }
  
  return themes;
}

function generateSuperValueName(themes) {
  if (themes.includes('moral/ethical')) return 'Ethical Behavior';
  if (themes.includes('interpersonal')) return 'Interpersonal Values';
  if (themes.includes('professional')) return 'Professional Excellence';
  if (themes.includes('service')) return 'Service Orientation';
  if (themes.includes('leadership')) return 'Leadership Values';
  
  return 'Core Values Cluster';
}

function calculateClusterConfidence(clusterValues, emergenceData) {
  // Higher confidence for values with more instances and consistent definitions
  let totalInstances = 0;
  let definitionConsistency = 0;
  
  clusterValues.forEach(valueName => {
    const valueData = emergenceData[valueName];
    totalInstances += valueData.frequency;
    
    // Check definition consistency (simple heuristic)
    if (valueData.definitions.length > 1) {
      definitionConsistency += 0.5; // Penalty for multiple definitions
    } else {
      definitionConsistency += 1;
    }
  });
  
  const avgInstances = totalInstances / clusterValues.length;
  const avgConsistency = definitionConsistency / clusterValues.length;
  
  return Math.min((avgInstances / 10) * 0.6 + avgConsistency * 0.4, 1.0);
}

function refineValueDefinition(valueName, newDefinition, refinementReason, context) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const emergenceData = JSON.parse(properties.getProperty('VALUE_EMERGENCE_DATA') || '{}');
    
    if (!emergenceData[valueName]) {
      return { error: 'Value not found in emergence data' };
    }
    
    const valueData = emergenceData[valueName];
    
    valueData.refinements.push({
      previousDefinition: valueData.definitions[valueData.definitions.length - 1]?.text || 'Initial',
      newDefinition: newDefinition,
      reason: refinementReason,
      context: context,
      timestamp: new Date().toISOString()
    });
    
    // Add the new definition
    valueData.definitions.push({
      text: newDefinition,
      timestamp: new Date().toISOString(),
      source: 'user_refinement',
      context: context
    });
    
    properties.setProperty('VALUE_EMERGENCE_DATA', JSON.stringify(emergenceData));
    
    // Update the main values database
    updateUserDefinedValue(valueName, newDefinition);
    
    return {
      success: true,
      message: 'Value definition refined successfully',
      refinementHistory: valueData.refinements
    };
    
  } catch (error) {
    console.error('Error refining value definition:', error);
    return { error: error.toString() };
  }
}

function updateUserDefinedValue(valueName, definition) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const userValues = JSON.parse(properties.getProperty('USER_DEFINED_VALUES') || '{}');
    
    if (!userValues[valueName]) {
      userValues[valueName] = {
        definition: definition,
        keywords: extractKeywords(definition),
        patterns: [],
        createdDate: new Date().toISOString(),
        refinementCount: 0
      };
    } else {
      userValues[valueName].definition = definition;
      userValues[valueName].keywords = extractKeywords(definition);
      userValues[valueName].refinementCount = (userValues[valueName].refinementCount || 0) + 1;
      userValues[valueName].lastRefined = new Date().toISOString();
    }
    
    properties.setProperty('USER_DEFINED_VALUES', JSON.stringify(userValues));
    
    return { success: true };
  } catch (error) {
    console.error('Error updating user defined value:', error);
    return { error: error.toString() };
  }
}

function getValueEmergenceReport() {
  try {
    const properties = PropertiesService.getScriptProperties();
    const emergenceData = JSON.parse(properties.getProperty('VALUE_EMERGENCE_DATA') || '{}');
    
    const report = {
      totalEmergentValues: Object.keys(emergenceData).length,
      valuesByFrequency: [],
      clusters: identifyValueClusters(emergenceData),
      refinementActivity: [],
      emergenceTimeline: []
    };
    
    // Sort values by frequency
    report.valuesByFrequency = Object.entries(emergenceData)
      .map(([name, data]) => ({
        name: name,
        frequency: data.frequency,
        firstSeen: data.firstSeen,
        definitionCount: data.definitions.length,
        refinementCount: data.refinements.length
      }))
      .sort((a, b) => b.frequency - a.frequency);
    
    // Refinement activity
    report.refinementActivity = Object.entries(emergenceData)
      .filter(([name, data]) => data.refinements.length > 0)
      .map(([name, data]) => ({
        value: name,
        refinements: data.refinements.length,
        lastRefinement: data.refinements[data.refinements.length - 1]?.timestamp
      }))
      .sort((a, b) => new Date(b.lastRefinement) - new Date(a.lastRefinement));
    
    // Timeline of value emergence
    const allValues = Object.entries(emergenceData);
    report.emergenceTimeline = allValues
      .map(([name, data]) => ({
        value: name,
        firstSeen: data.firstSeen,
        contexts: data.contexts.length
      }))
      .sort((a, b) => new Date(a.firstSeen) - new Date(b.firstSeen));
    
    return report;
    
  } catch (error) {
    console.error('Error generating emergence report:', error);
    return { error: error.toString() };
  }
}

function suggestValueConsolidation() {
  try {
    const emergenceData = JSON.parse(PropertiesService.getScriptProperties().getProperty('VALUE_EMERGENCE_DATA') || '{}');
    const clusters = identifyValueClusters(emergenceData);
    
    const suggestions = clusters
      .filter(cluster => cluster.values.length > 2) // Only suggest for clusters with 3+ values
      .map(cluster => ({
        type: 'consolidation',
        clusterValues: cluster.values,
        suggestedName: cluster.suggestedSuperValue.suggestedName,
        rationale: `These ${cluster.values.length} values share common themes: ${cluster.suggestedSuperValue.themes.join(', ')}`,
        confidence: cluster.suggestedSuperValue.confidence,
        action: 'Consider consolidating these into a single, broader value definition'
      }));
    
    // Also suggest splitting for values with very different contexts
    const splitSuggestions = Object.entries(emergenceData)
      .filter(([name, data]) => data.contexts.length > 5)
      .map(([name, data]) => {
        const contextDiversity = calculateContextDiversity(data.contexts);
        
        if (contextDiversity > 0.7) {
          return {
            type: 'split',
            value: name,
            rationale: 'This value appears in very diverse contexts and might represent multiple distinct values',
            confidence: contextDiversity,
            action: 'Consider splitting this into more specific values'
          };
        }
        return null;
      })
      .filter(s => s !== null);
    
    return {
      consolidationSuggestions: suggestions,
      splitSuggestions: splitSuggestions,
      totalSuggestions: suggestions.length + splitSuggestions.length
    };
    
  } catch (error) {
    console.error('Error suggesting value consolidation:', error);
    return { error: error.toString() };
  }
}

function calculateContextDiversity(contexts) {
  // Simple measure of how different the contexts are
  const allWords = contexts.map(c => extractKeywords(c.text)).flat();
  const uniqueWords = [...new Set(allWords)];
  
  // Higher ratio = more diversity
  return uniqueWords.length / allWords.length;
}