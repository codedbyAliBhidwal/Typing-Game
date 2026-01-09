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
  "rocket", "space", "launch", "orbit", "planet", "stars", "galaxy", "moon", "asteroid", "comet",
  "satellite", "cosmos", "universe", "stellar", "nebula", "meteor", "gravity", "thrust", "fuel", "ignition",
  "astronaut", "mission", "station", "shuttle", "probe", "telescope", "solar", "lunar", "mars"
];

export const SpaceTyper = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [altitude, setAltitude] = useState(0);
  const [satellites, setSatellites] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const [asteroids, setAsteroids] = useState<{ id: number; position: number }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const maxAltitude = 100;

  useEffect(() => {
    if (gameStarted && !gameOver) {
      const interval = setInterval(() => {
        setAltitude(prev => {
          const newAlt = Math.max(prev - 0.3, 0);
          if (newAlt === 0) endGame();
          return newAlt;
        });

        setAsteroids(prev => prev
          .map(ast => ({ ...ast, position: ast.position - 1 }))
          .filter(ast => ast.position > -10)
        );
      }, 100);

      return () => clearInterval(interval);
    }
  }, [gameStarted, gameOver]);

  useEffect(() => {
    if (gameStarted && !gameOver && altitude >= maxAltitude) {
      endGame();
    }
  }, [altitude, gameStarted, gameOver]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setWordsTyped(0);
    setErrors(0);
    setAltitude(0);
    setSatellites(0);
    setInput("");
    setAsteroids([]);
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

  const getLayer = () => {
    if (altitude < 20) return "Troposphere";
    if (altitude < 40) return "Stratosphere";
    if (altitude < 60) return "Mesosphere";
    if (altitude < 80) return "Thermosphere";
    return "Space!";
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);

    if (value === currentWord) {
      setWordsTyped(prev => prev + 1);
      setScore(prev => prev + 15);
      setAltitude(prev => Math.min(prev + 6, maxAltitude));
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
      
      if (Math.random() > 0.6) {
        setAsteroids(prev => [...prev, { id: Date.now(), position: 100 }]);
      }
      if (Math.random() > 0.8) {
        setSatellites(prev => prev + 1);
      }
    } else if (value.length > currentWord.length) {
      setErrors(prev => prev + 1);
      setAltitude(prev => Math.max(prev - 3, 0));
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-purple-900 to-black flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <div className="bg-black/60 backdrop-blur-sm rounded-lg p-8 shadow-2xl border border-purple-500">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Space Typer
          </h1>
          <p className="text-center text-gray-300 mb-8">
            Launch your rocket into space by typing at light speed!
          </p>

          {!gameStarted ? (
            <div className="text-center py-12">
              <Button onClick={startGame} size="lg" className="text-lg px-8 bg-purple-600 hover:bg-purple-700">
                Launch Rocket
              </Button>
              <div className="mt-4">
                <Button onClick={() => window.location.href = '/#/games'} variant="outline">
                  Back to Menu
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center text-white">
                <div className="text-sm space-y-1">
                  <p>Score: <span className="font-bold text-purple-400">{score}</span></p>
                  <p>Words: <span className="font-bold">{wordsTyped}</span></p>
                  <p>Altitude: <span className="font-bold text-blue-400">{Math.round(altitude)}km</span></p>
                  <p>Layer: <span className="font-bold text-cyan-400">{getLayer()}</span></p>
                </div>
                <div className="text-sm">
                  <p>Satellites: <span className="font-bold text-yellow-400">{satellites}</span></p>
                  <p>Errors: <span className="font-bold text-red-400">{errors}</span></p>
                  <p>WPM: <span className="font-bold text-green-400">
                    {startTime ? Math.round((wordsTyped * 5) / ((Date.now() - startTime) / 1000 / 60)) : 0}
                  </span></p>
                  <p>Accuracy: <span className="font-bold text-green-400">
                    {wordsTyped > 0 ? Math.round(((wordsTyped - errors) / wordsTyped) * 100) : 0}%
                  </span></p>
                </div>
              </div>

              <div className="mb-8 h-64 relative bg-gradient-to-b from-purple-900 via-indigo-900 to-blue-900 rounded-lg overflow-hidden border-2 border-purple-500">
                {/* Stars */}
                {[...Array(40)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 2}s`
                    }}
                  />
                ))}

                {/* Asteroids */}
                {asteroids.map(ast => (
                  <div
                    key={ast.id}
                    className="absolute text-3xl transition-all duration-100"
                    style={{ 
                      right: `${ast.position}%`,
                      top: `${Math.random() * 60 + 20}%`
                    }}
                  >
                    ☄️
                  </div>
                ))}

                {/* Rocket */}
                <div 
                  className="absolute left-1/2 transform -translate-x-1/2 text-6xl transition-all duration-500"
                  style={{ 
                    bottom: `${altitude}%`,
                    filter: altitude > 80 ? 'brightness(1.5)' : 'brightness(1)'
                  }}
                >
                  🚀
                </div>

                {/* Earth */}
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 text-8xl opacity-80">
                  🌍
                </div>

                {/* Target Star */}
                <div className="absolute top-4 right-4 text-4xl">
                  ⭐
                </div>
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-gray-300 mb-2">Type this word:</p>
                <p className="text-5xl font-bold font-mono mb-6 text-purple-400">{currentWord}</p>
                
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center text-2xl font-mono h-16 max-w-md mx-auto bg-black/40 text-white border-purple-500"
                  disabled={gameOver}
                  autoFocus
                />
              </div>

              <div className="w-full bg-gray-800 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${altitude}%` }}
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
          mode="Space Typer"
        />
      )}
    </div>
  );
};
