import { HandCoins } from 'lucide-react';

export function Header() {
  return (
    <header className="flex items-center justify-center gap-4 text-center">
      <HandCoins className="h-10 w-10 text-primary" />
      <div>
        <h1 className="text-4xl font-headline font-bold tracking-tight text-foreground sm:text-5xl">
          grama贷
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          (Village Credit)
        </p>
      </div>
    </header>
  );
}
