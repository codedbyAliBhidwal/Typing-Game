import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, Zap, Waves, Shield, Plane, Train, Rocket, Swords, Ship, Bike, Flame, Activity, Wand2, Pizza, Trophy } from "lucide-react";

interface GameModesProps {
  onSelectMode: (mode: string) => void;
}

const games = [
  {
    id: "balloon",
    name: "Balloon Burst",
    description: "Pop balloons by typing the words before they float away!",
    icon: Target,
    gradient: "from-pink-500 to-rose-600",
    available: true,
  },
  {
    id: "race",
    name: "Type Racer",
    description: "Race your car by typing words correctly against AI opponents!",
    icon: Zap,
    gradient: "from-red-500 to-orange-600",
    available: true,
  },
  {
    id: "sailor",
    name: "Speed Sailor",
    description: "Navigate your boat through the ocean by typing accurately!",
    icon: Waves,
    gradient: "from-blue-500 to-cyan-600",
    available: true,
  },
  {
    id: "defender",
    name: "Word Defender",
    description: "Defend your base from falling words!",
    icon: Shield,
    gradient: "from-purple-600 to-pink-600",
    available: true,
  },
  {
    id: "sky",
    name: "Sky Typer",
    description: "Keep your airplane flying high by typing words!",
    icon: Plane,
    gradient: "from-sky-400 to-blue-600",
    available: true,
  },
  {
    id: "express",
    name: "Express Typer",
    description: "Keep the train moving by fueling it with correct typing!",
    icon: Train,
    gradient: "from-amber-600 to-orange-600",
    available: true,
  },
  {
    id: "space",
    name: "Space Typer",
    description: "Launch your rocket into space by typing at light speed!",
    icon: Rocket,
    gradient: "from-indigo-900 to-purple-900",
    available: true,
  },
  {
    id: "ninja",
    name: "Ninja Battle",
    description: "Defeat enemy ninjas with the power of your typing!",
    icon: Swords,
    gradient: "from-red-600 to-yellow-600",
    available: true,
  },
  {
    id: "deepsea",
    name: "Deep Sea Typer",
    description: "Navigate your submarine through ocean depths!",
    icon: Ship,
    gradient: "from-cyan-600 to-blue-800",
    available: true,
  },
  {
    id: "moto",
    name: "Moto Typer",
    description: "Race your motorcycle through traffic by typing fast!",
    icon: Bike,
    gradient: "from-gray-800 to-red-600",
    available: true,
  },
  {
    id: "dragon",
    name: "Dragon Rider",
    description: "Ride a majestic dragon and soar through the skies!",
    icon: Flame,
    gradient: "from-purple-600 to-pink-500",
    available: true,
  },
  {
    id: "skate",
    name: "Skate Typer",
    description: "Pull off sick tricks by typing word combinations!",
    icon: Activity,
    gradient: "from-orange-500 to-pink-600",
    available: true,
  },
  {
    id: "spell",
    name: "Spell Caster",
    description: "Cast magical spells by typing ancient incantations!",
    icon: Wand2,
    gradient: "from-purple-700 to-indigo-800",
    available: true,
  },
  {
    id: "pizza",
    name: "Pizza Rush",
    description: "Deliver pizzas on time by typing addresses quickly!",
    icon: Pizza,
    gradient: "from-red-500 to-yellow-500",
    available: true,
  },
  {
    id: "shoot",
    name: "Type & Shoot",
    description: "Score baskets by typing shot commands!",
    icon: Trophy,
    gradient: "from-orange-600 to-red-700",
    available: true,
  },
];

export const GameModes = ({ onSelectMode }: GameModesProps) => {
  return (
    <section className="py-24 px-4 gradient-games">
      <div className="container mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-white">
            Choose Your Game
          </h2>
          <p className="text-xl text-white/80">
            Learn typing while having fun!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-8 max-w-7xl mx-auto">
          {games.map((game) => {
            const Icon = game.icon;
            return (
              <Card
                key={game.id}
                className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all hover:scale-105 group overflow-hidden"
              >
                <div className={`h-2 bg-gradient-to-r ${game.gradient}`} />
                <CardContent className="p-6 space-y-4">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${game.gradient} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-heading font-bold text-white">
                    {game.name}
                  </h3>
                  <p className="text-white/70 leading-relaxed">
                    {game.description}
                  </p>
                  {game.available ? (
                    <Button
                      onClick={() => onSelectMode(game.id)}
                      className="w-full bg-white text-primary hover:bg-white/90 font-semibold"
                    >
                      Play Now
                    </Button>
                  ) : (
                    <Button
                      disabled
                      className="w-full bg-white/20 text-white/50 cursor-not-allowed"
                    >
                      Coming Soon
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
