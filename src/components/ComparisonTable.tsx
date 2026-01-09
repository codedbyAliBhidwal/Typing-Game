import { Check, X } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const comparisons = [
  { feature: "Simple Design", typingNinja: true, competitor1: "Somewhat", competitor2: false },
  { feature: "Real-time Speed Display", typingNinja: true, competitor1: true, competitor2: true },
  { feature: "Accuracy Checking", typingNinja: true, competitor1: true, competitor2: true },
  { feature: "Fun to Play", typingNinja: true, competitor1: "Can be stressful", competitor2: "Too serious" },
  { feature: "Custom Text Support", typingNinja: true, competitor1: false, competitor2: false },
  { feature: "No Ads", typingNinja: true, competitor1: "Some ads", competitor2: "Many ads" }
];

const renderValue = (value: boolean | string) => {
  if (typeof value === "boolean") {
    return value ? (
      <Check className="h-6 w-6 text-accent mx-auto" />
    ) : (
      <X className="h-6 w-6 text-destructive mx-auto" />
    );
  }
  return <span className="text-sm text-muted-foreground">{value}</span>;
};

export const ComparisonTable = () => {
  return (
    <section className="py-24 px-4 gradient-stats">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-white">
            Typing Ninja vs Others
          </h2>
          <p className="text-xl text-white/80">
            See why we're the best choice for typing practice
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl overflow-hidden border border-white/20">
          <Table>
            <TableHeader>
              <TableRow className="border-white/20 hover:bg-white/5">
                <TableHead className="text-white font-heading font-semibold text-base">Feature</TableHead>
                <TableHead className="text-center text-white font-heading font-semibold text-base">Typing Ninja</TableHead>
                <TableHead className="text-center text-white/70 font-heading text-base">Competitor A</TableHead>
                <TableHead className="text-center text-white/70 font-heading text-base">Competitor B</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comparisons.map((row, index) => (
                <TableRow key={index} className="border-white/20 hover:bg-white/5">
                  <TableCell className="font-medium text-white">{row.feature}</TableCell>
                  <TableCell className="text-center">{renderValue(row.typingNinja)}</TableCell>
                  <TableCell className="text-center">{renderValue(row.competitor1)}</TableCell>
                  <TableCell className="text-center">{renderValue(row.competitor2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </section>
  );
};
