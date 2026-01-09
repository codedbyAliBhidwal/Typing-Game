import { Keyboard } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="py-12 px-4 bg-card border-t border-border">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <Keyboard className="h-6 w-6 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-foreground">Typing Ninja</span>
          </div>

          <div className="text-center md:text-left">
            <p className="text-muted-foreground">
              Master your typing skills with fun and engaging practice modes
            </p>
          </div>

          <div className="text-muted-foreground text-sm">
            © 2025 Typing Ninja. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};
