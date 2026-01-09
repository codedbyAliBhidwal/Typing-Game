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

const words = [
  "speed", "turbo", "nitro", "boost", "race", "highway", "lane", "traffic", "throttle", "engine",
  "motorcycle", "rider", "helmet", "gear", "brake", "accelerate", "overtake", "drift", "power", "velocity",
  "asphalt", "road", "street", "city", "chase", "fast", "quick", "rapid", "swift"
];

export const MotoTyper = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [nitroBoosts, setNitroBoosts] = useState(0);
  const [perfectStreak, setPerfectStreak] = useState(0);
  const [traffic, setTraffic] = useState<{ id: number; position: number; lane: number }[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const targetDistance = 100;

  useEffect(() => {
    if (gameStarted && !gameOver) {
      const interval = setInterval(() => {
        setSpeed(prev => Math.max(prev - 2, 0));
        setDistance(prev => Math.min(prev + speed / 20, targetDistance));
        
        setTraffic(prev => prev.map(car => ({
          ...car,
          position: car.position - (speed / 10 + 1)
        })).filter(car => car.position > -20));

        if (Math.random() > 0.7 && traffic.length < 4) {
          setTraffic(prev => [...prev, {
            id: Date.now(),
            position: 120,
            lane: Math.floor(Math.random() * 3)
          }]);
        }
      }, 100);

      return () => clearInterval(interval);
    }
  }, [gameStarted, gameOver, speed, traffic.length]);

  useEffect(() => {
    if (gameStarted && !gameOver && distance >= targetDistance) {
      endGame();
    }
  }, [distance, gameStarted, gameOver]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setWordsTyped(0);
    setErrors(0);
    setSpeed(0);
    setDistance(0);
    setNitroBoosts(0);
    setPerfectStreak(0);
    setInput("");
    setTraffic([]);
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
      setSpeed(prev => Math.min(prev + 15, 200));
      setPerfectStreak(prev => prev + 1);
      
      if (perfectStreak >= 4) {
        setNitroBoosts(prev => prev + 1);
        setSpeed(prev => Math.min(prev + 30, 200));
        setPerfectStreak(0);
      }
      
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
    } else if (value.length > currentWord.length) {
      setErrors(prev => prev + 1);
      setSpeed(prev => Math.max(prev - 20, 0));
      setPerfectStreak(0);
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-800 via-gray-900 to-black flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <div className="bg-black/80 backdrop-blur-sm rounded-lg p-8 shadow-2xl border border-orange-500">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            Moto Typer
          </h1>
          <p className="text-center text-gray-300 mb-8">
            Race your motorcycle through traffic by typing fast!
          </p>

          {!gameStarted ? (
            <div className="text-center py-12">
              <Button onClick={startGame} size="lg" className="text-lg px-8 bg-orange-600 hover:bg-orange-700">
                Start Race
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center text-white">
                <div className="text-sm space-y-1">
                  <p>Score: <span className="font-bold text-orange-400">{score}</span></p>
                  <p>Words: <span className="font-bold">{wordsTyped}</span></p>
                  <p>Speed: <span className="font-bold text-red-400">{Math.round(speed)} km/h</span></p>
                  <p>Nitro: <span className="font-bold text-yellow-400">{nitroBoosts}</span></p>
                </div>
                <div className="text-sm">
                  <p>Distance: <span className="font-bold text-blue-400">{Math.round(distance)}%</span></p>
                  <p>Streak: <span className="font-bold text-green-400">{perfectStreak}/5</span></p>
                  <p>Errors: <span className="font-bold text-red-400">{errors}</span></p>
                  <p>WPM: <span className="font-bold text-green-400">
                    {startTime ? Math.round((wordsTyped * 5) / ((Date.now() - startTime) / 1000 / 60)) : 0}
                  </span></p>
                  <p>Accuracy: <span className="font-bold text-green-400">
                    {wordsTyped > 0 ? Math.round(((wordsTyped - errors) / wordsTyped) * 100) : 0}%
                  </span></p>
                </div>
              </div>

              <div className="mb-8 h-64 relative bg-gradient-to-b from-gray-700 to-gray-900 rounded-lg overflow-hidden border-2 border-orange-500">
                {/* Road lanes */}
                <div className="absolute inset-0">
                  <div className="absolute top-0 bottom-0 left-1/3 w-1 bg-yellow-400 opacity-50"></div>
                  <div className="absolute top-0 bottom-0 left-2/3 w-1 bg-yellow-400 opacity-50"></div>
                </div>

                {/* Speed lines */}
                {speed > 100 && [...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute h-1 bg-orange-500 animate-pulse"
                    style={{
                      top: `${10 + i * 30}px`,
                      left: 0,
                      right: 0,
                      opacity: 0.3,
                      animationDelay: `${i * 0.1}s`
                    }}
                  />
                ))}

                {/* Traffic */}
                {traffic.map(car => (
                  <div
                    key={car.id}
                    className="absolute text-4xl transition-all duration-100"
                    style={{
                      top: `${30 + car.lane * 70}px`,
                      left: `${car.position}%`
                    }}
                  >
                    🚗
                  </div>
                ))}

                {/* Motorcycle */}
                <div 
                  className="absolute left-8 text-6xl transition-all duration-300"
                  style={{ 
                    top: '100px',
                    filter: perfectStreak >= 4 ? 'drop-shadow(0 0 10px orange)' : 'none'
                  }}
                >
                  🏍️
                </div>

                {/* Nitro effect */}
                {perfectStreak >= 4 && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-6xl font-bold text-yellow-400 animate-pulse">
                    NITRO READY!
                  </div>
                )}

                {/* Finish line */}
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-5xl">
                  🏁
                </div>
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-gray-300 mb-2">Type this word:</p>
                <p className="text-5xl font-bold font-mono mb-6 text-orange-500">{currentWord}</p>
                
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center text-2xl font-mono h-16 max-w-md mx-auto bg-black/60 text-white border-orange-500"
                  disabled={gameOver}
                  autoFocus
                />
              </div>

              <div className="w-full bg-gray-800 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-orange-500 to-red-600 h-4 rounded-full transition-all duration-300"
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
          mode="Moto Typer"
        />
      )}
    </div>
  );
};
