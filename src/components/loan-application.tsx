'use client';

import { useEffect, useState, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { processLoanApplication, type LoanApplicationState } from '@/app/actions';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

import { Upload, Mic, HelpCircle, Loader2, ThumbsUp, ThumbsDown, ArrowLeft, AlertCircle } from 'lucide-react';

const initialState: LoanApplicationState = undefined;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {pending ? 'Analyzing...' : 'Submit for AI Review'}
    </Button>
  );
}

export function LoanApplication() {
  const [step, setStep] = useState<'welcome' | 'form' | 'result'>('welcome');
  const [state, formAction] = useFormState(processLoanApplication, initialState);
  const [fileName, setFileName] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.status === 'success') {
      setStep('result');
      formRef.current?.reset();
      setFileName('');
    }
  }, [state]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName('');
    }
  };

  const resetForm = () => {
    setStep('welcome');
  }

  if (step === 'welcome') {
    return (
      <Card className="w-full animate-fade-in-up shadow-lg">
        <CardHeader>
          <CardTitle className="text-center font-headline text-3xl">Instant Loans, Powered by AI</CardTitle>
          <CardDescription className="text-center">
            Get a fair loan decision in minutes using your phone's data. Secure, simple, and built for you.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <p className="mb-6 text-muted-foreground">
            Our AI analyzes your SMS history to understand your financial habits, offering loans even without a traditional credit score.
          </p>
          <Button onClick={() => setStep('form')} size="lg">
            Start Application
          </Button>
        </CardContent>
        <CardFooter>
          <p className="w-full text-center text-xs text-muted-foreground">
            Your data is encrypted and used only for credit assessment.
          </p>
        </CardFooter>
      </Card>
    );
  }

  if (step === 'result' && state?.status === 'success' && state.data) {
    return (
      <Card className="w-full animate-fade-in-up shadow-lg">
        <CardHeader>
           <CardTitle className="text-center font-headline text-3xl">Your Loan Decision</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className={`mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full ${state.data.decision === 'approved' ? 'bg-primary/20' : 'bg-destructive/20'}`}>
              {state.data.decision === 'approved' ? <ThumbsUp className="h-12 w-12 text-primary" /> : <ThumbsDown className="h-12 w-12 text-destructive" />}
            </div>
            <h3 className={`text-2xl font-bold font-headline ${state.data.decision === 'approved' ? 'text-primary' : 'text-destructive'}`}>
              Loan {state.data.decision === 'approved' ? 'Approved' : 'Denied'}
            </h3>
          </div>
          
          <Card className="bg-background/50">
              <CardHeader className="pb-2">
                  <CardTitle className="text-center text-sm font-medium text-muted-foreground">Your AI Credit Score</CardTitle>
              </CardHeader>
              <CardContent>
                  <p className={`text-center text-6xl font-bold ${state.data.decision === 'approved' ? 'text-primary' : 'text-destructive'}`}>
                      {Math.round(state.data.creditScore)}
                  </p>
              </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-lg">AI-Powered Explanation</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{state.data.explanation}</p>
            </CardContent>
          </Card>
        </CardContent>
        <CardFooter>
           <Button onClick={resetForm} variant="outline" className="w-full">
            <ArrowLeft className="mr-2 h-4 w-4" /> Start a New Application
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <Button variant="ghost" size="sm" className="absolute top-4 left-4 h-8 w-auto px-2" onClick={() => setStep('welcome')}>
          <ArrowLeft className="mr-1 h-4 w-4" /> Back
        </Button>
        <CardTitle className="pt-8 text-center font-headline text-3xl">Loan Application</CardTitle>
        <CardDescription className="text-center">
          Please fill in your details below.
        </CardDescription>
      </CardHeader>
      <form action={formAction} ref={formRef}>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <div className="relative">
              <Input id="name" name="name" placeholder="e.g. Ramesh Kumar" required className="pr-10"/>
              <Mic className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Loan Amount (₹)</Label>
            <div className="relative">
              <Input id="amount" name="amount" type="number" placeholder="e.g. 10000" required className="pr-10"/>
               <Mic className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="smsFile">Upload SMS History File</Label>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="ghost" size="sm" className="text-xs text-accent-foreground/80">
                    <HelpCircle className="mr-1 h-3 w-3" /> How?
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>How to get your SMS history</AlertDialogTitle>
                    <AlertDialogDescription className="space-y-2 pt-2">
                       <p>You can use an "SMS Backup & Restore" app from the app store to export your SMS messages to a text file.</p>
                       <p>1. Download an SMS backup app.</p>
                       <p>2. Follow the app's instructions to create a backup.</p>
                       <p>3. Choose to export as a plain text (.txt) or XML (.xml) file.</p>
                       <p>4. Upload that file here.</p>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogAction>Got it!</AlertDialogAction>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            <div className="relative">
              <Label htmlFor="smsFile" className="flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-input bg-background/50 transition-colors hover:bg-accent/20">
                 <Upload className="h-8 w-8 text-muted-foreground" />
                 <span className="mt-2 text-center text-sm text-muted-foreground">{fileName || 'Click to upload .txt or .xml file'}</span>
              </Label>
              <Input id="smsFile" name="smsFile" type="file" accept=".txt,.xml" required className="sr-only" onChange={handleFileChange} />
            </div>
          </div>
          
          {state?.status === 'error' && state.message && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <SubmitButton />
          <p className="w-full text-center text-xs text-muted-foreground">
            By submitting, you agree to our terms and privacy policy.
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
