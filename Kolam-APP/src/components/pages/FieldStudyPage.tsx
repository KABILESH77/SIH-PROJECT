import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Camera, 
  X, 
  ChevronLeft, 
  ChevronRight,
  ZoomIn,
  Download,
  ExternalLink
} from 'lucide-react';

interface FieldStudyPageProps {
  onPageChange: (page: string) => void;
}

// Field study images from Google Drive folder
// These are the direct view links for images in the folder
const fieldStudyImages = [
  {
    id: '1',
    src: 'https://lh3.googleusercontent.com/d/1kzCTRafwv75Q5KzUz5TTuulSYSiLJaIA',
    title: 'DakshinaChitra Heritage Museum Visit',
    description: 'Our team exploring traditional kolam displays',
  },
  {
    id: '2',
    src: 'https://lh3.googleusercontent.com/d/19LdIBqVo31_aBbgsi1E4z4wBJRuSFaXD',
    title: 'Traditional Kolam Demonstration',
    description: 'Master artisan demonstrating sikku kolam techniques',
  },
  {
    id: '3',
    src: 'https://lh3.googleusercontent.com/d/1hjAkfUMySlA1QdMC7nA8KZJyoNv_1UD5',
    title: 'Kolam Art Gallery',
    description: 'Various kolam patterns displayed at the museum',
  },
  {
    id: '4',
    src: 'https://lh3.googleusercontent.com/d/1UsolHLVtz524HGs8v13IDBKJb0gdVbij',
    title: 'Learning Session',
    description: 'Interactive learning session with local artists',
  },
  {
    id: '5',
    src: 'https://lh3.googleusercontent.com/d/1tTPES2DgwIsN_RKCuK5ZEXsw83AxDym6',
    title: 'Cultural Heritage',
    description: 'Exploring the rich cultural heritage of South India',
  },
  {
    id: '6',
    src: 'https://lh3.googleusercontent.com/d/1Dh5nfvq2reJnV097u1AJjk9WrSNeToRe',
    title: 'Unknown Patterns Identified',
    description: 'Discovering and documenting rare kolam patterns not yet catalogued',
  },
  {
    id: '7',
    src: 'https://lh3.googleusercontent.com/d/1VJEVllMrHPBpvIzg8j15yHZb5OS26b7k',
    title: 'Community Art',
    description: 'Community kolam creation during festivals',
  },
  {
    id: '8',
    src: 'https://lh3.googleusercontent.com/d/1lScUr3yLXNemdXr4cSGvyuDrb7dHximU',
    title: 'Museum Exhibit',
    description: 'Permanent kolam exhibit at DakshinaChitra',
  },
];

const FieldStudyPage: React.FC<FieldStudyPageProps> = ({ onPageChange }) => {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [imageLoadErrors, setImageLoadErrors] = useState<Set<string>>(new Set());

  const openLightbox = (index: number) => {
    setSelectedImage(index);
  };

  const closeLightbox = () => {
    setSelectedImage(null);
  };

  const goToPrevious = () => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage - 1 + fieldStudyImages.length) % fieldStudyImages.length);
    }
  };

  const goToNext = () => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage + 1) % fieldStudyImages.length);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (selectedImage === null) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') goToPrevious();
    if (e.key === 'ArrowRight') goToNext();
  };

  const handleImageError = (imageId: string) => {
    setImageLoadErrors(prev => new Set(prev).add(imageId));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20" onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onPageChange('dashboard')}
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open('https://drive.google.com/drive/folders/1OI9PNmB2shJHlK0Mj3XxTQfHSE1OaXl5', '_blank')}
              className="gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              View Full Album
            </Button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-6"
          >
            <Badge variant="outline" className="px-4 py-2 rounded-full">
              <Camera className="w-4 h-4 mr-2" />
              Field Study Documentation
            </Badge>
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground">
              DakshinaChitra Heritage Museum
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Our field study at DakshinaChitra Heritage Museum in Chennai, where we explored authentic 
              kolam traditions, learned from master artisans, and documented the rich cultural heritage 
              of South Indian floor art.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-5 h-5 text-primary" />
                <span>Chennai, Tamil Nadu</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-5 h-5 text-primary" />
                <span>December 2025</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Camera className="w-5 h-5 text-primary" />
                <span>{fieldStudyImages.length} Photos</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {fieldStudyImages.map((image, index) => (
            <motion.div
              key={image.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <Card 
                className="group overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                onClick={() => openLightbox(index)}
              >
                <div className="aspect-square relative overflow-hidden bg-gray-100">
                  {!imageLoadErrors.has(image.id) ? (
                    <img
                      src={image.src}
                      alt={image.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      onError={() => handleImageError(image.id)}
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <Camera className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <div className="flex items-center gap-2 text-white">
                      <ZoomIn className="w-5 h-5" />
                      <span className="text-sm font-medium">View Full Size</span>
                    </div>
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-foreground mb-1 line-clamp-1">{image.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{image.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* About Section */}
      <div className="bg-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="text-center">
              <h2 className="text-3xl font-bold text-foreground mb-4">About This Field Study</h2>
              <p className="text-muted-foreground leading-relaxed">
                DakshinaChitra is a living-history museum in Chennai that showcases the art, architecture, 
                lifestyles, and crafts of South India. Our visit focused on understanding the traditional 
                kolam art form, its cultural significance, and the mathematical precision behind these 
                beautiful patterns.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="text-center p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Camera className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Documentation</h3>
                <p className="text-sm text-muted-foreground">
                  Captured authentic kolam patterns and techniques from master artisans
                </p>
              </Card>
              
              <Card className="text-center p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Cultural Immersion</h3>
                <p className="text-sm text-muted-foreground">
                  Experienced the rich heritage and traditions of South Indian floor art
                </p>
              </Card>
              
              <Card className="text-center p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Research</h3>
                <p className="text-sm text-muted-foreground">
                  Gathered insights for developing AI-powered kolam generation tools
                </p>
              </Card>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={closeLightbox}
          >
            {/* Close button */}
            <button
              onClick={closeLightbox}
              className="absolute top-4 right-4 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>

            {/* Previous button */}
            <button
              onClick={(e) => { e.stopPropagation(); goToPrevious(); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>

            {/* Next button */}
            <button
              onClick={(e) => { e.stopPropagation(); goToNext(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-50 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>

            {/* Image */}
            <motion.div
              key={selectedImage}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="max-w-5xl max-h-[85vh] mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={fieldStudyImages[selectedImage].src}
                alt={fieldStudyImages[selectedImage].title}
                className="max-w-full max-h-[75vh] object-contain rounded-lg"
              />
              <div className="text-center mt-4">
                <h3 className="text-xl font-semibold text-white mb-2">
                  {fieldStudyImages[selectedImage].title}
                </h3>
                <p className="text-gray-400">
                  {fieldStudyImages[selectedImage].description}
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  {selectedImage + 1} / {fieldStudyImages.length}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FieldStudyPage;
