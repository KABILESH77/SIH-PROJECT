-- ============================================
-- CULTURAL METADATA SCHEMA FOR KOLAM TYPES
-- ============================================

-- Create kolam_cultural_metadata table
CREATE TABLE kolam_cultural_metadata (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  kolam_type TEXT NOT NULL,
  state TEXT NOT NULL,
  region TEXT,
  display_name TEXT NOT NULL,
  alternative_names TEXT[],
  short_description TEXT NOT NULL,
  detailed_description TEXT NOT NULL,
  historical_significance TEXT,
  cultural_importance TEXT,
  religious_significance TEXT,
  occasions TEXT[],
  materials_used TEXT[],
  drawing_technique TEXT,
  symbols_and_meanings JSONB,
  seasonal_variations TEXT,
  difficulty_level TEXT,
  time_to_create TEXT,
  typical_size TEXT,
  color_significance TEXT,
  regional_variations TEXT,
  famous_practitioners TEXT[],
  modern_adaptations TEXT,
  preservation_efforts TEXT,
  learning_resources TEXT[],
  fun_facts TEXT[],
  image_url TEXT,
  video_url TEXT,
  order_index INTEGER DEFAULT 0,
  is_generator_type BOOLEAN DEFAULT false,
  generator_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE kolam_cultural_metadata ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow public read access to cultural metadata"
  ON kolam_cultural_metadata FOR SELECT
  TO authenticated, anon
  USING (true);

-- Create indexes for performance
CREATE INDEX idx_kolam_cultural_metadata_type ON kolam_cultural_metadata(kolam_type);
CREATE INDEX idx_kolam_cultural_metadata_state ON kolam_cultural_metadata(state);
CREATE INDEX idx_kolam_cultural_metadata_generator ON kolam_cultural_metadata(is_generator_type);
CREATE INDEX idx_kolam_cultural_metadata_order ON kolam_cultural_metadata(order_index);

-- Auto-update trigger
CREATE TRIGGER update_kolam_cultural_metadata_updated_at
  BEFORE UPDATE ON kolam_cultural_metadata
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- INSERT COMPREHENSIVE KOLAM DATA
-- ============================================

-- TAMIL NADU KOLAMS
INSERT INTO kolam_cultural_metadata (
  kolam_type, state, region, display_name, alternative_names, short_description, detailed_description,
  historical_significance, cultural_importance, religious_significance, occasions, materials_used,
  drawing_technique, symbols_and_meanings, seasonal_variations, difficulty_level, time_to_create,
  typical_size, color_significance, regional_variations, famous_practitioners, modern_adaptations,
  preservation_efforts, learning_resources, fun_facts, image_url, video_url, order_index,
  is_generator_type, generator_name
) VALUES
(
  'pulli_kolam',
  'Tamil Nadu',
  'Chennai, Thanjavur, Madurai',
  'Pulli Kolam (Dot Kolam)',
  ARRAY['Kambi Kolam', 'Sikku Kolam', 'Dot Rangoli'],
  'Geometric patterns created by connecting dots in a grid, symbolizing the interconnectedness of life.',
  'Pulli Kolam is the most popular and traditional form of Kolam in Tamil Nadu. Created by placing dots in a grid pattern and connecting them with continuous lines, this art form represents the eternal cycle of life and the interconnectedness of all beings. The dots represent obstacles or challenges in life, while the lines symbolize our journey through them. The unbroken line signifies continuity and the cyclic nature of existence. This practice has been passed down through generations of Tamil women, serving as a daily meditation and expression of cultural identity.',
  'Dating back over 5,000 years to the Indus Valley Civilization, Pulli Kolam patterns have been found in ancient Tamil literature and temple inscriptions. The Sangam literature (300 BCE - 300 CE) contains numerous references to this art form, indicating its deep-rooted presence in Tamil culture.',
  'Considered a sacred daily ritual, Pulli Kolam is drawn at dawn to welcome Goddess Lakshmi and invite prosperity into the home. It represents hospitality, as the rice powder used attracts birds and insects, symbolizing sharing with all living beings. The practice fosters community bonding as women gather to create and admire each other''s designs.',
  'In Hindu tradition, the Kolam is believed to bring good luck and ward off evil spirits. The symmetrical patterns represent cosmic order and divine harmony. Drawing Kolam is considered an act of devotion and purification of the mind.',
  ARRAY['Daily morning ritual', 'Pongal festival', 'Diwali', 'Weddings', 'Navarathri', 'Tamil New Year', 'House warming ceremonies'],
  ARRAY['Rice flour', 'Limestone powder', 'Chalk powder', 'Natural colors', 'Kumkum', 'Turmeric'],
  'Start by creating a grid of dots (3x3, 5x5, 7x7, etc.). Using thumb and index finger, draw continuous flowing lines connecting the dots without lifting the hand. The pattern must be symmetrical and the line should return to the starting point, creating an enclosed design.',
  '{"lotus": "Purity and spiritual enlightenment", "peacock": "Beauty and grace", "sun": "Energy and life force", "snake": "Fertility and transformation", "swastika": "Auspiciousness and good fortune", "lamp": "Dispelling darkness and ignorance"}',
  'During Margazhi month (Dec-Jan), elaborate Kolams are drawn. Pongal festival features sugarcane and harvest motifs. Navarathri showcases intricate geometric patterns with 9 dots. Summer Kolams are simpler due to time constraints.',
  'Intermediate to Advanced',
  '15-45 minutes',
  '2x2 feet to 6x6 feet',
  'White represents purity and peace. Red (kumkum) signifies prosperity and auspiciousness. Yellow (turmeric) denotes sanctity. Multi-colored Kolams are created for festivals, with each color carrying symbolic meaning.',
  'Kongu region uses coarser rice flour. Coastal areas incorporate fish and wave motifs. Chettinad Kolams feature intricate mathematical precision. Brahmin communities use only white powder for daily Kolams.',
  ARRAY['Vijaya Nagarajan (Scholar)', 'Shakuntala Jagannathan (Artist)', 'Minakshi Meyyappan (Master artist)', 'Rangarajan sisters (Traditional practitioners)'],
  'Digital Kolam apps, 3D Kolam sculptures, Kolam on canvas, Floor tile designs inspired by Kolam, Fashion incorporating Kolam patterns, Kolam competitions and exhibitions worldwide.',
  'UNESCO recognition efforts, Government-sponsored workshops, Cultural centers teaching Kolam, Documentation projects by researchers, Online communities preserving traditional patterns.',
  ARRAY['YouTube tutorials', 'Traditional family teaching', 'Cultural centers', 'Mobile apps', 'Books on Kolam mathematics'],
  ARRAY[
    'Some Kolam patterns contain mathematical theorems and algorithms',
    'NASA scientist studied Kolam for computer vision research',
    'World record Kolam measured over 100 feet in diameter',
    'Ancient Tamil texts describe 1,500+ Kolam patterns',
    'Kolam is drawn with both hands simultaneously by experts'
  ],
  NULL,
  NULL,
  1,
  true,
  'Pulli Kolam Generator'
),

(
  'kambi_kolam',
  'Tamil Nadu',
  'Kanchipuram, Thanjavur',
  'Kambi Kolam (Line Kolam)',
  ARRAY['Sikku Kolam', 'Ner Pulli Kolam'],
  'Intricate maze-like patterns created with continuous interwoven lines without lifting the hand.',
  'Kambi Kolam, meaning "wire" or "line" Kolam, is characterized by complex interlocking patterns that create elaborate geometric mazes. Unlike Pulli Kolam which uses dots as guides, Kambi Kolam emphasizes the continuous flow of lines that weave in and out, creating mesmerizing optical effects. This style requires exceptional spatial awareness and planning, as the entire design must be completed without lifting the hand from the ground. The complexity of Kambi Kolam represents the intricate web of life and karma. Each line''s journey through the pattern symbolizes the soul''s journey through cycles of birth and rebirth. Masters of this art can create patterns so complex that they appear three-dimensional.',
  'Kambi Kolam evolved from ancient Tamil geometric art forms and shares connections with Celtic knot work and Islamic geometric patterns, suggesting cultural exchange through ancient trade routes.',
  'Represents the complexity of life''s journey and the importance of perseverance. The unbroken line signifies dedication and continuity in spiritual practice.',
  'Symbolizes the eternal nature of the soul and the unbreakable connection between devotee and divine. The continuous line represents the thread of devotion that binds all.',
  ARRAY['Temple festivals', 'Thiruvilaa (temple car festivals)', 'Brahmotsavam', 'Special poojas', 'Full moon days'],
  ARRAY['Fine rice flour', 'White stone powder', 'Wheat flour'],
  'Begin from a central point and create interlocking loops and curves. Lines must flow continuously without crossing themselves or creating isolated sections. Requires mental visualization of the complete pattern before starting.',
  '{"interlocking_circles": "Unity and wholeness", "infinity_symbol": "Eternal nature of cosmos", "maze": "Life''s complex journey", "symmetry": "Divine order"}',
  'More elaborate patterns during festival seasons. Simpler versions for daily practice. Monsoon season features compact designs due to weather.',
  'Advanced to Expert',
  '30-90 minutes',
  '3x3 feet to 8x8 feet',
  'Traditionally pure white to represent spiritual purity. Colored versions reserved for major festivals.',
  'Temple towns feature more ornate designs. Urban areas show modern adaptations. Village Kolams maintain traditional complexity.',
  ARRAY['Alamelu Bai (Legendary artist)', 'Sakunthala Devi (Mathematical patterns)', 'Traditional Brahmin community artists'],
  'Computer-generated patterns, Laser-cut metal art, Textile designs, Architectural motifs, Digital art installations.',
  'Master classes by traditional artists, Documentation by mathematical researchers, Museum exhibitions, UNESCO intangible heritage nomination.',
  ARRAY['Traditional guru-shishya method', 'Pattern books', 'Mathematical analysis', 'Video documentation'],
  ARRAY[
    'Can contain up to 1000 continuous loops in master-level designs',
    'Used in mathematical topology research',
    'Some patterns take years to perfect',
    'Ancient manuscripts show 300+ variations',
    'Requires ambidextrous skill development'
  ],
  NULL,
  NULL,
  2,
  true,
  'Kambi Kolam Generator'
),

(
  'poo_kolam',
  'Tamil Nadu',
  'Rural Tamil Nadu, Coimbatore',
  'Poo Kolam (Flower Kolam)',
  ARRAY['Pushpa Kolam', 'Flower Rangoli'],
  'Beautiful designs created using fresh flower petals instead of powder, offering vibrant colors and natural fragrance.',
  'Poo Kolam represents the pinnacle of natural artistry in Tamil culture. Created using fresh flower petals, leaves, and colored grains, this form elevates the traditional Kolam to a three-dimensional artwork. The choice of flowers carries deep symbolism - marigolds for auspiciousness, roses for love, lotus for purity, and jasmine for divine blessing. Unlike powder Kolams that last a day, Poo Kolams are created for special occasions and temple festivals, transforming spaces into fragrant gardens of worship. The practice connects practitioners with nature''s cycles and seasons, as different flowers bloom at different times. Creating Poo Kolam is meditation in motion, as each petal is carefully placed with devotion and artistic precision.',
  'Ancient Tamil literature describes flower decorations in temples and palaces. The practice gained prominence during the Chola dynasty (9th-13th century) when temple worship emphasized floral offerings.',
  'Represents the ephemeral nature of beauty and life. The wilting flowers symbolize impermanence while the act of creation celebrates the present moment.',
  'Offering flowers is considered one of the highest forms of devotion in Hinduism. Poo Kolam transforms this offering into sacred art.',
  ARRAY['Temple festivals', 'Weddings', 'Diwali', 'Navarathri', 'Pongal', 'Deity birthdays', 'Special vratas (religious observances)'],
  ARRAY['Marigold petals', 'Rose petals', 'Lotus petals', 'Jasmine', 'Chrysanthemum', 'Colored rice', 'Colored sand', 'Natural dyes', 'Leaves'],
  'Create base outline with powder, fill sections with flower petals in contrasting colors. Petals arranged in circular or radial patterns. Use of different textures and heights creates depth.',
  '{"marigold": "Auspiciousness and solar energy", "rose": "Love and devotion", "lotus": "Spiritual enlightenment", "jasmine": "Purity and simplicity", "hibiscus": "Goddess worship", "tulsi": "Sacred plant of Vishnu"}',
  'Spring season (Vasant) uses blooming flowers. Festival season features elaborate multi-colored designs. Daily temple Kolams use local seasonal flowers.',
  'Intermediate',
  '20-60 minutes',
  '2x2 feet to 10x10 feet',
  'Orange/yellow represents sun and positive energy. Red signifies power and passion. White denotes peace. Pink for harmony. Mixing colors creates visual depth.',
  'Kongu region uses local wildflowers. Coastal areas incorporate lotus and water plants. Urban areas use commercially grown flowers.',
  ARRAY['Temple flower artists', 'Traditional wedding decorators', 'Navarathri mandapam specialists'],
  'Flower art installations, Wedding mandap decorations, Eco-friendly decorations, Biodegradable event decorations.',
  'Eco-friendly mandap decoration movement, Organic flower farming for Kolam, Workshops on sustainable practices.',
  ARRAY['Temple priests', 'Traditional decorators', 'Flower arrangement courses', 'Cultural videos'],
  ARRAY[
    'Temple Poo Kolams can use over 10,000 petals',
    'Different flowers bloom at different times ensuring year-round variety',
    'Ancient texts list 108 auspicious flowers for worship',
    'Poo Kolam art is being revived as eco-friendly decoration',
    'Some temples have dedicated flower Kolam artists'
  ],
  NULL,
  NULL,
  3,
  true,
  'Poo Kolam Generator'
),

(
  'kolam_chikku',
  'Tamil Nadu',
  'Chennai, Madurai',
  'Chikku Kolam (Intricate Kolam)',
  ARRAY['Sikku Kolam', 'Complex Kolam'],
  'Highly intricate designs with complex mathematical patterns requiring advanced skills.',
  'Chikku Kolam represents the mathematical and artistic zenith of Kolam creation. "Chikku" means entanglement or complexity, and these designs live up to their name with intricate interwoven patterns that challenge even master artists. These Kolams often incorporate elements of fractal geometry, tessellations, and complex symmetries that have attracted the attention of mathematicians worldwide. Creating Chikku Kolam requires not just artistic skill but also mathematical thinking, spatial reasoning, and exceptional concentration. Many patterns follow algorithmic rules that can generate infinite variations. The process of creating these complex designs is considered a form of moving meditation, where the artist enters a flow state, completely absorbed in the intricate dance of lines and curves.',
  'Emerged from the tradition of temple Kolam where complexity demonstrated devotion. Ancient texts describe competitions among artists to create the most intricate patterns.',
  'Represents the complexity of the universe and human consciousness. Mastering Chikku Kolam is considered a spiritual achievement.',
  'Complex Kolams are offered to deities during major festivals, with the intricacy representing the depth of devotion.',
  ARRAY['Major temple festivals', 'Kolam competitions', 'Cultural events', 'National festivals'],
  ARRAY['Very fine rice flour', 'Colored powders', 'Stone dust', 'Natural pigments'],
  'Requires extensive planning and visualization. Often sketched first on paper. Executed with extreme precision using fine powder application. May take multiple attempts to perfect.',
  '{"fractal_patterns": "Infinite nature of cosmos", "tessellations": "Unity in diversity", "sacred_geometry": "Divine mathematical order", "optical_illusions": "Maya (illusion) in material world"}',
  'Most elaborate during Navarathri and Pongal. Competition season sees new pattern creation.',
  'Expert to Master',
  '1-4 hours',
  '4x4 feet to 12x12 feet',
  'Multiple colors used strategically to enhance optical effects and highlight pattern complexity.',
  'Chennai known for competition Kolams. Madurai for temple Kolams. Each region has signature complex patterns.',
  ARRAY['Legendary Kolam artists', 'Competition winners', 'Temple Kolam specialists', 'Mathematical researchers'],
  'Computer-aided design, Laser cutting for permanent installations, Architectural facades, Fashion design patterns.',
  'International competitions, Mathematical documentation, Museums displaying Kolam mathematics, Academic research.',
  ARRAY['Master classes', 'Mathematical pattern books', 'Competition videos', 'Research papers'],
  ARRAY[
    'Some patterns contain unsolved mathematical problems',
    'Used in computer science for algorithm development',
    'Can take decades to master the most complex patterns',
    'World champions can create 50+ loop patterns blindfolded',
    'Ancient patterns being decoded using modern mathematics'
  ],
  NULL,
  NULL,
  4,
  true,
  'Sikku Kolam Generator'
);

-- ANDHRA PRADESH & TELANGANA KOLAMS
INSERT INTO kolam_cultural_metadata (
  kolam_type, state, region, display_name, alternative_names, short_description, detailed_description,
  historical_significance, cultural_importance, religious_significance, occasions, materials_used,
  drawing_technique, symbols_and_meanings, seasonal_variations, difficulty_level, time_to_create,
  typical_size, color_significance, regional_variations, modern_adaptations, preservation_efforts,
  learning_resources, fun_facts, image_url, video_url, order_index, is_generator_type, generator_name
) VALUES
(
  'muggulu',
  'Andhra Pradesh',
  'Vijayawada, Visakhapatnam, Guntur',
  'Muggulu (Andhra Rangoli)',
  ARRAY['Muggu', 'Talambralu Muggulu'],
  'Traditional floor art of Andhra Pradesh with unique curved designs and rice paste decorations.',
  'Muggulu is the Telugu name for Kolam, featuring distinctively flowing curves and arabesques. Andhra women create Muggulu daily at dawn, using rice flour in flowing freehand designs. Unlike the geometric precision of Tamil Kolams, Muggulu emphasizes fluid, organic forms that dance across the floor. The art form reflects the Telugu cultural aesthetic of grace and abundance. During festivals, Muggulu becomes elaborate, incorporating Lakshmi footprints (Lakshmi Padalu) leading from the entrance to the prayer room, symbolizing the goddess entering the home. The use of rice paste mixed with water creates a textured, three-dimensional effect unique to Andhra style.',
  'Ancient Andhra texts describe Muggulu as part of daily worship rituals. Inscriptions in temples show Muggulu patterns dating back to Kakatiya dynasty.',
  'Daily Muggulu represents auspiciousness and hospitality. Elaborate festival Muggulu brings communities together.',
  'Considered sacred offering to deities. Rice flour attracts ants and birds, symbolizing sharing with all creatures.',
  ARRAY['Sankranti', 'Ugadi (Telugu New Year)', 'Diwali', 'Varalakshmi Vratam', 'Navaratri', 'Weddings'],
  ARRAY['Rice flour', 'Rice paste', 'Colored powders', 'Turmeric', 'Kumkum', 'Chalk'],
  'Create flowing curves and loops without rigid structure. Use wet rice paste for textured designs. Incorporate footprints and lamps.',
  '{"lakshmi_footprints": "Goddess blessing the home", "mango_leaves": "Prosperity", "lamps": "Removing darkness", "peacock": "Beauty and grace"}',
  'Sankranti features yellows and greens. Monsoon sees smaller designs. Festival season brings elaborate patterns.',
  'Beginner to Intermediate',
  '10-30 minutes',
  '2x2 feet to 5x5 feet',
  'Yellow for turmeric, prosperity. Red for kumkum, auspiciousness. White for purity.',
  'Coastal Andhra uses fish motifs. Rayalaseema features geometric patterns. Urban areas blend traditional and modern.',
  'Stencil Muggulu for quick creation, Permanent floor Muggulu in marble, Fabric printing with Muggulu designs.',
  'State government cultural programs, NGO workshops, Documentation by cultural organizations.',
  ARRAY['Traditional teaching by mothers', 'Cultural centers', 'YouTube channels', 'Community classes'],
  ARRAY[
    'Sankranti Muggulu competition is state-wide event',
    'Some villages have Muggulu streets with every house participating',
    'Wedding Muggulu uses turmeric and kumkum paste',
    'Ancient Telugu literature has 100+ Muggulu references'
  ],
  NULL,
  NULL,
  5,
  false,
  NULL
),

(
  'rangavalli',
  'Karnataka',
  'Mysuru, Bengaluru, Mangaluru',
  'Rangavalli (Karnataka Rangoli)',
  ARRAY['Rangoli', 'Kolam in Karnataka'],
  'Karnataka''s version of floor art combining geometric and freehand designs with local cultural elements.',
  'Rangavalli in Karnataka represents a beautiful synthesis of Tamil Kolam, Andhra Muggulu, and unique Kannada traditions. The art form varies significantly across Karnataka''s diverse regions - from the mathematical precision of Mysuru Rangavalli to the vibrant colors of coastal Mangaluru designs. Mysore palace Rangavalli is world-famous for its grand scale and intricate patterns created during Dasara festival. Havyaka Brahmin communities in coastal Karnataka maintain unique traditional patterns passed down through generations. The use of natural colors from flowers, turmeric, and kumkum creates stunning chromatic effects.',
  'Royal patronage during Wodeyar dynasty elevated Rangavalli to high art form. Mysore palace has centuries-old Rangavalli traditions.',
  'Integral to Karnataka''s cultural identity. Daily Rangavalli strengthens community bonds.',
  'Particularly important during Dasara when elaborate Rangavalli adorns homes and temples throughout Karnataka.',
  ARRAY['Dasara (Mysore Dasara)', 'Ugadi', 'Deepavali', 'Krishna Janmashtami', 'Ganesh Chaturthi'],
  ARRAY['Rice flour', 'Flower petals', 'Colored powders', 'Turmeric', 'Kumkum', 'Rangoli colors'],
  'Combination of geometric and freehand. Uses vibrant colors. Incorporates cultural symbols specific to Karnataka.',
  '{"lotus": "State flower symbolism", "elephant": "Royal heritage", "peacock": "State bird", "sandalwood": "Karnataka''s treasure"}',
  'Dasara season most elaborate. Monsoon features indoor Rangavalli. Summer uses lighter colors.',
  'Intermediate',
  '15-40 minutes',
  '3x3 feet to 8x8 feet',
  'Rich use of reds, greens, yellows. Purple for royalty during Dasara.',
  'Mysuru: Palace-inspired grand designs. Mangaluru: Coastal motifs. Bengaluru: Modern fusion.',
  '3D Rangavalli, Contemporary art installations, Fashion designs, Home decor patterns.',
  'Mysore Dasara cultural programs, Art schools teaching traditional methods, Government documentation.',
  ARRAY['Palace demonstrations', 'Cultural centers', 'Art schools', 'Traditional family teaching'],
  ARRAY[
    'Mysore Palace Dasara Rangavalli uses 50+ kg of materials',
    'Some patterns unique to specific Karnataka communities',
    'Traditional Havyaka Rangavalli uses only white and red',
    'Competition culture very strong in Karnataka'
  ],
  NULL,
  NULL,
  6,
  false,
  NULL
);

-- KERALA KOLAMS
INSERT INTO kolam_cultural_metadata (
  kolam_type, state, region, display_name, alternative_names, short_description, detailed_description,
  historical_significance, cultural_importance, religious_significance, occasions, materials_used,
  drawing_technique, symbols_and_meanings, seasonal_variations, difficulty_level, time_to_create,
  typical_size, color_significance, regional_variations, modern_adaptations, preservation_efforts,
  learning_resources, fun_facts, image_url, video_url, order_index, is_generator_type, generator_name
) VALUES
(
  'pookalam',
  'Kerala',
  'Thiruvananthapuram, Kochi, Thrissur',
  'Pookalam (Onam Flower Carpet)',
  ARRAY['Athapookalam', 'Onapookalam'],
  'Spectacular circular flower arrangements created during Onam festival, unique to Kerala.',
  'Pookalam is Kerala''s magnificent contribution to Indian floor art. Unlike other Kolams, Pookalam is exclusively created during the ten-day Onam festival to welcome King Mahabali. These circular flower carpets range from simple designs to breathtakingly complex patterns spanning 10-15 feet in diameter. The circular form represents the cycle of seasons and wholeness. Traditionally created using only yellow and orange flowers to honor the sun, modern Pookalams use rainbow colors. Families compete to create the most beautiful Pookalam, with each day''s design growing more elaborate. The art form embodies Kerala''s love for flowers, color, and community celebration.',
  'Dates back to ancient Kerala''s agricultural festivals. Legend says King Mahabali is welcomed with flower carpets annually.',
  'Central to Onam celebrations. Brings families and communities together. Represents Kerala''s floral abundance.',
  'Honors the annual return of beloved King Mahabali. Flowers represent offerings to the king and thanksgiving for harvest.',
  ARRAY['Onam (10 days)', 'Vishu', 'Temple festivals', 'Thrissur Pooram'],
  ARRAY['Thumba flowers', 'Chethi flowers', 'Jamanthi', 'Rose petals', 'Lotus petals', 'Ferns', 'Colored sand'],
  'Start from center and build outward in concentric circles. Use contrasting colors for each ring. Incorporate traditional motifs in designs.',
  '{"thumba_flower": "Traditional Onam flower", "butterfly": "Transformation", "peacock": "Beauty", "boat": "Kerala''s backwaters", "elephant": "Royal heritage"}',
  'Onam season (Aug-Sep) is peak. Vishu features simpler yellow flower designs.',
  'Intermediate to Advanced',
  '30-120 minutes',
  '3x3 feet to 15x15 feet',
  'Yellow and orange traditional. Modern designs use full spectrum. Purple for royalty.',
  'Northern Kerala uses more temple motifs. Central Kerala features backwater themes. Southern traditional patterns.',
  'Pookalam competitions, Corporate celebrations, Public installations, Eco-friendly wedding decorations.',
  'State Pookalam competitions, Cultural documentation, Tourism promotion featuring Pookalam.',
  ARRAY['Traditional family practice', 'School competitions', 'Cultural organizations', 'Video tutorials'],
  ARRAY[
    'Record Pookalam measured 60 feet in diameter',
    'Uses 20+ varieties of flowers',
    'Pookalam competitions have cash prizes worth lakhs',
    'Some designs require 100+ kg of flowers',
    'Ancient Onam Pookalams used only wild flowers'
  ],
  NULL,
  NULL,
  7,
  false,
  NULL
);

-- MAHARASHTRA RANGOLI
INSERT INTO kolam_cultural_metadata (
  kolam_type, state, region, display_name, alternative_names, short_description, detailed_description,
  historical_significance, cultural_importance, religious_significance, occasions, materials_used,
  drawing_technique, symbols_and_meanings, seasonal_variations, difficulty_level, time_to_create,
  typical_size, color_significance, regional_variations, modern_adaptations, preservation_efforts,
  learning_resources, fun_facts, image_url, video_url, order_index, is_generator_type, generator_name
) VALUES
(
  'rangoli_maharashtra',
  'Maharashtra',
  'Mumbai, Pune, Nagpur',
  'Rangoli (Maharashtra Style)',
  ARRAY['Rangavalli', 'Chauk'],
  'Colorful geometric and freehand designs with distinctive Maharashtrian motifs and themes.',
  'Maharashtra Rangoli combines geometric precision with vibrant colors and cultural symbolism. Unlike South Indian Kolams drawn with rice flour, Maharashtra Rangoli extensively uses colored powders, creating vivid multi-hued designs. The art form incorporates motifs from Warli art, Paithani sarees, and temple architecture. Diwali Rangoli is particularly elaborate, featuring Lakshmi footprints (Lakshmi Charan) and diyas. Gudi Padwa Rangoli celebrates new beginnings with auspicious symbols. The practice varies from simple daily threshold Rangoli to elaborate festival designs requiring hours of work.',
  'Ancient Maharashtra had strong Rangoli traditions mentioned in medieval texts. Peshwa period saw Rangoli become part of royal celebrations.',
  'Essential part of Maharashtrian hospitality and celebration. Brings artistic expression into daily life.',
  'Considered auspicious for welcoming deities. Diwali Rangoli specially designed to welcome Lakshmi.',
  ARRAY['Diwali', 'Gudi Padwa', 'Ganesh Chaturthi', 'Navaratri', 'Weddings', 'Haldi Kumkum ceremonies'],
  ARRAY['Colored powders', 'Turmeric', 'Kumkum', 'Rice flour', 'Flower petals', 'Rangoli colors'],
  'Create base with white chalk or powder. Fill with bright colors. Use stencils for complex patterns. Incorporate cultural symbols.',
  '{"swastika": "Auspiciousness", "lotus": "Purity", "mango": "Fertility", "peacock": "Pride", "om": "Divine"}',
  'Diwali features elaborate Rangoli. Monsoon uses protected areas. Summer lighter designs.',
  'Beginner to Advanced',
  '15-60 minutes',
  '2x2 feet to 8x8 feet',
  'Bright vibrant colors preferred. Red, yellow, green, orange commonly used. Each color has festive significance.',
  'Konkan region uses rice-based Rangoli. Vidarbha features cotton motifs. Pune known for traditional patterns.',
  'Stencil Rangoli art, Permanent floor designs, Wall art, Textile patterns, Corporate branding.',
  'State cultural events, Rangoli competitions during festivals, Art school curricula.',
  ARRAY['Traditional family teaching', 'Community centers', 'Online tutorials', 'Festival workshops'],
  ARRAY[
    'Mumbai Diwali Rangoli competitions attract thousands',
    'Ganesh Chaturthi Rangoli can cover entire building entrances',
    'Some families maintain Rangoli pattern books for generations',
    'Modern Rangoli uses eco-friendly colors'
  ],
  NULL,
  NULL,
  8,
  false,
  NULL
);

-- WEST BENGAL ALPONA
INSERT INTO kolam_cultural_metadata (
  kolam_type, state, region, display_name, alternative_names, short_description, detailed_description,
  historical_significance, cultural_importance, religious_significance, occasions, materials_used,
  drawing_technique, symbols_and_meanings, seasonal_variations, difficulty_level, time_to_create,
  typical_size, color_significance, regional_variations, modern_adaptations, preservation_efforts,
  learning_resources, fun_facts, image_url, video_url, order_index, is_generator_type, generator_name
) VALUES
(
  'alpona',
  'West Bengal',
  'Kolkata, Shantiniketan, Murshidabad',
  'Alpona (Bengali Floor Art)',
  ARRAY['Alpana', 'Aripan', 'Chaookpurna'],
  'Graceful white designs drawn with rice paste, integral to Bengali culture and festivities.',
  'Alpona is the Bengali art of creating floor designs using rice paste, traditionally drawn by women during Durga Puja, Lakshmi Puja, and weddings. Unlike colorful Rangolis, traditional Alpona uses white rice paste creating elegant monochrome designs. The art form features flowing curved lines forming stylized lotus, fish, and traditional Bengali motifs. Rabindranath Tagore promoted Alpona as part of Bengali cultural renaissance. Shantiniketan style Alpona emphasizes artistic freedom and expression. The use of rice paste (atop dhaan in Bengali) connects the practice to Bengal''s rice culture and agrarian heritage.',
  'Ancient Bengal texts mention Alpona as part of religious rituals. Gupta period temples show Alpona patterns. Tagore''s revival made it symbol of Bengali identity.',
  'Core element of Bengali cultural expression. Daily Alpona maintains cultural continuity. Festival Alpona brings community together.',
  'Sacred to Goddess Lakshmi and Saraswati. Wedding Alpona blesses the couple. Durga Puja Alpona honors the goddess.',
  ARRAY['Durga Puja', 'Lakshmi Puja', 'Saraswati Puja', 'Kali Puja', 'Weddings', 'Poila Baishakh (Bengali New Year)'],
  ARRAY['Rice paste', 'Rice flour', 'White chalk', 'Red sindoor', 'Vermillion'],
  'Mix rice with water to create paste. Apply with fingertips in flowing strokes. Create curved organic forms. Build patterns from center outward.',
  '{"lotus": "Purity and Lakshmi", "fish": "Prosperity and fertility", "owl": "Lakshmi''s vahana", "kalash": "Abundance", "alpana_hand": "Blessing"}',
  'Durga Puja (autumn) most elaborate. Lakshmi Puja features wealth symbols. Wedding Alpona uses auspicious motifs.',
  'Intermediate',
  '20-45 minutes',
  '2x2 feet to 6x6 feet',
  'Traditional white represents purity. Red used for borders. Modern versions incorporate colors.',
  'Shantiniketan artistic Alpona. Village traditional patterns. Kolkata contemporary fusion.',
  'Fabric printing, Wall murals, Fashion design, Contemporary art, Book illustrations.',
  'Shantiniketan cultural programs, Government art initiatives, Museum exhibitions, Academic documentation.',
  ARRAY['Traditional family practice', 'Shantiniketan art school', 'Cultural organizations', 'Online resources'],
  ARRAY[
    'Tagore wrote extensively about Alpona symbolism',
    'Some Durga Puja Alponas cover 100+ sq feet',
    'Traditional patterns pass through generations',
    'Bengal has unique Lakshmi Alpona tradition',
    'Rice paste Alpona attracts beneficial insects'
  ],
  NULL,
  NULL,
  9,
  true,
  'Alpona Generator'
);

-- NORTH INDIAN RANGOLI VARIATIONS
INSERT INTO kolam_cultural_metadata (
  kolam_type, state, region, display_name, alternative_names, short_description, detailed_description,
  historical_significance, cultural_importance, religious_significance, occasions, materials_used,
  drawing_technique, symbols_and_meanings, seasonal_variations, difficulty_level, time_to_create,
  typical_size, color_significance, regional_variations, modern_adaptations, preservation_efforts,
  learning_resources, fun_facts, image_url, video_url, order_index, is_generator_type, generator_name
) VALUES
(
  'rangoli_north_india',
  'Uttar Pradesh, Rajasthan, Gujarat',
  'Jaipur, Varanasi, Ahmedabad',
  'Rangoli (North Indian Style)',
  ARRAY['Mandana (Rajasthan)', 'Sathiya (Gujarat)', 'Chaook Poorana'],
  'Vibrant, elaborate designs featuring bold colors and regional motifs from North India.',
  'North Indian Rangoli encompasses diverse regional styles from Rajasthan''s Mandana to Gujarat''s Sathiya. Characterized by bold colors, geometric patterns, and elaborate designs, this form reflects North India''s vibrant aesthetic. Rajasthani Mandana uses white paste creating stark contrast against mud walls. Gujarati Sathiya during Navaratri creates massive patterns with mathematical precision. Uttar Pradesh features intricate peacock and floral motifs. The use of vivid colors - saffron, green, pink - creates visual spectacles during festivals. Modern Rangoli competitions in North India have elevated the art to professional status with artists creating breathtaking installations.',
  'Ancient Hindu texts describe Rangoli in North Indian kingdoms. Rajput courts patronized Rangoli artists. Mughal influence added geometric complexity.',
  'Central to North Indian festivals and celebrations. Community Rangoli competitions strengthen social bonds. Wedding Rangoli represents prosperity.',
  'Considered sacred offering. Diwali Rangoli welcomes Lakshmi. Holi Rangoli celebrates Krishna.',
  ARRAY['Diwali', 'Holi', 'Navaratri', 'Makar Sankranti', 'Weddings', 'Karwa Chauth'],
  ARRAY['Colored powders', 'Colored sand', 'Flower petals', 'Colored rice', 'Sawdust', 'Glitter'],
  'Use bold geometric patterns. Layer colors for depth. Incorporate religious symbols. Use stencils for precision.',
  '{"swastika": "Good fortune", "lotus": "Divinity", "peacock": "Beauty", "om": "Supreme reality", "kalash": "Abundance"}',
  'Diwali most elaborate. Holi features Krishna themes. Winter weddings showcase rich designs.',
  'Intermediate to Advanced',
  '30-90 minutes',
  '3x3 feet to 12x12 feet',
  'Saffron for devotion, green for prosperity, pink for joy, red for power, yellow for knowledge.',
  'Rajasthan: White Mandana. Gujarat: Sathiya patterns. UP: Floral designs. Each region distinct.',
  'Professional Rangoli artists, Commercial installations, Corporate events, Public art.',
  'National competitions, Government cultural programs, Art school training, Tourism promotion.',
  ARRAY['Traditional teaching', 'Art schools', 'YouTube channels', 'Competition exposure'],
  ARRAY[
    'World record Rangoli created in Rajasthan measured 7500 sq ft',
    'Professional Rangoli artists earn significant income',
    'Some competitions have prizes over 1 lakh rupees',
    'Gujarati Sathiya can use 50+ colors'
  ],
  NULL,
  NULL,
  10,
  false,
  NULL
);

-- CONTINUE WITH MORE REGIONAL VARIETIES AND GENERATOR-SPECIFIC KOLAMS...

-- MANDALA-INSPIRED KOLAMS
INSERT INTO kolam_cultural_metadata (
  kolam_type, state, region, display_name, alternative_names, short_description, detailed_description,
  historical_significance, cultural_importance, religious_significance, occasions, materials_used,
  drawing_technique, symbols_and_meanings, seasonal_variations, difficulty_level, time_to_create,
  typical_size, color_significance, regional_variations, modern_adaptations, preservation_efforts,
  learning_resources, fun_facts, image_url, video_url, order_index, is_generator_type, generator_name
) VALUES
(
  'mandala_kolam',
  'Pan-India',
  'Throughout India',
  'Mandala Kolam',
  ARRAY['Yantra Kolam', 'Sacred Circle Kolam', 'Chakra Kolam'],
  'Circular geometric designs representing the cosmos, combining sacred geometry with traditional Kolam art.',
  'Mandala Kolam represents the intersection of sacred geometry, meditation, and traditional floor art. These circular designs radiate from a central point, creating perfect symmetry that symbolizes the universe and cosmic order. Unlike traditional linear Kolams, Mandala Kolams emphasize the circle as the fundamental form - representing wholeness, eternity, and the cyclical nature of existence. Drawing Mandala Kolam is a meditative practice, where the artist moves from the outer world (circumference) to the inner self (center), or vice versa. The mathematical precision required in creating perfect circles, equal divisions, and symmetrical patterns makes this a contemplative art form. Modern practitioners combine traditional Kolam techniques with mandala principles from Buddhist and Hindu traditions.',
  'Mandala patterns found in ancient Indian temples and yantras. Tantric traditions use similar circular diagrams for meditation. Modern revival combines various traditions.',
  'Bridges traditional Kolam with spiritual geometry. Popular in yoga studios and meditation centers. Represents cultural synthesis.',
  'Considered powerful meditation tools. Used in puja rooms for focus. Represents cosmic unity and divine perfection.',
  ARRAY['Meditation sessions', 'Yoga retreats', 'Spiritual festivals', 'Full moon ceremonies', 'Meditation halls'],
  ARRAY['Colored sand', 'Rice flour', 'Colored powders', 'Natural pigments', 'Flower petals'],
  'Start with central point. Draw concentric circles as guides. Divide circles into equal segments. Build symmetrical patterns radiating outward. Requires compass for perfection.',
  '{"circle": "Wholeness and unity", "center_point": "Source of creation", "symmetry": "Divine order", "radiating_patterns": "Energy expansion", "geometric_shapes": "Elements of nature"}',
  'Created year-round for meditation. Elaborate versions for spiritual festivals. Simple daily practice versions.',
  'Intermediate to Advanced',
  '45-120 minutes',
  '3x3 feet to 8x8 feet',
  'Colors correspond to chakras: red-root, orange-sacral, yellow-solar, green-heart, blue-throat, indigo-third eye, violet-crown.',
  'South Indian geometric precision. North Indian vibrant colors. Pan-India spiritual symbolism.',
  'Meditation apps, Coloring books, Wall art, Yoga studio decorations, Wellness center branding, Digital art.',
  'Meditation centers teaching traditional methods, Yoga teacher training programs, Online courses, Spiritual literature.',
  ARRAY['Meditation guides', 'Yoga philosophy books', 'Sacred geometry courses', 'Online tutorials'],
  ARRAY[
    'Mandala Kolam used in art therapy',
    'Creating mandalas shown to reduce stress',
    'Some patterns contain Fibonacci sequences',
    'Ancient yantras share mandala principles',
    'Professional mandala artists create permanent installations'
  ],
  NULL,
  NULL,
  11,
  true,
  'Mandala Kolam Generator'
);

-- GEOMETRIC AND MATHEMATICAL KOLAMS
INSERT INTO kolam_cultural_metadata (
  kolam_type, state, region, display_name, alternative_names, short_description, detailed_description,
  historical_significance, cultural_importance, religious_significance, occasions, materials_used,
  drawing_technique, symbols_and_meanings, seasonal_variations, difficulty_level, time_to_create,
  typical_size, color_significance, regional_variations, modern_adaptations, preservation_efforts,
  learning_resources, fun_facts, image_url, video_url, order_index, is_generator_type, generator_name
) VALUES
(
  'mathematical_kolam',
  'Tamil Nadu',
  'Academic institutions, Research centers',
  'Mathematical Kolam',
  ARRAY['Algorithmic Kolam', 'Geometric Patterns', 'Computational Kolam'],
  'Kolam designs based on mathematical principles, algorithms, and sacred geometry.',
  'Mathematical Kolam represents the scientific and logical foundations of traditional floor art. These designs are based on explicit mathematical rules - fractals, tessellations, number sequences, graph theory, and algorithmic patterns. Computer scientists and mathematicians have studied Kolam patterns to develop algorithms, analyze complexity theory, and create generative art. The practice demonstrates how ancient Indian art forms encoded sophisticated mathematical knowledge. Creating Mathematical Kolam requires understanding of symmetry groups, topological properties, and geometric transformations. These patterns are used in research on pattern recognition, artificial intelligence, and computational geometry. The art form bridges traditional cultural practice with modern STEM education.',
  'Ancient Kolam patterns contain mathematical concepts predating formal mathematics. Researchers discovered Eulerian paths, graph theory, and fractal principles in traditional designs.',
  'Demonstrates Indian contributions to mathematics. Used in STEM education. Attracts international mathematical research.',
  'Sacred geometry underlying patterns represents cosmic mathematical order and divine proportion.',
  ARRAY['Academic conferences', 'Mathematics workshops', 'Science festivals', 'Educational events', 'Research presentations'],
  ARRAY['Rice flour', 'Colored chalk', 'Markers', 'Computer-generated templates', 'Geometric tools'],
  'Follow mathematical algorithms. Use geometric tools for precision. Apply transformations (rotation, reflection). Create iterative patterns. Computer-aided design optional.',
  '{"symmetry": "Group theory", "fractals": "Self-similarity", "tessellation": "Space-filling patterns", "eulerian_path": "Graph theory", "fibonacci": "Number sequences"}',
  'Created for educational purposes year-round. Featured during science festivals and math weeks.',
  'Advanced to Expert',
  '30-180 minutes',
  '3x3 feet to 10x10 feet',
  'Colors used to distinguish pattern elements and highlight mathematical properties.',
  'Academic institutions worldwide. Strong in Chennai, Bengaluru. International research community.',
  'Computer algorithms, Educational software, Mathematical art installations, Research papers, STEM curricula.',
  'Academic research, International collaborations, Educational programs, Scientific publications, Museum exhibitions.',
  ARRAY['Research papers', 'Mathematical journals', 'Computer science courses', 'Academic workshops', 'Online databases'],
  ARRAY[
    'NASA studied Kolam for computer vision algorithms',
    'Over 50 research papers on Kolam mathematics',
    'Used in teaching graph theory and topology',
    'Some patterns are NP-complete problems',
    'International conferences dedicated to Kolam mathematics'
  ],
  NULL,
  NULL,
  12,
  false,
  NULL
);

-- Verification query
SELECT kolam_type, state, display_name, is_generator_type, generator_name 
FROM kolam_cultural_metadata 
ORDER BY order_index;
