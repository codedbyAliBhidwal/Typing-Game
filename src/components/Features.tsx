import { Zap, Target, Smile, Edit, Sparkles, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Zap,
    title: "Real-time Speed Display",
    description: "See your WPM (Words Per Minute) as you type",
    color: "from-yellow-400 to-orange-500"
  },
  {
    icon: Target,
    title: "Accuracy Tracking",
    description: "Track your mistakes and improve precision",
    color: "from-red-400 to-pink-500"
  },
  {
    icon: Smile,
    title: "Fun & Engaging",
    description: "Level-based games that keep you entertained",
    color: "from-green-400 to-teal-500"
  },
  {
    icon: Edit,
    title: "Custom Text Support",
    description: "Add your own sentences or paragraphs to practice",
    color: "from-blue-400 to-indigo-500"
  },
  {
    icon: Sparkles,
    title: "Simple Design",
    description: "Clean interface that's easy for everyone to use",
    color: "from-purple-400 to-pink-500"
  },
  {
    icon: Award,
    title: "Score & Achievements",
    description: "Earn points and unlock achievements",
    color: "from-amber-400 to-orange-500"
  }
];

export const Features = () => {
  return (
    <section className="py-24 px-4 gradient-features">
      <div className="container mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-white">
            Why Choose Typing Ninja?
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Everything you need to improve your typing skills in one beautiful platform
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={index}
                className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all hover:scale-105 hover:shadow-2xl group"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-6 space-y-4">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="text-xl font-heading font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="text-white/70 leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
