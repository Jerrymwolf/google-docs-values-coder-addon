#!/bin/bash

# GitHub Setup Script for Google Docs Values Coder Add-in
echo "🚀 Setting up GitHub repository for Values Coder Add-in..."

# Check if GitHub CLI is installed
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI (gh) is not installed."
    echo "   Please install it first: https://cli.github.com/"
    echo "   Or create the repository manually on GitHub.com"
    exit 1
fi

# Check if user is logged in to GitHub CLI
if ! gh auth status &> /dev/null; then
    echo "🔑 Please login to GitHub CLI first:"
    gh auth login
fi

# Repository details
REPO_NAME="google-docs-values-coder-addon"
DESCRIPTION="AI-powered Google Docs add-in for collaborative values and behaviors coding using open coding methodology"

echo "📁 Creating GitHub repository: $REPO_NAME"

# Create the repository
gh repo create "$REPO_NAME" \
    --description "$DESCRIPTION" \
    --public \
    --clone=false \
    --add-readme=false

if [ $? -eq 0 ]; then
    echo "✅ Repository created successfully!"
    
    # Add the remote origin
    git remote add origin "https://github.com/$(gh api user --jq .login)/$REPO_NAME.git"
    
    echo "🔗 Remote origin added"
    
    # Push to GitHub
    echo "📤 Pushing code to GitHub..."
    git branch -M main
    git push -u origin main
    
    if [ $? -eq 0 ]; then
        echo "🎉 Success! Your repository is now on GitHub!"
        echo "🌐 Repository URL: https://github.com/$(gh api user --jq .login)/$REPO_NAME"
        echo ""
        echo "Next steps:"
        echo "1. Update the README.md with your GitHub username"
        echo "2. Configure repository settings on GitHub.com"
        echo "3. Add collaborators if needed"
        echo "4. Set up GitHub Pages for documentation (optional)"
    else
        echo "❌ Failed to push to GitHub"
    fi
else
    echo "❌ Failed to create repository. You may need to create it manually."
    echo "   Go to: https://github.com/new"
    echo "   Repository name: $REPO_NAME"
    echo "   Description: $DESCRIPTION"
    echo ""
    echo "   Then run these commands:"
    echo "   git remote add origin https://github.com/YOUR_USERNAME/$REPO_NAME.git"
    echo "   git branch -M main"
    echo "   git push -u origin main"
fi