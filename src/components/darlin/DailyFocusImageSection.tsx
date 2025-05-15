
"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Image as ImageIcon, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generateDailyFocusImage, type DailyFocusImageInput } from '@/ai/flows/daily-focus-image-flow';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface DailyFocusImageSectionProps {
  userGoals: string;
  className?: string;
}

export function DailyFocusImageSection({ userGoals, className }: DailyFocusImageSectionProps) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const { toast } = useToast();

  const handleGenerateImage = async () => {
    setIsLoading(true);
    setImageUrl('');
    setError('');
    try {
      const input: DailyFocusImageInput = { userGoals };
      const result = await generateDailyFocusImage(input);
      setImageUrl(result.imageUrl);
    } catch (err) {
      console.error('Error generating focus image:', err);
      const errorMessage = err instanceof Error ? err.message : "Could not generate focus image. Please try again.";
      setError(errorMessage);
      toast({
        title: "Image Generation Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Automatically generate image on component mount if goals are present
  useEffect(() => {
    if (userGoals) {
      handleGenerateImage();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userGoals]);


  return (
    <Card className={cn("shadow-lg", className)}>
      <CardHeader>
        <CardTitle className="flex items-center">
          <ImageIcon className="h-6 w-6 mr-2 text-accent" />
          Daily Focus Image
        </CardTitle>
        <CardDescription>
          An AI-generated image to inspire your day based on your goals.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleGenerateImage} disabled={isLoading || !userGoals}>
          {isLoading ? 'Generating Image...' : 'Refresh Focus Image'}
        </Button>
        {isLoading && (
          <div className="w-full aspect-video bg-muted rounded-md flex items-center justify-center">
            <Skeleton className="h-full w-full rounded-md" />
          </div>
        )}
        {error && !isLoading && (
          <div className="mt-4 p-4 border border-destructive/50 rounded-md bg-destructive/10 text-destructive flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            <p>{error}</p>
          </div>
        )}
        {imageUrl && !isLoading && !error && (
          <div className="mt-4 border rounded-md overflow-hidden aspect-video relative bg-muted">
            <Image
              src={imageUrl}
              alt="AI-generated focus image based on user goals"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              style={{ objectFit: 'contain' }}
              data-ai-hint="inspiration abstract"
            />
          </div>
        )}
         {!userGoals && !isLoading && (
            <p className="text-muted-foreground">Enter your goals in other sections to generate a focus image.</p>
         )}
      </CardContent>
    </Card>
  );
}
