import { useState } from "react";
import { Hero } from "@/components/Hero";
import { Features } from "@/components/Features";
import { HowItWorks } from "@/components/HowItWorks";
import { ComparisonTable } from "@/components/ComparisonTable";
import { GameModes } from "@/components/GameModes";
import { TypingPractice } from "@/components/typing/TypingPractice";
import { BalloonGame } from "@/components/typing/BalloonGame";
import { TypeRacer } from "@/components/typing/TypeRacer";
import { SpeedSailor } from "@/components/typing/SpeedSailor";
import { WordDefender } from "@/components/typing/WordDefender";
import { SkyTyper } from "@/components/typing/SkyTyper";
import { ExpressTyper } from "@/components/typing/ExpressTyper";
import { SpaceTyper } from "@/components/typing/SpaceTyper";
import { NinjaBattle } from "@/components/typing/NinjaBattle";
import { DeepSeaTyper } from "@/components/typing/DeepSeaTyper";
import { MotoTyper } from "@/components/typing/MotoTyper";
import { DragonRider } from "@/components/typing/DragonRider";
import { SkateTyper } from "@/components/typing/SkateTyper";
import { SpellCaster } from "@/components/typing/SpellCaster";
import { PizzaRush } from "@/components/typing/PizzaRush";
import { TypeShoot } from "@/components/typing/TypeShoot";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

type View =
  | "landing"
  | "practice"
  | "games"
  | "balloon"
  | "race"
  | "sailor"
  | "defender"
  | "sky"
  | "express"
  | "space"
  | "ninja"
  | "deepsea"
  | "moto"
  | "dragon"
  | "skate"
  | "spell"
  | "pizza"
  | "shoot";

const Index = () => {
  const [currentView, setCurrentView] = useState<View>("landing");

  const renderGame = (GameComponent: React.FC) => (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <Button
          onClick={() => setCurrentView("games")}
          variant="outline"
          className="mb-8 bg-white/10 border-white/20 text-white hover:bg-white/20"
        >
          <Home className="mr-2 h-4 w-4" />
          Back to Games
        </Button>
      </div>
      <GameComponent />
    </div>
  );

  const renderView = () => {
    switch (currentView) {
      case "practice":
        return (
          <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
              <Button
                onClick={() => setCurrentView("landing")}
                variant="outline"
                className="mb-8"
              >
                <Home className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </div>
            <TypingPractice />
          </div>
        );

      case "games":
        return (
          <div className="min-h-screen">
            <div className="container mx-auto px-4 py-8">
              <Button
                onClick={() => setCurrentView("landing")}
                variant="outline"
                className="mb-8 bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                <Home className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </div>
            <GameModes onSelectMode={(mode) => setCurrentView(mode as View)} />
          </div>
        );

      case "balloon":
        return renderGame(BalloonGame);
      case "race":
        return renderGame(TypeRacer);
      case "sailor":
        return renderGame(SpeedSailor);
      case "defender":
        return renderGame(WordDefender);
      case "sky":
        return renderGame(SkyTyper);
      case "sky":
  return <SkyTyper onBack={() => setCurrentView("games")} />;

      case "space":
        return renderGame(SpaceTyper);
      case "ninja":
        return renderGame(NinjaBattle);
      case "deepsea":
        return renderGame(DeepSeaTyper);
      case "moto":
        return renderGame(MotoTyper);
      case "dragon":
        return renderGame(DragonRider);
      case "skate":
        return renderGame(SkateTyper);
      case "spell":
        return renderGame(SpellCaster);
      case "pizza":
        return renderGame(PizzaRush);
      case "shoot":
        return renderGame(TypeShoot);

      default:
        return (
          <>
            <Hero
              onStartPractice={() => setCurrentView("practice")}
              onPlayGames={() => setCurrentView("games")}
            />
            <div id="features">
              <Features />
            </div>
            <div id="how-it-works">
              <HowItWorks />
            </div>
            <div id="comparison">
              <ComparisonTable />
            </div>
            <Footer />
          </>
        );
    }
  };

  return <div className="min-h-screen">{renderView()}</div>;
};

export default Index;
