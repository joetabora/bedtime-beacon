# Setting Up OpenRouter (Free Alternative)

This guide will help you set up StoryNest to use OpenRouter's free models instead of (or as a fallback to) OpenAI.

## Why OpenRouter?

OpenRouter provides access to free AI models like Llama 3.1, which can generate stories without any cost. StoryNest is configured to try OpenRouter first, then automatically fallback to OpenAI if OpenRouter fails.

## Quick Setup

### Step 1: Get an OpenRouter API Key

1. Go to [OpenRouter.ai](https://openrouter.ai/)
2. Sign up for a free account
3. Navigate to [API Keys](https://openrouter.ai/keys)
4. Create a new API key
5. Copy your API key

### Step 2: Update Your `.env.local` File

Add these lines to your `.env.local` file:

```env
# OpenRouter Configuration (Free)
PROVIDER_API_URL=https://openrouter.ai/api/v1/chat/completions
PROVIDER_API_KEY=your_openrouter_api_key_here
PROVIDER_MODEL=meta-llama/llama-3.1-8b-instruct:free

# OpenAI (Fallback - still required)
OPENAI_API_KEY=your_openai_api_key_here
```

### Step 3: Restart Your Development Server

```bash
# Stop the current server (Ctrl+C)
# Then restart it
npm run dev
```

## How It Works

1. **When you generate a story:**
   - StoryNest checks if `PROVIDER_API_URL` is set
   - If yes, it tries OpenRouter first
   - If OpenRouter fails, it automatically falls back to OpenAI
   - Console logs will show which provider was used

2. **Viewing logs:**
   - Check your terminal/server logs for messages like:
     - `[OpenRouter] Using model: meta-llama/llama-3.1-8b-instruct:free`
     - `[Story Generation] Successfully generated story using OpenRouter`

## Testing

1. Fill out the story form on the create page
2. Click "Generate Story"
3. Check the server logs to see which provider was used
4. Verify the story is 400-600 words and age-appropriate

## Troubleshooting

### OpenRouter not working?

- **Check your API key**: Make sure `PROVIDER_API_KEY` is correct
- **Check the model**: Verify `PROVIDER_MODEL` is a valid OpenRouter model
- **Check logs**: Look for error messages in the server console
- **Fallback**: The app will automatically use OpenAI if OpenRouter fails

### Want to use OpenAI only?

Simply remove or comment out the `PROVIDER_API_URL` line in your `.env.local`:

```env
# PROVIDER_API_URL=https://openrouter.ai/api/v1/chat/completions
# PROVIDER_API_KEY=your_openrouter_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

## Available Free Models

You can change `PROVIDER_MODEL` to try different free models:

- `meta-llama/llama-3.1-8b-instruct:free` (Default - Fast and free)
- `meta-llama/llama-3.2-3b-instruct:free` (Smaller, faster)
- `google/gemma-2-2b-it:free` (Google's model)

Check [OpenRouter Models](https://openrouter.ai/models) for more options.

## Next Steps

- Test story generation with OpenRouter
- Check the console logs to verify it's working
- Enjoy free story generation! 🎉

