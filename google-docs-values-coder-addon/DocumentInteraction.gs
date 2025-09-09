/**
 * Document Interaction Module
 * Handles all interactions with the Google Docs document
 */

function highlightSelectedText(color, textRanges) {
  try {
    const doc = DocumentApp.getActiveDocument();
    
    if (textRanges && textRanges.length > 0) {
      // Use provided ranges
      textRanges.forEach(range => {
        if (range.element && range.element.getType() === DocumentApp.ElementType.TEXT) {
          const textElement = range.element.asText();
          if (range.startOffset !== -1 && range.endOffset !== -1) {
            textElement.setBackgroundColor(range.startOffset, range.endOffset, color);
          } else {
            textElement.setBackgroundColor(color);
          }
        }
      });
    } else {
      // Use current selection
      const selection = doc.getSelection();
      if (!selection) {
        return { error: 'No text selected' };
      }
      
      const rangeElements = selection.getRangeElements();
      rangeElements.forEach(rangeElement => {
        const element = rangeElement.getElement();
        const startOffset = rangeElement.getStartOffset();
        const endOffset = rangeElement.getEndOffsetInclusive();
        
        if (element.getType() === DocumentApp.ElementType.TEXT) {
          const textElement = element.asText();
          if (startOffset !== -1 && endOffset !== -1) {
            textElement.setBackgroundColor(startOffset, endOffset, color);
          } else {
            textElement.setBackgroundColor(color);
          }
        }
      });
    }
    
    return { success: true };
  } catch (error) {
    return { error: error.toString() };
  }
}

function removeHighlighting(textRanges) {
  try {
    const doc = DocumentApp.getActiveDocument();
    
    if (textRanges && textRanges.length > 0) {
      textRanges.forEach(range => {
        if (range.element && range.element.getType() === DocumentApp.ElementType.TEXT) {
          const textElement = range.element.asText();
          if (range.startOffset !== -1 && range.endOffset !== -1) {
            textElement.setBackgroundColor(range.startOffset, range.endOffset, null);
          } else {
            textElement.setBackgroundColor(null);
          }
        }
      });
    } else {
      const selection = doc.getSelection();
      if (!selection) {
        return { error: 'No text selected' };
      }
      
      const rangeElements = selection.getRangeElements();
      rangeElements.forEach(rangeElement => {
        const element = rangeElement.getElement();
        if (element.getType() === DocumentApp.ElementType.TEXT) {
          const textElement = element.asText();
          textElement.setBackgroundColor(null);
        }
      });
    }
    
    return { success: true };
  } catch (error) {
    return { error: error.toString() };
  }
}

function addCommentToSelection(commentText) {
  try {
    const doc = DocumentApp.getActiveDocument();
    const selection = doc.getSelection();
    
    if (!selection) {
      return { error: 'No text selected. Please select text first.' };
    }
    
    const rangeElements = selection.getRangeElements();
    if (rangeElements.length === 0) {
      return { error: 'No text selected. Please select text first.' };
    }
    
    // Create a range for the comment
    const rangeBuilder = doc.newRange();
    rangeElements.forEach(rangeElement => {
      rangeBuilder.addElement(
        rangeElement.getElement(),
        rangeElement.getStartOffset(),
        rangeElement.getEndOffsetInclusive()
      );
    });
    
    const range = rangeBuilder.build();
    doc.addComment(range, commentText);
    
    return { 
      success: true, 
      message: 'Comment added successfully' 
    };
    
  } catch (error) {
    return { error: `Failed to add comment: ${error.toString()}` };
  }
}

function findTextInDocument(searchText) {
  try {
    const doc = DocumentApp.getActiveDocument();
    const body = doc.getBody();
    
    const searchResults = [];
    let searchRange = body.findText(searchText);
    
    while (searchRange !== null) {
      const foundElement = searchRange.getElement();
      const startOffset = searchRange.getStartOffset();
      const endOffset = searchRange.getEndOffsetInclusive();
      
      searchResults.push({
        element: foundElement,
        startOffset: startOffset,
        endOffset: endOffset,
        text: foundElement.asText().getText().substring(startOffset, endOffset + 1)
      });
      
      // Find next occurrence
      searchRange = body.findText(searchText, searchRange);
    }
    
    return {
      results: searchResults,
      count: searchResults.length
    };
    
  } catch (error) {
    return { error: error.toString() };
  }
}

function replaceTextInDocument(searchText, replaceText) {
  try {
    const doc = DocumentApp.getActiveDocument();
    const body = doc.getBody();
    
    let replacementCount = 0;
    let searchRange = body.findText(searchText);
    
    while (searchRange !== null) {
      const foundElement = searchRange.getElement();
      const startOffset = searchRange.getStartOffset();
      const endOffset = searchRange.getEndOffsetInclusive();
      
      // Replace the text
      if (foundElement.getType() === DocumentApp.ElementType.TEXT) {
        const textElement = foundElement.asText();
        const currentText = textElement.getText();
        const newText = currentText.substring(0, startOffset) + 
                       replaceText + 
                       currentText.substring(endOffset + 1);
        textElement.setText(newText);
        replacementCount++;
      }
      
      // Find next occurrence (restart search since text changed)
      searchRange = body.findText(searchText);
    }
    
    return {
      success: true,
      replacements: replacementCount,
      message: `Replaced ${replacementCount} occurrences`
    };
    
  } catch (error) {
    return { error: error.toString() };
  }
}

function getDocumentStatistics() {
  try {
    const doc = DocumentApp.getActiveDocument();
    const body = doc.getBody();
    
    const fullText = body.getText();
    const wordCount = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;
    const charCount = fullText.length;
    const charCountNoSpaces = fullText.replace(/\s/g, '').length;
    
    // Count paragraphs
    const paragraphs = body.getParagraphs().length;
    
    // Count comments (approximate - this is limited by API)
    let commentEstimate = 0;
    try {
      // This is a rough estimate since we can't directly count comments
      const comments = doc.getComments ? doc.getComments() : [];
      commentEstimate = comments.length;
    } catch (e) {
      commentEstimate = 0;
    }
    
    return {
      wordCount: wordCount,
      characterCount: charCount,
      characterCountNoSpaces: charCountNoSpaces,
      paragraphCount: paragraphs,
      estimatedComments: commentEstimate,
      documentName: doc.getName(),
      documentId: doc.getId()
    };
    
  } catch (error) {
    return { error: error.toString() };
  }
}

function insertTextAtCursor(text) {
  try {
    const doc = DocumentApp.getActiveDocument();
    const cursor = doc.getCursor();
    
    if (!cursor) {
      return { error: 'No cursor position found. Please place cursor in document.' };
    }
    
    const element = cursor.insertText(text);
    
    return {
      success: true,
      message: 'Text inserted successfully',
      insertedText: text
    };
    
  } catch (error) {
    return { error: error.toString() };
  }
}

function formatSelectedText(formatting) {
  try {
    const doc = DocumentApp.getActiveDocument();
    const selection = doc.getSelection();
    
    if (!selection) {
      return { error: 'No text selected. Please select text first.' };
    }
    
    const rangeElements = selection.getRangeElements();
    
    rangeElements.forEach(rangeElement => {
      const element = rangeElement.getElement();
      const startOffset = rangeElement.getStartOffset();
      const endOffset = rangeElement.getEndOffsetInclusive();
      
      if (element.getType() === DocumentApp.ElementType.TEXT) {
        const textElement = element.asText();
        
        // Apply formatting options
        if (formatting.bold !== undefined) {
          if (startOffset !== -1 && endOffset !== -1) {
            textElement.setBold(startOffset, endOffset, formatting.bold);
          } else {
            textElement.setBold(formatting.bold);
          }
        }
        
        if (formatting.italic !== undefined) {
          if (startOffset !== -1 && endOffset !== -1) {
            textElement.setItalic(startOffset, endOffset, formatting.italic);
          } else {
            textElement.setItalic(formatting.italic);
          }
        }
        
        if (formatting.underline !== undefined) {
          if (startOffset !== -1 && endOffset !== -1) {
            textElement.setUnderline(startOffset, endOffset, formatting.underline);
          } else {
            textElement.setUnderline(formatting.underline);
          }
        }
        
        if (formatting.fontSize) {
          if (startOffset !== -1 && endOffset !== -1) {
            textElement.setFontSize(startOffset, endOffset, formatting.fontSize);
          } else {
            textElement.setFontSize(formatting.fontSize);
          }
        }
        
        if (formatting.fontFamily) {
          if (startOffset !== -1 && endOffset !== -1) {
            textElement.setFontFamily(startOffset, endOffset, formatting.fontFamily);
          } else {
            textElement.setFontFamily(formatting.fontFamily);
          }
        }
        
        if (formatting.foregroundColor) {
          if (startOffset !== -1 && endOffset !== -1) {
            textElement.setForegroundColor(startOffset, endOffset, formatting.foregroundColor);
          } else {
            textElement.setForegroundColor(formatting.foregroundColor);
          }
        }
      }
    });
    
    return {
      success: true,
      message: 'Text formatting applied successfully'
    };
    
  } catch (error) {
    return { error: error.toString() };
  }
}

function createBookmark(name) {
  try {
    const doc = DocumentApp.getActiveDocument();
    const cursor = doc.getCursor();
    
    if (!cursor) {
      return { error: 'No cursor position found. Please place cursor in document.' };
    }
    
    const bookmark = cursor.insertBookmark();
    const bookmarkId = bookmark.getId();
    
    // Store bookmark in script properties for later reference
    const properties = PropertiesService.getScriptProperties();
    const bookmarks = JSON.parse(properties.getProperty('BOOKMARKS') || '{}');
    bookmarks[name] = bookmarkId;
    properties.setProperty('BOOKMARKS', JSON.stringify(bookmarks));
    
    return {
      success: true,
      bookmarkId: bookmarkId,
      name: name,
      message: `Bookmark "${name}" created successfully`
    };
    
  } catch (error) {
    return { error: error.toString() };
  }
}

function navigateToBookmark(name) {
  try {
    const doc = DocumentApp.getActiveDocument();
    const properties = PropertiesService.getScriptProperties();
    const bookmarks = JSON.parse(properties.getProperty('BOOKMARKS') || '{}');
    
    const bookmarkId = bookmarks[name];
    if (!bookmarkId) {
      return { error: `Bookmark "${name}" not found` };
    }
    
    const bookmark = doc.getBookmark(bookmarkId);
    if (!bookmark) {
      return { error: `Bookmark "${name}" no longer exists in document` };
    }
    
    const position = bookmark.getPosition();
    doc.setCursor(position);
    
    return {
      success: true,
      message: `Navigated to bookmark "${name}"`
    };
    
  } catch (error) {
    return { error: error.toString() };
  }
}