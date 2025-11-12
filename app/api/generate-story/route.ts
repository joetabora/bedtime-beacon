import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

/**
 * API Route: Generate Story
 * 
 * This endpoint receives form data from the parent input form and generates
 * a personalized bedtime story using:
 * - Gemini (free) for Premium users
 * - OpenRouter/DeepSeek (free) for Free users
 * - OpenAI as fallback
 * 
 * CONFIGURATION:
 * - Premium users: Uses Gemini API (free tier)
 * - Free users: Uses OpenRouter with DeepSeek (free model)
 * - Fallback: OpenAI (if others fail)
 * 
 * Environment Variables Required:
 * - For Premium (Gemini): GEMINI_API_KEY
 * - For Free (OpenRouter): PROVIDER_API_URL, PROVIDER_API_KEY, PROVIDER_MODEL
 * - For Fallback (OpenAI): OPENAI_API_KEY (optional)
 */

// Type definition for the request body
interface StoryRequest {
  childName: string;
  age: string;
  favorites: string;
  theme: string;
  tone: 'Silly' | 'Cozy' | 'Adventurous';
  length: 'Short' | 'Medium' | 'Long';
  isPremium?: boolean; // Premium status for interactive stories
}

// Type definition for story segments (for interactive stories)
interface StorySegment {
  text: string;
  decisionPoint?: {
    choices: string[];
    paths: string[];
  };
}

// Type definition for the story response
interface StoryResponse {
  title: string;
  story: string; // Linear story (fallback for free users)
  segments?: StorySegment[]; // Interactive segments (premium only)
  moral: string;
  reading_level: string;
  estimated_duration_seconds: number;
}

// Extended metadata type for story storage
interface StoryMetadata extends StoryRequest {
  isInteractive?: boolean;
}

// In-memory storage for generated stories
// NOTE: In a production app, you'd want to use a database (like PostgreSQL, MongoDB, etc.)
// For this MVP, we're using a simple Map to store stories temporarily
const storiesMap = new Map<string, { story: string; metadata: StoryMetadata }>();

/**
 * Generate a unique ID for each story
 */
function generateStoryId(): string {
  return `story_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Expand story text to meet minimum word count
 */
function expandStoryToWordCount(text: string, minWords: number): string {
  const currentWords = text.split(/\s+/).length;
  
  if (currentWords >= minWords) {
    return text;
  }
  
  // Add descriptive expansions
  const expansions = [
    ` The journey continued with many more magical moments, each one more wonderful than the last. Every step brought new discoveries and beautiful surprises that filled the heart with joy and wonder.`,
    ` Along the way, there were gentle whispers of magic in the air, and the world seemed to sparkle with possibilities. Each moment was a treasure, a memory that would be cherished forever.`,
    ` The adventure unfolded like a beautiful dream, with every detail carefully crafted to bring smiles and laughter. The magic was everywhere, in every flower, every star, every kind word and gentle gesture.`,
    ` As the story continued, the characters met new friends and learned valuable lessons about kindness, courage, and the importance of following your heart. Each encounter was a gift, a chance to grow and learn.`,
    ` The world was full of wonder and beauty, and every day brought new adventures waiting to be discovered. The magic was real, and it lived in the hearts of those who believed.`,
  ];
  
  let expandedText = text;
  let wordCount = currentWords;
  let expansionIndex = 0;
  
  while (wordCount < minWords && expansionIndex < expansions.length * 10) {
    const expansion = expansions[expansionIndex % expansions.length];
    expandedText += expansion;
    wordCount = expandedText.split(/\s+/).length;
    expansionIndex++;
    
    // Safety check to prevent infinite loops
    if (expansionIndex > 100) break;
  }
  
  return expandedText;
}

/**
 * Build the optimized prompt for DeepSeek story generation
 * 
 * This function creates a detailed prompt following the optimized template:
 * - Includes child's name, age, and favorite things
 * - Includes a moral or lesson promoting positive behavior
 * - Respects requested story tone and length
 * - Keeps vocabulary age-appropriate
 * - Avoids scary/inappropriate content
 * - Requests JSON format with specific fields
 * - For premium users: Includes interactive decision points
 */
function buildStoryPrompt(data: StoryRequest): string {
  const { childName, age, favorites, theme, tone, length, isPremium } = data;
  
  // Map story length to minimum word counts
  const lengthMap = {
    Short: { min: 1000, range: '1000-1500' },
    Medium: { min: 2000, range: '2000-3000' },
    Long: { min: 3000, range: '3000-4000' },
  };
  const lengthInfo = lengthMap[length];
  
  // Build the optimized prompt template
  let prompt = `You are a gentle, imaginative bedtime story creator for children.
Generate a bedtime story for ${childName}, age ${age}, based on the following details:

${favorites.trim() ? `Hobbies/Favorite things: ${favorites}` : 'No specific hobbies mentioned'}
${theme.trim() ? `Current challenge/theme: ${theme}` : 'No specific theme mentioned'}
Story tone: ${tone}

Story length requirements:
- ${length} story: **minimum ${lengthInfo.min} words** (target: ${lengthInfo.range} words)
- Ensure the story meets or exceeds the requested minimum word count

Story requirements:
- Use whimsical, imaginative language appropriate for a ${age}-year-old child
- Include child's name, age, and favorite things naturally throughout the story
- Include a moral or lesson promoting ${theme.trim() ? theme : 'positive behavior/emotional growth'}
- Keep vocabulary appropriate for a ${age}-year-old child
- Avoid scary or inappropriate content
- Begin with a whimsical opening line and close with a heartwarming ending
- Create engaging, detailed scenes with descriptive language to meet word count requirements`;

  // Add interactive decision points for premium users
  if (isPremium) {
    prompt += `

Interactive Story Requirements (Premium):
- Include 2-3 interactive decision points throughout the story
- Format each decision point exactly like this:

Decision 1:
1) [Option A text - first choice option]
2) [Option B text - second choice option]
3) [Option C text - third choice option (if applicable)]

Decision 2:
1) [Option A text]
2) [Option B text]

Requirements for decision points:
- Each decision point should have:
  * Story text leading up to the choice (detailed, engaging)
  * 2-3 clearly labeled, whimsical choice options
  * Format each choice as "1) [option text]", "2) [option text]", "3) [option text]"
  * Continuation text for each choice path (detailed enough to maintain word count)
  * Clearly label each decision as "Decision 1:", "Decision 2:", etc. in your planning
  * Number each option as "1)", "2)", "3)" etc. in the choices array
- Structure the story in segments with decision points between them
- Ensure each branch maintains the story's coherence and theme
- The total story across all paths should meet the minimum word count
- Make choices age-appropriate, whimsical, and engaging for a ${age}-year-old
- Each choice path should be substantial enough to contribute meaningfully to the word count`;
  }

  prompt += `

Output format:
${isPremium ? `
For premium interactive stories, output JSON with this structure:
{
  "title": "...",
  "story": "Linear fallback story (can be shorter summary)",
  "segments": [
    {
      "text": "Story text before first decision point...",
      "decisionPoint": {
        "choices": ["1) Option A text", "2) Option B text", "3) Option C text"],
        "paths": ["Continuation text for choice 1 (detailed, meets word count)...", "Continuation text for choice 2 (detailed, meets word count)...", "Continuation text for choice 3 (detailed, meets word count)..."]
      }
    },
    {
      "text": "Story continues after first choice..."
    },
    {
      "text": "Story text before second decision point...",
      "decisionPoint": {
        "choices": ["1) Option A text", "2) Option B text"],
        "paths": ["Continuation text for choice 1 (detailed, meets word count)...", "Continuation text for choice 2 (detailed, meets word count)..."]
      }
    },
    {
      "text": "Final story segment and conclusion (detailed, meets word count)..."
    }
  ],
  "moral": "...",
  "reading_level": "Ages ${age}",
  "estimated_duration_seconds": ...
}

Important: Each choice option should be formatted as "1) [text]", "2) [text]", "3) [text]" to match the decision point format.` : `
For linear stories, output JSON:
{
  "title": "...",
  "story": "Complete story text (minimum ${lengthInfo.min} words)...",
  "moral": "...",
  "reading_level": "Ages ${age}",
  "estimated_duration_seconds": ...
}`}

Return ONLY valid JSON, no additional text before or after.
Ensure the story meets or exceeds the minimum word count of ${lengthInfo.min} words.`;
  
  return prompt;
}

/**
 * Generate story using OpenRouter API
 * 
 * This function calls OpenRouter's API with a free model (like DeepSeek).
 * It returns the parsed story response or throws an error.
 */
async function generateWithOpenRouter(prompt: string, storyLength: 'Short' | 'Medium' | 'Long' = 'Medium'): Promise<StoryResponse> {
  const apiUrl = process.env.PROVIDER_API_URL || 'https://openrouter.ai/api/v1/chat/completions';
  const apiKey = process.env.PROVIDER_API_KEY;
  const model = process.env.PROVIDER_MODEL || 'deepseek/deepseek-chat-v3.1:free';

  if (!apiKey) {
    throw new Error('PROVIDER_API_KEY is not configured');
  }

  console.log(`[OpenRouter] Using model: ${model}`);

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3002',
      'X-Title': 'Bedtime Beacon',
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: 'system',
          content: 'You are a gentle, imaginative bedtime story creator for children. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[OpenRouter] API Error (${response.status}):`, errorText);
    throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  
  // Extract the story content from OpenRouter's response format
  const content = data.choices?.[0]?.message?.content;
  
  if (!content) {
    throw new Error('No content received from OpenRouter API');
  }

  console.log(`[OpenRouter] Response received, parsing JSON...`);

  try {
    // Try to parse JSON from the response
    let parsedContent: StoryResponse;
    
    // Check if content is already JSON
    if (content.trim().startsWith('{')) {
      parsedContent = JSON.parse(content);
    } else {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        parsedContent = JSON.parse(jsonMatch[1]);
      } else {
        // Try to find JSON object in the text
        const jsonObjectMatch = content.match(/\{[\s\S]*\}/);
        if (jsonObjectMatch) {
          parsedContent = JSON.parse(jsonObjectMatch[0]);
        } else {
          throw new Error('Could not find JSON in response');
        }
      }
    }
    
    // Validate required fields
    if (!parsedContent.story || !parsedContent.title) {
      throw new Error('Invalid response format: missing required fields');
    }

    console.log(`[OpenRouter] Successfully generated story: "${parsedContent.title}"`);
    return parsedContent;
  } catch (parseError) {
    console.error(`[OpenRouter] JSON parsing error:`, parseError);
    console.error(`[OpenRouter] Raw content (first 500 chars):`, content.substring(0, 500));
    throw new Error(`Failed to parse JSON response: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
  }
}

/**
 * Generate story using Google Gemini API (for Premium users)
 * 
 * This function calls Google's Gemini API using the OpenAI-compatible endpoint.
 * It returns the parsed story response or throws an error.
 */
async function generateWithGemini(prompt: string, storyLength: 'Short' | 'Medium' | 'Long' = 'Medium'): Promise<StoryResponse> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please set GEMINI_API_KEY in your .env.local file.');
  }

  // Gemini API endpoint (OpenAI-compatible)
  const baseUrl = 'https://generativelanguage.googleapis.com/v1beta/openai';
  const model = 'gemini-1.5-flash'; // Free tier model

  console.log(`[Gemini] Using model: ${model}`);

  // Calculate max_tokens based on story length
  const maxTokens = storyLength === 'Short' ? 4000 : storyLength === 'Medium' ? 8000 : 12000;

  try {
    // Initialize OpenAI client with Gemini endpoint
    const openai = new OpenAI({
      apiKey: apiKey,
      baseURL: baseUrl,
    });

    const completion = await openai.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: 'You are a gentle, imaginative bedtime story creator for children. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from Gemini API');
    }

    console.log(`[Gemini] Response received, parsing JSON...`);

    try {
      const storyData: StoryResponse = JSON.parse(content);
      
      // Validate required fields
      if (!storyData.story || !storyData.title) {
        throw new Error('Invalid response format: missing required fields');
      }

      console.log(`[Gemini] Successfully generated story: "${storyData.title}"`);
      return storyData;
    } catch (parseError) {
      console.error(`[Gemini] JSON parsing error:`, parseError);
      console.error(`[Gemini] Raw content:`, content.substring(0, 200));
      throw new Error(`Failed to parse JSON response: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Gemini] API Error:`, errorMessage);
    throw new Error(`Gemini API error: ${errorMessage}`);
  }
}

/**
 * Generate story using OpenAI API (fallback)
 * 
 * This function calls OpenAI's API as a fallback when other providers fail.
 * It returns the parsed story response or throws an error.
 */
async function generateWithOpenAI(prompt: string, storyLength: 'Short' | 'Medium' | 'Long' = 'Medium'): Promise<StoryResponse> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  // Initialize OpenAI client
  const openai = new OpenAI({
    apiKey: apiKey,
  });

  const model = 'gpt-4o-mini'; // Cost-effective model
  console.log(`[OpenAI] Using model: ${model}`);

  // Calculate max_tokens based on story length
  const maxTokens = storyLength === 'Short' ? 4000 : storyLength === 'Medium' ? 8000 : 12000;

  const completion = await openai.chat.completions.create({
    model: model,
    messages: [
        {
          role: 'system',
          content: 'You are a gentle, imaginative bedtime story creator for children. Always respond with valid JSON only.',
        },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.8, // Controls creativity (0.0 = very focused, 1.0 = very creative)
    max_tokens: maxTokens, // Increased for longer stories
    response_format: { type: 'json_object' }, // Request JSON format
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error('No content received from OpenAI API');
  }

  console.log(`[OpenAI] Response received, parsing JSON...`);

  try {
    const storyData: StoryResponse = JSON.parse(content);
    
    // Validate required fields
    if (!storyData.story || !storyData.title) {
      throw new Error('Invalid response format: missing required fields');
    }

    console.log(`[OpenAI] Successfully generated story: "${storyData.title}"`);
    return storyData;
  } catch (parseError) {
    console.error(`[OpenAI] JSON parsing error:`, parseError);
    console.error(`[OpenAI] Raw content:`, content.substring(0, 200));
    throw new Error(`Failed to parse JSON response: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
  }
}

/**
 * POST handler - Generates a story using either OpenRouter or OpenAI
 * 
 * This function:
 * 1. Checks if OpenRouter is configured (PROVIDER_API_URL exists)
 * 2. Tries OpenRouter first if configured
 * 3. Falls back to OpenAI if OpenRouter fails or is not configured
 * 4. Stores the story and returns a story ID
 */
export async function POST(request: NextRequest) {
  try {
    // Parse the request body
    const data: StoryRequest = await request.json();

    // Validate required fields
    if (!data.childName || !data.age) {
      return NextResponse.json(
        { error: 'Child name and age are required' },
        { status: 400 }
      );
    }

    // Build the prompt for story generation
    const prompt = buildStoryPrompt(data);

    // MOCK MODE: If ENABLE_MOCK_STORY is set, return a sample story for testing
    // This is useful for testing the UI without needing API keys
    if (process.env.ENABLE_MOCK_STORY === 'true') {
      console.log('[Mock Mode] Generating sample story for testing');
      
      // Check if user is premium (passed via request or context)
      // For mock mode, we'll check if premium features are requested
      const isPremium = (data as any).isPremium || false;
      
      // Get minimum word count for this story length
      const minWords = data.length === 'Short' ? 1000 : data.length === 'Medium' ? 2000 : 3000;
      
      if (isPremium) {
        // Generate interactive story with decision points for premium users
        // Create longer story segments to meet minimum word counts
        
        // Generate a longer opening segment
        const openingSegment = expandStoryToWordCount(
          `Once upon a time, in a cozy little town nestled between rolling hills and whispering forests, there lived a wonderful ${data.age}-year-old named ${data.childName}. ${data.childName} was a curious and imaginative child who loved many things, especially ${data.favorites || 'playing and having fun'}. Every evening, when the sun dipped below the horizon and painted the sky in shades of orange and purple, ${data.childName} would sit by the bedroom window, watching the first stars appear like tiny diamonds scattered across the darkening canvas above. The child's heart was full of wonder, always dreaming of magical adventures that awaited in the night sky. One special evening, when the moon shone especially bright and the stars seemed to twinkle with extra enthusiasm, something extraordinary happened that would change ${data.childName}'s life forever. A friendly little star, brighter than all the others, began to drift slowly down from the heavens, leaving a trail of golden sparkles in its wake. As it drew closer, ${data.childName} could see that this was no ordinary star—it had a warm, friendly face with kind eyes that sparkled with joy. The star floated gently through the open window, filling the room with a soft, golden glow that made everything feel magical. "Hello, ${data.childName}!" the star said in a voice that sounded like tiny bells chiming in the breeze. "I've been watching you from the sky, and I can see that you have a heart full of wonder and kindness. Would you like to go on an adventure with me tonight? I promise it will be the most magical journey you've ever imagined!" ${data.childName}'s eyes widened with excitement and wonder, hardly able to believe what was happening.`,
          Math.floor(minWords * 0.3) // 30% of words in opening
        );
        
        const path1 = expandStoryToWordCount(
          `${data.childName} nodded excitedly, eyes sparkling with anticipation. "Yes! I'd love to go on an adventure with you!" The star's face lit up with joy, and it extended a warm, glowing hand. As ${data.childName} reached out, a wonderful feeling of lightness filled their entire body. Together, they began to float upward, rising higher and higher into the night sky. The town below grew smaller and smaller until it looked like a tiny toy village with twinkling lights. The wind whistled gently past their ears as they soared through fluffy clouds that felt like cotton candy. Higher and higher they went, until they reached the moon itself. The moon was magnificent up close—it was made of silver cheese that sparkled like diamonds, and the surface was covered in soft, powdery craters. ${data.childName} laughed with pure joy as they discovered that the moon's low gravity made it possible to bounce around like a happy kangaroo. The star showed ${data.childName} secret moon gardens where flowers made of starlight grew, and they danced together in the silvery moonlight, their laughter echoing across the vast expanse of space.`,
          Math.floor(minWords * 0.25)
        );
        
        const path2 = expandStoryToWordCount(
          `${data.childName} smiled warmly, thinking of all the wonderful things they could do together right here at home. "I'd love to play with you here in my garden!" The star's face glowed even brighter with happiness. Together, they stepped outside into the garden, which was normally quiet at night but now seemed to come alive with magic. As ${data.childName} and the star danced together, the flowers began to glow with starlight, creating a beautiful display of colors that shimmered in the darkness. The roses bloomed in shades of silver and gold, the tulips sang soft melodies, and the daisies spun around like tiny dancers. The neighbors peeked out their windows, their faces lighting up with smiles as they witnessed the magical scene. Children from nearby houses came running, drawn by the enchanting light and laughter. Soon, the entire garden was filled with children and their families, all dancing and playing together under the starlit sky. The star shared its magic with everyone, creating a night that would be remembered for years to come.`,
          Math.floor(minWords * 0.25)
        );
        
        const path3 = expandStoryToWordCount(
          `"Can you bring your star friends too? It would be so much fun to have a star party!" ${data.childName} asked with excitement. The star's eyes twinkled with delight, and it nodded enthusiastically. "What a wonderful idea!" the star exclaimed. It raised its hands toward the sky and began to sing a beautiful melody that sounded like a lullaby made of light. Slowly at first, then faster and faster, dozens and dozens of friendly stars began to drift down from the heavens. They came in all sizes and colors—some were bright blue, others were warm gold, and some were soft pink like cherry blossoms. Each star had its own friendly face and unique personality. Soon, the entire backyard was filled with stars, all twinkling and dancing together. They created the most beautiful light show anyone had ever seen, forming patterns and shapes in the sky that told ancient stories. The stars taught ${data.childName} and the other children constellation dances, and together they created new patterns that would shine in the sky forever. It was the most magical night anyone in the town had ever experienced, filled with laughter, wonder, and endless possibilities.`,
          Math.floor(minWords * 0.25)
        );
        
        const middleSegment = expandStoryToWordCount(
          `As the adventure continued, ${data.childName} learned valuable lessons about ${data.theme || 'kindness and friendship'}, discovering that being brave and helpful was the most magical power of all. The journey was filled with wonderful encounters and heartwarming moments that would stay with ${data.childName} forever.`,
          Math.floor(minWords * 0.1)
        );
        
        const path4 = expandStoryToWordCount(
          `As they continued their journey, ${data.childName} noticed a small, delicate butterfly fluttering uncertainly near a flower. The butterfly looked confused and worried, its wings drooping slightly. "Hello, little butterfly," ${data.childName} said gently, approaching with care. "Are you lost?" The butterfly perked up at the sound of a friendly voice and nodded its tiny head. "I was chasing the beautiful flowers, but now I can't find my way back to my garden," the butterfly explained in a soft, musical voice. ${data.childName} felt a warm feeling in their heart—this was a perfect opportunity to help someone in need. Together with the star, they followed the butterfly's description of its home garden, which was full of lavender and sunflowers. Along the way, ${data.childName} learned about different types of flowers and how butterflies helped them grow. When they finally reached the garden, the butterfly was so grateful that it fluttered around ${data.childName} in a happy dance, creating a beautiful display of color. As a thank you, the butterfly led them to a secret, hidden garden full of the most beautiful and rare flowers that sparkled with morning dew. "Thank you for your kindness!" the butterfly whispered, and from that day forward, ${data.childName} understood that helping others was one of the greatest adventures of all.`,
          Math.floor(minWords * 0.2)
        );
        
        const path5 = expandStoryToWordCount(
          `While walking through a peaceful meadow, ${data.childName} noticed a small bird sitting on a branch, looking tired and hungry. The bird's feathers were a bit ruffled, and it was making soft, sad chirping sounds. "Would you like something to eat?" ${data.childName} asked, pulling out a piece of bread and some berries they had brought along. The bird's eyes lit up with hope, and it hopped down closer. ${data.childName} carefully broke the bread into small pieces and shared it with the bird, who ate gratefully. As the bird ate, it began to perk up, its feathers smoothing out and its eyes brightening. The bird looked at ${data.childName} with deep gratitude and began to chirp a beautiful song that sounded like a thank-you melody. Soon, other birds in the area heard the song and came to join in, creating the most magical concert ${data.childName} had ever heard. The birds sang in harmony, creating melodies that seemed to tell stories of friendship, kindness, and the beauty of sharing. The music was so enchanting that flowers began to bloom, and even the trees seemed to sway in time with the rhythm. ${data.childName} learned that sharing what you have, even if it's small, can create something truly magical and bring joy to everyone around.`,
          Math.floor(minWords * 0.2)
        );
        
        const path6 = expandStoryToWordCount(
          `Deep in a quiet part of the forest, ${data.childName} came across a tired owl who was trying to find a comfortable place to rest. The owl looked exhausted, its big, wise eyes half-closed as it searched for the perfect spot. "Can I help you find a cozy place to sleep?" ${data.childName} asked with genuine concern. The owl blinked its large eyes and nodded gratefully. Together with the star, ${data.childName} gathered soft moss, fluffy feathers, and fragrant leaves to build the most comfortable nest the owl had ever seen. They worked carefully, making sure every detail was perfect. The owl watched with appreciation, occasionally offering gentle hoots of encouragement. When the nest was complete, the owl settled into it with a contented sigh. "You're so kind," the owl said in a wise, gentle voice. "Thank you for helping me. As a token of my gratitude, let me share a secret with you: the best way to see shooting stars is to lay under the old oak tree at the edge of the meadow and whisper your fondest wish. The stars will hear you and make your dreams come true." ${data.childName} felt a warm glow of happiness and learned that taking care of others, even when you're on your own adventure, was the most important thing of all.`,
          Math.floor(minWords * 0.2)
        );
        
        const endingSegment = expandStoryToWordCount(
          `After all the wonderful adventures and magical encounters, the time came for ${data.childName} to return home. The star gently guided them back, floating through the starlit sky with care and love. As they approached ${data.childName}'s bedroom window, the star shared one final piece of wisdom: "Remember, ${data.childName}, every night you can dream of wonderful adventures, and every day you can be kind and brave. The magic you've experienced tonight is always with you—you just need to believe in it." ${data.childName} felt a warm, happy feeling fill their heart, knowing that this magical night would be remembered forever. The star helped ${data.childName} back into bed, tucking them in with gentle, glowing warmth. As ${data.childName} snuggled under the cozy blankets, the star hovered by the window, watching over with love and care. The child drifted off to sleep with a smile, knowing that magic was always nearby, waiting for the next adventure. And as dreams filled ${data.childName}'s mind with images of stars, butterflies, birds, owls, and endless possibilities, the star twinkled outside the window, keeping watch over the peaceful, happy dreams. The end.`,
          Math.floor(minWords * 0.2)
        );
        
        const mockInteractiveStory = {
          title: `The Magical Adventure of ${data.childName}`,
          story: `Once upon a time, in a cozy little town, there lived a wonderful ${data.age}-year-old named ${data.childName}. ${data.childName} loved many things, especially ${data.favorites || 'playing and having fun'}.`,
          segments: [
            {
              text: openingSegment,
              decisionPoint: {
                choices: [
                  `1) Say yes and fly to the moon with the star`,
                  `2) Invite the star to stay and play in the garden`,
                  `3) Ask the star to bring all their star friends for a party`
                ],
                paths: [path1, path2, path3]
              }
            },
            {
              text: middleSegment,
              decisionPoint: {
                choices: [
                  `1) Help a lost butterfly find its way home`,
                  `2) Share a delicious snack with a hungry bird`,
                  `3) Build a cozy, comfortable nest for a sleepy owl`
                ],
                paths: [path4, path5, path6]
              }
            },
            {
              text: endingSegment
            }
          ],
          moral: `Always be kind, brave, and remember that every day brings new opportunities for adventure and learning. Helping others is the greatest adventure of all.`,
          reading_level: `Ages ${data.age}`,
          estimated_duration_seconds: data.length === 'Short' ? 600 : data.length === 'Medium' ? 1200 : 1800,
        };

        const storyId = generateStoryId();
        storiesMap.set(storyId, {
          story: mockInteractiveStory.story, // Fallback linear story
          metadata: { ...data, isInteractive: true },
        });

        return NextResponse.json({
          storyId,
          provider: 'Mock (Testing Mode - Interactive)',
          ...mockInteractiveStory,
        });
      } else {
        // Generate linear story for free users
        const baseStory = `Once upon a time, in a cozy little town nestled between rolling hills and whispering forests, there lived a wonderful ${data.age}-year-old named ${data.childName}. ${data.childName} was a curious and imaginative child who loved many things, especially ${data.favorites || 'playing and having fun'}. Every evening, when the sun dipped below the horizon and painted the sky in shades of orange and purple, ${data.childName} would sit by the bedroom window, watching the first stars appear like tiny diamonds scattered across the darkening canvas above.

The child's heart was full of wonder, always dreaming of magical adventures that awaited in the night sky. One special evening, when the moon shone especially bright and the stars seemed to twinkle with extra enthusiasm, something extraordinary happened that would change ${data.childName}'s life forever. A friendly little star, brighter than all the others, began to drift slowly down from the heavens, leaving a trail of golden sparkles in its wake.

As it drew closer, ${data.childName} could see that this was no ordinary star—it had a warm, friendly face with kind eyes that sparkled with joy. The star floated gently through the open window, filling the room with a soft, golden glow that made everything feel magical. "Hello, ${data.childName}!" the star said in a voice that sounded like tiny bells chiming in the breeze. "I've been watching you from the sky, and I can see that you have a heart full of wonder and kindness. Would you like to go on an adventure with me tonight? I promise it will be the most magical journey you've ever imagined!"

${data.childName}'s eyes widened with excitement and wonder, hardly able to believe what was happening. The child nodded eagerly, and together they began to float upward, rising higher and higher into the night sky. The town below grew smaller and smaller until it looked like a tiny toy village with twinkling lights. The wind whistled gently past their ears as they soared through fluffy clouds that felt like cotton candy.

As they journeyed through the starlit sky, ${data.childName} met many wonderful creatures and learned valuable lessons about ${data.theme || 'kindness and friendship'}. They encountered a lost butterfly who needed help finding its way home, a hungry bird who was grateful for a shared snack, and a sleepy owl who needed a cozy nest. Each encounter taught ${data.childName} that being brave and helpful was the most magical power of all.

The adventure was filled with wonder and joy, and ${data.childName} discovered that the world was full of magic when you approached it with kindness and an open heart. When the adventure was complete, the star gently brought ${data.childName} back home. "Remember," the star whispered, "every night you can dream of wonderful adventures, and every day you can be kind and brave."

${data.childName} snuggled into bed with a warm, happy heart, knowing that magic was always nearby, waiting for the next adventure. And as ${data.childName} drifted off to sleep, the star twinkled outside the window, watching over the peaceful dreams. The end.`;

        const expandedStory = expandStoryToWordCount(baseStory, minWords);
        
        const mockStory: StoryResponse = {
          title: `The Magical Adventure of ${data.childName}`,
          story: expandedStory,
          moral: `Always be kind, brave, and remember that every day brings new opportunities for adventure and learning. Helping others is the greatest adventure of all.`,
          reading_level: `Ages ${data.age}`,
          estimated_duration_seconds: data.length === 'Short' ? 600 : data.length === 'Medium' ? 1200 : 1800,
        };

        const storyId = generateStoryId();
        storiesMap.set(storyId, {
          story: mockStory.story,
          metadata: { ...data, isInteractive: false },
        });

        return NextResponse.json({
          storyId,
          provider: 'Mock (Testing Mode)',
          ...mockStory,
        });
      }
    }

    // Determine which provider to use based on user tier
    const isPremium = (data as any).isPremium || false;
    let storyResponse: StoryResponse;
    let providerUsed: string;

    // Premium users: Use Gemini (free tier)
    if (isPremium) {
      try {
        console.log(`[Story Generation] Premium user detected - Attempting to use Gemini...`);
        storyResponse = await generateWithGemini(prompt, data.length);
        providerUsed = 'Gemini (Premium)';
      } catch (geminiError) {
        console.warn(`[Story Generation] Gemini failed:`, geminiError);
        const errorMessage = geminiError instanceof Error ? geminiError.message : String(geminiError);
        
        // Fallback to OpenRouter for premium users if Gemini fails
        const useOpenRouter = !!process.env.PROVIDER_API_URL;
        if (useOpenRouter) {
          try {
            console.log(`[Story Generation] Attempting OpenRouter as fallback for premium user...`);
            storyResponse = await generateWithOpenRouter(prompt, data.length);
            providerUsed = 'OpenRouter (fallback for Premium)';
          } catch (openRouterError) {
            console.error(`[Story Generation] All providers failed for premium user`);
            throw new Error(`Story generation failed. Gemini error: ${errorMessage}. Please check your GEMINI_API_KEY in .env.local file.`);
          }
        } else {
          throw new Error(`Gemini API error: ${errorMessage}. Please set GEMINI_API_KEY in your .env.local file.`);
        }
      }
    } else {
      // Free users: Use OpenRouter/DeepSeek (free model)
      const useOpenRouter = !!process.env.PROVIDER_API_URL;
      if (useOpenRouter) {
        try {
          console.log(`[Story Generation] Free user - Attempting to use OpenRouter...`);
          storyResponse = await generateWithOpenRouter(prompt, data.length);
          providerUsed = 'OpenRouter (Free)';
        } catch (openRouterError) {
          console.warn(`[Story Generation] OpenRouter failed:`, openRouterError);
          
          // Check if it's a model error - provide helpful message
          const errorMessage = openRouterError instanceof Error ? openRouterError.message : String(openRouterError);
          if (errorMessage.includes('data policy') || errorMessage.includes('privacy')) {
            console.error(`[Story Generation] OpenRouter privacy settings required`);
            throw new Error(`OpenRouter requires privacy settings to be configured for free models. Please visit https://openrouter.ai/settings/privacy and enable "Free model publication" or use a paid model.`);
          } else if (errorMessage.includes('No endpoints found') || errorMessage.includes('404') || errorMessage.includes('not a valid model')) {
            console.error(`[Story Generation] Model not found. Please check PROVIDER_MODEL in .env.local`);
            throw new Error(`OpenRouter model not found. The model "${process.env.PROVIDER_MODEL || 'deepseek/deepseek-chat-v3.1:free'}" may not be available. Try: deepseek/deepseek-chat-v3.1:free or qwen/qwen3-coder:free`);
          }
          
          // Fallback to OpenAI if configured (optional)
          const hasOpenAIKey = !!process.env.OPENAI_API_KEY;
          if (hasOpenAIKey) {
            try {
              console.log(`[Story Generation] Attempting to use OpenAI as fallback...`);
              storyResponse = await generateWithOpenAI(prompt, data.length);
              providerUsed = 'OpenAI (fallback)';
            } catch (openAIError) {
              console.error(`[Story Generation] All providers failed for free user`);
              const openAIErrorMsg = openAIError instanceof Error ? openAIError.message : 'Unknown';
              throw new Error(`Story generation failed. OpenRouter error: ${errorMessage}. OpenAI error: ${openAIErrorMsg}. Please check your API keys.`);
            }
          } else {
            throw new Error(`Story generation failed. OpenRouter error: ${errorMessage}. Please configure OpenRouter or set OPENAI_API_KEY as fallback.`);
          }
        }
      } else {
        // No OpenRouter configured - try OpenAI if available
        const hasOpenAIKey = !!process.env.OPENAI_API_KEY;
        if (hasOpenAIKey) {
          console.log(`[Story Generation] Free user - Using OpenAI (OpenRouter not configured)...`);
          storyResponse = await generateWithOpenAI(prompt, data.length);
          providerUsed = 'OpenAI';
        } else {
          throw new Error('No API provider configured. Please set either PROVIDER_API_URL (for OpenRouter) or OPENAI_API_KEY in your .env.local file.');
        }
      }
    }

    console.log(`[Story Generation] Successfully generated story using ${providerUsed}`);

    // Generate a unique ID for this story
    const storyId = generateStoryId();

    // Store the story in our in-memory map
    // NOTE: In production, you'd save this to a database
    storiesMap.set(storyId, {
      story: storyResponse.story, // Store the main story text
      metadata: data,
    });

    // Clean up old stories (keep only the last 100 stories to prevent memory issues)
    // In production, you'd use a database with automatic cleanup
    if (storiesMap.size > 100) {
      const firstKey = storiesMap.keys().next().value;
      if (firstKey) {
        storiesMap.delete(firstKey);
      }
    }

    // Return the story ID so the frontend can fetch it
    return NextResponse.json({
      storyId,
      provider: providerUsed,
    });
  } catch (error) {
    console.error('[Story Generation] Error:', error);
    
    // Handle specific error cases
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    if (errorMessage.includes('API key') || errorMessage.includes('not configured')) {
      return NextResponse.json(
        { error: errorMessage },
        { status: 500 }
      );
    }
    
    if (errorMessage.includes('quota') || errorMessage.includes('billing')) {
      return NextResponse.json(
        { error: errorMessage },
        { status: 429 }
      );
    }
    
    if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
      return NextResponse.json(
        { error: errorMessage },
        { status: 401 }
      );
    }
    
    // Generic error response
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

/**
 * GET handler - Retrieves a story by ID
 * 
 * This endpoint allows the frontend to fetch a previously generated story.
 * In production, you'd fetch this from a database.
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const storyId = searchParams.get('id');

    if (!storyId) {
      return NextResponse.json(
        { error: 'Story ID is required' },
        { status: 400 }
      );
    }

    // Retrieve the story from our in-memory map
    // NOTE: In production, you'd fetch this from a database
    const storyData = storiesMap.get(storyId);

    if (!storyData) {
      return NextResponse.json(
        { error: 'Story not found' },
        { status: 404 }
      );
    }

    // Return the story data
    return NextResponse.json({
      story: storyData.story,
      metadata: storyData.metadata,
    });
  } catch (error) {
    console.error('[Story Retrieval] Error:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve story' },
      { status: 500 }
    );
  }
}
