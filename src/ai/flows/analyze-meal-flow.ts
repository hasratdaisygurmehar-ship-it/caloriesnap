
'use server';
/**
 * @fileOverview A meal analysis AI agent that estimates nutrients from photos.
 *
 * - analyzeMeal - A function that handles the food identification and nutrient estimation.
 * - AnalyzeMealInput - The input type for the analyzeMeal function.
 * - AnalyzeMealOutput - The return type for the analyzeMeal function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeMealInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a meal, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeMealInput = z.infer<typeof AnalyzeMealInputSchema>;

const AnalyzeMealOutputSchema = z.object({
  mealName: z.string().describe('A short, descriptive name for the identified meal.'),
  nutrients: z.object({
    totalCalories: z.number().describe('Estimated total calories.'),
    totalProteinGrams: z.number().describe('Estimated protein in grams.'),
    totalCarbohydratesGrams: z.number().describe('Estimated carbohydrates in grams.'),
    totalFatGrams: z.number().describe('Estimated fat in grams.'),
    fiberGrams: z.number().optional().describe('Estimated fiber in grams.'),
    sugarGrams: z.number().optional().describe('Estimated sugar in grams.'),
    sodiumMilligrams: z.number().optional().describe('Estimated sodium in milligrams.'),
  }),
  confidence: z.number().describe('Confidence score between 0 and 1.'),
  reasoning: z.string().describe('Brief explanation of how the nutrients were estimated based on visible components.'),
});
export type AnalyzeMealOutput = z.infer<typeof AnalyzeMealOutputSchema>;

export async function analyzeMeal(input: AnalyzeMealInput): Promise<AnalyzeMealOutput> {
  return analyzeMealFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMealPrompt',
  input: { schema: AnalyzeMealInputSchema },
  output: { schema: AnalyzeMealOutputSchema },
  prompt: `You are an expert nutritionist and food analyst.
  
Identify the foods present in the image and estimate their nutritional content.
Be realistic and conservative with estimates. If you are unsure, provide your best professional estimate based on typical portion sizes.

Photo: {{media url=photoDataUri}}`,
});

const analyzeMealFlow = ai.defineFlow(
  {
    name: 'analyzeMealFlow',
    inputSchema: AnalyzeMealInputSchema,
    outputSchema: AnalyzeMealOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    if (!output) throw new Error('Failed to analyze meal');
    return output;
  }
);
