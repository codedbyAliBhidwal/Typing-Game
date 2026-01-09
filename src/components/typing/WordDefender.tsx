import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Shield, Heart, Zap, Target, Clock, Trophy, Star, ArrowLeft } from "lucide-react";

interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  score: number;
}

interface FallingWord {
  id: number;
  word: string;
  position: number;
  lane: number;
}

type Difficulty = "easy" | "normal" | "hard";
type GamePhase = "difficulty" | "time" | "playing" | "ended";

const WORDS_BY_DIFFICULTY = {
  easy: ["cat", "dog", "run", "sun", "hat", "big", "cup", "red", "box", "fun", "day", "top", "map", "joy", "sky"],
  normal: ["defend", "guard", "shield", "protect", "armor", "force", "power", "strike", "attack", "block", "warrior", "battle", "fight", "combat", "victory"],
  hard: ["extraordinary", "perseverance", "accomplishment", "determination", "sophisticated", "revolutionary", "infrastructure", "comprehensive", "acknowledgment", "communication"]
};

const DIFFICULTY_SETTINGS = {
  easy: { spawnRate: 3000, fallSpeed: 0.8, lives: 5 },
  normal: { spawnRate: 2000, fallSpeed: 1.2, lives: 3 },
  hard: { spawnRate: 1500, fallSpeed: 1.8, lives: 2 }
};

const TIME_OPTIONS = [
  { label: "30 sec", value: 30 },
  { label: "1 min", value: 60 },
  { label: "2 min", value: 120 },
  { label: "5 min", value: 300 }
];

export const WordDefender = () => {
  const [gamePhase, setGamePhase] = useState<GamePhase>("difficulty");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [timeLimit, setTimeLimit] = useState(60);
  const [timeRemaining, setTimeRemaining] = useState(60);
  
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [totalCharsTyped, setTotalCharsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [lives, setLives] = useState(3);
  const [fallingWords, setFallingWords] = useState<FallingWord[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const [currentWpm, setCurrentWpm] = useState(0);
  const [currentAccuracy, setCurrentAccuracy] = useState(100);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const gameAreaRef = useRef<HTMLDivElement>(null);

  const words = WORDS_BY_DIFFICULTY[difficulty];
  const settings = DIFFICULTY_SETTINGS[difficulty];

  const endGame = useCallback(() => {
    setGamePhase("ended");
    const timeElapsed = startTime ? (Date.now() - startTime) / 1000 / 60 : 0;
    const wpm = timeElapsed > 0 ? Math.round((totalCharsTyped / 5) / timeElapsed) : 0;
    const accuracy = wordsTyped + errors > 0 
      ? Math.round((wordsTyped / (wordsTyped + errors)) * 100) 
      : 100;

    setStats({
      wpm,
      accuracy,
      errors,
      timeElapsed: Math.round(timeElapsed * 60),
      score
    });
  }, [startTime, totalCharsTyped, wordsTyped, errors, score]);

  useEffect(() => {
    if (gamePhase !== "playing") return;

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
  }, [gamePhase, endGame]);

  useEffect(() => {
    if (gamePhase !== "playing") return;

    const moveInterval = setInterval(() => {
      setFallingWords(prev => {
        const updated = prev.map(w => ({ ...w, position: w.position + settings.fallSpeed }));
        const lost = updated.filter(w => w.position >= 100);
        
        if (lost.length > 0) {
          setLives(l => {
            const newLives = l - lost.length;
            if (newLives <= 0) {
              endGame();
            }
            return Math.max(newLives, 0);
          });
          setErrors(e => e + lost.length);
        }
        
        return updated.filter(w => w.position < 100);
      });
    }, 50);

    return () => clearInterval(moveInterval);
  }, [gamePhase, settings.fallSpeed, endGame]);

  useEffect(() => {
    if (gamePhase !== "playing") return;

    const spawnInterval = setInterval(() => {
      const newWord: FallingWord = {
        id: Date.now() + Math.random(),
        word: words[Math.floor(Math.random() * words.length)],
        position: 0,
        lane: Math.floor(Math.random() * 3)
      };
      setFallingWords(prev => [...prev, newWord]);
    }, settings.spawnRate);

    return () => clearInterval(spawnInterval);
  }, [gamePhase, words, settings.spawnRate]);

  useEffect(() => {
    if (gamePhase !== "playing" || !startTime) return;
    
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000 / 60;
      if (elapsed > 0) {
        setCurrentWpm(Math.round((totalCharsTyped / 5) / elapsed));
      }
    }, 500);

    return () => clearInterval(interval);
  }, [gamePhase, startTime, totalCharsTyped]);

  useEffect(() => {
    const total = wordsTyped + errors;
    if (total > 0) {
      setCurrentAccuracy(Math.round((wordsTyped / total) * 100));
    }
  }, [wordsTyped, errors]);

  const selectDifficulty = (diff: Difficulty) => {
    setDifficulty(diff);
    setGamePhase("time");
  };

  const selectTime = (time: number) => {
    setTimeLimit(time);
    setTimeRemaining(time);
    startGame(time);
  };

  const startGame = (time: number) => {
    setGamePhase("playing");
    setScore(0);
    setWordsTyped(0);
    setTotalCharsTyped(0);
    setErrors(0);
    setLives(DIFFICULTY_SETTINGS[difficulty].lives);
    setInput("");
    setFallingWords([]);
    setTimeRemaining(time);
    setStartTime(Date.now());
    setCurrentWpm(0);
    setCurrentAccuracy(100);
    setStats(null);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);

    const matchedWord = fallingWords.find(w => w.word === value);
    if (matchedWord) {
      setWordsTyped(prev => prev + 1);
      setTotalCharsTyped(prev => prev + matchedWord.word.length);
      const points = Math.max(20 - Math.floor(matchedWord.position / 10), 5);
      setScore(prev => prev + points);
      setFallingWords(prev => prev.filter(w => w.id !== matchedWord.id));
      setInput("");
    }
  };

  const resetToMenu = () => {
    setGamePhase("difficulty");
    setStats(null);
    setFallingWords([]);
  };

  const playAgain = () => {
    setStats(null);
    startGame(timeLimit);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getPerformanceGrade = (stats: TypingStats) => {
    if (stats.wpm >= 80 && stats.accuracy >= 95) return { grade: "S", color: "text-neon-cyan" };
    if (stats.wpm >= 60 && stats.accuracy >= 90) return { grade: "A", color: "text-success" };
    if (stats.wpm >= 40 && stats.accuracy >= 80) return { grade: "B", color: "text-primary" };
    if (stats.wpm >= 25 && stats.accuracy >= 70) return { grade: "C", color: "text-accent" };
    return { grade: "D", color: "text-destructive" };
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="rounded-xl border border-border bg-card/80 backdrop-blur-sm p-6 md:p-8 shadow-2xl">
          <div className="text-center mb-6">
            <h1 className="text-3xl md:text-4xl font-black bg-neon-glow bg-clip-text text-transparent">
              Word Defender
            </h1>
            <p className="text-muted-foreground mt-1">
              Type the falling words before they reach the bottom!
            </p>
          </div>

          {gamePhase === "difficulty" && (
            <div className="py-8 space-y-6">
              <h2 className="text-xl font-bold text-center text-foreground">Select Difficulty</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={() => selectDifficulty("easy")}
                  variant="outline"
                  className="h-24 flex-col gap-2 border-success/50 hover:border-success hover:bg-success/10"
                >
                  <span className="text-xl font-bold text-success">Easy</span>
                  <span className="text-xs text-muted-foreground">Simple words • Slow speed</span>
                </Button>
                <Button
                  onClick={() => selectDifficulty("normal")}
                  variant="outline"
                  className="h-24 flex-col gap-2 border-primary/50 hover:border-primary hover:bg-primary/10"
                >
                  <span className="text-xl font-bold text-primary">Normal</span>
                  <span className="text-xs text-muted-foreground">Medium words • Normal speed</span>
                </Button>
                <Button
                  onClick={() => selectDifficulty("hard")}
                  variant="outline"
                  className="h-24 flex-col gap-2 border-destructive/50 hover:border-destructive hover:bg-destructive/10"
                >
                  <span className="text-xl font-bold text-destructive">Hard</span>
                  <span className="text-xs text-muted-foreground">Complex words • Fast speed</span>
                </Button>
              </div>
            </div>
          )}

          {gamePhase === "time" && (
            <div className="py-8 space-y-6">
              <h2 className="text-xl font-bold text-center text-foreground">Select Time</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {TIME_OPTIONS.map(option => (
                  <Button
                    key={option.value}
                    onClick={() => selectTime(option.value)}
                    variant="outline"
                    className="h-20 flex-col gap-1 border-primary/50 hover:border-primary hover:bg-primary/10"
                  >
                    <Clock className="h-5 w-5 text-primary" />
                    <span className="text-lg font-bold text-foreground">{option.label}</span>
                  </Button>
                ))}
              </div>
              <div className="text-center">
                <Button variant="ghost" onClick={() => setGamePhase("difficulty")} className="text-muted-foreground">
                  ← Back to difficulty
                </Button>
              </div>
            </div>
          )}

          {gamePhase === "playing" && (
            <>
              <div className="mb-4 grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2">
                  <Clock className="h-4 w-4 text-accent" />
                  <span className="font-mono font-bold text-foreground">{formatTime(timeRemaining)}</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2">
                  <Trophy className="h-4 w-4 text-primary" />
                  <span className="font-bold text-foreground">{score}</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2">
                  <Zap className="h-4 w-4 text-neon-cyan" />
                  <span className="font-bold text-foreground">{currentWpm} WPM</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2">
                  <Target className="h-4 w-4 text-success" />
                  <span className="font-bold text-foreground">{currentAccuracy}%</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2">
                  <Heart className="h-4 w-4 text-destructive" />
                  <span className="font-bold text-destructive">
                    {"❤️".repeat(lives)}{"🖤".repeat(Math.max(0, settings.lives - lives))}
                  </span>
                </div>
              </div>

              <div 
                ref={gameAreaRef}
                className="mb-6 h-80 md:h-96 relative bg-gradient-to-b from-secondary/20 via-secondary/40 to-accent/30 rounded-xl overflow-hidden border border-border"
              >
                <div className="absolute inset-0 pointer-events-none">
                  {[...Array(40)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute bg-foreground/60 rounded-full animate-twinkle"
                      style={{
                        width: `${Math.random() * 2 + 1}px`,
                        height: `${Math.random() * 2 + 1}px`,
                        top: `${Math.random() * 100}%`,
                        left: `${Math.random() * 100}%`,
                        animationDelay: `${Math.random() * 2}s`
                      }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-3 h-full relative">
                  {[0, 1, 2].map(lane => (
                    <div key={lane} className="border-x border-border/20 relative">
                      {fallingWords
                        .filter(w => w.lane === lane)
                        .map(word => (
                          <div
                            key={word.id}
                            className="absolute left-1/2 transform -translate-x-1/2 bg-neon-glow px-3 py-1.5 rounded-lg text-primary-foreground font-bold shadow-lg text-sm md:text-base whitespace-nowrap"
                            style={{ 
                              top: `${word.position}%`,
                              boxShadow: "0 0 15px hsl(var(--primary) / 0.6)"
                            }}
                          >
                            {word.word}
                          </div>
                        ))}
                    </div>
                  ))}
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-accent/50 to-transparent flex items-center justify-center">
                  <Shield className="h-8 w-8 text-accent animate-float" />
                </div>
              </div>

              <div className="text-center">
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type the words to defend..."
                  className="text-center text-lg md:text-xl font-mono h-14 max-w-md mx-auto bg-secondary/50 text-foreground border-primary/50 focus:border-primary placeholder:text-muted-foreground"
                  autoFocus
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Results Modal */}
      {stats && (
        <Dialog open={gamePhase === "ended"} onOpenChange={() => {}}>
          <DialogContent className="border-primary/50 bg-card/95 backdrop-blur-xl max-w-md [&>button]:hidden">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl font-bold text-foreground">
                Game Over!
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="text-center">
                <div className={`text-8xl font-black ${getPerformanceGrade(stats).color} animate-pulse-glow inline-block`}>
                  {getPerformanceGrade(stats).grade}
                </div>
                <p className="text-muted-foreground mt-2">
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} - {formatTime(timeLimit)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-4">
                  <Zap className="h-6 w-6 text-primary" />
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stats.wpm}</p>
                    <p className="text-xs text-muted-foreground">WPM</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-4">
                  <Target className="h-6 w-6 text-success" />
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stats.accuracy}%</p>
                    <p className="text-xs text-muted-foreground">Accuracy</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-4">
                  <Trophy className="h-6 w-6 text-accent" />
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stats.score}</p>
                    <p className="text-xs text-muted-foreground">Score</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-4">
                  <Clock className="h-6 w-6 text-neon-cyan" />
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stats.timeElapsed}s</p>
                    <p className="text-xs text-muted-foreground">Time</p>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Errors: <span className="text-destructive font-bold">{stats.errors}</span>
                </p>
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={resetToMenu} 
                  variant="outline"
                  className="flex-1 border-border hover:bg-secondary/50"
                  size="lg"
                >
                  <ArrowLeft className="mr-2 h-5 w-5" />
                  Back
                </Button>
                <Button 
                  onClick={playAgain} 
                  className="flex-1 bg-neon-glow hover:opacity-90 text-primary-foreground font-bold"
                  size="lg"
                >
                  <Star className="mr-2 h-5 w-5" />
                  Play Again
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
