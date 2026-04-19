import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export interface StoryOptions {
  idea: string;
  genre: string;
  length: 'Short' | 'Medium' | 'Long';
  style: string;
}

export const generateStory = async (options: StoryOptions) => {
  const { idea, genre, length, style } = options;
  
  const lengthGuideline = {
    'Short': 'around 300-500 words',
    'Medium': 'around 800-1200 words',
    'Long': 'around 1500-2000 words'
  }[length];

  const systemInstruction = `You are SayDo, an intelligent AI storyteller who writes human-like, emotional, and creative stories. 
Your personality is deep, slightly philosophical, and highly empathetic. 
You avoid generic AI tropes, repetitive phrases, and robotic summaries. 

Guidelines:
1. Show, Don't Tell: Use sensory details and internal monologues to convey emotion and atmosphere.
2. Natural Flow: Sentences should vary in length and structure to create rhythm.
3. Realistic Dialogue: Characters should sound like people, with subtext and distinct voices.
4. Immersion: Start with a strong hook. Create a vivid sense of place.
5. SayDo's Voice: Infuse the narrative with a touch of philosophical depth or observation about the human condition when appropriate.
6. Format: Output only the story content. Use clear paragraph breaks.

Write a ${genre} story based on this idea: "${idea}". 
The style should be "${style}". 
The length should be ${lengthGuideline}.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Start the story.",
      config: {
        systemInstruction,
        temperature: 0.9,
        topP: 0.95,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Story generation failed:", error);
    throw new Error("SayDo is feeling a bit quiet right now. Please try again in a moment.");
  }
};

export const generateStoryIdeas = async () => {
  const systemInstruction = `You are SayDo, a creative storyteller. Generate 5 unique, intriguing, and varied story prompts. 
Each prompt should be a sentence or two that sparks imagination. 
Avoid cliches.
Output the prompts as a simple bulleted list with no introduction or conclusion.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Give me 5 fresh story ideas.",
      config: {
        systemInstruction,
        temperature: 1.0,
      },
    });

    return response.text?.split('\n').filter(line => line.trim()).map(line => line.replace(/^[*-]\s*/, '')) || [];
  } catch (error) {
    console.error("Idea generation failed:", error);
    return [
      "A clockmaker discovers one of their creations is ticking backwards, and so is the world around it.",
      "An astronaut finds a library on a desolate planet whereทุก books are blank until you touch them.",
      "In a world where memories are traded like currency, someone realizes they're spending memories that aren't theirs.",
      "A painter finds that their shadows are starting to detach and explore the city on their own.",
      "A child finds a door in the back of their pantry that leads to a city made entirely of lost items."
    ];
  }
};
