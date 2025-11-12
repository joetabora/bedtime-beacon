# Quick Setup Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Add Your OpenAI API Key

Create a file named `.env.local` in the root directory with:

```env
OPENAI_API_KEY=your_api_key_here
```

**Get your API key**: https://platform.openai.com/api-keys

### 3. Run the App
```bash
npm run dev
```

Visit: http://localhost:3000

## 📝 What Each File Does

- `app/page.tsx` - Welcome/home page
- `app/create/page.tsx` - Form to input child information
- `app/api/generate-story/route.ts` - Backend API that calls OpenAI
- `app/story/[id]/page.tsx` - Displays the generated story
- `app/globals.css` - Colors and styling
- `app/layout.tsx` - App-wide layout and fonts

## 🎨 Customize Story Prompts

Edit: `app/api/generate-story/route.ts`

Find the `buildStoryPrompt` function and modify it to change how stories are generated.

## 📚 Full Documentation

See [README.md](./README.md) for complete documentation.

