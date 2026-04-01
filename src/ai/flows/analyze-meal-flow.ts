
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

const FoodItemSchema = z.object({
  name: z.string().describe('The name of the individual food item (e.g., "Grilled Chicken").'),
  portion: z.string().describe('The estimated portion size (e.g., "150g", "1 cup").'),
  calories: z.number().describe('Estimated calories for this item.'),
  protein: z.number().describe('Estimated protein in grams.'),
  carbohydrates: z.number().describe('Estimated carbohydrates in grams.'),
  fat: z.number().describe('Estimated fat in grams.'),
});

const AnalyzeMealInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a meal, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeMealInput = z.infer<typeof AnalyzeMealInputSchema>;

const AnalyzeMealOutputSchema = z.object({
  mealName: z.string().describe('A short, descriptive name for the overall meal.'),
  items: z.array(FoodItemSchema).describe('A list of every single food item identified on the plate.'),
  nutrients: z.object({
    totalCalories: z.number().describe('Sum of calories from all items.'),
    totalProteinGrams: z.number().describe('Sum of protein from all items.'),
    totalCarbohydratesGrams: z.number().describe('Sum of carbohydrates from all items.'),
    totalFatGrams: z.number().describe('Sum of fat from all items.'),
    fiberGrams: z.number().optional().describe('Estimated total fiber.'),
    sugarGrams: z.number().optional().describe('Estimated total sugar.'),
    sodiumMilligrams: z.number().optional().describe('Estimated total sodium.'),
  }),
  confidence: z.number().describe('Confidence score between 0 and 1.'),
  reasoning: z.string().describe('Brief explanation of how the items and their portions were identified.'),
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
  
Examine the image carefully and identify EVERY individual food item on the plate.
For each item, provide an estimate of its portion size, calories, and macronutrients.
Ensure the 'nutrients' object reflects the total sum of all identified items.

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
