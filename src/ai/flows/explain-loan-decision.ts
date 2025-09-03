'use server';

/**
 * @fileOverview Provides explanations for loan decisions (approval or denial).
 *
 * - explainLoanDecision - A function that explains the loan decision.
 * - ExplainLoanDecisionInput - The input type for the explainLoanDecision function.
 * - ExplainLoanDecisionOutput - The return type for the explainLoanDecision function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainLoanDecisionInputSchema = z.object({
  decision: z
    .enum(['approved', 'denied'])
    .describe('The loan decision: approved or denied.'),
  reasonCodes: z
    .array(z.string())
    .describe(
      'A list of reason codes explaining why the loan was approved or denied.'
    ),
  userDetails: z
    .string()
    .optional()
    .describe('Optional user details that may influence loan decision.'),
});
export type ExplainLoanDecisionInput = z.infer<typeof ExplainLoanDecisionInputSchema>;

const ExplainLoanDecisionOutputSchema = z.object({
  explanation: z
    .string()
    .describe(
      'A human-readable explanation of the loan decision, tailored to the user.'
    ),
});
export type ExplainLoanDecisionOutput = z.infer<typeof ExplainLoanDecisionOutputSchema>;

export async function explainLoanDecision(input: ExplainLoanDecisionInput): Promise<ExplainLoanDecisionOutput> {
  return explainLoanDecisionFlow(input);
}

const explainLoanDecisionPrompt = ai.definePrompt({
  name: 'explainLoanDecisionPrompt',
  input: {schema: ExplainLoanDecisionInputSchema},
  output: {schema: ExplainLoanDecisionOutputSchema},
  prompt: `You are an AI assistant explaining loan decisions to users in rural India.  Use simple, understandable language.

  The loan was: {{decision}}

  The reasons are:
  {{#each reasonCodes}}
  - {{this}}
  {{/each}}

  {{#if userDetails}}
  Additional user details: {{userDetails}}
  {{/if}}

  Explain the decision to the user in a way that is easy to understand and helps them improve their chances in the future.`,
});

const explainLoanDecisionFlow = ai.defineFlow(
  {
    name: 'explainLoanDecisionFlow',
    inputSchema: ExplainLoanDecisionInputSchema,
    outputSchema: ExplainLoanDecisionOutputSchema,
  },
  async input => {
    const {output} = await explainLoanDecisionPrompt(input);
    return output!;
  }
);

