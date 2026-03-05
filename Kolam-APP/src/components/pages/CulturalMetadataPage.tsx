import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { motion } from 'motion/react';
import { useAccessibility } from '../context/AccessibilityContext';
import { ContentCard } from '../ui/content-card';
import { supabaseCulturalMetadata, KolamCulturalMetadata } from '../../services/supabase';
import { toast } from 'sonner';
import { 
  MapPin, 
  Calendar, 
  Heart, 
  Star, 
  Clock,
  Users,
  Palette,
  Globe,
  BookOpen,
  Crown,
  Flower,
  Zap,
  Info,
  History,
  Search,
  Filter,
  Loader2,
  Sparkles,
  Award,
  Layers
} from 'lucide-react';

interface CulturalMetadataPageProps {
  patternData?: {
    patternType?: string;
    region?: string;
    selectedPattern?: any;
  };
}

const CulturalMetadataPage: React.FC<CulturalMetadataPageProps> = ({ patternData }) => {
  const { translations, settings } = useAccessibility();
  const currentLang = translations[settings.language] || translations['en'];
  
  const [allMetadata, setAllMetadata] = useState<KolamCulturalMetadata[]>([]);
  const [filteredMetadata, setFilteredMetadata] = useState<KolamCulturalMetadata[]>([]);
  const [selectedKolam, setSelectedKolam] = useState<KolamCulturalMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [showGeneratorsOnly, setShowGeneratorsOnly] = useState(false);
  const [uniqueStates, setUniqueStates] = useState<string[]>([]);

  // Fetch all metadata on mount
  useEffect(() => {
    fetchMetadata();
  }, []);

  // Filter metadata when search/filter changes
  useEffect(() => {
    applyFilters();
  }, [searchTerm, selectedState, showGeneratorsOnly, allMetadata]);

  const fetchMetadata = async () => {
    try {
      setLoading(true);
      const data = await supabaseCulturalMetadata.getAllMetadata();
      
      if (data) {
        setAllMetadata(data);
        
        // Extract unique states
        const states = [...new Set(data.map((item: KolamCulturalMetadata) => item.state))].filter(Boolean).sort();
        setUniqueStates(states as string[]);
      }
    } catch (error) {
      toast.error('An error occurred while loading data');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allMetadata];
    
    // Filter by state
    if (selectedState !== 'all') {
      filtered = filtered.filter(item => item.state === selectedState);
    }
    
    // Filter by generator types
    if (showGeneratorsOnly) {
      filtered = filtered.filter(item => item.is_generator_type);
    }
    
    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item => 
        item.display_name.toLowerCase().includes(term) ||
        item.short_description.toLowerCase().includes(term) ||
        item.alternative_names?.some(name => name.toLowerCase().includes(term)) ||
        item.state.toLowerCase().includes(term)
      );
    }
    
    setFilteredMetadata(filtered);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'intermediate':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'advanced':
      case 'expert':
        return 'bg-red-500/10 text-red-700 border-red-200';
      default:
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-muted-foreground">Loading cultural heritage data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="max-w-3xl mx-auto px-6 py-6">
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-3" style={{ color: '#000000' }}>
              🎨 Cultural Metadata - Living Heritage Database
            </h1>
            <p className="text-base lg:text-lg font-normal leading-relaxed" style={{ color: '#374151' }}>
              Explore the rich cultural heritage of Kolam art across various states of India. Discover historical significance, regional variations, and traditional practices.
            </p>
          </div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="rounded-2xl border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Filter className="w-5 h-5 mr-2 text-primary" />
                Filter & Search
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by name, description, or state..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              {/* Filter Controls */}
              <div className="flex flex-wrap gap-4 items-center">
                {/* State Filter */}
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="all">All States</option>
                    {uniqueStates.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
                
                {/* Generator Types Toggle */}
                <Button
                  variant={showGeneratorsOnly ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowGeneratorsOnly(!showGeneratorsOnly)}
                  className="rounded-lg"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Recreator Types Only
                </Button>
                
                {/* Results Count */}
                <div className="ml-auto text-sm text-muted-foreground">
                  Showing {filteredMetadata.length} of {allMetadata.length} Kolam types
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Kolam Types Grid */}
        {!selectedKolam ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredMetadata.map((kolam, index) => (
              <motion.div
                key={kolam.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className="rounded-2xl border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer h-full"
                  onClick={() => setSelectedKolam(kolam)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-1 flex items-center">
                          {kolam.display_name}
                          {kolam.is_generator_type && (
                            <Sparkles className="w-4 h-4 ml-2 text-primary" />
                          )}
                        </CardTitle>
                        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          <span>{kolam.state}</span>
                        </div>
                      </div>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {kolam.short_description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* Alternative Names */}
                    {kolam.alternative_names && kolam.alternative_names.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {kolam.alternative_names.slice(0, 2).map((name, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs rounded-full">
                            {name}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    {/* Difficulty Badge */}
                    <div className="flex items-center space-x-2">
                      <Award className="w-4 h-4 text-muted-foreground" />
                      <Badge className={`${getDifficultyColor(kolam.difficulty_level || 'beginner')} rounded-full`}>
                        {kolam.difficulty_level}
                      </Badge>
                    </div>
                    
                    {/* Time to Create */}
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{kolam.time_to_create}</span>
                    </div>
                    
                    {/* Generator Badge */}
                    {kolam.is_generator_type && kolam.generator_name && (
                      <div className="pt-2 border-t">
                        <Badge className="bg-primary/10 text-primary border-primary/20 rounded-full">
                          <Zap className="w-3 h-3 mr-1" />
                          {kolam.generator_name}
                        </Badge>
                      </div>
                    )}
                    
                    <Button 
                      variant="ghost" 
                      className="w-full mt-2 rounded-lg"
                      onClick={() => setSelectedKolam(kolam)}
                    >
                      View Details
                      <BookOpen className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          /* Detailed View */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Button
              variant="ghost"
              onClick={() => setSelectedKolam(null)}
              className="mb-6 rounded-lg"
            >
              ← Back to All Types
            </Button>
            
            <Card className="rounded-2xl border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-3xl mb-2 flex items-center">
                      {selectedKolam.display_name}
                      {selectedKolam.is_generator_type && (
                        <Sparkles className="w-6 h-6 ml-3 text-primary" />
                      )}
                    </CardTitle>
                    <div className="flex items-center space-x-4 text-muted-foreground">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4" />
                        <span className="font-medium">{selectedKolam.state}</span>
                      </div>
                      <Badge className={`${getDifficultyColor(selectedKolam.difficulty_level || 'beginner')} rounded-full`}>
                        {selectedKolam.difficulty_level}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                {/* Alternative Names */}
                {selectedKolam.alternative_names && selectedKolam.alternative_names.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground mb-2">Also known as:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedKolam.alternative_names.map((name, idx) => (
                        <Badge key={idx} variant="outline" className="rounded-full">
                          {name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardHeader>
              
              <CardContent className="mt-6">
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-5 rounded-lg">
                    <TabsTrigger value="overview" className="rounded-lg">Overview</TabsTrigger>
                    <TabsTrigger value="cultural" className="rounded-lg">Cultural</TabsTrigger>
                    <TabsTrigger value="technique" className="rounded-lg">Technique</TabsTrigger>
                    <TabsTrigger value="learning" className="rounded-lg">Learning</TabsTrigger>
                    <TabsTrigger value="fun-facts" className="rounded-lg">Fun Facts</TabsTrigger>
                  </TabsList>
                  
                  {/* Overview Tab */}
                  <TabsContent value="overview" className="space-y-6 mt-6">
                    <div>
                      <h3 className="text-xl font-semibold mb-3 flex items-center">
                        <Info className="w-5 h-5 mr-2 text-primary" />
                        Description
                      </h3>
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                        {selectedKolam.detailed_description}
                      </p>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium mb-2 flex items-center">
                          <Clock className="w-4 h-4 mr-2 text-primary" />
                          Time to Create
                        </h4>
                        <p className="text-muted-foreground">{selectedKolam.time_to_create}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-2 flex items-center">
                          <Layers className="w-4 h-4 mr-2 text-primary" />
                          Typical Size
                        </h4>
                        <p className="text-muted-foreground">{selectedKolam.typical_size}</p>
                      </div>
                    </div>
                    
                    {selectedKolam.is_generator_type && selectedKolam.generator_name && (
                      <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                        <h4 className="font-medium mb-2 flex items-center text-primary">
                          <Zap className="w-4 h-4 mr-2" />
                          Recreator Available
                        </h4>
                        <p className="text-sm text-muted-foreground mb-3">
                          This Kolam type has a digital recreator available in our platform!
                        </p>
                        <Badge className="bg-primary text-white rounded-full">
                          {selectedKolam.generator_name}
                        </Badge>
                      </div>
                    )}
                  </TabsContent>
                  
                  {/* Cultural Tab */}
                  <TabsContent value="cultural" className="space-y-6 mt-6">
                    <div>
                      <h3 className="text-xl font-semibold mb-3 flex items-center">
                        <History className="w-5 h-5 mr-2 text-primary" />
                        Historical Significance
                      </h3>
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                        {selectedKolam.historical_significance}
                      </p>
                    </div>
                    
                    <div>
                      <h3 className="text-xl font-semibold mb-3 flex items-center">
                        <Heart className="w-5 h-5 mr-2 text-primary" />
                        Cultural Importance
                      </h3>
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                        {selectedKolam.cultural_importance}
                      </p>
                    </div>
                    
                    <div>
                      <h3 className="text-xl font-semibold mb-3 flex items-center">
                        <Crown className="w-5 h-5 mr-2 text-primary" />
                        Religious Significance
                      </h3>
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                        {selectedKolam.religious_significance}
                      </p>
                    </div>
                    
                    {/* Occasions */}
                    <div>
                      <h4 className="font-medium mb-3 flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-primary" />
                        Occasions & Festivals
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedKolam.occasions?.map((occasion, idx) => (
                          <Badge key={idx} variant="secondary" className="rounded-full">
                            {occasion}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {/* Regional Variations */}
                    {selectedKolam.regional_variations && (
                      <div>
                        <h4 className="font-medium mb-2 flex items-center">
                          <Globe className="w-4 h-4 mr-2 text-primary" />
                          Regional Variations
                        </h4>
                        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                          {selectedKolam.regional_variations}
                        </p>
                      </div>
                    )}
                  </TabsContent>
                  
                  {/* Technique Tab */}
                  <TabsContent value="technique" className="space-y-6 mt-6">
                    <div>
                      <h3 className="text-xl font-semibold mb-3 flex items-center">
                        <Palette className="w-5 h-5 mr-2 text-primary" />
                        Drawing Technique
                      </h3>
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                        {selectedKolam.drawing_technique}
                      </p>
                    </div>
                    
                    {/* Materials */}
                    <div>
                      <h4 className="font-medium mb-3 flex items-center">
                        <Flower className="w-4 h-4 mr-2 text-primary" />
                        Materials Used
                      </h4>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {selectedKolam.materials_used?.map((material, idx) => (
                          <div key={idx} className="flex items-center space-x-2 p-2 bg-accent/5 rounded-lg">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span className="text-sm">{material}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Color Significance */}
                    {selectedKolam.color_significance && (
                      <div>
                        <h4 className="font-medium mb-2 flex items-center">
                          <Palette className="w-4 h-4 mr-2 text-primary" />
                          Color Significance
                        </h4>
                        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                          {selectedKolam.color_significance}
                        </p>
                      </div>
                    )}
                    
                    {/* Seasonal Variations */}
                    {selectedKolam.seasonal_variations && (
                      <div>
                        <h4 className="font-medium mb-2 flex items-center">
                          <Calendar className="w-4 h-4 mr-2 text-primary" />
                          Seasonal Variations
                        </h4>
                        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                          {selectedKolam.seasonal_variations}
                        </p>
                      </div>
                    )}
                    
                    {/* Symbols and Meanings */}
                    {selectedKolam.symbols_and_meanings && Object.keys(selectedKolam.symbols_and_meanings).length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3 flex items-center">
                          <Star className="w-4 h-4 mr-2 text-primary" />
                          Symbols & Meanings
                        </h4>
                        <div className="grid sm:grid-cols-2 gap-4">
                          {Object.entries(selectedKolam.symbols_and_meanings).map(([symbol, meaning], idx) => (
                            <div key={idx} className="p-3 bg-accent/5 rounded-lg">
                              <p className="font-medium text-sm mb-1">{symbol}</p>
                              <p className="text-xs text-muted-foreground">{String(meaning)}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>
                  
                  {/* Learning Tab */}
                  <TabsContent value="learning" className="space-y-6 mt-6">
                    {/* Modern Adaptations */}
                    {selectedKolam.modern_adaptations && (
                      <div>
                        <h3 className="text-xl font-semibold mb-3 flex items-center">
                          <Zap className="w-5 h-5 mr-2 text-primary" />
                          Modern Adaptations
                        </h3>
                        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                          {selectedKolam.modern_adaptations}
                        </p>
                      </div>
                    )}
                    
                    {/* Preservation Efforts */}
                    {selectedKolam.preservation_efforts && (
                      <div>
                        <h3 className="text-xl font-semibold mb-3 flex items-center">
                          <Heart className="w-5 h-5 mr-2 text-primary" />
                          Preservation Efforts
                        </h3>
                        <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                          {selectedKolam.preservation_efforts}
                        </p>
                      </div>
                    )}
                    
                    {/* Learning Resources */}
                    {selectedKolam.learning_resources && selectedKolam.learning_resources.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3 flex items-center">
                          <BookOpen className="w-4 h-4 mr-2 text-primary" />
                          Learning Resources
                        </h4>
                        <div className="space-y-2">
                          {selectedKolam.learning_resources.map((resource, idx) => (
                            <div key={idx} className="flex items-start space-x-2 p-2 bg-accent/5 rounded-lg">
                              <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                              <span className="text-sm flex-1">{resource}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Famous Practitioners */}
                    {selectedKolam.famous_practitioners && selectedKolam.famous_practitioners.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3 flex items-center">
                          <Users className="w-4 h-4 mr-2 text-primary" />
                          Famous Practitioners
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedKolam.famous_practitioners.map((practitioner, idx) => (
                            <Badge key={idx} variant="secondary" className="rounded-full">
                              {practitioner}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>
                  
                  {/* Fun Facts Tab */}
                  <TabsContent value="fun-facts" className="space-y-4 mt-6">
                    <h3 className="text-xl font-semibold mb-4 flex items-center">
                      <Sparkles className="w-5 h-5 mr-2 text-primary" />
                      Fun Facts
                    </h3>
                    {selectedKolam.fun_facts && selectedKolam.fun_facts.length > 0 ? (
                      <div className="space-y-3">
                        {selectedKolam.fun_facts.map((fact, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex items-start space-x-3 p-4 bg-gradient-to-r from-primary/5 to-accent/5 rounded-lg"
                          >
                            <div className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold">
                              {idx + 1}
                            </div>
                            <p className="text-muted-foreground flex-1">{fact}</p>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">No fun facts available yet.</p>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        )}
        
        {/* Empty State */}
        {filteredMetadata.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Flower className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Kolam types found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default CulturalMetadataPage;
