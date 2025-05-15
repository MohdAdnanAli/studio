
'use server';
/**
 * @fileOverview Generates an inspiring image based on user goals.
 *
 * - generateDailyFocusImage - A function that triggers the image generation.
 * - DailyFocusImageInput - The input type for the image generation.
 * - DailyFocusImageOutput - The return type for the image generation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DailyFocusImageInputSchema = z.object({
  userGoals: z.string().describe('A description of the user\'s goals for inspiration.'),
});
export type DailyFocusImageInput = z.infer<typeof DailyFocusImageInputSchema>;

const DailyFocusImageOutputSchema = z.object({
  imageUrl: z.string().describe('The data URI of the generated image. Expected format: "data:image/png;base64,<encoded_data>".'),
});
export type DailyFocusImageOutput = z.infer<typeof DailyFocusImageOutputSchema>;

export async function generateDailyFocusImage(input: DailyFocusImageInput): Promise<DailyFocusImageOutput> {
  return dailyFocusImageFlow(input);
}

const dailyFocusImageFlow = ai.defineFlow(
  {
    name: 'dailyFocusImageFlow',
    inputSchema: DailyFocusImageInputSchema,
    outputSchema: DailyFocusImageOutputSchema,
  },
  async (input) => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-exp', // IMPORTANT: Use the specified model for image generation
      prompt: `Craft a visually stunning and symbolic image based on these goals: ${input.userGoals}. Imagine a dynamic vector art style or a richly detailed abstract piece that embodies inspiration, progress, and achievement. The image should be uplifting, vibrant, and serve as a powerful daily motivator in a productivity application. Avoid literal or avatar-based representations; focus on abstract concepts and artistic interpretation.`,
      config: {
        responseModalities: ['IMAGE', 'TEXT'], // Must include IMAGE and TEXT
         safetySettings: [ // Relax safety settings for broader image generation
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_LOW_AND_ABOVE' },
        ],
      },
    });

    if (!media || !media.url) {
      throw new Error('Image generation failed or returned no URL.');
    }
    
    return { imageUrl: media.url };
  }
);

