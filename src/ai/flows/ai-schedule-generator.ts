// The ai-schedule-generator.ts file defines a Genkit flow for generating a daily schedule with time slots, breaks, and buffers based on user goals and priorities.
// - generateSchedule - A function that generates the schedule.
// - GenerateScheduleInput - The input type for the generateSchedule function.
// - GenerateScheduleOutput - The return type for the generateSchedule function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateScheduleInputSchema = z.object({
  goals: z.string().describe('A description of the user\'s goals for the day.'),
  priorities: z.string().describe('A list of the user\'s priorities for the day.'),
  timeAvailable: z.string().describe('The amount of time the user has available in the day.'),
});

export type GenerateScheduleInput = z.infer<typeof GenerateScheduleInputSchema>;

const GenerateScheduleOutputSchema = z.object({
  schedule: z.string().describe('A schedule for the day with time slots, breaks, and buffers.'),
});

export type GenerateScheduleOutput = z.infer<typeof GenerateScheduleOutputSchema>;

export async function generateSchedule(input: GenerateScheduleInput): Promise<GenerateScheduleOutput> {
  return generateScheduleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSchedulePrompt',
  input: {schema: GenerateScheduleInputSchema},
  output: {schema: GenerateScheduleOutputSchema},
  prompt: `You are a personal productivity assistant. Generate a daily schedule for the user based on their goals, priorities, and available time.

Goals: {{{goals}}}
Priorities: {{{priorities}}}
Time Available: {{{timeAvailable}}}

Make sure to include time slots, breaks, and buffers in the schedule. Return the schedule as a plain text.
`,
});

const generateScheduleFlow = ai.defineFlow(
  {
    name: 'generateScheduleFlow',
    inputSchema: GenerateScheduleInputSchema,
    outputSchema: GenerateScheduleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
