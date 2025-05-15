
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
      prompt: `Create a cool and motivating image based on these user goals: "${input.userGoals}". The image should feature a symbolic or stylized avatar and incorporate inspiring text related to the goals. Aim for a modern, visually appealing style. For example, the avatar could be a silhouette looking towards a bright future, with empowering words integrated into the scene.`,
      config: {
        responseModalities: ['IMAGE', 'TEXT'], // Must include IMAGE and TEXT
         safetySettings: [ 
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' }, // Adjusted slightly
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' }, // Adjusted slightly
        ],
      },
    });

    if (!media || !media.url) {
      throw new Error('Image generation failed or returned no URL.');
    }
    
    return { imageUrl: media.url };
  }
);

