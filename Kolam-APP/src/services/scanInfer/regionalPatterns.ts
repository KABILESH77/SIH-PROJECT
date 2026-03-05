export interface RegionalPattern {
  region: string;
  language: string;
  description: string;
  uniqueFeatures: string[];
  characteristics: {
    colorUsage: string;
    dotPattern: string;
    symmetry: string;
    occasions: string;
  };
  identificationKeys: string[];
  examples: string;
}

export const REGIONAL_PATTERNS: Record<string, RegionalPattern> = {
  'Alpana': {
    region: 'West Bengal',
    language: 'Bengali',
    description: 'Bengali floor art featuring ritual and cultural symbols',
    uniqueFeatures: [
      'Owl motifs (symbol of Lakshmi)',
      'Fish designs (prosperity)',
      'Betel leaves (auspiciousness)',
      'Sindur box patterns',
      'Lotus flowers',
      'Conch shells'
    ],
    characteristics: {
      colorUsage: 'White rice paste on red oxide floor, sometimes colored',
      dotPattern: 'Free-hand, rarely uses dot grid',
      symmetry: 'Often asymmetric, organic shapes',
      occasions: 'Lakshmi Puja, Durga Puja, weddings'
    },
    identificationKeys: [
      'Look for owl, fish, or betel leaf shapes',
      'More pictorial than geometric',
      'Often has curved, flowing lines',
      'May include Bengali script or symbols'
    ],
    examples: '🦉 🐟 🍃'
  },

  'Aripan': {
    region: 'Bihar',
    language: 'Maithili/Bhojpuri',
    description: 'Tantric and ritual floor art with sacred geometries',
    uniqueFeatures: [
      'Tantrik Yantra symbols',
      'Mandala-like circular patterns',
      'Sacred geometric shapes (triangles, hexagrams)',
      'Kohbar Ghar designs (wedding chamber art)',
      'Bamboo grove patterns',
      'Lotus with multiple petals'
    ],
    characteristics: {
      colorUsage: 'Rice flour paste, sometimes turmeric and vermillion',
      dotPattern: 'Rarely uses dots, focuses on solid shapes',
      symmetry: 'Highly symmetrical, mandala-style',
      occasions: 'Chhath Puja, weddings, festivals'
    },
    identificationKeys: [
      'Look for triangular or hexagonal yantra patterns',
      'Strong use of concentric circles',
      'Sacred geometry emphasis',
      'Often has a central focal point (bindu)'
    ],
    examples: '🔯 ⭕ 🔺'
  },

  'Aipan': {
    region: 'Uttarakhand',
    language: 'Garhwali/Kumaoni',
    description: 'Himalayan ritual art with distinctive vertical line patterns',
    uniqueFeatures: [
      'Vertical odd-numbered lines (3, 5, 7, 9)',
      'Bindu Bhadra (12-36 dots in specific arrangements)',
      'Ashtadal (8-petaled lotus)',
      'Swastika patterns',
      'Chowki designs (small square platforms)',
      'Pichora patterns'
    ],
    characteristics: {
      colorUsage: 'Red oxide (geru) background with white rice paste',
      dotPattern: 'Specific dot counts: 12, 16, 24, or 36 dots',
      symmetry: 'Bilateral symmetry with central axis',
      occasions: 'Diwali, weddings, religious ceremonies'
    },
    identificationKeys: [
      'Count vertical lines - must be odd numbers',
      'Look for distinctive red background with white patterns',
      'Check for specific dot arrangements (12-36 dots)',
      'Central vertical axis is prominent',
      'Often rectangular or square format'
    ],
    examples: '||||| • • • •'
  },

  'Jhoti': {
    region: 'Odisha',
    language: 'Odia',
    description: 'Odishan floor art featuring Patta Chitra influences',
    uniqueFeatures: [
      'Elephant motifs (Gaja/Hathi)',
      'Patta Chitra style patterns',
      'Lakshmi footprints (Laxmi Pada)',
      'Chakra (wheel) designs',
      'Peacock patterns',
      'Creeper and vine motifs'
    ],
    characteristics: {
      colorUsage: 'White rice paste, occasionally colored for festivals',
      dotPattern: 'Free-hand, may use dots for borders',
      symmetry: 'Bilateral symmetry, especially in elephant designs',
      occasions: 'Raja Parba, Manabasa Gurubar, Lakshmi Puja'
    },
    identificationKeys: [
      'Distinctive elephant shapes (most unique identifier)',
      'Patta Chitra painting style influence',
      'Look for footprint patterns (Lakshmi Pada)',
      'Often features animals and human figures',
      'Decorative borders with geometric patterns'
    ],
    examples: '🐘 👣 🦚'
  },

  'Muggu': {
    region: 'Andhra Pradesh & Telangana',
    language: 'Telugu',
    description: 'Intricate dot-grid patterns with continuous loop designs',
    uniqueFeatures: [
      'Loop-knot patterns (Gilipi Muggu)',
      'Continuous line without lifting (Tippudu Muggu)',
      'Complex interlocking loops',
      'Rangavalli (colored powder designs)',
      'Kolam-like but with more elaborate loops',
      'Kambi patterns (rope-like designs)'
    ],
    characteristics: {
      colorUsage: 'White rice flour or limestone powder, colorful on festivals',
      dotPattern: 'Dot grid similar to Kolam but with complex loops',
      symmetry: 'Highly symmetrical with rotational symmetry',
      occasions: 'Daily practice, Sankranti, Ugadi'
    },
    identificationKeys: [
      'Look for interlocking loop patterns',
      'Lines that form continuous knots',
      'More elaborate than simple Kolam',
      'Often has 4-fold or 8-fold rotational symmetry',
      'Kambi (rope/thread-like) appearance'
    ],
    examples: '∞ ⚭ ⟲'
  },

  'Kolam': {
    region: 'Tamil Nadu',
    language: 'Tamil',
    description: 'Traditional Tamil geometric patterns based on dot grids',
    uniqueFeatures: [
      'Pulli Kolam (dot-based grid)',
      'Sikku Kolam (interlocking lines)',
      'Kambi Kolam (continuous thread pattern)',
      'Lines connect dots in various patterns',
      'Grid-based mathematical precision',
      'Rangoli style with Tamil aesthetics'
    ],
    characteristics: {
      colorUsage: 'Traditionally white rice flour, modern versions use colors',
      dotPattern: 'Systematic dot grid (pulli)',
      symmetry: 'Highly symmetrical, grid-based',
      occasions: 'Daily morning ritual, Pongal, festivals'
    },
    identificationKeys: [
      'Clear dot grid foundation (pulli)',
      'Mathematical precision in patterns',
      'Lines systematically connect dots',
      'Often simpler and more geometric than Muggu',
      'Strong grid structure visible'
    ],
    examples: '•—•—• ⊞ ◉'
  }
};

export const getPatternTypes = (): string[] => Object.keys(REGIONAL_PATTERNS);

export const getPatternInfo = (type: string): RegionalPattern | undefined => REGIONAL_PATTERNS[type];

export const PATTERN_COLORS: Record<string, { primary: string; gradient: string }> = {
  'Alpana': { primary: 'blue', gradient: 'from-blue-400 to-blue-600' },
  'Aripan': { primary: 'purple', gradient: 'from-purple-400 to-purple-600' },
  'Aipan': { primary: 'red', gradient: 'from-red-400 to-red-600' },
  'Jhoti': { primary: 'green', gradient: 'from-green-400 to-green-600' },
  'Muggu': { primary: 'orange', gradient: 'from-orange-400 to-orange-600' },
  'Kolam': { primary: 'pink', gradient: 'from-pink-400 to-pink-600' }
};
