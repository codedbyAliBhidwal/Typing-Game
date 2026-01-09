import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trophy, Zap, Target, Clock, Award } from "lucide-react";

interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  score: number;
}

interface ResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToMenu?: () => void;
  stats: TypingStats;
  mode: "practice" | "balloon" | "Type Racer" | "Speed Sailor" | "Word Defender" | "Sky Typer" | "Express Typer" | "Space Typer" | "Typing Ninja Battle" | "Deep Sea Typer" | "Moto Typer" | "Dragon Rider" | "Skate Typer" | "Spell Caster" | "Pizza Rush" | "Type & Shoot";
}

export const ResultsModal = ({ isOpen, onClose, onBackToMenu, stats, mode }: ResultsModalProps) => {
  const getStars = () => {
    if (stats.accuracy >= 95 && stats.wpm >= 60) return 3;
    if (stats.accuracy >= 85 && stats.wpm >= 40) return 2;
    return 1;
  };

  const stars = getStars();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-3xl font-heading text-center text-foreground">
            {mode === "practice" ? "Practice Complete!" : "Game Over!"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-6">
          {/* Stars */}
          <div className="flex justify-center gap-2">
            {[1, 2, 3].map((star) => (
              <Trophy
                key={star}
                className={`h-12 w-12 ${
                  star <= stars ? "text-yellow-400 fill-yellow-400" : "text-muted"
                }`}
              />
            ))}
          </div>

          {/* Main Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-primary/10 p-6 rounded-xl text-center border-2 border-primary">
              <Zap className="h-8 w-8 text-primary mx-auto mb-2" />
              <p className="text-sm text-muted-foreground mb-1">Speed</p>
              <p className="text-4xl font-heading font-bold text-primary">{stats.wpm}</p>
              <p className="text-sm text-muted-foreground">WPM</p>
            </div>

            <div className="bg-accent/10 p-6 rounded-xl text-center border-2 border-accent">
              <Target className="h-8 w-8 text-accent mx-auto mb-2" />
              <p className="text-sm text-muted-foreground mb-1">Accuracy</p>
              <p className="text-4xl font-heading font-bold text-accent">{stats.accuracy}%</p>
              <p className="text-sm text-muted-foreground">Correct</p>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-background/50 p-4 rounded-xl text-center">
              <Clock className="h-6 w-6 text-foreground mx-auto mb-2" />
              <p className="text-xl font-heading font-bold text-foreground">{stats.timeElapsed}s</p>
              <p className="text-xs text-muted-foreground">Time</p>
            </div>

            <div className="bg-background/50 p-4 rounded-xl text-center">
              <Award className="h-6 w-6 text-secondary mx-auto mb-2" />
              <p className="text-xl font-heading font-bold text-foreground">{stats.score}</p>
              <p className="text-xs text-muted-foreground">Score</p>
            </div>

            <div className="bg-background/50 p-4 rounded-xl text-center">
              <Target className="h-6 w-6 text-destructive mx-auto mb-2" />
              <p className="text-xl font-heading font-bold text-foreground">{stats.errors}</p>
              <p className="text-xs text-muted-foreground">Errors</p>
            </div>
          </div>

          {/* Performance Message */}
          <div className="bg-gradient-to-r from-primary/20 to-secondary/20 p-4 rounded-xl text-center">
            <p className="font-heading text-lg text-foreground">
              {stats.wpm >= 60 && stats.accuracy >= 95
                ? "🎉 Outstanding! You're a typing ninja!"
                : stats.wpm >= 40 && stats.accuracy >= 85
                ? "👏 Great job! Keep practicing!"
                : "💪 Good effort! Practice makes perfect!"}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              onClick={onClose}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg font-heading"
            >
              Try Again
            </Button>
            {onBackToMenu && (
              <Button
                onClick={onBackToMenu}
                variant="outline"
                className="flex-1 py-6 text-lg font-heading"
              >
                Back to Menu
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
