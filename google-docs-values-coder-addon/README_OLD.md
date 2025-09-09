# Google Docs Values & Behaviors Coding Add-in

A comprehensive Google Docs add-in for automating values and behaviors coding using the established -3 to +3 scale methodology for Behavioral Event Interview (BEI) transcripts.

## Features

### Core Functionality

- **Automated Values Detection**: AI-powered identification of values in selected text with confidence scoring
- **Behavioral Scale Integration**: Full -3 to +3 scale implementation with detailed criteria and examples  
- **Smart Comment Generation**: Automatically formatted BEI-style comments with justifications
- **Document Integration**: Seamless text selection, highlighting, and comment placement
- **Multi-value Coding**: Support for coding multiple values within a single text segment

### Advanced Features

- **Analytics Dashboard**: Comprehensive tracking of coding patterns, value frequencies, and behavioral distributions
- **Calibration Engine**: Machine learning system that improves accuracy based on user corrections
- **Export Functionality**: Multiple export formats (HTML, Markdown, JSON, CSV) for coding summaries
- **Chat Interface**: AI-powered discussion assistant for coding decision support
- **Role Detection**: Automatic identification of interviewee, supervisor, and peer perspectives

### Behavioral Scale Reference

The add-in implements the complete -3 to +3 behavioral enactment scale:

- **+3 Extraordinary Enacting**: Values enacted despite significant personal/professional cost
- **+2 Active Enacting**: Deliberate and consistent value enactment
- **+1 Compromising Values**: Partial enactment, diluted under pressure
- **0 Indifference**: Apathetic, disengaged stance
- **-1 Capitulating**: Surrendering through inaction or silence
- **-2 Active Violation**: Knowingly violating values
- **-3 Extraordinary Violation**: Systematic undermining of values

## Installation

1. Open Google Apps Script (script.google.com)
2. Create a new project
3. Copy all `.gs` files into your Apps Script project
4. Copy all `.html` files into your Apps Script project
5. Set up the required OAuth scopes in `appsscript.json`
6. Deploy as a Google Docs add-in

## Usage

### Basic Coding Workflow

1. **Select Text**: Highlight text in your Google Doc that demonstrates values
2. **Open Coding Panel**: Use "Values Coder" menu → "Open Coding Panel"
3. **Analyze Selection**: Click "Analyze Selection" to detect potential values
4. **Review Suggestions**: Review AI-detected values with confidence scores
5. **Select Value & Rating**: Choose appropriate value and behavioral rating
6. **Apply Coding**: Add formatted comment and highlighting to document

### Advanced Features

#### Analytics Dashboard
Access comprehensive analytics through "Values Coder" → "View Analytics":
- Value frequency analysis (high/moderate/single occurrence)
- Behavioral spectrum visualization
- Role distribution patterns
- Value tension identification
- Coding velocity metrics

#### Model Calibration
Improve detection accuracy via "Values Coder" → "Calibrate Model":
- Review correction patterns
- Adjust confidence weights
- Analyze learning statistics
- Reset calibration data

#### Export & Reporting
Generate comprehensive reports through "Values Coder" → "Export Coding Summary":
- Incident summaries
- Quantified value analysis
- Behavioral spectrums
- Methodological notes
- Actionable recommendations

## File Structure

```
google-docs-addon/
├── Code.gs                    # Main entry point and menu setup
├── ValuesDetection.gs         # Core values detection with AI
├── BehavioralScale.gs         # -3 to +3 scale implementation
├── CommentGeneration.gs       # BEI-formatted comment creation
├── DocumentInteraction.gs     # Google Docs API integration
├── Analytics.gs              # Coding pattern tracking
├── CalibrationEngine.gs      # Machine learning improvements
├── ExportFunctionality.gs    # Report generation and export
├── ChatInterface.gs          # AI coding discussion assistant
├── Sidebar.html              # Main coding interface
├── Analytics.html            # Analytics dashboard UI
├── appsscript.json          # Project configuration
└── README.md                # This documentation
```

## Core Values Database

The add-in includes detection for these core values:

- **Professional Standards**: Maintaining quality and performance expectations
- **Integrity**: Adherence to moral and ethical principles
- **Accountability**: Taking responsibility for actions and consequences
- **Respect**: Treating others with dignity and consideration
- **Fairness**: Impartial and just treatment
- **Collaboration**: Working effectively with others
- **Innovation**: Seeking creative solutions and new approaches
- **Service**: Dedication to helping others and the greater good

### Custom Values
Users can define additional values through the interface, with automatic keyword and pattern generation.

## Analytics & Learning

### Tracking Capabilities
- Value frequency distributions
- Rating pattern analysis
- Role-based coding patterns
- Value co-occurrence tracking
- Temporal coding trends

### Calibration Features
- User correction learning
- Confidence score adjustment
- Context-aware improvements
- Pattern recognition enhancement

## Export Formats

### HTML Report
Comprehensive formatted report with:
- Executive summary
- Value frequency analysis
- Behavioral spectrums
- Recommendations

### Markdown
Clean, portable format suitable for:
- Documentation systems
- Version control
- Academic papers

### JSON
Structured data export for:
- Further analysis
- Integration with other tools
- Data archiving

### CSV
Tabular format for:
- Statistical analysis
- Spreadsheet import
- Quantitative research

## Best Practices

### Effective Coding
1. **Select Meaningful Segments**: Choose text that clearly demonstrates values
2. **Consider Context**: Account for situational pressures and constraints
3. **Use Justifications**: Always explain rating decisions with adjacent comparisons
4. **Multiple Values**: Code multiple values when text demonstrates several simultaneously

### Quality Assurance
1. **Regular Calibration**: Review and correct AI suggestions to improve accuracy
2. **Consistency Checks**: Use analytics to identify unusual patterns
3. **Peer Review**: Discuss complex codings using the chat interface
4. **Documentation**: Export regular summaries for methodology tracking

## Troubleshooting

### Common Issues
- **No Values Detected**: Try selecting larger text segments or add custom values
- **Comments Not Appearing**: Ensure proper document permissions and refresh
- **Analytics Missing**: Check that codings are being properly tracked
- **Export Errors**: Verify Google Drive permissions for file creation

### Support
For technical issues or feature requests, refer to the Google Apps Script documentation or create support tickets through your organization's IT channels.

## Development Notes

### Architecture
The add-in follows a modular architecture with clear separation of concerns:
- Detection logic isolated from UI
- Analytics separated from core functionality
- Export capabilities independent of analysis
- Calibration engine as standalone learning system

### Performance Considerations
- Text analysis optimized for segments up to 500 characters
- Analytics storage limited to prevent quota issues
- Caching implemented for repeated value lookups
- Background processing for large document analysis

### Security & Privacy
- All data stored in user's Google Apps Script storage
- No external API calls or data transmission
- Document content never leaves Google's infrastructure
- User corrections stored locally for learning

## Future Enhancements

### Planned Features
- Batch processing for multiple documents
- Advanced statistical analysis
- Integration with external research tools
- Collaborative coding support
- Mobile interface optimization

### Research Applications
The add-in is designed to support various research methodologies:
- Behavioral Event Interviews
- Critical Incident Technique
- Values-based organizational analysis
- Leadership competency assessment
- Ethical decision-making studies