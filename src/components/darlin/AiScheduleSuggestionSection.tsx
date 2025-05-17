
"use client";

import { useState } from 'react';
import { Lightbulb, ListChecks } from 'lucide-react'; // Added ListChecks
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { generateSchedule, type GenerateScheduleInput } from '@/ai/flows/ai-schedule-generator';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface AiScheduleSuggestionSectionProps {
  className?: string;
}

export function AiScheduleSuggestionSection({ className }: AiScheduleSuggestionSectionProps) {
  const [goals, setGoals] = useState<string>('');
  const [priorities, setPriorities] = useState<string>('');
  const [timeAvailable, setTimeAvailable] = useState<string>('8 hours');
  const [suggestedSchedule, setSuggestedSchedule] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const handleGenerateSchedule = async () => {
    if (!goals || !priorities || !timeAvailable) {
      toast({
        title: "Missing Information",
        description: "Please fill in goals, priorities, and time available.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    setSuggestedSchedule('');
    try {
      const input: GenerateScheduleInput = { goals, priorities, timeAvailable };
      const result = await generateSchedule(input);
      setSuggestedSchedule(result.schedule);
    } catch (error) {
      console.error('Error generating schedule:', error);
      toast({
        title: "Error",
        description: "Could not generate schedule suggestion. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className={cn("shadow-lg", className)}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Lightbulb className="h-6 w-6 mr-2 text-accent" />
          AI Schedule Suggestion
        </CardTitle>
        <CardDescription>
          Let AI help you draft a productive day.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="goals">What are your main goals for today?</Label>
          <Textarea
            id="goals"
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="e.g., Finish React component, outline blog post, research new Java features"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="priorities">What are your top priorities?</Label>
          <Textarea
            id="priorities"
            value={priorities}
            onChange={(e) => setPriorities(e.target.value)}
            placeholder="e.g., 1. React component, 2. Interview prep, 3. Blog post"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="timeAvailable">How much time do you have available?</Label>
          <Input
            id="timeAvailable"
            value={timeAvailable}
            onChange={(e) => setTimeAvailable(e.target.value)}
            placeholder="e.g., 8 hours, from 9 AM to 5 PM"
            className="mt-1"
          />
        </div>
        <Button onClick={handleGenerateSchedule} disabled={isLoading}>
          {isLoading ? 'Generating...' : 'Get AI Schedule Suggestion'}
        </Button>
        {suggestedSchedule && (
          <div className="mt-6 pt-4 border-t">
            <h4 className="flex items-center text-lg font-semibold mb-3">
              <ListChecks className="h-5 w-5 mr-2 text-primary" />
              Suggested Schedule:
            </h4>
            <div className="p-4 border rounded-md bg-muted/70 shadow-inner">
              <pre className="whitespace-pre-wrap text-sm text-foreground/90 font-mono">
                {suggestedSchedule}
              </pre>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
