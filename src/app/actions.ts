'use server';

import { z } from 'zod';
import { aiUnderwritingFromSMS } from '@/ai/flows/ai-underwriting-from-sms';
import { explainLoanDecision } from '@/ai/flows/explain-loan-decision';

const loanApplicationSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  amount: z.coerce.number().min(1000, { message: 'Loan amount must be at least ₹1000.' }),
  smsFile: z.instanceof(File).refine(file => file.size > 0, 'SMS history file is required.').refine(file => file.size < 5 * 1024 * 1024, 'File size must be less than 5MB.'),
});

export type LoanApplicationState = {
  status: 'success' | 'error';
  message: string;
  data?: {
    creditScore: number;
    decision: 'approved' | 'denied';
    explanation: string;
  };
} | undefined;

export async function processLoanApplication(
  prevState: LoanApplicationState,
  formData: FormData
): Promise<LoanApplicationState> {
  try {
    const validatedFields = loanApplicationSchema.safeParse({
      name: formData.get('name'),
      amount: formData.get('amount'),
      smsFile: formData.get('smsFile'),
    });

    if (!validatedFields.success) {
      const firstError = Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0];
      return {
        status: 'error',
        message: firstError || "Invalid input."
      };
    }
    
    const { smsFile, name, amount } = validatedFields.data;

    const buffer = Buffer.from(await smsFile.arrayBuffer());
    const dataURI = `data:${smsFile.type};base64,${buffer.toString('base64')}`;
    
    const underwritingResult = await aiUnderwritingFromSMS({ smsDataUri: dataURI });

    if (!underwritingResult) {
      throw new Error("AI underwriting failed to return a result.");
    }
    
    const decision: 'approved' | 'denied' = underwritingResult.creditworthinessScore >= 60 ? 'approved' : 'denied';
    
    const decisionExplanation = await explainLoanDecision({
      decision: decision,
      reasonCodes: [underwritingResult.explanation],
      userDetails: `Name: ${name}, Requested Loan Amount: ₹${amount}`,
    });

    if (!decisionExplanation) {
      throw new Error("AI decision explanation failed to return a result.");
    }
    
    return {
      status: 'success',
      message: 'Application processed successfully.',
      data: {
        creditScore: underwritingResult.creditworthinessScore,
        decision,
        explanation: decisionExplanation.explanation,
      },
    };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return {
      status: 'error',
      message: `Failed to process application: ${errorMessage}`,
    };
  }
}