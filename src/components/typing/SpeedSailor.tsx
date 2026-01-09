import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ArrowLeft, Zap, Target, AlertCircle, Timer, Trophy, Clock, RotateCcw, Home, Anchor, Ship, Sailboat } from "lucide-react";

interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  score: number;
}

type Difficulty = "easy" | "normal" | "hard";
type GamePhase = "difficulty" | "time" | "playing" | "ended";

const wordsByDifficulty = {
  easy: [
    "sail", "wave", "sea", "boat", "wind", "fish", "sun", "sky", "blue", "swim",
    "dock", "port", "ship", "net", "oar", "bay", "cove", "reef", "sand", "foam"
  ],
  normal: [
    "ocean", "anchor", "voyage", "marina", "harbor", "island", "captain", "compass",
    "current", "horizon", "sailing", "weather", "coastal", "seafood", "dolphin",
    "pelican", "seagull", "fishing", "snorkel", "surfing"
  ],
  hard: [
    "navigation", "lighthouse", "archipelago", "catamaran", "schooner", "submarine",
    "hydroplane", "whirlpool", "undertow", "starboard", "portside", "quarterdeck",
    "bowsprit", "figurehead", "mainsail", "spinnaker", "anchorage", "breakwater"
  ]
};

// Difficulty Dialog Component
const DifficultyDialog = ({ isOpen, onSelect }: { isOpen: boolean; onSelect: (difficulty: Difficulty) => void }) => {
  const difficulties = [
    { value: "easy" as Difficulty, label: "Easy", description: "Short words, relaxed pace", icon: Anchor, color: "text-green-500" },
    { value: "normal" as Difficulty, label: "Normal", description: "Mixed words, moderate pace", icon: Sailboat, color: "text-primary" },
    { value: "hard" as Difficulty, label: "Hard", description: "Long words, fast pace", icon: Ship, color: "text-destructive" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md bg-card border-border shadow-card">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center text-gradient-ocean">Choose Difficulty ⚓</DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">Select your sailing challenge level</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-4">
          {difficulties.map((diff) => (
            <Button
              key={diff.value}
              variant="glass"
              className="w-full h-auto py-4 flex items-center justify-start gap-4 hover:border-primary/50"
              onClick={() => onSelect(diff.value)}
            >
              <div className={`p-3 rounded-lg bg-muted ${diff.color}`}>
                <diff.icon className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-bold text-foreground">{diff.label}</p>
                <p className="text-sm text-muted-foreground">{diff.description}</p>
              </div>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Time Dialog Component
const TimeDialog = ({ isOpen, onSelect }: { isOpen: boolean; onSelect: (seconds: number) => void }) => {
  const times = [
    { value: 30, label: "30 Seconds", description: "Quick sprint" },
    { value: 60, label: "1 Minute", description: "Short voyage" },
    { value: 120, label: "2 Minutes", description: "Standard run" },
    { value: 300, label: "5 Minutes", description: "Marathon sail" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md bg-card border-border shadow-card">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center text-gradient-ocean">Select Duration ⏱️</DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">How long will you sail?</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 py-4">
          {times.map((time) => (
            <Button
              key={time.value}
              variant="glass"
              className="h-auto py-4 flex flex-col items-center gap-2 hover:border-primary/50"
              onClick={() => onSelect(time.value)}
            >
              <Clock className="w-6 h-6 text-primary" />
              <p className="font-bold text-foreground">{time.label}</p>
              <p className="text-xs text-muted-foreground">{time.description}</p>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Results Modal Component
const ResultsModal = ({ isOpen, onPlayAgain, onBack, stats, difficulty }: { 
  isOpen: boolean; 
  onPlayAgain: () => void; 
  onBack: () => void; 
  stats: TypingStats; 
  difficulty: string;
}) => {
  const getPerformanceMessage = () => {
    if (stats.wpm >= 80 && stats.accuracy >= 95) return "Outstanding! You're a true Speed Sailor! ⚓";
    if (stats.wpm >= 60 && stats.accuracy >= 90) return "Excellent! Smooth sailing ahead! 🌊";
    if (stats.wpm >= 40 && stats.accuracy >= 80) return "Good job! Keep practicing! ⛵";
    return "Nice try! Every voyage starts somewhere! 🚢";
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md bg-card border-border shadow-card">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center text-gradient-ocean">Voyage Complete! 🏆</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <p className="text-center text-muted-foreground font-medium">{getPerformanceMessage()}</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted/50 rounded-xl p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Zap className="w-5 h-5 text-primary" />
                <span className="text-sm text-muted-foreground">Speed</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{stats.wpm}</p>
              <p className="text-xs text-muted-foreground">WPM</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Target className="w-5 h-5 text-secondary" />
                <span className="text-sm text-muted-foreground">Accuracy</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{stats.accuracy}%</p>
              <p className="text-xs text-muted-foreground">correct</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-accent" />
                <span className="text-sm text-muted-foreground">Time</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{formatTime(stats.timeElapsed)}</p>
              <p className="text-xs text-muted-foreground">elapsed</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Trophy className="w-5 h-5 text-sun" />
                <span className="text-sm text-muted-foreground">Score</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{stats.score}</p>
              <p className="text-xs text-muted-foreground">points</p>
            </div>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            <p>Difficulty: <span className="font-semibold text-foreground capitalize">{difficulty}</span></p>
            <p>Errors: <span className="font-semibold text-destructive">{stats.errors}</span></p>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onBack} className="flex-1 gap-2">
              <Home className="w-4 h-4" />
              Back
            </Button>
            <Button variant="ocean" onClick={onPlayAgain} className="flex-1 gap-2">
              <RotateCcw className="w-4 h-4" />
              Play Again
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Main SpeedSailor Component
export const SpeedSailor = ({ onBack }: { onBack: () => void }) => {
  const [gamePhase, setGamePhase] = useState<GamePhase>("difficulty");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [timeLimit, setTimeLimit] = useState(60);
  const [timeRemaining, setTimeRemaining] = useState(60);
  
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [totalCharsTyped, setTotalCharsTyped] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const [obstacles, setObstacles] = useState<{ id: number; position: number }[]>([]);
  const [boatPosition, setBoatPosition] = useState(10);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const words = wordsByDifficulty[difficulty];

  useEffect(() => {
    if (gamePhase === "playing" && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            endGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gamePhase, timeRemaining]);

  useEffect(() => {
    if (gamePhase === "playing") {
      const interval = setInterval(() => {
        setObstacles((prev) =>
          prev.map((obs) => ({ ...obs, position: obs.position - 2 })).filter((obs) => obs.position > -10)
        );
      }, 100);
      return () => clearInterval(interval);
    }
  }, [gamePhase]);

  const getNextWord = useCallback(() => words[Math.floor(Math.random() * words.length)], [words]);

  const handleDifficultySelect = (diff: Difficulty) => {
    setDifficulty(diff);
    setGamePhase("time");
  };

  const handleTimeSelect = (seconds: number) => {
    setTimeLimit(seconds);
    setTimeRemaining(seconds);
    startGame();
  };

  const startGame = () => {
    setGamePhase("playing");
    setScore(0);
    setWordsTyped(0);
    setTotalCharsTyped(0);
    setCorrectChars(0);
    setErrors(0);
    setInput("");
    setObstacles([]);
    setBoatPosition(10);
    setStartTime(Date.now());
    setCurrentWord(getNextWord());
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const endGame = useCallback(() => {
    setGamePhase("ended");
    const timeElapsed = startTime ? Math.round((Date.now() - startTime) / 1000) : timeLimit;
    const minutes = timeElapsed / 60;
    const wpm = minutes > 0 ? Math.round((correctChars / 5) / minutes) : 0;
    const accuracy = totalCharsTyped > 0 ? Math.round((correctChars / totalCharsTyped) * 100) : 0;
    const finalScore = Math.round(wordsTyped * 10 + (wpm * accuracy) / 10);

    setStats({
      wpm: Math.max(0, wpm),
      accuracy: Math.min(100, Math.max(0, accuracy)),
      errors,
      timeElapsed,
      score: finalScore,
    });
  }, [startTime, timeLimit, correctChars, totalCharsTyped, wordsTyped, errors]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);
    setTotalCharsTyped((prev) => prev + 1);

    if (value === currentWord) {
      setWordsTyped((prev) => prev + 1);
      setCorrectChars((prev) => prev + currentWord.length);
      setScore((prev) => prev + currentWord.length * 2);
      setBoatPosition((prev) => Math.min(prev + 3, 85));
      setInput("");
      setCurrentWord(getNextWord());
      if (Math.random() > 0.6) {
        setObstacles((prev) => [...prev, { id: Date.now(), position: 100 }]);
      }
    } else if (value.length > 0 && !currentWord.startsWith(value)) {
      setErrors((prev) => prev + 1);
      setBoatPosition((prev) => Math.max(prev - 1, 5));
    }
  };

  const handlePlayAgain = () => {
    setStats(null);
    setGamePhase("difficulty");
  };

  const handleBack = () => {
    setStats(null);
    setGamePhase("difficulty");
    onBack();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getLiveWpm = () => {
    if (!startTime || gamePhase !== "playing") return 0;
    const elapsed = (Date.now() - startTime) / 1000 / 60;
    if (elapsed < 0.05) return 0;
    return Math.round((correctChars / 5) / elapsed);
  };

  const getLiveAccuracy = () => {
    if (totalCharsTyped === 0) return 100;
    return Math.round((correctChars / totalCharsTyped) * 100);
  };

  return (
    <div className="relative min-h-screen ocean-gradient flex items-center justify-center p-4">
      {gamePhase === "playing" && (
        <Button onClick={handleBack} variant="glass" className="absolute top-4 left-4 gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      )}

      <div className="max-w-4xl w-full">
        <div className="bg-card/95 backdrop-blur-sm rounded-2xl p-8 shadow-card">
          <h1 className="text-4xl font-extrabold text-center mb-2 text-gradient-ocean">Speed Sailor ⛵</h1>
          <p className="text-center text-muted-foreground mb-8">Navigate the ocean by typing accurately!</p>

          {gamePhase === "playing" && (
            <>
              <div className="mb-6 grid grid-cols-4 gap-4">
                <div className="bg-muted/50 rounded-xl p-3 text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Zap className="w-4 h-4 text-primary" />
                    <span className="text-xs text-muted-foreground">WPM</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground">{getLiveWpm()}</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3 text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Target className="w-4 h-4 text-secondary" />
                    <span className="text-xs text-muted-foreground">Accuracy</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground">{getLiveAccuracy()}%</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3 text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <AlertCircle className="w-4 h-4 text-destructive" />
                    <span className="text-xs text-muted-foreground">Errors</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground">{errors}</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3 text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Timer className="w-4 h-4 text-accent" />
                    <span className="text-xs text-muted-foreground">Time</span>
                  </div>
                  <p className={`text-2xl font-bold ${timeRemaining <= 10 ? "text-destructive" : "text-foreground"}`}>
                    {formatTime(timeRemaining)}
                  </p>
                </div>
              </div>

              <div className="mb-8 h-40 relative sky-gradient rounded-xl overflow-hidden border-4 border-primary/30">
                <div className="absolute bottom-0 left-0 right-0 h-20 bg-ocean-light/60 rounded-t-full animate-wave" />
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-ocean-dark/40 rounded-t-full animate-wave" style={{ animationDelay: "0.5s" }} />
                {obstacles.map((obs) => (
                  <div key={obs.id} className="absolute bottom-8 text-3xl transition-all duration-100" style={{ right: `${obs.position}%` }}>🏝️</div>
                ))}
                <div className="absolute bottom-6 text-5xl animate-bobbing transition-all duration-500" style={{ left: `${boatPosition}%` }}>⛵</div>
                <div className="absolute right-4 bottom-8 text-4xl">🏁</div>
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-muted-foreground mb-3">Type this word:</p>
                <div className="mb-4">
                  <span className="text-4xl md:text-5xl font-bold font-mono tracking-wider">
                    {currentWord.split("").map((char, i) => (
                      <span key={i} className={i < input.length ? (input[i] === char ? "text-green-500" : "text-destructive") : "text-foreground"}>
                        {char}
                      </span>
                    ))}
                  </span>
                </div>
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center text-xl font-mono h-14 max-w-md mx-auto bg-muted/50 border-2 border-primary/30 focus:border-primary"
                  autoFocus
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Words: {wordsTyped}</span>
                  <span>Score: {score}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-secondary h-3 rounded-full transition-all duration-300" style={{ width: `${Math.min((wordsTyped / (timeLimit / 3)) * 100, 100)}%` }} />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <DifficultyDialog isOpen={gamePhase === "difficulty"} onSelect={handleDifficultySelect} />
      <TimeDialog isOpen={gamePhase === "time"} onSelect={handleTimeSelect} />
      {stats && <ResultsModal isOpen={gamePhase === "ended"} onPlayAgain={handlePlayAgain} onBack={handleBack} stats={stats} difficulty={difficulty} />}
    </div>
  );
};
