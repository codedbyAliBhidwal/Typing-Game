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

interface Enemy {
  id: number;
  word: string;
  health: number;
  isBoss: boolean;
}

const words = [
  "strike", "attack", "defend", "warrior", "katana", "shuriken", "stealth", "shadow", "combat", "honor",
  "master", "dojo", "sensei", "ninja", "samurai", "blade", "swift", "agile", "power", "focus",
  "meditation", "discipline", "training", "technique", "victory", "battle", "opponent", "skill", "force"
];

const bossWords = [
  "legendary", "unstoppable", "invincible", "magnificent", "extraordinary", "spectacular", "phenomenal"
];

export const NinjaBattle = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [health, setHealth] = useState(100);
  const [combo, setCombo] = useState(0);
  const [enemiesDefeated, setEnemiesDefeated] = useState(0);
  const [bossesDefeated, setBossesDefeated] = useState(0);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      const interval = setInterval(() => {
        if (enemies.length > 0) {
          setHealth(prev => {
            const newHealth = Math.max(prev - 1, 0);
            if (newHealth === 0) {
              endGame();
            }
            return newHealth;
          });
        }

        if (Math.random() > 0.7 && enemies.length < 3) {
          const isBoss = enemiesDefeated > 0 && enemiesDefeated % 10 === 0 && Math.random() > 0.7;
          const wordList = isBoss ? bossWords : words;
          setEnemies(prev => [...prev, {
            id: Date.now(),
            word: wordList[Math.floor(Math.random() * wordList.length)],
            health: isBoss ? 3 : 1,
            isBoss
          }]);
        }
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [gameStarted, gameOver, enemies.length, enemiesDefeated]);

  useEffect(() => {
    if (enemies.length > 0) {
      setCurrentWord(enemies[0].word);
    } else {
      setCurrentWord("");
    }
  }, [enemies]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setWordsTyped(0);
    setErrors(0);
    setHealth(100);
    setCombo(0);
    setEnemiesDefeated(0);
    setBossesDefeated(0);
    setInput("");
    setEnemies([]);
    setStartTime(Date.now());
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

    if (value === currentWord && enemies.length > 0) {
      setWordsTyped(prev => prev + 1);
      const enemy = enemies[0];
      
      setEnemies(prev => {
        const updated = [...prev];
        updated[0] = { ...updated[0], health: updated[0].health - 1 };
        
        if (updated[0].health <= 0) {
          setEnemiesDefeated(prevDef => prevDef + 1);
          if (updated[0].isBoss) {
            setBossesDefeated(prevBoss => prevBoss + 1);
            setScore(prevScore => prevScore + 50);
          } else {
            setScore(prevScore => prevScore + 10);
          }
          setCombo(prevCombo => prevCombo + 1);
          return updated.slice(1);
        }
        
        return updated;
      });
      
      setInput("");
    } else if (value.length > currentWord.length) {
      setErrors(prev => prev + 1);
      setCombo(0);
      setHealth(prev => Math.max(prev - 5, 0));
      setInput("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-900 via-black to-gray-900 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <div className="bg-black/80 backdrop-blur-sm rounded-lg p-8 shadow-2xl border border-red-600">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-red-500 to-yellow-500 bg-clip-text text-transparent">
            Typing Ninja Battle
          </h1>
          <p className="text-center text-gray-300 mb-8">
            Defeat enemies with the power of your typing!
          </p>

          {!gameStarted ? (
            <div className="text-center py-12">
              <Button onClick={startGame} size="lg" className="text-lg px-8 bg-red-600 hover:bg-red-700">
                Begin Battle
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center text-white">
                <div className="text-sm space-y-1">
                  <p>Score: <span className="font-bold text-yellow-400">{score}</span></p>
                  <p>Enemies: <span className="font-bold text-red-400">{enemiesDefeated}</span></p>
                  <p>Bosses: <span className="font-bold text-purple-400">{bossesDefeated}</span></p>
                  <p>Combo: <span className="font-bold text-orange-400">{combo}x</span></p>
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
                  <span>Health</span>
                  <span className={health < 30 ? 'text-red-400 font-bold' : 'text-green-400'}>{health}%</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-4">
                  <div 
                    className={`h-4 rounded-full transition-all duration-300 ${
                      health < 30 ? 'bg-red-500' : health < 60 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${health}%` }}
                  />
                </div>
              </div>

              <div className="mb-8 h-64 relative bg-gradient-to-b from-gray-900 to-black rounded-lg overflow-hidden border-2 border-red-600">
                {/* Player Ninja */}
                <div className="absolute left-1/2 bottom-8 transform -translate-x-1/2 text-6xl">
                  🥷
                </div>

                {/* Enemy Ninjas */}
                {enemies.map((enemy, index) => (
                  <div
                    key={enemy.id}
                    className="absolute text-center transition-all duration-300"
                    style={{
                      top: `${20 + index * 60}px`,
                      right: `${20 + index * 100}px`
                    }}
                  >
                    <div className={`text-${enemy.isBoss ? '7xl' : '5xl'} ${enemy.isBoss ? 'animate-pulse' : ''}`}>
                      {enemy.isBoss ? '👹' : '🥷'}
                    </div>
                    <div className="text-white font-bold text-sm mt-1">
                      {enemy.word}
                    </div>
                    <div className="flex gap-1 justify-center mt-1">
                      {[...Array(enemy.health)].map((_, i) => (
                        <div key={i} className={`w-3 h-3 rounded-full ${enemy.isBoss ? 'bg-purple-500' : 'bg-red-500'}`} />
                      ))}
                    </div>
                  </div>
                ))}

                {combo >= 5 && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-6xl font-bold text-yellow-400 animate-pulse">
                    {combo}x COMBO!
                  </div>
                )}
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-gray-300 mb-2">Type this word to attack:</p>
                <p className="text-5xl font-bold font-mono mb-6 text-red-500">{currentWord || "Waiting for enemy..."}</p>
                
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center text-2xl font-mono h-16 max-w-md mx-auto bg-black/60 text-white border-red-600"
                  disabled={gameOver || !currentWord}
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
          mode="Typing Ninja Battle"
        />
      )}
    </div>
  );
};
