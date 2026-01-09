import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RotateCcw, Trophy } from "lucide-react";
import { ResultsModal } from "./ResultsModal";

interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  score: number;
}

const practiceParagraphs = [
  "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet and is perfect for typing practice.",
  "Technology has transformed the way we communicate, work, and live. From smartphones to artificial intelligence, innovation continues to shape our future in remarkable ways.",
  "Learning to type quickly and accurately is an invaluable skill in today's digital world. Whether you're a student, professional, or casual computer user, improving your typing speed can significantly boost your productivity.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts. Keep practicing, stay motivated, and watch your skills improve day by day.",
];

export const TypingPractice = () => {
  const [currentText, setCurrentText] = useState(practiceParagraphs[0]);
  const [userInput, setUserInput] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [stats, setStats] = useState<TypingStats | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (userInput.length === 1 && !startTime) {
      setStartTime(Date.now());
    }

    if (userInput === currentText && userInput.length > 0) {
      finishTyping();
    }
  }, [userInput]);

  const finishTyping = () => {
    if (!startTime) return;

    const timeElapsed = (Date.now() - startTime) / 1000; // in seconds
    const wordsTyped = currentText.split(" ").length;
    const wpm = Math.round((wordsTyped / timeElapsed) * 60);

    let errors = 0;
    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] !== currentText[i]) {
        errors++;
      }
    }

    const accuracy = Math.round(((currentText.length - errors) / currentText.length) * 100);
    const score = Math.round((wpm * accuracy) / 100);

    setStats({
      wpm,
      accuracy,
      errors,
      timeElapsed: Math.round(timeElapsed),
      score,
    });
    setIsFinished(true);
  };

  const resetPractice = () => {
    setUserInput("");
    setStartTime(null);
    setIsFinished(false);
    setStats(null);
    const randomIndex = Math.floor(Math.random() * practiceParagraphs.length);
    setCurrentText(practiceParagraphs[randomIndex]);
    inputRef.current?.focus();
  };

  const getCharacterClass = (index: number) => {
    if (index >= userInput.length) return "text-muted-foreground";
    return userInput[index] === currentText[index] ? "text-accent" : "text-destructive";
  };

  const currentWPM = startTime && userInput.length > 0
    ? Math.round((userInput.split(" ").length / ((Date.now() - startTime) / 1000)) * 60)
    : 0;

  return (
    <section className="py-24 px-4 bg-background">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-foreground">
            Typing Practice
          </h2>
          <p className="text-xl text-muted-foreground">
            Type the text below as quickly and accurately as you can
          </p>
        </div>

        <Card className="p-8 bg-card border-border space-y-6">
          {/* Stats Display */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-background/50 p-4 rounded-xl text-center">
              <p className="text-sm text-muted-foreground">WPM</p>
              <p className="text-3xl font-heading font-bold text-primary">{currentWPM}</p>
            </div>
            <div className="bg-background/50 p-4 rounded-xl text-center">
              <p className="text-sm text-muted-foreground">Time</p>
              <p className="text-3xl font-heading font-bold text-foreground">
                {startTime ? Math.round((Date.now() - startTime) / 1000) : 0}s
              </p>
            </div>
            <div className="bg-background/50 p-4 rounded-xl text-center">
              <p className="text-sm text-muted-foreground">Characters</p>
              <p className="text-3xl font-heading font-bold text-foreground">{userInput.length}</p>
            </div>
            <div className="bg-background/50 p-4 rounded-xl text-center">
              <p className="text-sm text-muted-foreground">Errors</p>
              <p className="text-3xl font-heading font-bold text-destructive">
                {Array.from(userInput).filter((char, i) => char !== currentText[i]).length}
              </p>
            </div>
          </div>

          {/* Text Display */}
          <div className="bg-background p-6 rounded-xl border-2 border-border min-h-[200px]">
            <p className="font-mono text-lg leading-relaxed select-none">
              {currentText.split("").map((char, index) => (
                <span key={index} className={getCharacterClass(index)}>
                  {char}
                </span>
              ))}
            </p>
          </div>

          {/* Input Area */}
          <textarea
            ref={inputRef}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className="w-full p-6 bg-background border-2 border-primary rounded-xl font-mono text-lg leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            rows={6}
            placeholder="Start typing here..."
            disabled={isFinished}
            autoFocus
          />

          <div className="flex justify-center gap-4">
            <Button onClick={resetPractice} size="lg" className="bg-primary hover:bg-primary/90">
              <RotateCcw className="mr-2 h-5 w-5" />
              New Text
            </Button>
          </div>
        </Card>
      </div>

      {stats && (
        <ResultsModal
          isOpen={isFinished}
          onClose={resetPractice}
          stats={stats}
          mode="practice"
        />
      )}
    </section>
  );
};
