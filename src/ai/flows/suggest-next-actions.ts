'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting next actions for a given visit.
 *
 * - suggestNextActions - A function that suggests next actions based on visit history and customer data.
 * - SuggestNextActionsInput - The input type for the suggestNextActions function.
 * - SuggestNextActionsOutput - The return type for the suggestNextActions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestNextActionsInputSchema = z.object({
  visitHistory: z
    .string()
    .describe('A summary of the visit history with the customer.'),
  customerData: z
    .string()
    .describe('Relevant data about the customer, including their preferences and past interactions.'),
  currentRequirements: z.string().describe('A description of the customer requirements'),
  companyData: z.string().describe('Relevant information about the company'),
});
export type SuggestNextActionsInput = z.infer<typeof SuggestNextActionsInputSchema>;

const SuggestNextActionsOutputSchema = z.object({
  suggestedActions: z
    .array(z.string())
    .describe(
      'A list of suggested next actions, ranked by predicted likelihood of success.'
    ),
  reasoning: z
    .string()
    .describe('The reasoning behind the suggested actions.'),
});
export type SuggestNextActionsOutput = z.infer<typeof SuggestNextActionsOutputSchema>;

export async function suggestNextActions(
  input: SuggestNextActionsInput
): Promise<SuggestNextActionsOutput> {
  return suggestNextActionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestNextActionsPrompt',
  input: {schema: SuggestNextActionsInputSchema},
  output: {schema: SuggestNextActionsOutputSchema},
  prompt: `You are an AI assistant that analyzes visit history, customer data, and current requirements to suggest the most effective next actions for a sales representative.

  Consider the following information:

  Visit History: {{{visitHistory}}}
  Customer Data: {{{customerData}}}
  Current Requirements: {{{currentRequirements}}}
  Company Data: {{{companyData}}}

  Based on this information, provide a list of suggested next actions, ranked by predicted likelihood of success. Explain your reasoning for each suggestion.

  Format your output as a JSON object with "suggestedActions" (an array of strings) and "reasoning" (a string explaining the suggestions).
  `,
});

const suggestNextActionsFlow = ai.defineFlow(
  {
    name: 'suggestNextActionsFlow',
    inputSchema: SuggestNextActionsInputSchema,
    outputSchema: SuggestNextActionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
