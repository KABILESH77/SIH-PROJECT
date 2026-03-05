import React from 'react';
import { motion } from 'motion/react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Sparkles } from 'lucide-react';

interface HeroWhyKolamistProps {
  onExploreGeneratorsClick: () => void;
}

// Hero section extracted so it can be reused / adjusted without touching backend logic.
const HeroWhyKolamist: React.FC<HeroWhyKolamistProps> = ({ onExploreGeneratorsClick }) => {
  return (
    <section aria-labelledby="why-kolamist-heading">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Frosted-glass card so text is readable over the video background */}
        <Card className="rounded-3xl shadow-lg border-0 frosted-dashboard-card">
          <CardContent className="p-8 grid lg:grid-cols-2 gap-8 items-center">
            {/* Left - text + bullets */}
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-1 text-xs font-medium text-primary mb-1">
                <Sparkles className="w-4 h-4" />
                Kolamist • Why this platform
              </div>

              <h1
                id="why-kolamist-heading"
                className="text-3xl md:text-4xl font-semibold text-foreground tracking-tight"
              >
                Why Kolamist
              </h1>

              <ul className="space-y-3 text-sm text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">AI-assisted generation:</span>{' '}
                  Kolam patterns (Sikku, Aipan, Jothi, Aripan and more) shaped with cultural authenticity.
                </li>
                <li>
                  <span className="font-medium text-foreground">Integrated learning & rewards:</span>{' '}
                  Courses, lesson points, levels and badges that grow with your practice.
                </li>
                <li>
                  <span className="font-medium text-foreground">Scan & infer pipeline:</span>{' '}
                  Turn real kolams into step-by-step patterns and downloadable SVGs for reuse.
                </li>
                <li>
                  <span className="font-medium text-foreground">Guided trace & practice:</span>{' '}
                  Trace-friendly canvases that help you build muscle memory for complex strokes.
                </li>
                <li>
                  <span className="font-medium text-foreground">Cultural knowledge layers:</span>{' '}
                  Rich metadata connecting each pattern to its region, history and mathematics.
                </li>
              </ul>

              <Button
                className="mt-2 rounded-xl px-6 py-2.5"
                onClick={onExploreGeneratorsClick}
              >
                Explore Recreators
              </Button>
            </div>

            {/* Right - hero image */}
            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-xl bg-muted max-h-[360px]">
                <img
                  src="/kolam-hero.jpg"
                  alt="Illustration of Kolam and rangoli patterns"
                  className="w-full h-full max-h-[360px] object-cover"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
};

export default HeroWhyKolamist;


