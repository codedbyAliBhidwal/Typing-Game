import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Types
interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  score: number;
  wordsTyped: number;
  correctChars: number;
}

interface Cloud {
  id: number;
  position: number;
  lane: number;
}

type Difficulty = "easy" | "normal" | "hard";
type GameTime = 30 | 60 | 120 | 300;
type GamePhase = "difficulty" | "time" | "playing" | "ended";

// Constants
const wordsByDifficulty = {
  easy: ["fly", "sky", "air", "sun", "jet", "up", "go", "run", "top", "win", "ace", "day", "hot", "ice", "joy"],
  normal: ["cloud", "pilot", "glide", "soar", "swift", "hover", "drift", "breeze", "flight", "wings", "storm", "vapor", "climb", "cruise", "speed"],
  hard: ["aviation", "altitude", "propeller", "turbulence", "aerodynamic", "atmosphere", "helicopter", "navigation", "trajectory", "stratosphere", "acceleration", "aeronautics", "meteorology"]
};

const difficultySettings = {
  easy: { gravityRate: 0.3, boostAmount: 12, penaltyAmount: 3 },
  normal: { gravityRate: 0.5, boostAmount: 10, penaltyAmount: 5 },
  hard: { gravityRate: 0.8, boostAmount: 8, penaltyAmount: 8 }
};

const difficulties: { value: Difficulty; label: string; description: string; color: string }[] = [
  { value: "easy", label: "Easy", description: "Short words, slow gravity", color: "bg-success hover:bg-success/80 box-glow-success" },
  { value: "normal", label: "Normal", description: "Mixed words, medium gravity", color: "bg-primary hover:bg-primary/80 box-glow-primary" },
  { value: "hard", label: "Hard", description: "Long words, fast gravity", color: "bg-destructive hover:bg-destructive/80" },
];

const times: { value: GameTime; label: string }[] = [
  { value: 30, label: "30 Seconds" },
  { value: 60, label: "1 Minute" },
  { value: 120, label: "2 Minutes" },
  { value: 300, label: "5 Minutes" },
];

// Results Modal Component
const ResultsModal = ({ 
  isOpen, 
  onPlayAgain, 
  onBack,
  stats, 
  difficulty 
}: { 
  isOpen: boolean; 
  onPlayAgain: () => void; 
  onBack: () => void;
  stats: TypingStats; 
  difficulty: string;
}) => {
  const getPerformanceLevel = () => {
    if (stats.wpm >= 80 && stats.accuracy >= 95) return { label: "Ace Pilot", emoji: "🏆", color: "text-accent" };
    if (stats.wpm >= 60 && stats.accuracy >= 85) return { label: "Skilled Aviator", emoji: "✈️", color: "text-success" };
    if (stats.wpm >= 40 && stats.accuracy >= 75) return { label: "Co-Pilot", emoji: "🛩️", color: "text-primary" };
    return { label: "Trainee", emoji: "📚", color: "text-muted-foreground" };
  };

  const performance = getPerformanceLevel();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="bg-card border-primary/30 max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-center text-primary text-glow-primary">
            ✈️ Flight Complete!
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Performance Badge */}
          <div className="text-center">
            <span className="text-4xl mb-2 block">{performance.emoji}</span>
            <p className={`text-3xl font-display font-bold ${performance.color}`}>
              {performance.label}
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Difficulty: {difficulty}
            </p>
          </div>

          {/* Main Stats Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted/50 rounded-lg p-4 text-center border border-primary/20">
              <p className="text-4xl font-display font-bold text-primary">{stats.wpm}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Words/Min</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-center border border-success/20">
              <p className="text-4xl font-display font-bold text-success">{stats.accuracy}%</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Accuracy</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-center border border-accent/20">
              <p className="text-4xl font-display font-bold text-accent">{stats.score}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Final Score</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-center border border-destructive/20">
              <p className="text-4xl font-display font-bold text-destructive">{stats.errors}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Errors</p>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="bg-muted/30 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Flight Time</span>
              <span className="font-bold text-foreground">{formatTime(stats.timeElapsed)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Words Completed</span>
              <span className="font-bold text-foreground">{stats.wordsTyped}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Characters Typed</span>
              <span className="font-bold text-foreground">{stats.correctChars}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              onClick={onBack} 
              variant="outline"
              className="flex-1 font-display h-12 border-muted-foreground/30 hover:bg-muted"
            >
              ← Back
            </Button>
            <Button 
              onClick={onPlayAgain} 
              className="flex-1 font-display text-lg h-12 bg-primary hover:bg-primary/80 box-glow-primary"
            >
              Fly Again
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Main Component
export const SkyTyper = () => {
  const [phase, setPhase] = useState<GamePhase>("difficulty");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [gameTime, setGameTime] = useState<GameTime>(60);
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [errors, setErrors] = useState(0);
  const [altitude, setAltitude] = useState(50);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const [clouds, setClouds] = useState<Cloud[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const words = wordsByDifficulty[difficulty];
  const settings = difficultySettings[difficulty];

  const getNextWord = useCallback(() => {
    return words[Math.floor(Math.random() * words.length)];
  }, [words]);

  // Cloud animation
  useEffect(() => {
    if (phase !== "playing") return;

    const interval = setInterval(() => {
      setClouds(prev => prev.map(c => ({
        ...c,
        position: c.position - 1.5
      })).filter(c => c.position > -15));

      if (Math.random() > 0.97) {
        setClouds(prev => [...prev, {
          id: Date.now(),
          position: 110,
          lane: Math.floor(Math.random() * 4)
        }]);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [phase]);

  // Timer countdown
  useEffect(() => {
    if (phase !== "playing") return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase]);

  // Gravity effect
  useEffect(() => {
    if (phase !== "playing") return;

    const gravity = setInterval(() => {
      setAltitude(prev => {
        const newAlt = prev - settings.gravityRate;
        if (newAlt <= 0) {
          endGame();
          return 0;
        }
        return newAlt;
      });
    }, 100);

    return () => clearInterval(gravity);
  }, [phase, settings.gravityRate]);

  const handleDifficultySelect = (diff: Difficulty) => {
    setDifficulty(diff);
    setPhase("time");
  };

  const handleTimeSelect = (time: GameTime) => {
    setGameTime(time);
    startGame(time);
  };

  const startGame = (time: GameTime) => {
    setPhase("playing");
    setScore(0);
    setWordsTyped(0);
    setCorrectChars(0);
    setTotalChars(0);
    setErrors(0);
    setAltitude(50);
    setTimeRemaining(time);
    setInput("");
    setClouds([]);
    setStats(null);
    setCurrentWord(getNextWord());
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const endGame = useCallback(() => {
    setPhase("ended");
    const elapsedSeconds = gameTime - timeRemaining;
    const elapsedMinutes = elapsedSeconds / 60;
    
    const wpm = elapsedMinutes > 0 ? Math.round((correctChars / 5) / elapsedMinutes) : 0;
    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;
    const finalScore = Math.round((wpm * (accuracy / 100)) + (wordsTyped * 5));

    setStats({
      wpm,
      accuracy,
      errors,
      timeElapsed: elapsedSeconds,
      score: finalScore,
      wordsTyped,
      correctChars
    });
  }, [gameTime, timeRemaining, correctChars, totalChars, wordsTyped, errors]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);
    setTotalChars(prev => prev + 1);

    if (currentWord.startsWith(value)) {
      if (value === currentWord) {
        setWordsTyped(prev => prev + 1);
        setCorrectChars(prev => prev + currentWord.length);
        setScore(prev => prev + currentWord.length * 2);
        setAltitude(prev => Math.min(prev + settings.boostAmount, 100));
        setInput("");
        setCurrentWord(getNextWord());
      }
    } else {
      setErrors(prev => prev + 1);
      setAltitude(prev => Math.max(prev - settings.penaltyAmount, 0));
      setInput("");
    }
  };

  const handlePlayAgain = () => {
    startGame(gameTime);
  };

  const handleBack = () => {
    setPhase("difficulty");
    setStats(null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const elapsedSeconds = gameTime - timeRemaining;
  const elapsedMinutes = elapsedSeconds / 60;
  const liveWpm = elapsedMinutes > 0 ? Math.round((correctChars / 5) / elapsedMinutes) : 0;
  const liveAccuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 100;

  const getAltitudeColor = () => {
    if (altitude > 70) return "from-success to-success/60";
    if (altitude > 40) return "from-warning to-warning/60";
    return "from-destructive to-destructive/60";
  };

  const getSkyGradient = () => {
    if (altitude > 70) return "from-indigo-900 via-purple-800 to-violet-700";
    if (altitude > 40) return "from-sky-700 via-blue-600 to-cyan-500";
    return "from-orange-600 via-amber-500 to-yellow-400";
  };

  return (
    <div className={`min-h-screen bg-gradient-to-b ${phase === "playing" ? getSkyGradient() : "from-background to-muted"} transition-all duration-1000`}>
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-display text-5xl md:text-6xl font-bold text-primary text-glow-primary mb-2 animate-fly-in">
              ✈️ Sky Typer
            </h1>
            <p className="text-muted-foreground font-body">
              Type words to keep your plane soaring!
            </p>
          </div>

          {/* Game Card */}
          <div className="bg-card/95 backdrop-blur-xl rounded-2xl border border-primary/20 shadow-2xl p-6 md:p-8">
            
            {/* Difficulty Selection */}
            {phase === "difficulty" && (
              <div className="text-center space-y-8">
                <div>
                  <h2 className="font-display text-2xl text-primary text-glow-primary mb-2">
                    Select Difficulty
                  </h2>
                  <p className="text-muted-foreground">Choose your flight challenge</p>
                </div>
                <div className="grid gap-4 max-w-sm mx-auto">
                  {difficulties.map((diff) => (
                    <Button
                      key={diff.value}
                      onClick={() => handleDifficultySelect(diff.value)}
                      className={`h-20 flex flex-col items-center justify-center font-display ${diff.color}`}
                    >
                      <span className="text-xl font-bold">{diff.label}</span>
                      <span className="text-xs opacity-80 font-body">{diff.description}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Time Selection */}
            {phase === "time" && (
              <div className="text-center space-y-8">
                <div>
                  <h2 className="font-display text-2xl text-primary text-glow-primary mb-2">
                    Select Flight Duration
                  </h2>
                  <p className="text-muted-foreground">How long will you fly?</p>
                </div>
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                  {times.map((time) => (
                    <Button
                      key={time.value}
                      onClick={() => handleTimeSelect(time.value)}
                      variant="outline"
                      className="h-20 flex flex-col items-center justify-center font-display border-primary/50 hover:bg-primary/20 hover:border-primary"
                    >
                      <span className="text-2xl font-bold text-primary">{time.value}s</span>
                      <span className="text-xs text-muted-foreground font-body">{time.label}</span>
                    </Button>
                  ))}
                </div>
                <Button
                  onClick={() => setPhase("difficulty")}
                  variant="ghost"
                  className="text-muted-foreground hover:text-foreground"
                >
                  ← Back to Difficulty
                </Button>
              </div>
            )}

            {/* Playing Phase */}
            {phase === "playing" && (
              <>
                {/* Stats Bar */}
                <div className="grid grid-cols-4 gap-2 md:gap-4 mb-6">
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <p className="font-display text-xl md:text-2xl font-bold text-primary">{liveWpm}</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">WPM</p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <p className="font-display text-xl md:text-2xl font-bold text-success">{liveAccuracy}%</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Accuracy</p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <p className="font-display text-xl md:text-2xl font-bold text-accent">{score}</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Score</p>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <p className={`font-display text-xl md:text-2xl font-bold ${timeRemaining <= 10 ? 'text-destructive animate-pulse' : 'text-foreground'}`}>
                      {formatTime(timeRemaining)}
                    </p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Time</p>
                  </div>
                </div>

                {/* Sky Area */}
                <div className="relative h-48 md:h-64 bg-gradient-to-b from-sky-mid/30 to-sky-low/20 rounded-xl overflow-hidden border border-primary/20 mb-6">
                  {clouds.map(cloud => (
                    <div
                      key={cloud.id}
                      className="absolute text-3xl md:text-4xl opacity-60 transition-all"
                      style={{ left: `${cloud.position}%`, top: `${cloud.lane * 22 + 5}%` }}
                    >
                      ☁️
                    </div>
                  ))}

                  <div 
                    className="absolute left-1/4 text-4xl md:text-5xl transition-all duration-300 drop-shadow-lg"
                    style={{ 
                      top: `${Math.max(5, Math.min(85, 100 - altitude))}%`,
                      transform: `rotate(${altitude > 60 ? -15 : altitude < 30 ? 15 : 0}deg)`
                    }}
                  >
                    ✈️
                  </div>

                  {altitude < 25 && (
                    <div className="absolute bottom-0 left-0 right-0 h-10 bg-destructive/70 flex items-center justify-center text-destructive-foreground font-display font-bold text-sm animate-pulse">
                      ⚠️ DANGER! Pull up!
                    </div>
                  )}

                  <div className="absolute right-2 top-2 bottom-2 w-3 bg-muted/50 rounded-full overflow-hidden">
                    <div 
                      className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${getAltitudeColor()} transition-all duration-300 rounded-full`}
                      style={{ height: `${altitude}%` }}
                    />
                  </div>
                </div>

                {/* Word Display */}
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground mb-3 font-body">Type this word:</p>
                  <div className="relative inline-block">
                    <p className="font-display text-4xl md:text-6xl font-bold text-primary text-glow-primary tracking-wider">
                      {currentWord.split('').map((char, i) => (
                        <span key={i} className={i < input.length ? 'text-success' : ''}>
                          {char}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>

                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center font-display text-2xl md:text-3xl h-16 md:h-20 bg-muted/50 border-primary/30 focus:border-primary focus:ring-primary"
                  autoFocus
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />

                <div className="flex justify-center gap-6 mt-4 text-sm text-muted-foreground">
                  <span>Words: <span className="text-foreground font-bold">{wordsTyped}</span></span>
                  <span>Errors: <span className="text-destructive font-bold">{errors}</span></span>
                  <span>Altitude: <span className="text-primary font-bold">{Math.round(altitude)}%</span></span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Results Modal */}
      {stats && (
        <ResultsModal
          isOpen={phase === "ended"}
          onPlayAgain={handlePlayAgain}
          onBack={handleBack}
          stats={stats}
          difficulty={difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
        />
      )}
    </div>
  );
};
