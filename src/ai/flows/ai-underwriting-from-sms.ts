'use server';
/**
 * @fileOverview AI-powered loan underwriting flow that analyzes SMS history.
 *
 * - aiUnderwritingFromSMS - A function that triggers the loan underwriting process from SMS data.
 * - AIUnderwritingFromSMSInput - The input type for the aiUnderwritingFromSMS function.
 * - AIUnderwritingFromSMSOutput - The return type for the aiUnderwritingFromSMS function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIUnderwritingFromSMSInputSchema = z.object({
  smsDataUri: z
    .string()
    .describe(
      "A text file containing SMS history, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AIUnderwritingFromSMSInput = z.infer<typeof AIUnderwritingFromSMSInputSchema>;

const AIUnderwritingFromSMSOutputSchema = z.object({
  creditworthinessScore: z
    .number()
    .describe('A score representing the creditworthiness of the user.'),
  explanation: z
    .string()
    .describe('An explanation of the factors contributing to the creditworthiness score.'),
});
export type AIUnderwritingFromSMSOutput = z.infer<typeof AIUnderwritingFromSMSOutputSchema>;

export async function aiUnderwritingFromSMS(
  input: AIUnderwritingFromSMSInput
): Promise<AIUnderwritingFromSMSOutput> {
  return aiUnderwritingFromSMSFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiUnderwritingFromSMSPrompt',
  input: {schema: AIUnderwritingFromSMSInputSchema},
  output: {schema: AIUnderwritingFromSMSOutputSchema},
  prompt: `You are an AI-powered loan underwriter. Analyze the SMS history to determine the creditworthiness of the user. Provide a creditworthiness score and an explanation of the factors contributing to the score.

SMS History: {{smsDataUri}}`,
});

const aiUnderwritingFromSMSFlow = ai.defineFlow(
  {
    name: 'aiUnderwritingFromSMSFlow',
    inputSchema: AIUnderwritingFromSMSInputSchema,
    outputSchema: AIUnderwritingFromSMSOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
