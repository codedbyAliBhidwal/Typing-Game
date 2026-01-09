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
  "dragon", "fire", "wings", "soar", "flame", "magic", "castle", "knight", "treasure", "scales",
  "roar", "flight", "power", "ancient", "legend", "beast", "fury", "breath", "sky", "cloud",
  "mountain", "kingdom", "medieval", "fantasy", "mystical", "majestic", "fierce", "guardian", "realm"
];

export const DragonRider = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [power, setPower] = useState(50);
  const [treasures, setTreasures] = useState(0);
  const [enemiesDefeated, setEnemiesDefeated] = useState(0);
  const [arrows, setArrows] = useState<{ id: number; position: number }[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      const interval = setInterval(() => {
        setArrows(prev => prev.map(arrow => ({
          ...arrow,
          position: arrow.position - 2
        })).filter(arrow => {
          if (arrow.position <= 0) {
            setPower(p => Math.max(p - 10, 0));
            return false;
          }
          return true;
        }));

        if (Math.random() > 0.85 && arrows.length < 3) {
          setArrows(prev => [...prev, { id: Date.now(), position: 100 }]);
        }
      }, 100);

      return () => clearInterval(interval);
    }
  }, [gameStarted, gameOver, arrows.length]);

  useEffect(() => {
    if (power <= 0) {
      endGame();
    }
  }, [power]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setWordsTyped(0);
    setErrors(0);
    setPower(100);
    setTreasures(0);
    setEnemiesDefeated(0);
    setInput("");
    setArrows([]);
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
      setScore(prev => prev + 15);
      setPower(prev => Math.min(prev + 5, 100));
      
      if (arrows.length > 0) {
        setArrows(prev => prev.slice(1));
        setEnemiesDefeated(prev => prev + 1);
      }
      
      if (Math.random() > 0.7) {
        setTreasures(prev => prev + 1);
        setScore(prev => prev + 25);
      }
      
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
    } else if (value.length > currentWord.length) {
      setErrors(prev => prev + 1);
      setPower(prev => Math.max(prev - 3, 0));
      setInput("");
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-900 via-indigo-900 to-pink-900 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <div className="bg-purple-950/80 backdrop-blur-sm rounded-lg p-8 shadow-2xl border border-pink-500">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Dragon Rider
          </h1>
          <p className="text-center text-purple-200 mb-8">
            Ride a majestic dragon and soar through the skies!
          </p>

          {!gameStarted ? (
            <div className="text-center py-12">
              <Button onClick={startGame} size="lg" className="text-lg px-8 bg-purple-600 hover:bg-purple-700">
                Take Flight
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center text-white">
                <div className="text-sm space-y-1">
                  <p>Score: <span className="font-bold text-purple-400">{score}</span></p>
                  <p>Words: <span className="font-bold">{wordsTyped}</span></p>
                  <p>Treasures: <span className="font-bold text-yellow-400">{treasures}</span></p>
                  <p>Enemies: <span className="font-bold text-red-400">{enemiesDefeated}</span></p>
                </div>
                <div className="text-sm">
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
                  <span>Dragon Power</span>
                  <span className={power < 30 ? 'text-red-400 font-bold' : 'text-purple-400'}>{power}%</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-4">
                  <div 
                    className={`h-4 rounded-full transition-all duration-300 bg-gradient-to-r ${
                      power < 30 ? 'from-red-500 to-orange-500' : 'from-purple-500 to-pink-500'
                    }`}
                    style={{ width: `${power}%` }}
                  />
                </div>
              </div>

              <div className="mb-8 h-64 relative bg-gradient-to-b from-purple-800 via-indigo-900 to-purple-950 rounded-lg overflow-hidden border-2 border-pink-500">
                {/* Clouds */}
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute text-4xl opacity-30"
                    style={{
                      top: `${20 + i * 50}px`,
                      left: `${10 + i * 20}%`,
                    }}
                  >
                    ☁️
                  </div>
                ))}

                {/* Enemy arrows */}
                {arrows.map(arrow => (
                  <div
                    key={arrow.id}
                    className="absolute text-3xl transition-all duration-100"
                    style={{ 
                      right: `${arrow.position}%`,
                      top: `${30 + Math.random() * 40}%`
                    }}
                  >
                    🏹
                  </div>
                ))}

                {/* Dragon */}
                <div 
                  className="absolute left-8 top-1/2 transform -translate-y-1/2 text-7xl transition-all duration-300"
                  style={{ 
                    filter: power > 70 ? 'drop-shadow(0 0 20px purple)' : 'none',
                    transform: `translateY(-50%) rotate(${Math.sin(Date.now() / 400) * 5}deg)`
                  }}
                >
                  🐉
                </div>

                {/* Castle in distance */}
                <div className="absolute right-4 bottom-4 text-5xl opacity-50">
                  🏰
                </div>

                {/* Mountains */}
                <div className="absolute bottom-0 left-0 right-0 text-4xl opacity-40">
                  ⛰️ ⛰️ ⛰️
                </div>
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-purple-200 mb-2">Type this word:</p>
                <p className="text-5xl font-bold font-mono mb-6 text-purple-400">{currentWord}</p>
                
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center text-2xl font-mono h-16 max-w-md mx-auto bg-purple-950/60 text-white border-purple-500"
                  disabled={gameOver}
                  autoFocus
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
          mode="Dragon Rider"
        />
      )}
    </div>
  );
};
