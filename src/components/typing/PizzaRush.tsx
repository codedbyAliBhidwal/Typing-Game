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

const addresses = [
  "123 Main St", "456 Oak Ave", "789 Pine Rd", "321 Elm Dr", "654 Maple Ln",
  "987 Cedar Way", "147 Birch Ct", "258 Willow Pl", "369 Ash Blvd", "741 Spruce St",
  "852 Poplar Ave", "963 Cherry Rd", "159 Walnut Dr", "357 Hickory Ln", "486 Beech Way"
];

export const PizzaRush = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentAddress, setCurrentAddress] = useState("");
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [wordsTyped, setWordsTyped] = useState(0);
  const [errors, setErrors] = useState(0);
  const [deliveries, setDeliveries] = useState(0);
  const [tips, setTips] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [pizzaHeat, setPizzaHeat] = useState(100);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const targetDeliveries = 15;

  useEffect(() => {
    if (gameStarted && !gameOver && timeLeft > 0) {
      const interval = setInterval(() => {
        setTimeLeft(prev => {
          const newTime = Math.max(prev - 1, 0);
          if (newTime === 0) {
            endGame();
          }
          return newTime;
        });
        setPizzaHeat(prev => Math.max(prev - 0.5, 0));
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [gameStarted, gameOver, timeLeft]);

  useEffect(() => {
    if (gameStarted && !gameOver && deliveries >= targetDeliveries) {
      endGame();
    }
  }, [deliveries, gameStarted, gameOver]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setWordsTyped(0);
    setErrors(0);
    setDeliveries(0);
    setTips(0);
    setTimeLeft(20);
    setPizzaHeat(100);
    setInput("");
    setStartTime(Date.now());
    setCurrentAddress(addresses[Math.floor(Math.random() * addresses.length)]);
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

    if (value.toLowerCase() === currentAddress.toLowerCase()) {
      setWordsTyped(prev => prev + 1);
      setDeliveries(prev => prev + 1);
      
      const speedBonus = timeLeft > 15 ? 20 : timeLeft > 10 ? 15 : 10;
      const heatBonus = pizzaHeat > 70 ? 10 : pizzaHeat > 40 ? 5 : 0;
      const tipAmount = speedBonus + heatBonus;
      
      setScore(prev => prev + 30 + tipAmount);
      setTips(prev => prev + tipAmount);
      setTimeLeft(20);
      setPizzaHeat(100);
      setInput("");
      setCurrentAddress(addresses[Math.floor(Math.random() * addresses.length)]);
    } else if (value.length > currentAddress.length) {
      setErrors(prev => prev + 1);
      setTimeLeft(prev => Math.max(prev - 2, 0));
      setInput("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-500 via-orange-500 to-yellow-500 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        <div className="bg-white/95 rounded-lg p-8 shadow-2xl border-4 border-red-600">
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
            Pizza Rush
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Deliver pizzas on time by typing addresses quickly!
          </p>

          {!gameStarted ? (
            <div className="text-center py-12">
              <Button onClick={startGame} size="lg" className="text-lg px-8 bg-red-600 hover:bg-red-700">
                Start Deliveries
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex justify-between items-center">
                <div className="text-sm space-y-1">
                  <p>Score: <span className="font-bold text-red-600">{score}</span></p>
                  <p>Deliveries: <span className="font-bold text-orange-600">{deliveries}/{targetDeliveries}</span></p>
                  <p>Tips: <span className="font-bold text-green-600">${tips}</span></p>
                </div>
                <div className="text-sm">
                  <p>Time: <span className={`font-bold ${timeLeft < 5 ? 'text-red-600 animate-pulse' : 'text-blue-600'}`}>{timeLeft}s</span></p>
                  <p>Errors: <span className="font-bold text-red-600">{errors}</span></p>
                  <p>WPM: <span className="font-bold text-green-600">
                    {startTime ? Math.round((wordsTyped * 5) / ((Date.now() - startTime) / 1000 / 60)) : 0}
                  </span></p>
                  <p>Accuracy: <span className="font-bold text-green-600">
                    {wordsTyped > 0 ? Math.round(((wordsTyped - errors) / wordsTyped) * 100) : 0}%
                  </span></p>
                </div>
              </div>

              <div className="mb-6">
                <div className="mb-2 flex justify-between text-sm">
                  <span>Pizza Heat 🍕</span>
                  <span className={pizzaHeat < 40 ? 'text-red-600 font-bold' : 'text-orange-600'}>{Math.round(pizzaHeat)}°</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div 
                    className={`h-4 rounded-full transition-all duration-300 ${
                      pizzaHeat < 40 ? 'bg-red-500' : pizzaHeat < 70 ? 'bg-orange-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${pizzaHeat}%` }}
                  />
                </div>
              </div>

              <div className="mb-8 h-64 relative bg-gradient-to-b from-blue-200 to-green-200 rounded-lg overflow-hidden border-4 border-orange-600">
                {/* City buildings */}
                <div className="absolute bottom-0 left-0 right-0 h-32">
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute bottom-0 bg-gray-600"
                      style={{
                        left: `${i * 12}%`,
                        width: '10%',
                        height: `${60 + Math.random() * 70}px`,
                        opacity: 0.7
                      }}
                    >
                      <div className="flex flex-wrap p-1 gap-1">
                        {[...Array(6)].map((_, j) => (
                          <div key={j} className="w-2 h-2 bg-yellow-300 opacity-50"></div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery scooter */}
                <div 
                  className="absolute left-8 bottom-32 text-6xl transition-all duration-300"
                  style={{ 
                    transform: `translateY(${Math.sin(Date.now() / 200) * 3}px)`
                  }}
                >
                  🛵
                </div>

                {/* Pizza boxes */}
                <div className="absolute left-4 bottom-36 text-3xl">
                  🍕
                </div>

                {/* Destination */}
                <div className="absolute right-8 bottom-32 text-6xl">
                  🏠
                </div>

                {/* Time warning */}
                {timeLeft < 5 && (
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-5xl font-bold text-red-600 animate-pulse">
                    HURRY!
                  </div>
                )}
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-gray-600 mb-2">Deliver to this address:</p>
                <p className="text-5xl font-bold font-mono mb-6 text-red-600">{currentAddress}</p>
                
                <Input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="Type address..."
                  className="text-center text-2xl font-mono h-16 max-w-md mx-auto border-red-600"
                  disabled={gameOver}
                  autoFocus
                />
              </div>

              <div className="w-full bg-gray-200 rounded-full h-4">
                <div 
                  className="bg-gradient-to-r from-red-500 to-orange-600 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${(deliveries / targetDeliveries) * 100}%` }}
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
          mode="Pizza Rush"
        />
      )}
    </div>
  );
};
