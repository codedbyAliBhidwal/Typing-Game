import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Zap, Target, Timer, Flag, Trophy, Clock, RotateCcw } from "lucide-react";

// ==================== RACE CAR COMPONENT ====================
interface RaceCarProps {
  color: "green" | "red" | "blue" | "orange";
  className?: string;
}

const colorMap = {
  green: {
    body: "fill-primary",
    accent: "fill-primary/80",
    window: "fill-accent/60",
  },
  red: {
    body: "fill-destructive",
    accent: "fill-destructive/80",
    window: "fill-accent/60",
  },
  blue: {
    body: "fill-accent",
    accent: "fill-accent/80",
    window: "fill-primary/60",
  },
  orange: {
    body: "fill-secondary",
    accent: "fill-secondary/80",
    window: "fill-accent/60",
  },
};

const RaceCar = ({ color, className }: RaceCarProps) => {
  const colors = colorMap[color];

  return (
    <svg
      viewBox="0 0 64 32"
      className={cn("w-16 h-8 drop-shadow-lg", className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8 20 L12 12 L24 8 L48 8 L56 14 L56 22 L8 22 Z"
        className={colors.body}
      />
      <path
        d="M18 12 L22 6 L38 6 L44 12 Z"
        className={colors.accent}
      />
      <path
        d="M20 11 L23 7 L36 7 L42 11 Z"
        className={colors.window}
      />
      <circle cx="16" cy="24" r="6" className="fill-muted-foreground" />
      <circle cx="16" cy="24" r="3" className="fill-muted" />
      <circle cx="48" cy="24" r="6" className="fill-muted-foreground" />
      <circle cx="48" cy="24" r="3" className="fill-muted" />
      <rect x="54" y="16" width="4" height="3" rx="1" className="fill-yellow-300" />
      <rect x="24" y="10" width="20" height="2" className="fill-foreground/20" />
    </svg>
  );
};

// ==================== RESULTS MODAL COMPONENT ====================
interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  score: number;
  rank: number;
}

interface ResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: TypingStats;
}

const ResultsModal = ({ isOpen, onClose, stats }: ResultsModalProps) => {
  const getRankText = (rank: number) => {
    if (rank === 1) return "🏆 1st Place!";
    if (rank === 2) return "🥈 2nd Place";
    if (rank === 3) return "🥉 3rd Place";
    return `${rank}th Place`;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return "text-yellow-400";
    if (rank === 2) return "text-gray-300";
    if (rank === 3) return "text-orange-400";
    return "text-muted-foreground";
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center font-racing text-2xl">
            Race Finished!
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="text-center">
            <p className={`text-4xl font-racing font-bold ${getRankColor(stats.rank)}`}>
              {getRankText(stats.rank)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="stat-card text-center">
              <Zap className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-3xl font-racing font-bold text-primary">{stats.wpm}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">WPM</p>
            </div>

            <div className="stat-card text-center">
              <Target className="w-6 h-6 mx-auto mb-2 text-accent" />
              <p className="text-3xl font-racing font-bold text-accent">{stats.accuracy}%</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Accuracy</p>
            </div>

            <div className="stat-card text-center">
              <Clock className="w-6 h-6 mx-auto mb-2 text-secondary" />
              <p className="text-3xl font-racing font-bold text-secondary">{stats.timeElapsed}s</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Time</p>
            </div>

            <div className="stat-card text-center">
              <Trophy className="w-6 h-6 mx-auto mb-2 text-destructive" />
              <p className="text-3xl font-racing font-bold text-destructive">{stats.errors}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Errors</p>
            </div>
          </div>

          <div className="text-center p-4 rounded-xl bg-primary/10 border border-primary/30">
            <p className="text-sm text-muted-foreground mb-1">Final Score</p>
            <p className="text-5xl font-racing font-bold text-primary">{stats.score}</p>
          </div>

          <Button onClick={onClose} className="w-full font-racing" size="lg">
            <RotateCcw className="w-4 h-4 mr-2" />
            Race Again
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ==================== MAIN TYPE RACER COMPONENT ====================
type Difficulty = "easy" | "normal" | "hard";
type GameTime = 30 | 60 | 120 | 300;
type GamePhase = "difficulty" | "time" | "playing" | "finished";

interface Racer {
  id: number;
  position: number;
  color: "green" | "red" | "blue" | "orange";
  name: string;
  baseSpeed: number;
}

const wordsByDifficulty = {
  easy: ["cat", "dog", "run", "go", "top", "car", "win", "fast", "race", "zoom", "dash", "yes", "no", "red", "blue"],
  normal: ["speed", "race", "fast", "drive", "turbo", "boost", "road", "track", "win", "first", "power", "zoom", "dash", "rush", "motor", "wheel", "gear", "nitro", "fuel", "pace"],
  hard: ["velocity", "accelerate", "champion", "turbocharged", "adrenaline", "competition", "extraordinary", "magnificent", "thunderstorm", "spectacular", "professional", "performance", "achievement"]
};

const opponentSpeeds = {
  easy: [0.3, 0.2, 0.15],
  normal: [0.5, 0.35, 0.25],
  hard: [0.7, 0.55, 0.4]
};

export const TypeRacer = () => {
  const [phase, setPhase] = useState<GamePhase>("difficulty");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [gameTime, setGameTime] = useState<GameTime>(60);
  const [timeRemaining, setTimeRemaining] = useState(60);
  
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  
  const [player, setPlayer] = useState<Racer>({ id: 0, position: 0, color: "green", name: "You", baseSpeed: 0 });
  const [opponents, setOpponents] = useState<Racer[]>([]);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const [currentWpm, setCurrentWpm] = useState(0);
  const [currentAccuracy, setCurrentAccuracy] = useState(100);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const finishLine = 100;

  const getRandomWord = useCallback(() => {
    const words = wordsByDifficulty[difficulty];
    return words[Math.floor(Math.random() * words.length)];
  }, [difficulty]);

  // Timer countdown
  useEffect(() => {
    if (phase === "playing" && timeRemaining > 0) {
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
    }
  }, [phase, timeRemaining]);

  // Opponent movement
  useEffect(() => {
    if (phase === "playing" && timeRemaining > 0) {
      const interval = setInterval(() => {
        setOpponents(prev => prev.map(opp => ({
          ...opp,
          position: Math.min(opp.position + opp.baseSpeed * (0.8 + Math.random() * 0.4), finishLine)
        })));
      }, 100);
      return () => clearInterval(interval);
    }
  }, [phase, timeRemaining]);

  // Calculate live WPM and accuracy
  useEffect(() => {
    if (phase === "playing" && startTime) {
      const elapsed = (Date.now() - startTime) / 1000 / 60;
      const wpm = elapsed > 0 ? Math.round((correctKeystrokes / 5) / elapsed) : 0;
      setCurrentWpm(wpm);
      
      const accuracy = totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;
      setCurrentAccuracy(accuracy);
    }
  }, [correctKeystrokes, totalKeystrokes, startTime, phase]);

  const startGame = () => {
    setPhase("playing");
    setTimeRemaining(gameTime);
    setScore(0);
    setWordsTyped(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setErrors(0);
    setInput("");
    setCurrentWpm(0);
    setCurrentAccuracy(100);
    setPlayer({ id: 0, position: 0, color: "green", name: "You", baseSpeed: 0 });
    
    const speeds = opponentSpeeds[difficulty];
    setOpponents([
      { id: 1, position: 0, color: "red", name: "Speedster", baseSpeed: speeds[0] },
      { id: 2, position: 0, color: "blue", name: "Turbo", baseSpeed: speeds[1] },
      { id: 3, position: 0, color: "orange", name: "Flash", baseSpeed: speeds[2] }
    ]);
    
    setStartTime(Date.now());
    setCurrentWord(getRandomWord());
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const endGame = useCallback(() => {
    setPhase("finished");
    const timeElapsed = gameTime - timeRemaining;
    const elapsed = timeElapsed / 60;
    const wpm = elapsed > 0 ? Math.round((correctKeystrokes / 5) / elapsed) : 0;
    const accuracy = totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;
    const finalScore = Math.round((wpm * accuracy) / 100) + (wordsTyped * 10);

    const allRacers = [player, ...opponents];
    const sorted = [...allRacers].sort((a, b) => b.position - a.position);
    const rank = sorted.findIndex(r => r.id === 0) + 1;

    setStats({
      wpm,
      accuracy,
      errors,
      timeElapsed,
      score: finalScore,
      rank
    });
  }, [gameTime, timeRemaining, correctKeystrokes, totalKeystrokes, wordsTyped, errors, player, opponents]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);
    setTotalKeystrokes(prev => prev + 1);

    if (currentWord.startsWith(value)) {
      setCorrectKeystrokes(prev => prev + 1);
    }

    if (value === currentWord) {
      const wordLength = currentWord.length;
      setWordsTyped(prev => prev + 1);
      setCorrectKeystrokes(prev => prev + wordLength);
      setScore(prev => prev + (wordLength * 10));
      
      const moveAmount = difficulty === "easy" ? 4 : difficulty === "normal" ? 5 : 6;
      setPlayer(prev => ({
        ...prev,
        position: Math.min(prev.position + moveAmount, finishLine)
      }));
      
      setInput("");
      setCurrentWord(getRandomWord());
    } else if (value.length > 0 && !currentWord.startsWith(value)) {
      setErrors(prev => prev + 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " " && input === "") {
      e.preventDefault();
    }
  };

  const resetGame = () => {
    setPhase("difficulty");
    setStats(null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen racing-gradient flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-racing font-bold mb-2 text-primary neon-glow inline-block px-4">
            TYPE RACER
          </h1>
          <p className="text-muted-foreground">
            Type fast. Race faster.
          </p>
        </div>

        {/* Difficulty Selection */}
        {phase === "difficulty" && (
          <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-8 border border-border">
            <h2 className="text-2xl font-racing text-center mb-6">Select Difficulty</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(["easy", "normal", "hard"] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  onClick={() => {
                    setDifficulty(d);
                    setPhase("time");
                  }}
                  className={`selection-card text-center ${difficulty === d ? "selected" : ""}`}
                >
                  <div className={`text-4xl mb-3 ${d === "easy" ? "text-primary" : d === "normal" ? "text-secondary" : "text-destructive"}`}>
                    {d === "easy" ? "🟢" : d === "normal" ? "🟡" : "🔴"}
                  </div>
                  <h3 className="font-racing text-xl capitalize mb-2">{d}</h3>
                  <p className="text-sm text-muted-foreground">
                    {d === "easy" ? "Short words, slow opponents" : d === "normal" ? "Medium words, balanced" : "Long words, fast opponents"}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Time Selection */}
        {phase === "time" && (
          <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-8 border border-border">
            <h2 className="text-2xl font-racing text-center mb-6">Select Race Duration</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {([30, 60, 120, 300] as GameTime[]).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setGameTime(t);
                    startGame();
                  }}
                  className="selection-card text-center"
                >
                  <Timer className="w-8 h-8 mx-auto mb-3 text-accent" />
                  <h3 className="font-racing text-2xl mb-1">
                    {t < 60 ? `${t}s` : `${t / 60}m`}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {t === 30 ? "Sprint" : t === 60 ? "Quick Race" : t === 120 ? "Standard" : "Marathon"}
                  </p>
                </button>
              ))}
            </div>
            <Button 
              variant="ghost" 
              onClick={() => setPhase("difficulty")} 
              className="mt-6 mx-auto block"
            >
              ← Back to difficulty
            </Button>
          </div>
        )}

        {/* Game Screen */}
        {phase === "playing" && (
          <div className="bg-card/80 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-border">
            {/* Stats Bar */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              <div className="stat-card text-center">
                <Zap className="w-5 h-5 mx-auto mb-1 text-primary" />
                <p className="text-2xl font-racing font-bold text-primary">{currentWpm}</p>
                <p className="text-xs text-muted-foreground">WPM</p>
              </div>
              <div className="stat-card text-center">
                <Target className="w-5 h-5 mx-auto mb-1 text-accent" />
                <p className="text-2xl font-racing font-bold text-accent">{currentAccuracy}%</p>
                <p className="text-xs text-muted-foreground">Accuracy</p>
              </div>
              <div className="stat-card text-center">
                <Timer className="w-5 h-5 mx-auto mb-1 text-secondary" />
                <p className={`text-2xl font-racing font-bold ${timeRemaining <= 10 ? "text-destructive animate-pulse" : "text-secondary"}`}>
                  {formatTime(timeRemaining)}
                </p>
                <p className="text-xs text-muted-foreground">Time</p>
              </div>
              <div className="stat-card text-center">
                <Flag className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
                <p className="text-2xl font-racing font-bold">{wordsTyped}</p>
                <p className="text-xs text-muted-foreground">Words</p>
              </div>
            </div>

            {/* Race Track */}
            <div className="relative bg-racing-track rounded-xl p-4 mb-6 overflow-hidden">
              <div className="absolute right-8 top-0 bottom-0 w-2 bg-gradient-to-b from-racing-finish via-transparent to-racing-finish opacity-60" 
                   style={{ backgroundSize: "100% 20px" }} />
              
              <div className="space-y-2">
                {/* Player Lane */}
                <div className="relative h-14 track-lane rounded-lg flex items-center px-2">
                  <span className="text-xs font-semibold text-primary mr-2 w-16 truncate">You</span>
                  <div className="flex-1 relative h-full">
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 transition-all duration-200 ease-out"
                      style={{ left: `calc(${player.position}% - 32px)` }}
                    >
                      <RaceCar color="green" />
                    </div>
                  </div>
                </div>

                {/* Opponent Lanes */}
                {opponents.map((opp) => (
                  <div key={opp.id} className="relative h-14 track-lane rounded-lg flex items-center px-2">
                    <span className="text-xs font-semibold text-muted-foreground mr-2 w-16 truncate">{opp.name}</span>
                    <div className="flex-1 relative h-full">
                      <div 
                        className="absolute top-1/2 -translate-y-1/2 transition-all duration-100"
                        style={{ left: `calc(${opp.position}% - 32px)` }}
                      >
                        <RaceCar color={opp.color} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Typing Area */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-3">Type this word:</p>
              <div className="mb-6">
                <span className="text-4xl md:text-5xl font-racing font-bold tracking-wider">
                  {currentWord.split("").map((char, i) => (
                    <span
                      key={i}
                      className={
                        i < input.length
                          ? input[i] === char
                            ? "text-primary"
                            : "text-destructive"
                          : "text-foreground"
                      }
                    >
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
                onKeyDown={handleKeyDown}
                placeholder="Start typing..."
                className="text-center text-2xl font-mono h-14 max-w-md mx-auto bg-muted/50 border-border focus:border-primary"
                autoFocus
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
              />
            </div>

            {/* Progress */}
            <div className="mt-6">
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                <span>Race Progress</span>
                <span>{Math.round(player.position)}%</span>
              </div>
              <Progress value={player.position} className="h-2" />
            </div>
          </div>
        )}

        {/* Results Modal */}
        {stats && (
          <ResultsModal
            isOpen={phase === "finished"}
            onClose={resetGame}
            stats={stats}
          />
        )}
      </div>
    </div>
  );
};
