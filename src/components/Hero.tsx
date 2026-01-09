import { Button } from "@/components/ui/button";
import { Zap, Gamepad2 } from "lucide-react";

interface HeroProps {
  onStartPractice: () => void;
  onPlayGames: () => void;
}

export const Hero = ({ onStartPractice, onPlayGames }: HeroProps) => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden gradient-hero">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8 animate-slide-up">
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-white leading-tight">
            Typing Ninja
            <span className="block text-4xl md:text-6xl mt-2 bg-gradient-to-r from-yellow-300 to-pink-300 bg-clip-text text-transparent">
              Master Your Typing Skills
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto leading-relaxed">
            Improve your typing speed and accuracy with fun games and engaging practice modes. 
            Track your progress and become a typing master!
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Button 
              size="lg" 
              onClick={onStartPractice}
              className="bg-white text-primary hover:bg-white/90 font-semibold px-8 py-6 text-lg rounded-xl shadow-2xl hover:scale-105 transition-transform"
            >
              <Zap className="mr-2 h-5 w-5" />
              Start Practicing
            </Button>
            <Button 
              size="lg" 
              onClick={onPlayGames}
              className="bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm font-semibold px-8 py-6 text-lg rounded-xl border-2 border-white/30 hover:scale-105 transition-transform"
            >
              <Gamepad2 className="mr-2 h-5 w-5" />
              Play Games
            </Button>
          </div>

          {/* Typing animation visual */}
          <div className="pt-12">
            <div className="inline-block bg-background/20 backdrop-blur-md rounded-2xl px-8 py-4 border border-white/20">
              <p className="font-mono text-white/80 text-lg">
                The quick brown fox jumps over the lazy dog
                <span className="inline-block w-0.5 h-6 bg-white ml-1 animate-pulse" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
