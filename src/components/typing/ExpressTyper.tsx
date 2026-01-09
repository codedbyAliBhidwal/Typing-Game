import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResultsModal } from "./ResultsModal";
import { Home } from "lucide-react";

interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  score: number;
}

const words = [
  "train", "track", "station", "journey", "passenger", "coal", "fuel", "engine", "steam", "whistle",
  "railway", "tunnel", "bridge", "crossing", "platform", "conductor", "ticket", "express", "freight", "cargo",
  "locomotive", "carriage", "cabin", "signal", "switch", "depot", "terminal", "route", "schedule"
];

export const ExpressTyper = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [distance, setDistance] = useState(0);
  const [fuel, setFuel] = useState(100);
  const [stations, setStations] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const targetDistance = 100;

  useEffect(() => {
    if (gameStarted && !gameOver) {
      const interval = setInterval(() => {
        setFuel(prev => {
          const newFuel = Math.max(prev - 0.5, 0);
          if (newFuel === 0) {
            endGame();
          }
          return newFuel;
        });
      }, 100);

      return () => clearInterval(interval);
    }
  }, [gameStarted, gameOver]);

  useEffect(() => {
    if (gameStarted && !gameOver && distance >= targetDistance) {
      endGame();
    }
  }, [distance, gameStarted, gameOver]);

  useEffect(() => {
    if (gameStarted && distance > 0 && distance % 20 === 0 && distance !== targetDistance) {
      setStations(prev => prev + 1);
    }
  }, [distance, gameStarted]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setWordsTyped(0);
    setErrors(0);
    setDistance(0);
    setFuel(100);
    setStations(0);
    setInput("");
    setStartTime(Date.now());
    setCurrentWord(words[Math.floor(Math.random() * words.length)]);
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
      setScore(prev => prev + 10);
      setDistance(prev => Math.min(prev + 5, targetDistance));
      setFuel(prev => Math.min(prev + 10, 100));
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
    } else if (value.length > currentWord.length) {
      setErrors(prev => prev + 1);
      setFuel(prev => Math.max(prev - 5, 0));
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-400 via-orange-500 to-red-500 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <div className="bg-white/95 rounded-lg p-8 shadow-2xl">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-amber-600 to-red-600 bg-clip-text text-transparent">
            Express Typer
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Keep the train moving by typing words to add fuel!
          </p>

          {!gameStarted ? (
            <div className="text-center py-12">
              <Button onClick={startGame} size="lg" className="text-lg px-8">
                Start Journey
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center">
                <div className="text-sm space-y-1">
                  <p>Score: <span className="font-bold text-orange-600">{score}</span></p>
                  <p>Words: <span className="font-bold">{wordsTyped}</span></p>
                  <p>Distance: <span className="font-bold text-amber-600">{distance}%</span></p>
                  <p>Stations: <span className="font-bold text-green-600">{stations}</span></p>
                </div>
                <div className="text-sm">
                  <p>Errors: <span className="font-bold text-red-600">{errors}</span></p>
                  <p>WPM: <span className="font-bold text-blue-600">
                    {startTime ? Math.round((wordsTyped * 5) / ((Date.now() - startTime) / 1000 / 60)) : 0}
                  </span></p>
                  <p>Accuracy: <span className="font-bold text-green-600">
                    {wordsTyped > 0 ? Math.round(((wordsTyped - errors) / wordsTyped) * 100) : 0}%
                  </span></p>
                </div>
              </div>

              <div className="mb-8 h-48 relative bg-gradient-to-b from-sky-400 to-green-300 rounded-lg overflow-hidden border-4 border-amber-600">
                {/* Train tracks */}
                <div className="absolute bottom-0 left-0 right-0 h-16">
                  <div className="absolute bottom-4 left-0 right-0 h-2 bg-gray-700"></div>
                  <div className="absolute bottom-8 left-0 right-0 h-2 bg-gray-700"></div>
                  {[...Array(20)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute bottom-5 h-4 w-12 bg-amber-900"
                      style={{ left: `${i * 5}%` }}
                    ></div>
                  ))}
                </div>

                {/* Train */}
                <div 
                  className="absolute left-8 bottom-12 text-6xl transition-all duration-300"
                  style={{ transform: `translateY(${fuel < 30 ? '10px' : '0px'})` }}
                >
                  🚂
                </div>

                {/* Stations */}
                {[25, 50, 75].map((pos) => (
                  <div
                    key={pos}
                    className={`absolute top-1/3 text-4xl ${distance >= pos ? 'opacity-50' : 'opacity-100'}`}
                    style={{ right: `${100 - pos}%` }}
                  >
                    🏠
                  </div>
                ))}

                {/* Finish */}
                <div className="absolute right-4 top-1/3 text-5xl">
                  🏁
                </div>
              </div>

              <div className="mb-6">
                <div className="mb-2 flex justify-between text-sm">
                  <span>Fuel Level</span>
                  <span className={fuel < 30 ? 'text-red-600 font-bold' : 'text-green-600'}>{Math.round(fuel)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div 
                    className={`h-4 rounded-full transition-all duration-300 ${
                      fuel < 30 ? 'bg-red-500' : fuel < 60 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${fuel}%` }}
                  />
                </div>
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-gray-600 mb-2">Type this word:</p>
                <p className="text-5xl font-bold font-mono mb-6 text-orange-600">{currentWord}</p>
                
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center text-2xl font-mono h-16 max-w-md mx-auto"
                  disabled={gameOver}
                  autoFocus
                />
              </div>

              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-amber-500 to-orange-600 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${distance}%` }}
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
          mode="Express Typer"
        />
      )}
    </div>
  );
};
