# Interactive Stories Feature

## Overview

Interactive stories are a premium feature that allows premium users to make choices at decision points throughout their bedtime stories. Free users receive linear stories with no choice options.

## Features

### Premium Users
- ✅ **2-3 Decision Points** per story
- ✅ **Animated Choice Bubbles** with magical effects
- ✅ **Story Branching** based on choices
- ✅ **Go Back Feature** to change choices
- ✅ **Visual Feedback** with sparkles and glowing effects

### Free Users
- ✅ **Linear Stories** (no choices)
- ✅ **Same story quality** as premium users
- ✅ **Clear upgrade prompts** to unlock interactive features

## Components

### 1. ChoiceBubble Component
- **Location**: `app/components/ChoiceBubble.tsx`
- **Features**:
  - Animated button with hover effects
  - Sparkle effects when selected
  - Glowing beam animation
  - Selection indicator (checkmark)
  - Smooth transitions

### 2. InteractiveChoices Component
- **Location**: `app/components/InteractiveChoices.tsx`
- **Features**:
  - Displays decision point header
  - Renders choice bubbles
  - "Go back" button for changing choices
  - Thought bubble styling
  - Animated entrance

### 3. StoryContext
- **Location**: `app/contexts/StoryContext.tsx`
- **Features**:
  - Manages story segments
  - Tracks selected choices
  - Handles navigation between segments
  - Provides go back functionality
  - Resets story state

## Story Structure

### Interactive Story Format
```typescript
{
  story: "Linear fallback story",
  segments: [
    {
      text: "Story text before decision...",
      decisionPoint: {
        choices: ["Choice 1", "Choice 2", "Choice 3"],
        paths: ["Path 1 text", "Path 2 text", "Path 3 text"]
      }
    },
    {
      text: "Story continues after choice..."
    }
  ]
}
```

### Linear Story Format
```typescript
{
  story: "Complete linear story text..."
}
```

## API Integration

### Mock Mode (Testing)
- Set `ENABLE_MOCK_STORY=true` in `.env.local`
- Premium users get interactive stories with 2 decision points
- Free users get linear stories

### Real API Integration
To integrate with OpenAI/DeepSeek:
1. Update prompt template to include decision points for premium users
2. Parse AI response to extract segments and choices
3. Structure response with `segments` array for premium, `story` string for free

Example prompt for premium:
```
Generate a bedtime story for [child], age [X], including 2-3 decision points.
Each decision point should have:
- Text before the choice
- 2-3 whimsical choices
- Continuation text for each choice path
```

## User Flow

### Premium User Flow
1. User creates story (wizard)
2. API generates interactive story with segments
3. Story displays with first segment
4. User sees decision point with choice bubbles
5. User selects a choice
6. Story continues with chosen path
7. Next segment appears
8. Repeat until story ends
9. User can go back to change choices

### Free User Flow
1. User creates story (wizard)
2. API generates linear story
3. Story displays in full (no choices)
4. User reads complete story

## Testing

### Test Premium Interactive Story
1. Upgrade to Premium (dashboard)
2. Generate a story
3. Verify decision points appear
4. Select choices and verify story continues
5. Test "Go back" feature
6. Verify story branches correctly

### Test Free Linear Story
1. Login as free user/guest
2. Generate a story
3. Verify no choices appear
4. Verify complete story displays

### Test with Mock Mode
```bash
# Add to .env.local
ENABLE_MOCK_STORY=true
```

## Visual Design

### Colors
- Choice bubbles: White background with purple border
- Selected: Purple gradient with white text
- Sparkles: Yellow (#fbbf24)
- Glow effects: Purple (#9333ea)

### Animations
- Choice bubbles: Fade-in, bounce, scale on hover
- Selected choice: Sparkle particles, glowing beam
- Story text: Smooth scroll-up fade-in
- Decision header: Rotating sparkles

## Code Examples

### Using StoryContext
```typescript
import { useStory } from '../contexts/StoryContext';

const { 
  storySegments, 
  currentSegmentIndex, 
  selectedChoices,
  selectChoice, 
  goBack, 
  canGoBack 
} = useStory();
```

### Displaying Choices
```typescript
{isInteractive && currentDecisionPoint && !hasMadeChoice && (
  <InteractiveChoices
    choices={currentDecisionPoint.choices}
    selectedChoice={selectedChoices[currentSegmentIndex]}
    onChoiceSelect={selectChoice}
    canGoBack={canGoBack()}
    onGoBack={goBack}
    decisionNumber={currentSegmentIndex + 1}
  />
)}
```

## Future Enhancements

Potential improvements:
- [ ] Save story paths for re-reading
- [ ] Multiple story endings based on choices
- [ ] Choice statistics (most popular choices)
- [ ] Branching illustrations
- [ ] Voice narration with choice pauses
- [ ] Story replay with different choices

