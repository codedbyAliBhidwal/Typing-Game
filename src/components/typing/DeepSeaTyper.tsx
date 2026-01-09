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
  "dive", "ocean", "submarine", "coral", "reef", "treasure", "pearl", "depths", "marine", "aquatic",
  "fish", "whale", "dolphin", "shark", "octopus", "jellyfish", "starfish", "seaweed", "shipwreck", "anchor",
  "pressure", "current", "tide", "wave", "plunge", "explore", "discover", "voyage", "nautical"
];

export const DeepSeaTyper = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [depth, setDepth] = useState(0);
  const [oxygen, setOxygen] = useState(100);
  const [treasures, setTreasures] = useState(0);
  const [obstacles, setObstacles] = useState<{ id: number; position: number; type: string }[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const maxDepth = 100;

  useEffect(() => {
    if (gameStarted && !gameOver) {
      const interval = setInterval(() => {
        setOxygen(prev => {
          const newOxygen = Math.max(prev - 0.3, 0);
          if (newOxygen === 0) {
            endGame();
          }
          return newOxygen;
        });

        setObstacles(prev => prev.map(obs => ({
          ...obs,
          position: obs.position - 1
        })).filter(obs => obs.position > -10));
      }, 100);

      return () => clearInterval(interval);
    }
  }, [gameStarted, gameOver]);

  useEffect(() => {
    if (gameStarted && !gameOver && depth >= maxDepth) {
      endGame();
    }
  }, [depth, gameStarted, gameOver]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setWordsTyped(0);
    setErrors(0);
    setDepth(0);
    setOxygen(100);
    setTreasures(0);
    setInput("");
    setObstacles([]);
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
      setDepth(prev => Math.min(prev + 5, maxDepth));
      setOxygen(prev => Math.min(prev + 8, 100));
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
      
      if (Math.random() > 0.7) {
        const obstacleType = Math.random() > 0.5 ? '🐟' : '💣';
        setObstacles(prev => [...prev, { id: Date.now(), position: 100, type: obstacleType }]);
      }
      
      if (Math.random() > 0.8) {
        setTreasures(prev => prev + 1);
        setScore(prev => prev + 20);
      }
    } else if (value.length > currentWord.length) {
      setErrors(prev => prev + 1);
      setOxygen(prev => Math.max(prev - 5, 0));
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
    }
  };

  const getDepthZone = () => {
    if (depth < 20) return "Sunlight Zone";
    if (depth < 40) return "Twilight Zone";
    if (depth < 60) return "Midnight Zone";
    if (depth < 80) return "Abyssal Zone";
    return "Hadal Zone";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-400 via-blue-700 to-blue-950 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <div className="bg-blue-950/80 backdrop-blur-sm rounded-lg p-8 shadow-2xl border border-cyan-500">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Deep Sea Typer
          </h1>
          <p className="text-center text-cyan-200 mb-8">
            Navigate your submarine through ocean depths!
          </p>

          {!gameStarted ? (
            <div className="text-center py-12">
              <Button onClick={startGame} size="lg" className="text-lg px-8 bg-cyan-600 hover:bg-cyan-700">
                Start Dive
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center text-white">
                <div className="text-sm space-y-1">
                  <p>Score: <span className="font-bold text-cyan-400">{score}</span></p>
                  <p>Words: <span className="font-bold">{wordsTyped}</span></p>
                  <p>Depth: <span className="font-bold text-blue-400">{Math.round(depth)}m</span></p>
                  <p>Zone: <span className="font-bold text-purple-400">{getDepthZone()}</span></p>
                </div>
                <div className="text-sm">
                  <p>Treasures: <span className="font-bold text-yellow-400">{treasures}</span></p>
                  <p>Errors: <span className="font-bold text-red-400">{errors}</span></p>
                  <p>WPM: <span className="font-bold text-green-400">
                    {startTime ? Math.round((wordsTyped * 5) / ((Date.now() - startTime) / 1000 / 60)) : 0}
                  </span></p>
                  <p>Accuracy: <span className="font-bold text-green-400">
                    {wordsTyped > 0 ? Math.round(((wordsTyped - errors) / wordsTyped) * 100) : 0}%
                  </span></p>
                </div>
              </div>

              <div className="mb-6">
                <div className="mb-2 flex justify-between text-sm text-white">
                  <span>Oxygen Level</span>
                  <span className={oxygen < 30 ? 'text-red-400 font-bold' : 'text-cyan-400'}>{Math.round(oxygen)}%</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-4">
                  <div 
                    className={`h-4 rounded-full transition-all duration-300 ${
                      oxygen < 30 ? 'bg-red-500' : oxygen < 60 ? 'bg-yellow-500' : 'bg-cyan-500'
                    }`}
                    style={{ width: `${oxygen}%` }}
                  />
                </div>
              </div>

              <div className="mb-8 h-64 relative bg-gradient-to-b from-blue-600 via-blue-800 to-blue-950 rounded-lg overflow-hidden border-2 border-cyan-500">
                {/* Bubbles */}
                {[...Array(10)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 bg-white/30 rounded-full animate-pulse"
                    style={{
                      bottom: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 2}s`
                    }}
                  />
                ))}

                {/* Obstacles */}
                {obstacles.map(obs => (
                  <div
                    key={obs.id}
                    className="absolute text-4xl transition-all duration-100"
                    style={{ 
                      right: `${obs.position}%`,
                      top: `${30 + Math.random() * 40}%`
                    }}
                  >
                    {obs.type}
                  </div>
                ))}

                {/* Submarine */}
                <div 
                  className="absolute left-8 top-1/2 transform -translate-y-1/2 text-6xl transition-all duration-300"
                  style={{ 
                    filter: oxygen < 30 ? 'brightness(0.7)' : 'brightness(1)',
                    transform: `translateY(-50%) rotate(${Math.sin(Date.now() / 500) * 3}deg)`
                  }}
                >
                  🚢
                </div>

                {/* Coral/seafloor */}
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-green-900/50 to-transparent">
                  <div className="flex justify-around text-3xl">
                    🪸🌿🐚🦀🪸
                  </div>
                </div>

                {/* Depth marker */}
                <div className="absolute right-4 bottom-4 text-5xl">
                  ⚓
                </div>
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-cyan-200 mb-2">Type this word:</p>
                <p className="text-5xl font-bold font-mono mb-6 text-cyan-400">{currentWord}</p>
                
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center text-2xl font-mono h-16 max-w-md mx-auto bg-blue-950/60 text-white border-cyan-500"
                  disabled={gameOver}
                  autoFocus
                />
              </div>

              <div className="w-full bg-gray-800 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-blue-700 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${depth}%` }}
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
          mode="Deep Sea Typer"
        />
      )}
    </div>
  );
};
