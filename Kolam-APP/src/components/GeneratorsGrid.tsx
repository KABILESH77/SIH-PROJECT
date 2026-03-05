import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import {
  Grid3X3,
  Sparkles,
  History,
  Flower,
  Star,
  Heart,
  Triangle,
} from 'lucide-react';

interface GeneratorsGridProps {
  onNavigate: (page: string) => void;
}

// Grouped generators grid. Routes are identical to previous dashboard navigation.
export const GeneratorsGrid = React.forwardRef<HTMLDivElement, GeneratorsGridProps>(
  ({ onNavigate }, ref) => {
    const innerRef = useRef<HTMLDivElement | null>(null);

    const setRef = (node: HTMLDivElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref && 'current' in ref) ref.current = node;
    };

    const sectionClasses = 'space-y-4';
    const headerClasses = 'text-sm font-semibold text-black tracking-wide';

    return (
      <section
        ref={setRef}
        aria-labelledby="generators-heading"
        className="space-y-10 mt-10"
      >
        {/* Top-level generators heading in a readable card */}
        <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white p-4">
          <CardHeader className="space-y-1">
            <h2 id="generators-heading" className="text-2xl font-semibold text-black">
              Recreators
            </h2>
            <p className="text-sm text-muted-foreground">
              Choose a recreator to start creating traditional and regional kolam variations.
            </p>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Traditional group */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className={sectionClasses}
          >
            <p className={headerClasses} >Traditional</p>
            <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white p-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Grid3X3 className="w-5 h-5 text-primary" />
                  </div>
                  Sikku-Kolam Generator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>Dot-based looping kolams with classical symmetry and path rules.</p>
                <Button
                  className="kolam-btn w-full justify-center rounded-xl"
                  onClick={() => onNavigate('sikku-kolam-generator')}
                >
                  Open
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white p-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  Jothi Chita Recreator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>Glowing Tamil-style kolams with flowing stroke aesthetics.</p>
                <Button
                  className="kolam-btn w-full justify-center rounded-xl"
                  onClick={() => onNavigate('jothi-kolam')}
                >
                  Open
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white p-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <History className="w-5 h-5 text-primary" />
                  </div>
                  Aripan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>Bihar’s ritual floor designs rendered as precise rangoli patterns.</p>
                <Button
                  className="kolam-btn w-full justify-center rounded-xl"
                  onClick={() => onNavigate('aripan-kolam')}
                >
                  Open
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white p-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Flower className="w-5 h-5 text-primary" />
                  </div>
                  Alpona
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>West Bengal’s Alpona curves and floral motifs drawn digitally.</p>
                <Button
                  className="kolam-btn w-full justify-center rounded-xl"
                  onClick={() => onNavigate('alpona-generator')}
                >
                  Open
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Regional group */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={sectionClasses}
          >
            <p className={headerClasses}>Regional</p>

            <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white p-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Triangle className="w-5 h-5 text-primary" />
                  </div>
                  Aipan Recreator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>Uttarakhand’s Aipan motifs composed with sharp geometric rhythm.</p>
                <Button
                  className="kolam-btn w-full justify-center rounded-xl"
                  onClick={() => onNavigate('aipan-generator')}
                >
                  Open
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white p-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Grid3X3 className="w-5 h-5 text-primary" />
                  </div>
                  Chowkpurana
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>UP folk rangoli with dense line work and festival symbolism.</p>
                <Button
                  className="kolam-btn w-full justify-center rounded-xl"
                  onClick={() => onNavigate('chowkpurana-generator')}
                >
                  Open
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Creative group */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className={sectionClasses}
          >
            <p className={headerClasses}>Creative</p>

            <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white p-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Star className="w-5 h-5 text-primary" />
                  </div>
                  Mandala Art Generator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>Parametric circular mandalas built from layered geometric rings.</p>
                <Button
                  className="kolam-btn w-full justify-center rounded-xl"
                  onClick={() => onNavigate('mandala-generator')}
                >
                  Open
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-out bg-white p-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Heart className="w-5 h-5 text-primary" />
                  </div>
                  Hridaya
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>Heart-shaped kolam compositions for festivals and celebrations.</p>
                <Button
                  className="kolam-btn w-full justify-center rounded-xl"
                  onClick={() => onNavigate('hridaya-generator')}
                >
                  Open
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    );
  },
);

GeneratorsGrid.displayName = 'GeneratorsGrid';


