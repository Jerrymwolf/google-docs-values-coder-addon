/**
 * Google Docs Values & Behaviors Coding Add-in
 * Main entry point and menu setup
 */

function onInstall(e) {
  onOpen(e);
}

function onOpen(e) {
  DocumentApp.getUi()
    .createMenu('Values Coder')
    .addItem('Open Coding Panel', 'showSidebar')
    .addItem('Export Coding Summary', 'exportCodingSummary')
    .addItem('View Analytics', 'showAnalytics')
    .addSeparator()
    .addItem('Calibrate Model', 'openCalibration')
    .addToUi();
}

function showSidebar() {
  const html = HtmlService.createTemplateFromFile('Sidebar');
  const htmlOutput = html.evaluate()
    .setWidth(400)
    .setTitle('Values & Behaviors Coding');
  
  DocumentApp.getUi().showSidebar(htmlOutput);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getSelectedText() {
  const selection = DocumentApp.getActiveDocument().getSelection();
  
  if (!selection) {
    return { error: 'No text selected. Please select text to code.' };
  }
  
  const rangeElements = selection.getRangeElements();
  if (rangeElements.length === 0) {
    return { error: 'No text selected. Please select text to code.' };
  }
  
  let selectedText = '';
  const ranges = [];
  
  rangeElements.forEach(element => {
    const textElement = element.getElement();
    const startOffset = element.getStartOffset();
    const endOffset = element.getEndOffsetInclusive();
    
    if (textElement.getType() === DocumentApp.ElementType.TEXT) {
      const fullText = textElement.asText().getText();
      const partialText = startOffset !== -1 && endOffset !== -1 
        ? fullText.substring(startOffset, endOffset + 1)
        : fullText;
      
      selectedText += partialText;
      ranges.push({
        element: textElement,
        startOffset: startOffset,
        endOffset: endOffset
      });
    }
  });
  
  return {
    text: selectedText.trim(),
    ranges: ranges,
    length: selectedText.trim().length
  };
}

function getCurrentDocumentInfo() {
  const doc = DocumentApp.getActiveDocument();
  return {
    id: doc.getId(),
    name: doc.getName(),
    url: doc.getUrl()
  };
}