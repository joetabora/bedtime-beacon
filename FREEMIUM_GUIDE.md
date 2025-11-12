# Bedtime Beacon Freemium Guide

## Overview

Bedtime Beacon is a freemium app that allows users to try the service for free with limited features, and upgrade to Premium for unlimited access.

## Free vs Premium Features

### Free Users
- ✅ 3 stories per day
- ✅ Short stories only (~200-300 words)
- ✅ Basic story display
- ✅ Guest mode available

### Premium Users
- ✅ Unlimited stories
- ✅ All story lengths (Short, Medium, Long)
- ✅ Download stories as text files
- ✅ Copy stories to clipboard
- ✅ Enhanced animations (floating particles, glowing effects)
- ✅ Future features: Voice narration, AI illustrations, Story library

## Testing the Freemium Flow

### Option 1: Mock Mode (No API Keys Required)

Add to your `.env.local`:
```env
ENABLE_MOCK_STORY=true
```

This will return sample stories without calling any AI APIs. Perfect for testing the UI!

### Option 2: Test with Real AI (OpenRouter/OpenAI)

1. Set up OpenRouter (see main README)
2. Or use OpenAI API key
3. Test the full flow with real story generation

## User Flow

1. **Homepage** → Click "Start Story" or "Login / Sign Up"
2. **Login Page** → Sign up, login, or continue as guest
3. **Dashboard** → See remaining stories and upgrade options
4. **Create Story** → Wizard interface (length options gated for free users)
5. **Story Display** → View story (download/copy gated for free users)

## Testing Free User Limits

1. Login as guest or create a free account
2. Generate 3 stories
3. On the 4th attempt, you'll see: "Daily limit reached"
4. Upgrade to Premium to continue

## Testing Premium Features

1. Go to Dashboard
2. Click "Upgrade to Premium" (demo mode - instant upgrade)
3. Now you can:
   - Select Medium/Long story lengths
   - Download stories
   - Copy stories
   - See enhanced animations

## Mock User Accounts

For testing, you can create accounts with these emails:
- `free@test.com` - Free account
- `premium@test.com` - Premium account (set isPremium: true in localStorage)

## Code Examples

### Checking Premium Status
```typescript
const { user } = useUser();
const isPremium = user?.isPremium || false;
```

### Checking Story Limit
```typescript
const { canGenerateStory } = useUser();
if (!canGenerateStory()) {
  // Show upgrade prompt
}
```

### Upgrading User
```typescript
const { upgradeToPremium } = useUser();
upgradeToPremium(); // Instantly upgrades (demo mode)
```

## State Management

User state is managed in `app/contexts/UserContext.tsx`:
- Uses React Context for global state
- Persists to localStorage
- Tracks daily story limits
- Handles premium status

## Customization

### Changing Free Story Limit

Edit `app/contexts/UserContext.tsx`:
```typescript
// Change from 3 to 5 stories per day
return user.storiesGeneratedToday < 5;
```

### Adding Premium Features

1. Check premium status: `const isPremium = user?.isPremium || false;`
2. Gate the feature: `{isPremium && <PremiumFeature />}`
3. Show upgrade prompt: `{!isPremium && <UpgradePrompt />}`

