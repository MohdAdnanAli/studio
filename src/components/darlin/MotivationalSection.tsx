"use client";

import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generateMotivationalMessage, type MotivationalStartInput } from '@/ai/flows/motivational-start';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface MotivationalSectionProps {
  userName: string;
  userGoals: string; // Comma-separated string of goals
  className?: string;
}

export function MotivationalSection({ userName, userGoals, className }: MotivationalSectionProps) {
  const [motivation, setMotivation] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const fetchMotivation = async () => {
    setIsLoading(true);
    setMotivation('');
    try {
      const input: MotivationalStartInput = { userName, userGoals };
      const result = await generateMotivationalMessage(input);
      setMotivation(result.message);
    } catch (error) {
      console.error('Error generating motivational message:', error);
      toast({
        title: "Error",
        description: "Could not generate motivational message. Please try again.",
        variant: "destructive",
      });
      setMotivation('Could not load a motivational message right now. But remember, you got this!');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Fetch motivation on initial load
  useEffect(() => {
    fetchMotivation();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userName, userGoals]);


  return (
    <Card className={cn("shadow-lg", className)}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Sparkles className="h-6 w-6 mr-2 text-accent" />
          Daily Kickstart
        </CardTitle>
        <CardDescription>
          Start your day with a positive boost!
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={fetchMotivation} disabled={isLoading} className="mb-4">
          {isLoading ? 'Getting fresh motivation...' : "Good morning, let's set up today"}
          <Sparkles className="ml-2 h-4 w-4" />
        </Button>
        {isLoading && <p className="text-muted-foreground">Loading...</p>}
        {motivation && !isLoading && (
          <blockquote className="mt-4 border-l-4 border-primary pl-4 italic text-foreground">
            {motivation}
          </blockquote>
        )}
      </CardContent>
    </Card>
  );
}
