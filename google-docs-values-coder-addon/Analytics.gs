/**
 * Analytics Tracking System
 * Tracks coding patterns and generates insights
 */

class CodingAnalytics {
  constructor() {
    this.properties = PropertiesService.getScriptProperties();
    this.initializeStorage();
  }
  
  initializeStorage() {
    // Initialize analytics storage if it doesn't exist
    if (!this.properties.getProperty('VALUE_FREQUENCIES')) {
      this.properties.setProperty('VALUE_FREQUENCIES', '{}');
    }
    if (!this.properties.getProperty('RATING_DISTRIBUTIONS')) {
      this.properties.setProperty('RATING_DISTRIBUTIONS', '{}');
    }
    if (!this.properties.getProperty('VALUE_CONCURRENCES')) {
      this.properties.setProperty('VALUE_CONCURRENCES', '{}');
    }
    if (!this.properties.getProperty('ROLE_PATTERNS')) {
      this.properties.setProperty('ROLE_PATTERNS', '{}');
    }
    if (!this.properties.getProperty('CODING_SESSIONS')) {
      this.properties.setProperty('CODING_SESSIONS', '[]');
    }
  }
  
  getValueFrequencies() {
    return JSON.parse(this.properties.getProperty('VALUE_FREQUENCIES') || '{}');
  }
  
  getRatingDistributions() {
    return JSON.parse(this.properties.getProperty('RATING_DISTRIBUTIONS') || '{}');
  }
  
  getValueConcurrences() {
    return JSON.parse(this.properties.getProperty('VALUE_CONCURRENCES') || '{}');
  }
  
  getRolePatterns() {
    return JSON.parse(this.properties.getProperty('ROLE_PATTERNS') || '{}');
  }
  
  getCodingSessions() {
    return JSON.parse(this.properties.getProperty('CODING_SESSIONS') || '[]');
  }
}

function trackCoding(valueName, rating, textSegment, role, additionalData) {
  try {
    const analytics = new CodingAnalytics();
    
    // Update value frequencies
    const frequencies = analytics.getValueFrequencies();
    frequencies[valueName] = (frequencies[valueName] || 0) + 1;
    analytics.properties.setProperty('VALUE_FREQUENCIES', JSON.stringify(frequencies));
    
    // Update rating distributions
    const distributions = analytics.getRatingDistributions();
    if (!distributions[valueName]) {
      distributions[valueName] = {};
    }
    distributions[valueName][rating] = (distributions[valueName][rating] || 0) + 1;
    analytics.properties.setProperty('RATING_DISTRIBUTIONS', JSON.stringify(distributions));
    
    // Update role patterns if role is provided
    if (role && role !== 'unknown') {
      const rolePatterns = analytics.getRolePatterns();
      if (!rolePatterns[role]) {
        rolePatterns[role] = {};
      }
      if (!rolePatterns[role][valueName]) {
        rolePatterns[role][valueName] = {};
      }
      rolePatterns[role][valueName][rating] = (rolePatterns[role][valueName][rating] || 0) + 1;
      analytics.properties.setProperty('ROLE_PATTERNS', JSON.stringify(rolePatterns));
    }
    
    // Track this coding session
    const sessions = analytics.getCodingSessions();
    const session = {
      timestamp: new Date().toISOString(),
      value: valueName,
      rating: rating,
      textLength: textSegment.length,
      role: role || 'unknown',
      documentId: getCurrentDocumentInfo().id,
      additionalData: additionalData || {}
    };
    
    sessions.push(session);
    
    // Keep only last 1000 sessions to manage storage
    if (sessions.length > 1000) {
      sessions.splice(0, sessions.length - 1000);
    }
    
    analytics.properties.setProperty('CODING_SESSIONS', JSON.stringify(sessions));
    
    return { success: true };
    
  } catch (error) {
    console.error('Error tracking coding:', error);
    return { error: error.toString() };
  }
}

function generateAnalyticsReport() {
  try {
    const analytics = new CodingAnalytics();
    
    const frequencies = analytics.getValueFrequencies();
    const distributions = analytics.getRatingDistributions();
    const rolePatterns = analytics.getRolePatterns();
    const sessions = analytics.getCodingSessions();
    
    // Calculate high, moderate, and single occurrence values
    const highFrequency = Object.entries(frequencies)
      .filter(([value, count]) => count >= 3)
      .sort(([,a], [,b]) => b - a);
    
    const moderateFrequency = Object.entries(frequencies)
      .filter(([value, count]) => count === 2)
      .sort(([,a], [,b]) => b - a);
    
    const singleOccurrence = Object.entries(frequencies)
      .filter(([value, count]) => count === 1)
      .sort(([,a], [,b]) => b - a);
    
    // Identify value tensions (values with both positive and negative ratings)
    const tensions = identifyValueTensions(distributions);
    
    // Generate behavioral spectrum for most coded value
    const mostCodedValue = highFrequency.length > 0 ? highFrequency[0][0] : null;
    const behavioralSpectrum = mostCodedValue ? generateBehavioralSpectrum(mostCodedValue, distributions[mostCodedValue]) : null;
    
    // Calculate coding velocity (codings per day)
    const codingVelocity = calculateCodingVelocity(sessions);
    
    // Role distribution analysis
    const roleDistribution = analyzeRoleDistribution(rolePatterns);
    
    return {
      summary: {
        totalCodings: sessions.length,
        uniqueValues: Object.keys(frequencies).length,
        codingVelocity: codingVelocity,
        dateRange: getDateRange(sessions)
      },
      highFrequency: highFrequency.map(([value, count]) => ({ value, count })),
      moderateFrequency: moderateFrequency.map(([value, count]) => ({ value, count })),
      singleOccurrence: singleOccurrence.map(([value, count]) => ({ value, count })),
      valueTensions: tensions,
      behavioralSpectrum: behavioralSpectrum,
      roleDistribution: roleDistribution,
      ratingDistribution: calculateOverallRatingDistribution(distributions)
    };
    
  } catch (error) {
    console.error('Error generating analytics report:', error);
    return { error: error.toString() };
  }
}

function identifyValueTensions(distributions) {
  const tensions = [];
  
  for (const [value, ratings] of Object.entries(distributions)) {
    const hasPositive = Object.keys(ratings).some(rating => parseInt(rating) > 0);
    const hasNegative = Object.keys(ratings).some(rating => parseInt(rating) < 0);
    
    if (hasPositive && hasNegative) {
      const positiveCount = Object.entries(ratings)
        .filter(([rating, count]) => parseInt(rating) > 0)
        .reduce((sum, [, count]) => sum + count, 0);
      
      const negativeCount = Object.entries(ratings)
        .filter(([rating, count]) => parseInt(rating) < 0)
        .reduce((sum, [, count]) => sum + count, 0);
      
      tensions.push({
        value: value,
        positiveCodings: positiveCount,
        negativeCodings: negativeCount,
        tensionRatio: Math.abs(positiveCount - negativeCount) / (positiveCount + negativeCount)
      });
    }
  }
  
  return tensions.sort((a, b) => a.tensionRatio - b.tensionRatio); // Lower ratio = more tension
}

function generateBehavioralSpectrum(valueName, ratingDistribution) {
  if (!ratingDistribution) return null;
  
  const spectrum = {
    value: valueName,
    ratings: []
  };
  
  const ratings = ['-3', '-2', '-1', '0', '+1', '+2', '+3'];
  
  for (const rating of ratings) {
    const count = ratingDistribution[rating] || 0;
    const scaleInfo = getBehavioralScale()[rating];
    
    spectrum.ratings.push({
      rating: rating,
      label: scaleInfo ? scaleInfo.label : 'Unknown',
      count: count,
      percentage: count > 0 ? Math.round((count / Object.values(ratingDistribution).reduce((a, b) => a + b, 0)) * 100) : 0
    });
  }
  
  return spectrum;
}

function calculateCodingVelocity(sessions) {
  if (sessions.length === 0) return 0;
  
  const dates = sessions.map(s => new Date(s.timestamp).toDateString());
  const uniqueDates = [...new Set(dates)];
  
  return Math.round((sessions.length / uniqueDates.length) * 10) / 10; // Round to 1 decimal
}

function analyzeRoleDistribution(rolePatterns) {
  const distribution = {};
  let totalCodings = 0;
  
  for (const [role, values] of Object.entries(rolePatterns)) {
    let roleTotal = 0;
    for (const [value, ratings] of Object.entries(values)) {
      for (const count of Object.values(ratings)) {
        roleTotal += count;
        totalCodings += count;
      }
    }
    distribution[role] = roleTotal;
  }
  
  // Convert to percentages
  const percentages = {};
  for (const [role, count] of Object.entries(distribution)) {
    percentages[role] = totalCodings > 0 ? Math.round((count / totalCodings) * 100) : 0;
  }
  
  return percentages;
}

function calculateOverallRatingDistribution(distributions) {
  const overallRatings = {};
  
  for (const [value, ratings] of Object.entries(distributions)) {
    for (const [rating, count] of Object.entries(ratings)) {
      overallRatings[rating] = (overallRatings[rating] || 0) + count;
    }
  }
  
  const total = Object.values(overallRatings).reduce((a, b) => a + b, 0);
  const percentages = {};
  
  for (const [rating, count] of Object.entries(overallRatings)) {
    percentages[rating] = total > 0 ? Math.round((count / total) * 100) : 0;
  }
  
  return percentages;
}

function getDateRange(sessions) {
  if (sessions.length === 0) return null;
  
  const dates = sessions.map(s => new Date(s.timestamp)).sort((a, b) => a - b);
  
  return {
    start: dates[0].toLocaleDateString(),
    end: dates[dates.length - 1].toLocaleDateString(),
    spanDays: Math.ceil((dates[dates.length - 1] - dates[0]) / (1000 * 60 * 60 * 24)) + 1
  };
}

function clearAnalyticsData() {
  try {
    const analytics = new CodingAnalytics();
    
    analytics.properties.setProperty('VALUE_FREQUENCIES', '{}');
    analytics.properties.setProperty('RATING_DISTRIBUTIONS', '{}');
    analytics.properties.setProperty('VALUE_CONCURRENCES', '{}');
    analytics.properties.setProperty('ROLE_PATTERNS', '{}');
    analytics.properties.setProperty('CODING_SESSIONS', '[]');
    
    return { success: true, message: 'Analytics data cleared successfully' };
  } catch (error) {
    return { error: error.toString() };
  }
}

function exportAnalyticsData() {
  try {
    const analytics = new CodingAnalytics();
    
    const data = {
      valueFrequencies: analytics.getValueFrequencies(),
      ratingDistributions: analytics.getRatingDistributions(),
      valueConcurrences: analytics.getValueConcurrences(),
      rolePatterns: analytics.getRolePatterns(),
      codingSessions: analytics.getCodingSessions(),
      exportTimestamp: new Date().toISOString(),
      documentInfo: getCurrentDocumentInfo()
    };
    
    return {
      success: true,
      data: data,
      message: 'Analytics data exported successfully'
    };
  } catch (error) {
    return { error: error.toString() };
  }
}

function showAnalytics() {
  const report = generateAnalyticsReport();
  
  if (report.error) {
    DocumentApp.getUi().alert('Error generating analytics: ' + report.error);
    return;
  }
  
  const html = HtmlService.createTemplateFromFile('Analytics');
  html.report = report;
  
  const htmlOutput = html.evaluate()
    .setWidth(500)
    .setHeight(600)
    .setTitle('Coding Analytics');
  
  DocumentApp.getUi().showModalDialog(htmlOutput, 'Coding Analytics Report');
}