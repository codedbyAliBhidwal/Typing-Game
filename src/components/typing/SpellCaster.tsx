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

interface Monster {
  id: number;
  word: string;
  health: number;
}

const spellWords = [
  "fireball", "ice", "lightning", "heal", "shield", "magic", "arcane", "mystic", "bolt", "blast",
  "enchant", "curse", "summon", "teleport", "illusion", "charm", "banish", "protect", "power", "energy",
  "wizard", "wand", "staff", "spell", "mana", "crystal", "potion", "rune", "ancient"
];

export const SpellCaster = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentWord, setCurrentWord] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [mana, setMana] = useState(100);
  const [monstersDefeated, setMonstersDefeated] = useState(0);
  const [spellsCast, setSpellsCast] = useState(0);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const [lastSpell, setLastSpell] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      const interval = setInterval(() => {
        if (monsters.length > 0 && mana > 0) {
          setMana(prev => Math.max(prev - 0.5, 0));
        }

        if (Math.random() > 0.75 && monsters.length < 2) {
          const monsterWords = spellWords.filter(w => w.length >= 5);
          setMonsters(prev => [...prev, {
            id: Date.now(),
            word: monsterWords[Math.floor(Math.random() * monsterWords.length)],
            health: 2
          }]);
        }
      }, 1500);

      return () => clearInterval(interval);
    }
  }, [gameStarted, gameOver, monsters.length, mana]);

  useEffect(() => {
    if (monsters.length > 0) {
      setCurrentWord(monsters[0].word);
    } else {
      setCurrentWord("");
    }
  }, [monsters]);

  useEffect(() => {
    if (mana <= 0) {
      endGame();
    }
  }, [mana]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setWordsTyped(0);
    setErrors(0);
    setMana(100);
    setMonstersDefeated(0);
    setSpellsCast(0);
    setInput("");
    setMonsters([]);
    setLastSpell("");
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

  const getSpellName = (word: string) => {
    if (word.includes("fire")) return "🔥 Fireball";
    if (word.includes("ice")) return "❄️ Ice Blast";
    if (word.includes("light")) return "⚡ Lightning";
    if (word.length > 7) return "✨ Arcane Blast";
    return "💫 Magic Missile";
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);

    if (value === currentWord && monsters.length > 0) {
      setWordsTyped(prev => prev + 1);
      setSpellsCast(prev => prev + 1);
      
      setMonsters(prev => {
        const updated = [...prev];
        updated[0] = { ...updated[0], health: updated[0].health - 1 };
        
        if (updated[0].health <= 0) {
          setMonstersDefeated(prevDef => prevDef + 1);
          setScore(prevScore => prevScore + 20);
          setMana(prev => Math.min(prev + 15, 100));
          setLastSpell(getSpellName(currentWord));
          setTimeout(() => setLastSpell(""), 1000);
          return updated.slice(1);
        }
        
        return updated;
      });
      
      setInput("");
    } else if (value.length > currentWord.length) {
      setErrors(prev => prev + 1);
      setMana(prev => Math.max(prev - 5, 0));
      setInput("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-950 to-blue-950 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <div className="bg-purple-950/80 backdrop-blur-sm rounded-lg p-8 shadow-2xl border border-purple-500">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            Spell Caster
          </h1>
          <p className="text-center text-purple-200 mb-8">
            Cast magical spells by typing ancient incantations!
          </p>

          {!gameStarted ? (
            <div className="text-center py-12">
              <Button onClick={startGame} size="lg" className="text-lg px-8 bg-purple-600 hover:bg-purple-700">
                Begin Quest
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center text-white">
                <div className="text-sm space-y-1">
                  <p>Score: <span className="font-bold text-purple-400">{score}</span></p>
                  <p>Monsters: <span className="font-bold text-red-400">{monstersDefeated}</span></p>
                  <p>Spells: <span className="font-bold text-blue-400">{spellsCast}</span></p>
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
                  <span>Mana</span>
                  <span className={mana < 30 ? 'text-red-400 font-bold' : 'text-blue-400'}>{Math.round(mana)}%</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-4">
                  <div 
                    className={`h-4 rounded-full transition-all duration-300 bg-gradient-to-r ${
                      mana < 30 ? 'from-red-500 to-orange-500' : 'from-blue-500 to-purple-500'
                    }`}
                    style={{ width: `${mana}%` }}
                  />
                </div>
              </div>

              <div className="mb-8 h-64 relative bg-gradient-to-b from-purple-900/50 to-black/80 rounded-lg overflow-hidden border-2 border-purple-500">
                {/* Magic particles */}
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 bg-purple-400 rounded-full animate-pulse"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 2}s`,
                      filter: 'blur(1px)'
                    }}
                  />
                ))}

                {/* Wizard */}
                <div className="absolute left-1/2 bottom-8 transform -translate-x-1/2 text-7xl">
                  🧙‍♂️
                </div>

                {/* Spell effect */}
                {lastSpell && (
                  <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 text-4xl font-bold text-purple-400 animate-bounce">
                    {lastSpell}
                  </div>
                )}

                {/* Monsters */}
                {monsters.map((monster, index) => (
                  <div
                    key={monster.id}
                    className="absolute text-center transition-all duration-300"
                    style={{
                      top: `${40 + index * 60}px`,
                      right: `${80 + index * 80}px`
                    }}
                  >
                    <div className="text-5xl animate-pulse">
                      👾
                    </div>
                    <div className="text-white font-bold text-sm mt-1">
                      {monster.word}
                    </div>
                    <div className="flex gap-1 justify-center mt-1">
                      {[...Array(monster.health)].map((_, i) => (
                        <div key={i} className="w-3 h-3 rounded-full bg-red-500" />
                      ))}
                    </div>
                  </div>
                ))}

                {/* Enchanted forest background */}
                <div className="absolute bottom-0 left-0 right-0 text-4xl opacity-30">
                  🌲 🌲 🌲 🌲 🌲
                </div>
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-purple-200 mb-2">Cast spell:</p>
                <p className="text-5xl font-bold font-mono mb-6 text-purple-400">{currentWord || "Waiting for enemy..."}</p>
                
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type here..."
                  className="text-center text-2xl font-mono h-16 max-w-md mx-auto bg-purple-950/60 text-white border-purple-500"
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
          mode="Spell Caster"
        />
      )}
    </div>
  );
};
