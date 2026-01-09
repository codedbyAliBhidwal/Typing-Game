import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RotateCcw } from "lucide-react";

// --- TYPES ---

interface Balloon {
  id: number;
  word: string;
  x: number;
  y: number;
  color: string;
}

interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  score: number;
  grade: 'Excellent' | 'Great Job' | 'Try Again' | 'Poor Game';
}

type GameState = 'DIFFICULTY_SELECT' | 'TIME_SELECT' | 'PLAYING' | 'FINISHED';
type Difficulty = 'EASY' | 'NORMAL' | 'HARD';

// --- CONSTANTS ---

const words = [
  "javascript", "typescript", "python", "java", "golang", "rust", "swift", "kotlin", "ruby", "php",
  "scala", "perl", "dart", "lua", "bash", "sql", "html", "css", "xml", "json",
  "react", "angular", "vue", "svelte", "next", "nuxt", "gatsby", "remix", "webpack", "vite",
  "node", "express", "django", "flask", "spring", "laravel", "rails", "fastapi", "axios", "fetch",
  "git", "github", "gitlab", "docker", "kubernetes", "jenkins", "travis", "circle", "npm", "yarn",
  "webpack", "babel", "eslint", "prettier", "jest", "mocha", "cypress", "selenium", "postman", "vscode",
  "mongodb", "postgres", "mysql", "redis", "firebase", "supabase", "graphql", "rest", "api", "crud",
  "query", "schema", "index", "migrate", "backup", "cache", "session", "token", "auth", "oauth",
  "aws", "azure", "gcloud", "heroku", "vercel", "netlify", "lambda", "serverless", "cloud", "deploy",
  "cicd", "pipeline", "build", "release", "staging", "production", "monitor", "logging", "metrics", "alerts",
  "function", "variable", "constant", "array", "object", "class", "interface", "type", "enum", "module",
  "import", "export", "async", "await", "promise", "callback", "closure", "scope", "hoisting", "binding",
  "prototype", "inheritance", "polymorphism", "encapsulation", "abstraction", "recursion", "iteration", "algorithm", "structure", "pattern",
  "debug", "compile", "runtime", "syntax", "error", "warning", "exception", "stack", "heap", "memory",
  "thread", "process", "queue", "buffer", "stream", "event", "handler", "listener", "trigger", "hook",
  "component", "props", "state", "context", "reducer", "effect", "ref", "memo", "lazy", "suspense",
  "code", "build", "test", "deploy", "push", "pull", "merge", "commit", "branch", "clone",
  "fork", "fetch", "rebase", "cherry", "stash", "reset", "revert", "diff", "log", "blame",
  "refactor", "optimize", "scale", "cache", "parse", "validate", "sanitize", "encrypt", "decrypt", "hash",
  "computer", "laptop", "server", "client", "browser", "terminal", "console", "shell", "command", "script",
  "file", "folder", "path", "directory", "root", "home", "config", "env", "package", "dependency",
  "version", "update", "upgrade", "install", "remove", "clean", "lint", "format", "bundle", "minify",
  "app", "web", "dev", "prod", "test", "lint", "run", "cmd", "cli", "gui",
  "cpu", "gpu", "ram", "ssd", "hdd", "usb", "lan", "wan", "dns", "http",
  "tcp", "udp", "ssl", "tls", "vpn", "ssh", "ftp", "smtp", "imap", "pop",
  "data", "byte", "bit", "pixel", "vector", "matrix", "graph", "tree", "node", "edge",
  "loop", "condition", "switch", "case", "break", "continue", "return", "throw", "catch", "finally",
  "map", "filter", "reduce", "find", "some", "every", "slice", "splice", "push", "pop"
];

const balloonColors = [
  "from-red-400 to-red-600",
  "from-blue-400 to-blue-600",
  "from-green-400 to-green-600",
  "from-yellow-400 to-yellow-600",
  "from-purple-400 to-purple-600",
  "from-pink-400 to-pink-600",
];

const TIME_OPTIONS = [
  { label: '30s', value: 30 },
  { label: '1M', value: 60 },
  { label: '2M', value: 120 },
  { label: '5M', value: 300 },
];

const DIFFICULTY_SPEEDS = {
  EASY: 1.2,
  NORMAL: 1.8,
  HARD: 2.5,
};

// Maximum balloons on screen at once
const MAX_BALLOONS = {
  EASY: 4,
  NORMAL: 5,
  HARD: 6,
};

// Minimum time between spawns (ms)
const MIN_SPAWN_INTERVAL = {
  EASY: 2500,
  NORMAL: 2000,
  HARD: 1500,
};

// --- UTILITY FUNCTIONS ---

const getPerformanceGrade = (wpm: number, accuracy: number): TypingStats['grade'] => {
  if (wpm >= 60 && accuracy >= 95) return 'Excellent';
  if (wpm >= 40 && accuracy >= 90) return 'Great Job';
  if (wpm >= 20 && accuracy >= 80) return 'Try Again';
  return 'Poor Game';
};

// --- MAIN COMPONENT ---

export const BalloonGame = () => {
  const [gameState, setGameState] = useState<GameState>('DIFFICULTY_SELECT');
  const [difficulty, setDifficulty] = useState<Difficulty>('NORMAL');
  const [gameDuration, setGameDuration] = useState(TIME_OPTIONS[0].value);
  const [timeLeft, setTimeLeft] = useState(0);

  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [missed, setMissed] = useState(0);
  const missedRef = useRef(0);

  const [totalAttempts, setTotalAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const totalAttemptsRef = useRef(0);
  const correctAttemptsRef = useRef(0);
  const [stats, setStats] = useState<TypingStats | null>(null);

  const [difficultyFactor, setDifficultyFactor] = useState(1.0);
  const difficultyFactorRef = useRef(1.0);
  
  const lastSpawnTimeRef = useRef(0);
  const balloonsRef = useRef<Balloon[]>([]);
  
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const balloonIdRef = useRef(0);
  const moveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const spawnCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Keep balloonsRef in sync
  useEffect(() => {
    balloonsRef.current = balloons;
  }, [balloons]);

  const cleanupIntervals = useCallback(() => {
    if (moveIntervalRef.current) clearInterval(moveIntervalRef.current);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (spawnCheckIntervalRef.current) clearInterval(spawnCheckIntervalRef.current);
    moveIntervalRef.current = null;
    timerIntervalRef.current = null;
    spawnCheckIntervalRef.current = null;
  }, []);

  const createBalloon = useCallback((offsetY: number = 0): Balloon => {
    const randomWord = words[Math.floor(Math.random() * words.length)];
    const randomColor = balloonColors[Math.floor(Math.random() * balloonColors.length)];
    const randomX = Math.random() * 70 + 15;
    
    return {
      id: balloonIdRef.current++,
      word: randomWord,
      x: randomX,
      y: -130 - offsetY,
      color: randomColor,
    };
  }, []);

  const startGame = useCallback(() => {
    cleanupIntervals();

    // Create 2 initial balloons
    const initialBalloons: Balloon[] = [];
    for (let i = 0; i < 2; i++) {
      initialBalloons.push(createBalloon(i * 120));
    }

    setBalloons(initialBalloons);
    balloonsRef.current = initialBalloons;
    setScore(0);
    scoreRef.current = 0;
    setMissed(0);
    missedRef.current = 0;
    setTotalAttempts(0);
    totalAttemptsRef.current = 0;
    setCorrectAttempts(0);
    correctAttemptsRef.current = 0;
    setCurrentInput("");
    setStats(null);
    setDifficultyFactor(1.0);
    difficultyFactorRef.current = 1.0;
    lastSpawnTimeRef.current = Date.now();

    setTimeLeft(gameDuration);
    setGameState('PLAYING');

    setTimeout(() => inputRef.current?.focus(), 50);
  }, [gameDuration, cleanupIntervals, createBalloon]);

  const endGame = useCallback((elapsedTime: number) => {
    setGameState('FINISHED');
    cleanupIntervals();

    const timeUsed = elapsedTime > 0 ? elapsedTime : gameDuration;
    const timeUsedMinutes = timeUsed / 60;

    const grossWPM = timeUsedMinutes > 0 ? (scoreRef.current / 5) / timeUsedMinutes : 0;
    const wpm = Math.round(grossWPM);

    // Calculate accuracy including missed balloons
    const totalWithMissed = totalAttemptsRef.current + missedRef.current;
    const accuracy = totalWithMissed > 0 ? Math.round((correctAttemptsRef.current / totalWithMissed) * 100) : 0;
    const errors = totalAttemptsRef.current - correctAttemptsRef.current + missedRef.current;
    const grade = getPerformanceGrade(wpm, accuracy);

    setStats({
      wpm,
      accuracy,
      errors,
      timeElapsed: timeUsed,
      score: scoreRef.current,
      grade,
    });
  }, [gameDuration, cleanupIntervals]);

  const backToMenu = useCallback(() => {
    setGameState('DIFFICULTY_SELECT');
    setStats(null);
  }, []);

  const tryAgain = useCallback(() => {
    setGameState('TIME_SELECT');
    setStats(null);
  }, []);

  const addBalloon = useCallback(() => {
    const now = Date.now();
    const minInterval = MIN_SPAWN_INTERVAL[difficulty] / difficultyFactorRef.current;
    const timeSinceLastSpawn = now - lastSpawnTimeRef.current;
    const currentBalloonCount = balloonsRef.current.length;
    const maxBalloons = MAX_BALLOONS[difficulty];

    // Don't spawn if too many balloons or spawned too recently
    if (currentBalloonCount >= maxBalloons || timeSinceLastSpawn < minInterval) {
      return;
    }

    lastSpawnTimeRef.current = now;
    
    setBalloons((prev) => {
      const newBalloon = createBalloon();
      return [...prev, newBalloon];
    });
  }, [difficulty, createBalloon]);

  const popBalloon = (id: number) => {
    setBalloons((prev) => prev.filter((b) => b.id !== id));
  };

  // Timer countdown
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    timerIntervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame(gameDuration);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [gameState, endGame, gameDuration]);

  // Balloon movement and spawning
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const gameAreaHeight = gameAreaRef.current?.clientHeight || 500;

    moveIntervalRef.current = setInterval(() => {
      const timeElapsed = gameDuration - timeLeft;
      const gameProgress = Math.min(timeElapsed / gameDuration, 1);
      
      // Gradual difficulty increase (1.0 to 1.8 over game duration)
      const progressFactor = 1.0 + (gameProgress * 0.8);
      setDifficultyFactor(progressFactor);
      difficultyFactorRef.current = progressFactor;

      const baseSpeed = DIFFICULTY_SPEEDS[difficulty];
      const speed = baseSpeed * progressFactor;

      setBalloons((prev) => {
        const updated = prev.map((balloon) => ({
          ...balloon,
          y: balloon.y + speed,
        }));

        const remaining = updated.filter((b) => {
          if (b.y < gameAreaHeight + 20) {
            return true;
          }
          // Balloon missed - count as attempt for accuracy
          missedRef.current += 1;
          setMissed(m => m + 1);
          return false;
        });

        return remaining;
      });
    }, 30);

    return () => {
      if (moveIntervalRef.current) clearInterval(moveIntervalRef.current);
    };
  }, [gameState, gameDuration, timeLeft, difficulty]);

  // Spawn checker - runs periodically to add balloons
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    spawnCheckIntervalRef.current = setInterval(() => {
      addBalloon();
    }, 800);

    return () => {
      if (spawnCheckIntervalRef.current) clearInterval(spawnCheckIntervalRef.current);
    };
  }, [gameState, addBalloon]);

  // End game if too many missed
  useEffect(() => {
    if (gameState === 'PLAYING' && missed >= 15) {
      endGame(gameDuration - timeLeft);
    }
  }, [missed, gameState, endGame, gameDuration, timeLeft]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (gameState !== 'PLAYING') return;

    const value = e.target.value.toLowerCase();
    setCurrentInput(value);

    const matchingBalloon = balloons.find((b) => b.word === value);
    if (matchingBalloon) {
      popBalloon(matchingBalloon.id);
      setCurrentInput("");
      
      const wordValue = matchingBalloon.word.length;
      setScore((s) => s + wordValue);
      scoreRef.current += wordValue;
      
      correctAttemptsRef.current += 1;
      totalAttemptsRef.current += 1;
      setCorrectAttempts((c) => c + 1);
      setTotalAttempts((t) => t + 1);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (gameState !== 'PLAYING') return;

    if (e.key === "Enter" && currentInput.trim() !== "") {
      const isMatchFound = balloons.some((b) => b.word === currentInput.trim().toLowerCase());
      if (!isMatchFound) {
        totalAttemptsRef.current += 1;
        setTotalAttempts((t) => t + 1);
        setCurrentInput("");
        setTimeout(() => inputRef.current?.focus(), 10);
      }
    }
  };

  const GameResultsDisplay = () => {
    if (!stats) return null;
    const { wpm, accuracy, score, grade, errors } = stats;

    const getGradeMessage = () => {
      switch (grade) {
        case 'Excellent': return { h: "Fantastic Performance!", s: "Incredible speed and accuracy. You're a typing ninja!" };
        case 'Great Job': return { h: "Great Job!", s: "Solid skills. Keep pushing for that perfect score." };
        case 'Try Again': return { h: "Good Effort!", s: "You're getting there. Focus on accuracy first, then speed." };
        case 'Poor Game': return { h: "Don't Give Up!", s: "The balloons won this round. Try focusing on one word at a time." };
        default: return { h: "Game Over", s: "See your stats below." };
      }
    };

    const msg = getGradeMessage();

    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md z-20 p-4 animate-in fade-in duration-300">
        <Card className="p-8 bg-card shadow-2xl max-w-lg w-full text-center space-y-8 rounded-3xl border-4 border-primary/20">
          <div>
            <h3 className="text-4xl font-extrabold text-primary mb-2">{msg.h}</h3>
            <p className="text-lg text-muted-foreground">{msg.s}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 py-4 bg-muted rounded-xl">
            <div className="text-center">
              <p className="text-sm font-bold text-primary uppercase tracking-wider">WPM</p>
              <p className="text-4xl font-black text-primary">{wpm}</p>
            </div>
            <div className="text-center border-x-2 border-border">
              <p className="text-sm font-bold text-green-600 uppercase tracking-wider">Accuracy</p>
              <p className="text-4xl font-black text-green-700">{accuracy}%</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-yellow-600 uppercase tracking-wider">Score</p>
              <p className="text-4xl font-black text-yellow-700">{score}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Errors made: {errors} | Missed: {missed}</p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="outline" onClick={backToMenu} className="font-bold">
              Main Menu
            </Button>
            <Button size="lg" onClick={tryAgain} className="font-bold shadow-lg">
              <RotateCcw className="w-5 h-5 mr-2 font-bold" /> Play Again
            </Button>
          </div>
        </Card>
      </div>
    );
  };

  const DifficultySelectDisplay = () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary/40 backdrop-blur-sm z-20 p-4 animate-in fade-in">
      <Card className="p-10 bg-card rounded-3xl shadow-2xl text-center border-t-4 border-primary max-w-md w-full">
        <h3 className="text-3xl font-extrabold mb-4 text-foreground">Select Difficulty</h3>
        <p className="text-sm text-muted-foreground mb-8">Choose your challenge level</p>

        <div className="space-y-4 mb-8">
          <button
            onClick={() => setDifficulty('EASY')}
            className={`w-full px-6 py-5 text-lg font-bold rounded-xl transition-all duration-200 ${
              difficulty === 'EASY'
                ? 'bg-green-600 text-white shadow-lg scale-105 ring-2 ring-green-400/50'
                : 'bg-muted text-foreground hover:bg-muted/80'
            }`}
          >
            <div className="flex flex-col items-center gap-1">
              <span className="text-xl">🌱 Easy</span>
              <span className="text-xs opacity-80">Relaxed pace for beginners</span>
            </div>
          </button>
          
          <button
            onClick={() => setDifficulty('NORMAL')}
            className={`w-full px-6 py-5 text-lg font-bold rounded-xl transition-all duration-200 ${
              difficulty === 'NORMAL'
                ? 'bg-blue-600 text-white shadow-lg scale-105 ring-2 ring-blue-400/50'
                : 'bg-muted text-foreground hover:bg-muted/80'
            }`}
          >
            <div className="flex flex-col items-center gap-1">
              <span className="text-xl">⚡ Normal</span>
              <span className="text-xs opacity-80">Balanced challenge</span>
            </div>
          </button>
          
          <button
            onClick={() => setDifficulty('HARD')}
            className={`w-full px-6 py-5 text-lg font-bold rounded-xl transition-all duration-200 ${
              difficulty === 'HARD'
                ? 'bg-red-600 text-white shadow-lg scale-105 ring-2 ring-red-400/50'
                : 'bg-muted text-foreground hover:bg-muted/80'
            }`}
          >
            <div className="flex flex-col items-center gap-1">
              <span className="text-xl">🔥 Hard</span>
              <span className="text-xs opacity-80">Fast-paced intensity</span>
            </div>
          </button>
        </div>

        <Button
          size="lg"
          onClick={() => setGameState('TIME_SELECT')}
          className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white py-6 text-xl font-black rounded-2xl shadow-xl transform hover:scale-[1.02] transition-all duration-300"
        >
          CONTINUE
        </Button>
      </Card>
    </div>
  );

  const TimeSelectDisplay = () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary/40 backdrop-blur-sm z-20 p-4 animate-in fade-in">
      <Card className="p-10 bg-card rounded-3xl shadow-2xl text-center border-t-4 border-primary max-w-md w-full">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setGameState('DIFFICULTY_SELECT')}
            className="text-muted-foreground hover:text-foreground"
          >
            ← Back to Difficulty
          </Button>
        </div>
        
        <h3 className="text-3xl font-extrabold mb-4 text-foreground">Select Duration</h3>
        <p className="text-sm text-muted-foreground mb-8">
          Mode: <span className="font-bold text-foreground">
            {difficulty === 'EASY' ? '🌱 Easy' : difficulty === 'NORMAL' ? '⚡ Normal' : '🔥 Hard'}
          </span>
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {TIME_OPTIONS.map(option => (
            <button
              key={option.value}
              onClick={() => setGameDuration(option.value)}
              className={`px-4 py-4 text-lg font-bold rounded-xl transition-all duration-200 ${
                gameDuration === option.value
                  ? 'bg-primary text-primary-foreground shadow-lg scale-105 ring-2 ring-primary/30'
                  : 'bg-muted text-foreground hover:bg-muted/80'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <Button
          size="lg"
          onClick={startGame}
          className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-6 text-2xl font-black rounded-2xl shadow-xl transform hover:scale-[1.02] transition-all duration-300"
        >
          START GAME
        </Button>
      </Card>
    </div>
  );

  const timeDisplay = useMemo(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;
  }, [timeLeft]);

  // Calculate live accuracy including missed
  const liveAccuracy = useMemo(() => {
    const total = totalAttempts + missed;
    if (total === 0) return 100;
    return Math.round((correctAttempts / total) * 100);
  }, [totalAttempts, correctAttempts, missed]);

  return (
    <section className="py-12 px-4 min-h-screen bg-gradient-to-br from-sky-900 via-blue-800 to-indigo-900 font-sans flex items-center justify-center">
      <div className="container max-w-5xl w-full">
        
        <div className="text-center mb-8">
          <h2 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-cyan-200 tracking-tight drop-shadow-sm">
            Skyfall Typer
          </h2>
          <p className="text-lg text-blue-200/80 mt-2 font-medium">
            Pop the balloons before they hit the ground!
          </p>
        </div>

        <Card className="relative p-4 sm:p-6 bg-card/95 backdrop-blur rounded-[2rem] shadow-2xl border-4 border-primary/20 overflow-hidden">
          
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-6 bg-muted/80 p-3 rounded-2xl border border-border">
            <StatBox label="Time" value={timeDisplay} important={timeLeft <= 10} />
            <StatBox label="Score" value={score} color="text-yellow-600" />
            <StatBox label="Accuracy" value={`${liveAccuracy}%`} color="text-green-600" />
            <StatBox label="Popped" value={correctAttempts} color="text-blue-600" />
            <StatBox label="Missed" value={missed} color="text-red-500" />
          </div>

          <div 
            ref={gameAreaRef} 
            className="relative h-[550px] bg-gradient-to-b from-sky-300 to-blue-100 rounded-2xl overflow-hidden mb-6 border-b-8 border-primary shadow-inner group"
          >
            <div className="absolute bottom-0 left-0 right-0 h-4 bg-green-500/30 z-0"></div>

            {balloons.map((balloon) => (
              <div
                key={balloon.id}
                className="absolute transition-all duration-30 ease-linear will-change-transform z-10"
                style={{
                  left: `${balloon.x}%`,
                  top: `${balloon.y}px`,
                  transform: "translateX(-50%)",
                }}
              >
                <div className="absolute top-[-40px] left-1/2 -translate-x-1/2 w-0.5 h-10 bg-white/60 shadow-sm"></div>
                 
                <div className={`relative bg-gradient-to-tl ${balloon.color} rounded-full w-24 h-28 flex items-center justify-center shadow-[0_10px_20px_rgba(0,0,0,0.15)] border-b-4 border-black/10`}>
                  <div className="absolute top-2 left-3 w-6 h-10 bg-white/30 rounded-full rotate-[-15deg]"></div>
                  <span className="text-white font-mono font-black text-lg tracking-wider drop-shadow-md select-none relative z-20">
                    {balloon.word}
                  </span>
                </div>
              </div>
            ))}

            {gameState === 'DIFFICULTY_SELECT' && <DifficultySelectDisplay />}
            {gameState === 'TIME_SELECT' && <TimeSelectDisplay />}
            {gameState === 'FINISHED' && <GameResultsDisplay />}
          </div>

          <div className="relative z-30 space-y-3">
            <Input
              ref={inputRef}
              value={currentInput}
              onChange={handleInputChange}
              onKeyDown={handleInputKeyDown}
              disabled={gameState !== 'PLAYING'}
              autoComplete="off"
              spellCheck="false"
              placeholder={gameState === 'PLAYING' ? "Type here..." : "Ready?"}
              className={`w-full p-6 text-2xl font-mono text-center border-4 rounded-xl shadow-lg transition-all duration-200 ${gameState === 'PLAYING' ? 'focus:ring-4 focus:ring-primary border-primary bg-background text-foreground' : 'bg-muted border-border text-muted-foreground'}`}
            />
            {gameState === 'PLAYING' && (
              <button onClick={() => endGame(gameDuration - timeLeft)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-destructive text-sm font-semibold p-2">Stop</button>
            )}
            
            <div className="min-h-[60px] bg-muted rounded-xl p-4 border-2 border-primary/20 flex items-center justify-center">
              <p className="text-3xl font-mono font-bold text-primary tracking-wider">
                {currentInput || <span className="text-muted-foreground text-xl">Your typing appears here...</span>}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};

const StatBox = ({ label, value, color = "text-foreground", important = false }: { label: string, value: string | number, color?: string, important?: boolean }) => (
  <div className="text-center">
    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
    <p className={`text-2xl font-black leading-none ${important ? 'text-red-500 animate-pulse' : color}`}>{value}</p>
  </div>
);
