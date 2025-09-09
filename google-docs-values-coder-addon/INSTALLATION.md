# Installation Guide

## Quick Start

### Method 1: Google Apps Script Editor (Recommended)

1. **Open Google Apps Script**
   - Go to [script.google.com](https://script.google.com)
   - Sign in with your Google account

2. **Create New Project**
   - Click "New Project"
   - Rename it to "Values & Behaviors Coding Add-in"

3. **Add Files**
   - Delete the default `Code.gs`
   - For each `.gs` file in this repository:
     - Click "+" → "Script"
     - Name it (without the .gs extension)
     - Copy and paste the file content
   - For each `.html` file:
     - Click "+" → "HTML" 
     - Name it (without the .html extension)
     - Copy and paste the file content
   - Replace `appsscript.json` content with our version

4. **Save and Test**
   - Save all files (Ctrl+S / Cmd+S)
   - Run the `onOpen` function to grant permissions
   - Open any Google Doc - you should see "Values Coder" menu

### Method 2: Google Apps Script CLI (Advanced)

1. **Install Node.js and clasp**
   ```bash
   npm install -g @google/clasp
   ```

2. **Clone this repository**
   ```bash
   git clone https://github.com/yourusername/google-docs-values-coder-addon.git
   cd google-docs-values-coder-addon
   ```

3. **Login to Google**
   ```bash
   clasp login
   ```

4. **Create and deploy**
   ```bash
   clasp create --type docs --title "Values & Behaviors Coding Add-in"
   clasp push
   ```

## File Structure

```
google-docs-values-coder-addon/
├── Code.gs                    # Main entry point
├── ValuesDetection.gs         # Open coding detection
├── BehavioralScale.gs         # -3 to +3 rating scale
├── ValueEmergenceTracker.gs   # Value clustering & evolution
├── HumanAIPartnership.gs      # AI-human collaboration workflows
├── CommentGeneration.gs       # BEI comment formatting
├── DocumentInteraction.gs     # Google Docs integration
├── ChatInterface.gs           # Discussion interface
├── Analytics.gs              # Pattern tracking
├── CalibrationEngine.gs      # Learning from corrections
├── ExportFunctionality.gs    # Report generation
├── Sidebar.html              # Main interface
├── Analytics.html            # Analytics dashboard
├── appsscript.json          # Configuration
├── README.md                # Documentation
├── INSTALLATION.md          # This file
├── LICENSE                  # MIT License
├── package.json            # Project metadata
└── .gitignore             # Git ignore rules
```

## Required Permissions

The add-in requires these Google OAuth scopes:
- `https://www.googleapis.com/auth/documents` - Read and modify Google Docs
- `https://www.googleapis.com/auth/script.storage` - Store coding data and preferences

## Troubleshooting

### Menu Not Appearing
- Refresh the Google Doc
- Check all files are saved in Apps Script
- Verify `onOpen` function exists in `Code.gs`

### Permission Errors
- Run any function in Apps Script editor first
- Click "Review Permissions" and grant access
- Check OAuth scopes in `appsscript.json`

### Script Errors
- Check "Executions" tab in Apps Script for errors
- Ensure all functions are properly defined
- Verify HTML syntax in `.html` files

### Storage Issues
- Uses PropertiesService (built-in Google storage)
- No external database setup required
- Data stored per user automatically

## First Use

1. **Open Google Doc** with the add-in installed
2. **Select text** that demonstrates values/behaviors
3. **Click "Values Coder" → "Open Coding Panel"**
4. **Click "Analyze Selection"** to start AI analysis
5. **Use chat interface** for collaborative value identification
6. **Apply coding** to add comments and highlighting

## Support

- **Issues**: Report bugs and feature requests on GitHub
- **Documentation**: See README.md for detailed usage
- **Updates**: Pull latest changes from repository

## Development

To contribute or modify:

1. **Fork the repository**
2. **Make changes locally**
3. **Test in Google Apps Script**
4. **Submit pull request**

See `package.json` scripts for development workflow.