# Setting Up Google Gemini API (Free Tier)

This guide will help you set up Bedtime Beacon to use Google's Gemini API for Premium users.

## Why Gemini?

- **Free Tier**: Google Gemini offers a generous free tier perfect for Premium story generation
- **High Quality**: Gemini 1.5 Flash provides excellent story generation quality
- **OpenAI-Compatible**: Uses OpenAI-compatible endpoint for easy integration
- **No Credit Card Required**: Free tier doesn't require payment information

## Quick Setup

### Step 1: Get a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Click "Get API Key" in the left sidebar
4. Create a new API key (or use an existing one)
5. Copy your API key

### Step 2: Update Your `.env.local` File

Add this line to your `.env.local` file:

```env
# Gemini API (for Premium users - Free tier)
GEMINI_API_KEY=your_gemini_api_key_here

# OpenRouter (for Free users - optional but recommended)
PROVIDER_API_URL=https://openrouter.ai/api/v1/chat/completions
PROVIDER_API_KEY=your_openrouter_api_key_here
PROVIDER_MODEL=deepseek/deepseek-chat-v3.1:free

# OpenAI (optional fallback - not required)
OPENAI_API_KEY=your_openai_api_key_here
```

### Step 3: Restart Your Development Server

```bash
# Stop the current server (Ctrl+C)
# Then restart it
npm run dev
```

## How It Works

1. **Premium Users**: 
   - Stories are generated using Google Gemini API (free tier)
   - Uses `gemini-1.5-flash` model
   - Falls back to OpenRouter if Gemini fails

2. **Free Users**: 
   - Stories are generated using OpenRouter with DeepSeek (free model)
   - Falls back to OpenAI if OpenRouter fails and OpenAI is configured

3. **Provider Selection**:
   - Premium users → Gemini → OpenRouter (fallback)
   - Free users → OpenRouter → OpenAI (fallback, optional)

## Testing

1. **Test Premium User**:
   - Upgrade to Premium in the dashboard
   - Generate a story
   - Check server logs for: `[Gemini] Using model: gemini-1.5-flash`
   - Verify interactive stories work correctly

2. **Test Free User**:
   - Use a free account
   - Generate a story
   - Check server logs for: `[OpenRouter] Using model: deepseek/deepseek-chat-v3.1:free`

## Troubleshooting

### Gemini API Key Not Working?

- **Check your API key**: Make sure `GEMINI_API_KEY` is correct in `.env.local`
- **Check API key permissions**: Ensure the API key has access to Gemini API
- **Check quota**: Free tier has rate limits - check [Google AI Studio](https://aistudio.google.com/) for usage

### Getting "GEMINI_API_KEY is not configured" Error?

1. Verify `.env.local` file exists in the project root
2. Check that `GEMINI_API_KEY=your_key_here` is in the file
3. Restart your development server after adding the key
4. Ensure there are no spaces around the `=` sign

### Gemini API Rate Limits?

- Free tier has rate limits (check [Google AI Studio](https://aistudio.google.com/))
- Premium users will automatically fallback to OpenRouter if Gemini rate limit is reached
- Consider upgrading to a paid Gemini plan for higher limits

## API Limits

- **Gemini Free Tier**: 
  - 15 requests per minute (RPM)
  - 1 million tokens per day
  - Perfect for testing and small-scale usage

- **OpenRouter Free Models**:
  - Varies by model
  - DeepSeek has generous free tier limits

## Next Steps

1. Get your Gemini API key from [Google AI Studio](https://aistudio.google.com/)
2. Add it to your `.env.local` file
3. Restart your server
4. Test with a Premium account
5. Enjoy high-quality story generation!

## Resources

- [Google AI Studio](https://aistudio.google.com/) - Get your API key
- [Gemini API Documentation](https://ai.google.dev/gemini-api/docs) - Full API docs
- [Gemini OpenAI-Compatible Endpoint](https://ai.google.dev/gemini-api/docs/openai) - Compatibility info

