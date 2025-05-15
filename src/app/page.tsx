
import { Header } from '@/components/darlin/Header';
import { MotivationalSection } from '@/components/darlin/MotivationalSection';
import { AiScheduleSuggestionSection } from '@/components/darlin/AiScheduleSuggestionSection';
import { ProTipCard } from '@/components/darlin/ProTipCard';
import { RoadmapManager } from '@/components/darlin/RoadmapManager';
import { DailyFocusImageSection } from '@/components/darlin/DailyFocusImageSection';

// These values could eventually come from user settings or authentication
const MOCK_USER_NAME = "Valued User";
const MOCK_USER_GOALS = "learning new skills, completing project tasks, personal growth";

export default function DarlinPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 space-y-8">
        <MotivationalSection userName={MOCK_USER_NAME} userGoals={MOCK_USER_GOALS} className="card-hover-glow" />
        <DailyFocusImageSection userGoals={MOCK_USER_GOALS} className="card-hover-glow" />
        <ProTipCard className="card-hover-glow" />
        <AiScheduleSuggestionSection className="card-hover-glow" />
        <RoadmapManager /> {/* Glow effect is applied internally to Cards in RoadmapManager */}
      </main>
      <footer className="py-4 text-center text-sm text-muted-foreground border-t">
        Darlin' - Your AI Productivity Companion &copy; {new Date().getFullYear()}
        <br />
        <span>Connect with the developer: </span>
        <a href="https://t.me/jerrymanager_bot" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
          t.me/jerrymanager_bot
        </a>
      </footer>
    </div>
  );
}
