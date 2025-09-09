/**
 * Export Functionality
 * Handles exporting coding summaries and analytics
 */

function exportCodingSummary() {
  try {
    const doc = DocumentApp.getActiveDocument();
    const documentInfo = getCurrentDocumentInfo();
    
    // Generate comprehensive report
    const analyticsReport = generateAnalyticsReport();
    if (analyticsReport.error) {
      throw new Error('Failed to generate analytics: ' + analyticsReport.error);
    }
    
    // Create the summary document
    const summary = createSummaryDocument(documentInfo, analyticsReport);
    
    // Show export options to user
    showExportDialog(summary);
    
    return { success: true, message: 'Export prepared successfully' };
    
  } catch (error) {
    console.error('Error exporting coding summary:', error);
    return { error: error.toString() };
  }
}

function createSummaryDocument(documentInfo, analyticsReport) {
  const summary = {
    header: {
      title: 'Values & Behaviors Coding Summary',
      documentName: documentInfo.name,
      documentId: documentInfo.id,
      exportDate: new Date().toLocaleDateString(),
      exportTime: new Date().toLocaleTimeString(),
      totalCodings: analyticsReport.summary.totalCodings,
      uniqueValues: analyticsReport.summary.uniqueValues,
      dateRange: analyticsReport.summary.dateRange
    },
    
    incidentSummary: extractIncidentSummary(documentInfo),
    
    quantifiedValues: {
      highFrequency: analyticsReport.highFrequency,
      moderateFrequency: analyticsReport.moderateFrequency,
      singleOccurrence: analyticsReport.singleOccurrence,
      ratingDistribution: analyticsReport.ratingDistribution
    },
    
    valueTensions: analyticsReport.valueTensions,
    
    behavioralSpectrum: analyticsReport.behavioralSpectrum,
    
    roleAnalysis: {
      distribution: analyticsReport.roleDistribution,
      patterns: generateRolePatterns(analyticsReport)
    },
    
    methodologicalNotes: gatherMethodologicalNotes(),
    
    recommendations: generateRecommendations(analyticsReport)
  };
  
  return summary;
}

function extractIncidentSummary(documentInfo) {
  try {
    const doc = DocumentApp.getActiveDocument();
    const body = doc.getBody();
    const text = body.getText();
    
    // Look for common BEI patterns
    const incidentMarkers = [
      /tell me about a time/i,
      /describe a situation/i,
      /give me an example/i,
      /incident/i,
      /situation/i,
      /experience/i
    ];
    
    let incidentFound = false;
    for (const marker of incidentMarkers) {
      if (marker.test(text)) {
        incidentFound = true;
        break;
      }
    }
    
    // Extract first few sentences as potential summary
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
    const potentialSummary = sentences.slice(0, 3).join('. ').trim();
    
    return {
      detected: incidentFound,
      summary: potentialSummary.substring(0, 300) + (potentialSummary.length > 300 ? '...' : ''),
      wordCount: text.split(/\s+/).length,
      characterCount: text.length
    };
    
  } catch (error) {
    return {
      detected: false,
      summary: 'Unable to extract incident summary',
      error: error.toString()
    };
  }
}

function generateRolePatterns(analyticsReport) {
  const patterns = [];
  
  // Analyze role distribution
  const roleDistribution = analyticsReport.roleDistribution;
  const totalPercentage = Object.values(roleDistribution).reduce((a, b) => a + b, 0);
  
  if (roleDistribution.interviewee && roleDistribution.interviewee > 50) {
    patterns.push({
      pattern: 'Self-focused narrative',
      description: 'Majority of codings relate to interviewee\'s own actions',
      significance: 'High'
    });
  }
  
  if (roleDistribution.supervisor && roleDistribution.supervisor > 30) {
    patterns.push({
      pattern: 'Authority relationship emphasis',
      description: 'Significant focus on supervisor interactions',
      significance: 'Medium'
    });
  }
  
  if (Object.keys(roleDistribution).length > 3) {
    patterns.push({
      pattern: 'Multi-stakeholder context',
      description: 'Values enacted across multiple relationship types',
      significance: 'High'
    });
  }
  
  return patterns;
}

function gatherMethodologicalNotes() {
  const notes = [];
  
  // Get calibration stats
  const calibrationStats = getCalibrationStats();
  
  notes.push({
    category: 'Detection Accuracy',
    note: `Based on ${calibrationStats.totalCorrections || 0} user corrections`,
    details: calibrationStats.error ? 'Calibration data unavailable' : 
             `${calibrationStats.valueChanges || 0} value changes, ${calibrationStats.ratingChanges || 0} rating changes`
  });
  
  notes.push({
    category: 'Coding Scale',
    note: 'BEI -3 to +3 behavioral enactment scale applied',
    details: 'Ratings represent degree of values enactment from extraordinary violation (-3) to extraordinary enacting (+3)'
  });
  
  notes.push({
    category: 'Value Detection',
    note: 'Automated value detection with manual confirmation',
    details: 'AI-assisted identification followed by human validation and rating assignment'
  });
  
  return notes;
}

function generateRecommendations(analyticsReport) {
  const recommendations = [];
  
  // High frequency values
  if (analyticsReport.highFrequency.length > 0) {
    const topValue = analyticsReport.highFrequency[0];
    recommendations.push({
      category: 'Primary Values Focus',
      recommendation: `"${topValue.value}" appears to be a core value (${topValue.count} codings)`,
      action: 'Consider exploring this value\'s operational definition and behavioral indicators',
      priority: 'High'
    });
  }
  
  // Value tensions
  if (analyticsReport.valueTensions.length > 0) {
    const topTension = analyticsReport.valueTensions[0];
    recommendations.push({
      category: 'Value Tensions',
      recommendation: `"${topTension.value}" shows mixed enactment patterns`,
      action: 'Investigate contextual factors that influence positive vs. negative enactment',
      priority: 'Medium'
    });
  }
  
  // Rating distribution analysis
  const ratingDist = analyticsReport.ratingDistribution;
  const positiveRatings = (ratingDist['+1'] || 0) + (ratingDist['+2'] || 0) + (ratingDist['+3'] || 0);
  const negativeRatings = (ratingDist['-1'] || 0) + (ratingDist['-2'] || 0) + (ratingDist['-3'] || 0);
  
  if (negativeRatings > positiveRatings) {
    recommendations.push({
      category: 'Behavioral Pattern',
      recommendation: 'Predominantly negative values enactment detected',
      action: 'Examine systemic factors that may impede positive values expression',
      priority: 'High'
    });
  }
  
  // Single occurrence values
  if (analyticsReport.singleOccurrence.length > 5) {
    recommendations.push({
      category: 'Value Breadth',
      recommendation: `${analyticsReport.singleOccurrence.length} values with single occurrences`,
      action: 'Consider whether these represent peripheral or emerging themes',
      priority: 'Low'
    });
  }
  
  return recommendations;
}

function showExportDialog(summary) {
  const html = HtmlService.createTemplateFromFile('ExportDialog');
  html.summary = summary;
  
  const htmlOutput = html.evaluate()
    .setWidth(700)
    .setHeight(500)
    .setTitle('Export Coding Summary');
  
  DocumentApp.getUi().showModalDialog(htmlOutput, 'Export Options');
}

function generateFormattedReport(summary, format) {
  switch (format.toLowerCase()) {
    case 'html':
      return generateHTMLReport(summary);
    case 'markdown':
      return generateMarkdownReport(summary);
    case 'json':
      return generateJSONReport(summary);
    case 'csv':
      return generateCSVReport(summary);
    default:
      return generateTextReport(summary);
  }
}

function generateHTMLReport(summary) {
  let html = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${summary.header.title}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .section { margin-bottom: 30px; }
        .value-item { background: #f9f9f9; padding: 10px; margin: 5px 0; border-radius: 4px; }
        .tension-item { background: #fff3cd; padding: 10px; margin: 5px 0; border-radius: 4px; border-left: 4px solid #ffc107; }
        .recommendation { background: #d4edda; padding: 10px; margin: 5px 0; border-radius: 4px; border-left: 4px solid #28a745; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
    </style>
</head>
<body>
    <div class="header">
        <h1>${summary.header.title}</h1>
        <p><strong>Document:</strong> ${summary.header.documentName}</p>
        <p><strong>Export Date:</strong> ${summary.header.exportDate} ${summary.header.exportTime}</p>
        <p><strong>Total Codings:</strong> ${summary.header.totalCodings} | <strong>Unique Values:</strong> ${summary.header.uniqueValues}</p>
    </div>`;
  
  // High Frequency Values
  if (summary.quantifiedValues.highFrequency.length > 0) {
    html += `<div class="section">
        <h2>High Frequency Values (3+ occurrences)</h2>`;
    summary.quantifiedValues.highFrequency.forEach(item => {
      html += `<div class="value-item"><strong>${item.value}:</strong> ${item.count} occurrences</div>`;
    });
    html += `</div>`;
  }
  
  // Value Tensions
  if (summary.valueTensions.length > 0) {
    html += `<div class="section">
        <h2>Value Tensions</h2>`;
    summary.valueTensions.forEach(tension => {
      html += `<div class="tension-item">
            <strong>${tension.value}</strong><br>
            Positive: ${tension.positiveCodings} | Negative: ${tension.negativeCodings} | 
            Tension Ratio: ${(tension.tensionRatio * 100).toFixed(1)}%
        </div>`;
    });
    html += `</div>`;
  }
  
  // Behavioral Spectrum
  if (summary.behavioralSpectrum) {
    html += `<div class="section">
        <h2>Behavioral Spectrum: ${summary.behavioralSpectrum.value}</h2>
        <table>
            <tr><th>Rating</th><th>Label</th><th>Count</th><th>Percentage</th></tr>`;
    summary.behavioralSpectrum.ratings.forEach(rating => {
      html += `<tr>
            <td>${rating.rating}</td>
            <td>${rating.label}</td>
            <td>${rating.count}</td>
            <td>${rating.percentage}%</td>
        </tr>`;
    });
    html += `</table></div>`;
  }
  
  // Recommendations
  if (summary.recommendations.length > 0) {
    html += `<div class="section">
        <h2>Recommendations</h2>`;
    summary.recommendations.forEach(rec => {
      html += `<div class="recommendation">
            <strong>${rec.category}</strong> (${rec.priority} Priority)<br>
            ${rec.recommendation}<br>
            <em>Action: ${rec.action}</em>
        </div>`;
    });
    html += `</div>`;
  }
  
  html += `</body></html>`;
  return html;
}

function generateMarkdownReport(summary) {
  let md = `# ${summary.header.title}\n\n`;
  md += `**Document:** ${summary.header.documentName}\n`;
  md += `**Export Date:** ${summary.header.exportDate} ${summary.header.exportTime}\n`;
  md += `**Total Codings:** ${summary.header.totalCodings} | **Unique Values:** ${summary.header.uniqueValues}\n\n`;
  
  if (summary.quantifiedValues.highFrequency.length > 0) {
    md += `## High Frequency Values (3+ occurrences)\n\n`;
    summary.quantifiedValues.highFrequency.forEach(item => {
      md += `- **${item.value}:** ${item.count} occurrences\n`;
    });
    md += `\n`;
  }
  
  if (summary.valueTensions.length > 0) {
    md += `## Value Tensions\n\n`;
    summary.valueTensions.forEach(tension => {
      md += `- **${tension.value}**\n`;
      md += `  - Positive: ${tension.positiveCodings} | Negative: ${tension.negativeCodings}\n`;
      md += `  - Tension Ratio: ${(tension.tensionRatio * 100).toFixed(1)}%\n`;
    });
    md += `\n`;
  }
  
  if (summary.behavioralSpectrum) {
    md += `## Behavioral Spectrum: ${summary.behavioralSpectrum.value}\n\n`;
    md += `| Rating | Label | Count | Percentage |\n`;
    md += `|--------|-------|-------|------------|\n`;
    summary.behavioralSpectrum.ratings.forEach(rating => {
      md += `| ${rating.rating} | ${rating.label} | ${rating.count} | ${rating.percentage}% |\n`;
    });
    md += `\n`;
  }
  
  if (summary.recommendations.length > 0) {
    md += `## Recommendations\n\n`;
    summary.recommendations.forEach(rec => {
      md += `### ${rec.category} (${rec.priority} Priority)\n`;
      md += `${rec.recommendation}\n\n`;
      md += `**Action:** ${rec.action}\n\n`;
    });
  }
  
  return md;
}

function generateJSONReport(summary) {
  return JSON.stringify(summary, null, 2);
}

function generateCSVReport(summary) {
  let csv = 'Category,Item,Value,Count,Details\n';
  
  // High frequency values
  summary.quantifiedValues.highFrequency.forEach(item => {
    csv += `High Frequency,"${item.value}",${item.count},,""\n`;
  });
  
  // Moderate frequency values
  summary.quantifiedValues.moderateFrequency.forEach(item => {
    csv += `Moderate Frequency,"${item.value}",${item.count},,""\n`;
  });
  
  // Single occurrence values
  summary.quantifiedValues.singleOccurrence.forEach(item => {
    csv += `Single Occurrence,"${item.value}",${item.count},,""\n`;
  });
  
  return csv;
}

function generateTextReport(summary) {
  let text = `${summary.header.title}\n`;
  text += '='.repeat(summary.header.title.length) + '\n\n';
  text += `Document: ${summary.header.documentName}\n`;
  text += `Export Date: ${summary.header.exportDate} ${summary.header.exportTime}\n`;
  text += `Total Codings: ${summary.header.totalCodings} | Unique Values: ${summary.header.uniqueValues}\n\n`;
  
  if (summary.quantifiedValues.highFrequency.length > 0) {
    text += 'HIGH FREQUENCY VALUES (3+ occurrences)\n';
    text += '-'.repeat(40) + '\n';
    summary.quantifiedValues.highFrequency.forEach(item => {
      text += `${item.value}: ${item.count} occurrences\n`;
    });
    text += '\n';
  }
  
  if (summary.valueTensions.length > 0) {
    text += 'VALUE TENSIONS\n';
    text += '-'.repeat(40) + '\n';
    summary.valueTensions.forEach(tension => {
      text += `${tension.value}\n`;
      text += `  Positive: ${tension.positiveCodings} | Negative: ${tension.negativeCodings}\n`;
      text += `  Tension Ratio: ${(tension.tensionRatio * 100).toFixed(1)}%\n\n`;
    });
  }
  
  if (summary.recommendations.length > 0) {
    text += 'RECOMMENDATIONS\n';
    text += '-'.repeat(40) + '\n';
    summary.recommendations.forEach(rec => {
      text += `${rec.category} (${rec.priority} Priority)\n`;
      text += `${rec.recommendation}\n`;
      text += `Action: ${rec.action}\n\n`;
    });
  }
  
  return text;
}

function createExportDocument(content, filename, format) {
  try {
    let mimeType;
    switch (format.toLowerCase()) {
      case 'html':
        mimeType = 'text/html';
        break;
      case 'json':
        mimeType = 'application/json';
        break;
      case 'csv':
        mimeType = 'text/csv';
        break;
      default:
        mimeType = 'text/plain';
    }
    
    const blob = Utilities.newBlob(content, mimeType, filename);
    const file = DriveApp.createFile(blob);
    
    return {
      success: true,
      fileId: file.getId(),
      fileName: file.getName(),
      fileUrl: file.getUrl(),
      message: 'Export file created successfully'
    };
    
  } catch (error) {
    return { error: error.toString() };
  }
}