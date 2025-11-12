# Bedtime Beacon 📚✨

**Magical bedtime stories that grow with your child.**

Bedtime Beacon is an AI-powered bedtime story generator that creates personalized, magical stories tailored to your child's age, interests, and the life lessons they're learning. Features a beautiful wizard-style interface and uses free AI models via OpenRouter.

## Features

### Core Features
- 📚 **Wizard Interface**: One-question-at-a-time interface with smooth animations
- ✨ **Magical Hero Animation**: Open book with pulsing light beam on the homepage
- 🎨 **Beautiful Design**: Soft, cozy bedtime palette (lavender, navy, cream) with floating stars
- 🎯 **Life Lessons**: Optional themes to teach values like sharing, honesty, bravery, and more
- 🎭 **Multiple Tones**: Choose from Silly, Cozy, or Adventurous story styles
- 🤖 **Free AI Models**: Uses DeepSeek free model via OpenRouter (with OpenAI fallback)
- 📱 **Mobile-Friendly**: Fully responsive and accessible

### Freemium Model
- 🆓 **Free Tier**: 3 stories per day, Short stories only
- ⭐ **Premium Tier**: Unlimited stories, all lengths, download & share features
- 🎭 **Guest Mode**: Try without signing up (free trial)
- 🔐 **User Authentication**: Login, signup, or continue as guest
- 📊 **Dashboard**: Track usage and upgrade to Premium

### Story Features
- 📖 **Story Length Options**: 
  - Free: Short (minimum 1,000 words, ~10 min reading)
  - Premium: Short, Medium (minimum 2,000 words, ~20 min), or Long (minimum 3,000 words, ~30 min)
- 💾 **Save & Share**: 
  - Premium: Download and copy stories
  - Free: View stories only
- ✨ **Enhanced Animations**: Premium users get extra floating particles and glow effects

## Quick Start

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Set Up API Keys

The app uses different providers based on user tier:

#### For Premium Users (Recommended Setup):

1. Get a **free Gemini API key** from [Google AI Studio](https://aistudio.google.com/)
2. Create a `.env.local` file in the root directory
3. Add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

**Note**: Premium users use Gemini (free tier) for high-quality interactive stories. See [SETUP_GEMINI.md](./SETUP_GEMINI.md) for detailed instructions.

#### For Free Users:

1. Get an API key from [OpenRouter](https://openrouter.ai/keys) (free account)
2. Add to your `.env.local` file:

```env
PROVIDER_API_URL=https://openrouter.ai/api/v1/chat/completions
PROVIDER_API_KEY=your_openrouter_api_key_here
PROVIDER_MODEL=deepseek/deepseek-chat-v3.1:free
```

**Important**: Before using free models, configure privacy settings at [OpenRouter Settings](https://openrouter.ai/settings/privacy) and enable "Free model publication".

#### Optional Fallback (Both Tiers):

```env
OPENAI_API_KEY=your_openai_api_key_here
```

**Provider Flow:**
- **Premium**: Gemini → OpenRouter (fallback)
- **Free**: OpenRouter → OpenAI (fallback, optional)

**Important**: Never commit your `.env.local` file to version control. It's already included in `.gitignore`.

### Step 3: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see Bedtime Beacon!

### Step 4: Test Without API Keys (Optional)

To test the UI without setting up API keys, add to `.env.local`:
```env
ENABLE_MOCK_STORY=true
```

This enables mock story generation for testing the freemium flow!

## Project Structure

```
bedtime-beacon/
├── app/
│   ├── api/
│   │   └── generate-story/
│   │       └── route.ts          # API endpoint with DeepSeek/OpenAI support
│   ├── components/
│   │   ├── BookHeroAnimation.tsx # Open book with pulsing light beam
│   │   ├── QuestionStep.tsx      # Individual wizard step component
│   │   ├── StoryWizard.tsx       # Wizard interface component
│   │   ├── ThoughtBubble.tsx     # Floating card component
│   │   ├── SoundToggle.tsx       # Ambient sound toggle
│   │   └── ...
│   ├── create/
│   │   └── page.tsx              # Wizard-style story creation page
│   ├── story/
│   │   └── [id]/
│   │       └── page.tsx          # Story display with storybook card
│   ├── globals.css               # Global styles and theme
│   ├── layout.tsx                # Root layout with fonts
│   └── page.tsx                  # Welcome page with hero animation
├── .env.local                    # Environment variables (create this)
├── package.json
└── README.md
```

## How It Works

1. **Welcome Page** (`app/page.tsx`): Features magical open book animation with pulsing light beam, Login/Sign Up buttons
2. **Login/Signup** (`app/login/page.tsx`): Users can create account, login, use OAuth, or continue as guest
3. **Dashboard** (`app/dashboard/page.tsx`): Shows account status, remaining free stories, and upgrade options
4. **Wizard Interface** (`app/create/page.tsx`): Step-by-step question flow (6 questions):
   - Child's name
   - Age
   - Favorite things/hobbies
   - Current challenge/theme (optional)
   - Story tone (Silly, Cozy, Adventurous)
   - Story length (Short: 1,000+ words for free, Medium: 2,000+ words, Long: 3,000+ words for Premium)
5. **API Route** (`app/api/generate-story/route.ts`): 
   - Supports mock mode for testing (set `ENABLE_MOCK_STORY=true`)
   - Uses optimized DeepSeek prompt template
   - Tries OpenRouter/DeepSeek first (free model)
   - Falls back to OpenAI if DeepSeek fails
   - Generates structured JSON with title, story, moral, reading_level, and estimated_duration
6. **Story Display** (`app/story/[id]/page.tsx`): Shows story in a storybook-style card with premium features gated

## Customization Guide

### Changing Story Prompts

To customize how stories are generated, edit the `buildStoryPrompt` function in `app/api/generate-story/route.ts`:

```typescript
function buildStoryPrompt(data: StoryRequest): string {
  // Modify this function to change the prompt sent to OpenAI
  // You can adjust the tone, length, style, etc.
}
```

### Adjusting Story Length

In `app/api/generate-story/route.ts`, modify the `max_tokens` parameter:

```typescript
max_tokens: 1000, // Increase for longer stories (max ~4000 for gpt-4o-mini)
```

And update the prompt in `buildStoryPrompt`:

```typescript
prompt += ` The story should be 600-800 words long...`; // Change the word count
```

### Switching Between OpenRouter and OpenAI

**To use OpenRouter (Free):**
1. Set `PROVIDER_API_URL` in your `.env.local` file
2. Set `PROVIDER_API_KEY` with your OpenRouter API key
3. Optionally set `PROVIDER_MODEL` (defaults to `meta-llama/llama-3.1-8b-instruct:free`)

**To use OpenAI only:**
1. Leave `PROVIDER_API_URL` blank in your `.env.local` file
2. Ensure `OPENAI_API_KEY` is set

The app automatically tries OpenRouter first if configured, then falls back to OpenAI.

### Changing the AI Model

**For OpenRouter/DeepSeek:** Edit `PROVIDER_MODEL` in `.env.local`:
```env
PROVIDER_MODEL=deepseek/deepseek-chat-v3.1:free
```

**Note**: Make sure to enable "Free model publication" in your OpenRouter privacy settings.

**For OpenAI:** Edit the model in `app/api/generate-story/route.ts`:
```typescript
model: 'gpt-4o-mini', // Options: 'gpt-4o-mini', 'gpt-4', 'gpt-3.5-turbo'
```

**Note**: `gpt-4o-mini` is cost-effective. `gpt-4` produces higher quality but is more expensive.

### Customizing Colors

Edit the color palette in `app/globals.css`:

```css
:root {
  --background: #faf8f3; /* Cream background */
  --foreground: #2d3748; /* Navy text */
  /* Add or modify colors here */
}
```

Then update the Tailwind classes in your components (e.g., `bg-purple-50`, `text-gray-800`).

### Adding New Story Tones

1. Update the `StoryFormData` type in `app/create/page.tsx`:

```typescript
tone: 'Silly' | 'Cozy' | 'Adventurous' | 'Mysterious'; // Add new tone
```

2. Add the radio button option in the form:

```typescript
{(['Silly', 'Cozy', 'Adventurous', 'Mysterious'] as const).map((tone) => (
  // ... radio button code
))}
```

3. Update the API route type in `app/api/generate-story/route.ts` to match.

## Future Features (Placeholders)

The app includes placeholder sections for these future features:

- 🎨 **AI-Generated Illustrations**: Add images to accompany stories
- 🎙️ **Voice Narration**: Read stories aloud with AI-generated voices
- 📚 **Story Library**: Save and organize multiple stories
- 👨‍👩‍👧 **Multiple Children**: Create profiles for multiple children

Look for comments marked with `PLACEHOLDER` in the code to find where to add these features.

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Google Gemini API key (for Premium users) | Yes (for Premium features) |
| `PROVIDER_API_URL` | OpenRouter API URL (for Free users) | Yes (for Free users) |
| `PROVIDER_API_KEY` | Your OpenRouter API key | Yes (for Free users) |
| `PROVIDER_MODEL` | OpenRouter model to use | No (defaults to DeepSeek free model) |
| `OPENAI_API_KEY` | OpenAI API key (optional fallback) | No (optional fallback) |
| `ENABLE_MOCK_STORY` | Enable mock story generation for testing | No (set to `true` for testing without APIs) |

**Configuration Options:**
- **Mock Mode (Testing)**: Set `ENABLE_MOCK_STORY=true` - No API keys needed!
- **Premium Users**: Set `GEMINI_API_KEY` (get free key at [Google AI Studio](https://aistudio.google.com/))
- **Free Users**: Set `PROVIDER_API_URL`, `PROVIDER_API_KEY`, and `PROVIDER_MODEL`
- **Fallback**: Optionally set `OPENAI_API_KEY` for fallback support

**Provider Selection:**
- **Premium users** → Gemini (free tier) → OpenRouter (fallback)
- **Free users** → OpenRouter → OpenAI (fallback, optional)

See [SETUP_GEMINI.md](./SETUP_GEMINI.md) for detailed Gemini setup instructions.

## Troubleshooting

### "API key is not configured"

- Make sure you created a `.env.local` file in the root directory
- For OpenRouter: Verify `PROVIDER_API_URL` and `PROVIDER_API_KEY` are set
- For OpenAI: Verify `OPENAI_API_KEY` is set
- Restart the development server after adding the file

### Stories not generating

**If using OpenRouter:**
- Check that your OpenRouter API key is valid
- Verify the model name in `PROVIDER_MODEL` is correct
- Check server logs to see if it's falling back to OpenAI

**If using OpenAI:**
- Check that your OpenAI API key is valid and has credits
- Verify the API key has permission to use the GPT models

**General debugging:**
- Check the browser console and server logs for error messages
- Look for console logs showing which provider is being used (e.g., `[OpenRouter] Using model: ...`)
- The app will automatically fallback from OpenRouter to OpenAI if OpenRouter fails

### Styles not loading

- Make sure Tailwind CSS is properly installed: `npm install`
- Restart the development server
- Check that `app/globals.css` is imported in `app/layout.tsx`

## Building for Production

```bash
npm run build
npm start
```

## Technologies Used

- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **OpenRouter API** - Free AI story generation (with OpenAI fallback)
- **OpenAI GPT API** - AI story generation (fallback option)
- **React 19** - UI library

## License

This project is open source and available for personal and educational use.

## Support

For questions or issues, please check the code comments throughout the project. Each major section includes explanations for beginners.

---

**Made with ❤️ for bedtime stories and sweet dreams**
