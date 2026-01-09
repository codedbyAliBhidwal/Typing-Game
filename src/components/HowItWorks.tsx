import { CheckCircle } from "lucide-react";

const steps = [
  "Choose a typing mode or game",
  "Start typing the text displayed on screen",
  "Watch your real-time WPM and accuracy",
  "Complete the challenge and see your results"
];

export const HowItWorks = () => {
  return (
    <section className="py-24 px-4 bg-card">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-foreground">
            How It Works
          </h2>
          <p className="text-xl text-muted-foreground">
            Simple steps to start improving your typing skills
          </p>
        </div>

        <div className="space-y-6">
          {steps.map((step, index) => (
            <div 
              key={index}
              className="flex items-start gap-4 p-6 rounded-2xl bg-background/50 hover:bg-background transition-colors border border-border"
            >
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-heading font-bold text-lg">
                  {index + 1}
                </div>
              </div>
              <div className="flex-1 pt-2">
                <p className="text-lg text-foreground leading-relaxed">
                  {step}
                </p>
              </div>
              <CheckCircle className="flex-shrink-0 h-6 w-6 text-accent mt-2" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
