import { Header } from '@/components/header';
import { LoanApplication } from '@/components/loan-application';
import { AppFooter } from '@/components/footer';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-start pt-6 sm:pt-12">
      <main className="flex w-full max-w-2xl flex-grow flex-col items-center px-4">
        <Header />
        <div className="w-full py-8">
          <LoanApplication />
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
