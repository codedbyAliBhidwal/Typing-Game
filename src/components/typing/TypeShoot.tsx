import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResultsModal } from "./ResultsModal";

interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  score: number;
}

const shortWords = ["dunk", "pass", "shot", "hoop", "ball", "net", "rim"];
const mediumWords = ["layup", "rebound", "defense", "offense", "dribble", "assist"];
const longWords = ["three-pointer", "slam-dunk", "fast-break", "jump-shot", "crossover"];

export const TypeShoot = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [totalScore, setTotalScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [shotClock, setShotClock] = useState(24);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const [lastShot, setLastShot] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const targetScore = 50;

  useEffect(() => {
    if (gameStarted && !gameOver && shotClock > 0) {
      const interval = setInterval(() => {
        setShotClock(prev => {
          const newTime = Math.max(prev - 1, 0);
          if (newTime === 0) {
            setStreak(0);
            setShotClock(24);
            setErrors(prev => prev + 1);
            setCurrentWord(getRandomWord());
          }
          return newTime;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [gameStarted, gameOver, shotClock]);

  useEffect(() => {
    if (gameStarted && !gameOver && totalScore >= targetScore) {
      endGame();
    }
  }, [totalScore, gameStarted, gameOver]);

  const getRandomWord = () => {
    const rand = Math.random();
    if (rand > 0.7) return longWords[Math.floor(Math.random() * longWords.length)];
    if (rand > 0.4) return mediumWords[Math.floor(Math.random() * mediumWords.length)];
    return shortWords[Math.floor(Math.random() * shortWords.length)];
  };

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setTotalScore(0);
    setWordsTyped(0);
    setErrors(0);
    setStreak(0);
    setMaxStreak(0);
    setShotClock(24);
    setInput("");
    setLastShot("");
    setStartTime(Date.now());
    setCurrentWord(getRandomWord());
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const endGame = () => {
    setGameOver(true);
    const timeElapsed = startTime ? (Date.now() - startTime) / 1000 / 60 : 0;
    const totalChars = wordsTyped * 5;
    const wpm = timeElapsed > 0 ? Math.round(totalChars / timeElapsed) : 0;
    const accuracy = wordsTyped > 0 ? Math.round(((wordsTyped - errors) / wordsTyped) * 100) : 0;
    const finalScore = Math.round((wpm * accuracy) / 100);

    setStats({
      wpm,
      accuracy,
      errors,
      timeElapsed: Math.round(timeElapsed * 60),
      score: finalScore
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);

    if (value === currentWord) {
      setWordsTyped(prev => prev + 1);
      
      let points = 0;
      let shotType = "";
      
      if (currentWord.length > 10) {
        points = 3;
        shotType = "3-POINTER!";
      } else if (currentWord.length > 6) {
        points = 2;
        shotType = "JUMP SHOT!";
      } else {
        points = 2;
        shotType = "LAYUP!";
      }
      
      setTotalScore(prev => prev + points);
      setStreak(prev => {
        const newStreak = prev + 1;
        setMaxStreak(max => Math.max(max, newStreak));
        return newStreak;
      });
      
      setLastShot(shotType);
      setTimeout(() => setLastShot(""), 800);
      
      setShotClock(24);
      setInput("");
      setCurrentWord(getRandomWord());
    } else if (value.length > currentWord.length) {
      setErrors(prev => prev + 1);
      setStreak(0);
      setShotClock(24);
      setInput("");
      setCurrentWord(getRandomWord());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-600 via-orange-500 to-red-600 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <div className="bg-amber-900/90 backdrop-blur-sm rounded-lg p-8 shadow-2xl border-4 border-orange-500">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-orange-300 to-yellow-300 bg-clip-text text-transparent">
            Type & Shoot
          </h1>
          <p className="text-center text-orange-100 mb-8">
            Score baskets by typing shot commands!
          </p>

          {!gameStarted ? (
            <div className="text-center py-12">
              <Button onClick={startGame} size="lg" className="text-lg px-8 bg-orange-600 hover:bg-orange-700">
                Start Game
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center text-white">
                <div className="text-sm space-y-1">
                  <p>Score: <span className="font-bold text-yellow-400 text-2xl">{totalScore}</span></p>
                  <p>Streak: <span className="font-bold text-orange-400">{streak} 🔥</span></p>
                  <p>Best: <span className="font-bold text-green-400">{maxStreak}</span></p>
                </div>
                <div className="text-sm">
                  <p>Shot Clock: <span className={`font-bold text-3xl ${shotClock < 5 ? 'text-red-400 animate-pulse' : 'text-yellow-400'}`}>{shotClock}</span></p>
                  <p>Errors: <span className="font-bold text-red-400">{errors}</span></p>
                  <p>WPM: <span className="font-bold text-green-400">
                    {startTime ? Math.round((wordsTyped * 5) / ((Date.now() - startTime) / 1000 / 60)) : 0}
                  </span></p>
                  <p>Accuracy: <span className="font-bold text-green-400">
                    {wordsTyped > 0 ? Math.round(((wordsTyped - errors) / wordsTyped) * 100) : 0}%
                  </span></p>
                </div>
              </div>

              <div className="mb-8 h-64 relative bg-gradient-to-b from-amber-700 to-amber-800 rounded-lg overflow-hidden border-4 border-orange-600">
                {/* Court lines */}
                <div className="absolute inset-0">
                  <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white opacity-30"></div>
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white opacity-30"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-2 border-white rounded-full opacity-30"></div>
                </div>

                {/* Basketball hoop */}
                <div className="absolute top-8 right-12 text-6xl">
                  🏀
                </div>
                <div className="absolute top-12 right-8">
                  <div className="w-24 h-2 bg-orange-600 rounded"></div>
                  <div className="w-24 h-8 border-4 border-orange-600 border-t-0 rounded-b-lg"></div>
                </div>

                {/* Player */}
                <div className="absolute left-12 bottom-8 text-6xl">
                  🏃
                </div>

                {/* Shot result */}
                {lastShot && (
                  <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 text-5xl font-bold text-yellow-400 animate-bounce">
                    {lastShot}
                  </div>
                )}

                {/* Streak bonus */}
                {streak >= 3 && (
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-3xl font-bold text-orange-300 animate-pulse">
                    ON FIRE! {streak}x
                  </div>
                )}

                {/* Crowd */}
                <div className="absolute bottom-0 left-0 right-0 text-2xl opacity-50">
                  👥👥👥👥👥👥👥👥
                </div>
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-orange-100 mb-2">Type to shoot:</p>
                <p className="text-5xl font-bold font-mono mb-6 text-yellow-400">{currentWord}</p>
                
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center text-2xl font-mono h-16 max-w-md mx-auto bg-amber-900/60 text-white border-orange-500"
                  disabled={gameOver}
                  autoFocus
                />
              </div>

              <div className="w-full bg-gray-800 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-orange-500 to-yellow-500 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${(totalScore / targetScore) * 100}%` }}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {stats && (
        <ResultsModal
          isOpen={gameOver}
          onClose={startGame}
          onBackToMenu={() => window.location.href = '/#/games'}
          stats={stats}
          mode="Type & Shoot"
        />
      )}
    </div>
  );
};
