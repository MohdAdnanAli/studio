import { Zap } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-card border-b">
      <div className="container mx-auto px-4 py-4 flex items-center">
        <Zap className="h-8 w-8 text-primary mr-2" />
        <h1 className="text-3xl font-bold text-primary">Darlin'</h1>
        <p className="ml-3 text-muted-foreground">Make your days count.</p>
      </div>
    </header>
  );
}
