// src/ai/flows/motivational-start.ts
'use server';

/**
 * @fileOverview Generates a personalized motivational message for the user to start their day.
 *
 * - generateMotivationalMessage - A function that generates a motivational message.
 * - MotivationalStartInput - The input type for the generateMotivationalMessage function.
 * - MotivationalStartOutput - The return type for the generateMotivationalMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MotivationalStartInputSchema = z.object({
  userName: z.string().describe('The name of the user.'),
  userGoals: z.string().describe('A list of the user\u2019s goals.'),
});
export type MotivationalStartInput = z.infer<typeof MotivationalStartInputSchema>;

const MotivationalStartOutputSchema = z.object({
  message: z.string().describe('A personalized motivational message for the user.'),
});
export type MotivationalStartOutput = z.infer<typeof MotivationalStartOutputSchema>;

export async function generateMotivationalMessage(
  input: MotivationalStartInput
): Promise<MotivationalStartOutput> {
  return motivationalStartFlow(input);
}

const prompt = ai.definePrompt({
  name: 'motivationalStartPrompt',
  input: {schema: MotivationalStartInputSchema},
  output: {schema: MotivationalStartOutputSchema},
  prompt: `Good morning, {{userName}}! Here's a motivational message to kickstart your day:

Given your goals: {{userGoals}}, generate a short, personalized and uplifting message to encourage {{userName}} to have a productive day.`,
});

const motivationalStartFlow = ai.defineFlow(
  {
    name: 'motivationalStartFlow',
    inputSchema: MotivationalStartInputSchema,
    outputSchema: MotivationalStartOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
