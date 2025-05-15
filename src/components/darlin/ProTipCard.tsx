
"use client";

import { Lightbulb } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ProTipCardProps {
  className?: string;
}

export function ProTipCard({ className }: ProTipCardProps) {
  const tip = "Break down large tasks into smaller, manageable steps. This makes them less daunting and helps build momentum!";

  return (
    <Card className={cn("shadow-lg", className)}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Lightbulb className="h-6 w-6 mr-2 text-accent" />
          Pro Tip
        </CardTitle>
        <CardDescription>
          A quick tip to boost your productivity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-foreground">
          {tip}
        </p>
      </CardContent>
    </Card>
  );
}
