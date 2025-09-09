# Google Docs Values & Behaviors Coding Add-in

> 🤝 **AI-Human Partnership for Qualitative Values Coding**

A revolutionary Google Docs add-in that transforms values and behaviors coding through true AI-human collaboration. Built for open coding methodology with Behavioral Event Interview (BEI) transcripts using the established -3 to +3 behavioral enactment scale.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?logo=google&logoColor=white)](https://script.google.com)
[![Qualitative Analysis](https://img.shields.io/badge/Qualitative-Analysis-green)](https://github.com/yourusername/google-docs-values-coder-addon)

## 🎯 What Makes This Different

Unlike traditional coding tools that force text into predetermined categories, this add-in **discovers values inductively** through AI-human partnership:

- **🔍 Open Coding**: Values emerge from the text, not from fixed lists
- **🤖🧠 True Partnership**: AI identifies patterns, humans interpret meaning
- **📈 Learning System**: Gets smarter with each coding session
- **💬 Collaborative Discussion**: Chat interface for exploring coding decisions
- **🔄 Value Evolution**: Definitions refine and cluster over time

## 🚀 Quick Start

1. **Install**: See [INSTALLATION.md](INSTALLATION.md) for detailed setup
2. **Select text** in any Google Doc showing values/behaviors
3. **Open "Values Coder" menu** → "Open Coding Panel"
4. **Start conversation** with AI about what values you see
5. **Collaboratively define** and rate the values

## ✨ Key Features

### 🎯 Open Coding Methodology
- **Inductive Discovery**: Values emerge from behavior, not predetermined lists
- **Seed Patterns**: AI identifies value domains (moral, interpersonal, professional, character, decision)
- **Emergent Concepts**: Extracts potential values from linguistic patterns
- **Human Interpretation**: You define what the values mean and how they're enacted

### 🤝 AI-Human Collaboration
- **Pattern Recognition**: AI scans for value-laden language and behavioral indicators  
- **Discussion Interface**: Chat with AI about coding decisions
- **Confidence Scoring**: Higher uncertainty = more discussion needed
- **Learning Integration**: AI improves from your corrections and insights

### 📊 Value Evolution Tracking
- **Emergence Tracking**: See how values develop through coding sessions
- **Definition Refinement**: Values definitions improve over time
- **Semantic Clustering**: Related values automatically grouped
- **Consolidation Suggestions**: Prevent value proliferation

### 🎯 Behavioral Scale Integration
Complete -3 to +3 behavioral enactment scale:
- **+3**: Extraordinary Enacting (despite significant personal cost)
- **+2**: Active Enacting (deliberate and consistent)  
- **+1**: Compromising Values (partial, diluted under pressure)
- **0**: Indifference (apathetic stance)
- **-1**: Capitulating (surrendering through inaction)
- **-2**: Active Violation (knowingly violating)
- **-3**: Extraordinary Violation (systematic undermining)

### 📈 Analytics & Insights
- **Value Frequencies**: High/moderate/single occurrence analysis
- **Behavioral Spectrums**: Distribution across rating scale
- **Value Tensions**: Values with both positive and negative ratings
- **Role Analysis**: Different perspectives (interviewee, supervisor, peer)
- **Pattern Recognition**: Coding velocity and trends

### 📤 Export Capabilities
Multiple formats for research and analysis:
- **HTML Reports**: Comprehensive formatted summaries
- **Markdown**: Clean, portable documentation
- **JSON**: Structured data for further analysis  
- **CSV**: Tabular format for statistical analysis

## 🏗️ Architecture

### Core Components
```
├── ValuesDetection.gs         # Open coding value discovery
├── BehavioralScale.gs         # -3 to +3 rating system
├── ValueEmergenceTracker.gs   # Value clustering & evolution
├── HumanAIPartnership.gs      # AI-human collaboration workflows
├── ChatInterface.gs           # Discussion interface
├── Analytics.gs              # Pattern tracking & insights
├── CalibrationEngine.gs      # Learning from corrections
└── ExportFunctionality.gs    # Report generation
```

### Partnership Workflow
1. **AI Analysis**: Linguistic analysis + pattern detection
2. **Human Discussion**: Chat about interpretations
3. **Collaborative Definition**: Together define emerging values
4. **Behavioral Rating**: Apply -3 to +3 scale
5. **Validation**: Cross-check and refine
6. **Learning**: AI learns from the collaboration

## 📚 Open Coding Process

### Traditional vs. Partnership Approach

**Traditional Tools:**
- ❌ Force text into predetermined categories
- ❌ Human codes alone with static lists
- ❌ No learning or adaptation
- ❌ Limited discussion capabilities

**This Add-in:**
- ✅ Values emerge inductively from text
- ✅ AI-human collaborative interpretation
- ✅ Definitions evolve through use
- ✅ Rich discussion interface
- ✅ Learning system improves over time

### Example Workflow

1. **Select text**: *"I told my supervisor I wouldn't falsify the safety report, even though she said everyone did it and it would hurt my performance review."*

2. **AI Analysis**: 
   - Detects moral/ethical domain
   - Identifies "Integrity/Honesty" concept  
   - Notes personal cost indicators
   - Confidence: 85% (high = needs discussion)

3. **Human Discussion**:
   - **AI**: "I see potential integrity value - what do you think?"
   - **Human**: "Yes, but it's more about moral courage in face of pressure"
   - **AI**: "How would you define 'moral courage' based on this?"
   - **Human**: "Standing up for principles despite personal consequences"

4. **Collaborative Result**:
   - **Value**: Moral Courage  
   - **Definition**: Standing up for ethical principles despite personal consequences
   - **Rating**: +2 (Active Enacting - deliberate choice with personal cost)
   - **Evidence**: Refused falsification despite performance review threat

## 🔧 Installation

See [INSTALLATION.md](INSTALLATION.md) for complete setup instructions.

**Quick Version:**
1. Go to [script.google.com](https://script.google.com)
2. Create new project: "Values & Behaviors Coding Add-in"  
3. Copy all code files from this repository
4. Save and test - "Values Coder" menu appears in Google Docs

## 📖 Usage Examples

### Research Applications
- **Behavioral Event Interviews**: Code leadership values and behaviors
- **Critical Incident Analysis**: Identify values under pressure
- **Organizational Culture Studies**: Map enacted vs. espoused values
- **Ethics Research**: Analyze moral decision-making patterns
- **Leadership Development**: Understand competency demonstrations

### Sample Coding Session
```
Selected Text: "When the client demanded we cut corners on testing, 
I spent my own time ensuring everything was thoroughly checked because 
people's safety depended on our work being right."

AI Detection: 
→ Professional responsibility (confidence: 78%)
→ Safety/Care for others (confidence: 82%)
→ Personal sacrifice (confidence: 71%)

Human Discussion:
"I see professional responsibility, but what's the deeper value here?"
"This is about putting others' wellbeing above convenience - Service to Others"

Final Coding:
Value: Service to Others
Definition: Prioritizing others' wellbeing above personal convenience
Rating: +2 (Active Enacting - deliberate choice with personal cost)
```

## 🤝 Contributing

1. **Fork** this repository
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Test** your changes in Google Apps Script
4. **Commit**: `git commit -m 'Add amazing feature'`
5. **Push**: `git push origin feature/amazing-feature`
6. **Pull Request**: Submit for review

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎓 Research Foundation

Built on established qualitative research methodologies:
- **Open Coding** (Strauss & Corbin)
- **Behavioral Event Interview** (McClelland)
- **Values Theory** (Schwartz, Rokeach)
- **Human-AI Collaboration** (Contemporary HCI research)

## 📞 Support

- **🐛 Bug Reports**: [GitHub Issues](https://github.com/yourusername/google-docs-values-coder-addon/issues)
- **💡 Feature Requests**: [GitHub Discussions](https://github.com/yourusername/google-docs-values-coder-addon/discussions)
- **📚 Documentation**: [Wiki](https://github.com/yourusername/google-docs-values-coder-addon/wiki)

## 🏆 Citation

If you use this tool in research, please cite:

```
@software{values_coder_addon,
  title = {Google Docs Values \& Behaviors Coding Add-in: AI-Human Partnership for Qualitative Analysis},
  author = {[Your Name]},
  year = {2024},
  url = {https://github.com/yourusername/google-docs-values-coder-addon},
  note = {Version 1.0.0}
}
```

---

**Transform your qualitative coding with AI-human partnership!** 🚀

*Built with ❤️ for researchers, coaches, and organizational development professionals*