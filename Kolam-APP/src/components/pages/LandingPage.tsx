import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  ArrowRight, 
  Sparkles, 
  Grid3X3, 
  ScanLine, 
  MessageCircle,
  Star,
  Users,
  Zap,
  Palette,
  BookOpen,
  Globe,
  Heart,
  Compass,
  PenTool,
  Camera,
  GraduationCap,
  Play,
  ChevronDown,
  CheckCircle,
  Flower2,
  Sun,
  Moon
} from 'lucide-react';

interface LandingPageProps {
  onPageChange: (page: string, data?: any) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onPageChange }) => {
  const { scrollY } = useScroll();
  
  // Parallax effects
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);

  // Kolam types/generators
  const kolamTypes = [
    {
      name: 'Sikku Kolam',
      description: 'Intricate looped patterns that symbolize infinity and the endless cycle of life',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Kolam_3.jpg/800px-Kolam_3.jpg',
      region: 'Tamil Nadu',
      page: 'sikku-kolam-generator'
    },
    {
      name: 'Aipan Art',
      description: 'Sacred ceremonial art from the Kumaon region with deep spiritual significance',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Aipan.jpg/800px-Aipan.jpg',
      region: 'Uttarakhand',
      page: 'aipan-generator'
    },
    {
      name: 'Alpona',
      description: 'Bengali floor art created during festivals and auspicious occasions',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Alpana_at_a_wedding.jpg/800px-Alpana_at_a_wedding.jpg',
      region: 'Bengal',
      page: 'alpona-generator'
    },
    {
      name: 'Mandala Art',
      description: 'Geometric patterns representing the universe and cosmic harmony',
      image: 'https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=800',
      region: 'Pan-Indian',
      page: 'mandala-generator'
    },
    {
      name: 'Aripan',
      description: 'Traditional Mithila art form with sacred geometric patterns',
      image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Madhubani_art.jpg/800px-Madhubani_art.jpg',
      region: 'Bihar',
      page: 'aripan-kolam'
    },
    {
      name: 'Chowkpurana',
      description: 'Floor designs made during weddings and festivals in Rajasthan',
      image: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800',
      region: 'Rajasthan',
      page: 'chowkpurana-generator'
    },
    {
      name: 'Hridaya',
      description: 'Heart-centered patterns symbolizing love and divine connection',
      image: 'https://images.unsplash.com/photo-1605106702734-205df224ecce?w=800',
      region: 'South India',
      page: 'hridaya-generator'
    },
    {
      name: 'Jothi Chita',
      description: 'Light-inspired patterns created during Diwali and Karthigai',
      image: 'https://images.unsplash.com/photo-1604422086830-45f15f980583?w=800',
      region: 'Tamil Nadu',
      page: 'jothi-kolam'
    }
  ];

  // Features
  const features = [
    {
      icon: Camera,
      title: 'AI Pattern Recognition',
      description: 'Scan any kolam with your camera and our AI instantly identifies the pattern type, regional origin, and cultural significance.',
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: Grid3X3,
      title: '8+ Pattern Recreators',
      description: 'Create beautiful traditional patterns from Sikku Kolam to Mandala Art with our interactive recreators.',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: PenTool,
      title: 'Trace & Learn',
      description: 'Follow step-by-step tracing guides to master the art of drawing traditional kolam patterns.',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: GraduationCap,
      title: 'Cultural Courses',
      description: 'Learn the history, symbolism, and techniques of various kolam traditions through curated courses.',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: MessageCircle,
      title: 'AI Cultural Assistant',
      description: 'Chat with our AI bot to learn about patterns, get design suggestions, and understand cultural contexts.',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: Globe,
      title: 'Multi-Language Support',
      description: 'Access the platform in 25+ languages including all major Indian regional languages.',
      color: 'from-indigo-500 to-purple-500'
    }
  ];

  // Stats
  const stats = [
    { icon: Star, value: '500+', label: 'Traditional Patterns' },
    { icon: Users, value: '10,000+', label: 'Active Artists' },
    { icon: Zap, value: '50,000+', label: 'Patterns Created' },
    { icon: Globe, value: '25+', label: 'Languages' }
  ];

  // Why unique points
  const uniquePoints = [
    {
      icon: Heart,
      title: 'Cultural Preservation',
      description: 'We are dedicated to preserving and promoting the rich heritage of Indian floor art traditions that span thousands of years.'
    },
    {
      icon: Compass,
      title: 'Regional Diversity',
      description: 'From Tamil Nadu\'s Kolam to Bengal\'s Alpona, experience the beautiful diversity of floor art traditions across India.'
    },
    {
      icon: BookOpen,
      title: 'Educational Platform',
      description: 'Not just a tool, but a comprehensive learning platform with courses, history, and cultural context for each art form.'
    },
    {
      icon: Sparkles,
      title: 'AI-Powered Innovation',
      description: 'Cutting-edge AI technology meets ancient wisdom, making traditional art accessible to everyone globally.'
    }
  ];

  // Testimonials
  const testimonials = [
    {
      name: 'Lakshmi Sundaram',
      role: 'Traditional Artist, Chennai',
      content: 'Kolamist has helped me share our beautiful Tamil kolam traditions with my grandchildren living abroad. They now draw kolams every morning!',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100'
    },
    {
      name: 'Priya Sharma',
      role: 'Art Teacher, Delhi',
      content: 'The AI recognition feature is incredible. My students can scan any kolam and instantly learn about its cultural significance.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100'
    },
    {
      name: 'Ananya Banerjee',
      role: 'Cultural Researcher, Kolkata',
      content: 'Finally, a platform that respects and preserves our diverse floor art traditions. The Alpona recreator brings back childhood memories.',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-red-50">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-orange-200/30 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute top-1/3 right-0 w-80 h-80 bg-red-200/30 rounded-full blur-3xl translate-x-1/2"></div>
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-yellow-200/30 rounded-full blur-3xl translate-y-1/2"></div>
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Traditional Pattern Border */}
        <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-r from-orange-600 via-red-600 to-orange-600"></div>
        
        <motion.div 
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
        >
          <div className="text-center space-y-8">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="flex justify-center"
            >
              <img 
                src="/bg/kolamist-logo.png" 
                alt="Kolamist" 
                className="w-40 h-40 object-contain drop-shadow-lg"
              />
            </motion.div>

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Badge className="px-6 py-2 text-lg bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 rounded-full shadow-lg">
                <Sparkles className="w-5 h-5 mr-2" />
                AI-Powered Cultural Heritage Platform
              </Badge>
            </motion.div>

            {/* Main Heading */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="space-y-4"
            >
              <h1 className="text-5xl md:text-7xl font-bold leading-tight">
                <span className="text-gray-800" style={{ color: '#1f2937' }}>Discover the Sacred Art of</span>
                <span className="block text-orange-600" style={{ color: '#ea580c' }}>
                  Indian Floor Traditions
                </span>
              </h1>
              <p className="text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed" style={{ color: '#374151' }}>
                Create, learn, and preserve the timeless beauty of Kolam, Rangoli, Alpona, and more with 
                cutting-edge AI technology and authentic cultural knowledge.
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
            >
              <Button 
                size="lg"
                onClick={() => onPageChange('login')}
                className="group px-10 py-7 text-xl rounded-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-xl hover:shadow-2xl transition-all duration-300"
              >
                Start Creating
                <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={() => {
                  const featuresSection = document.getElementById('features');
                  featuresSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-10 py-7 text-xl rounded-full border-2 border-orange-500 text-orange-600 hover:bg-orange-50 shadow-lg"
              >
                <Play className="w-6 h-6 mr-2" />
                Explore Features
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-12 max-w-4xl mx-auto"
            >
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <stat.icon className="w-8 h-8 mx-auto mb-2" style={{ color: '#ea580c' }} />
                  <div className="text-3xl md:text-4xl font-bold" style={{ color: '#1f2937' }}>{stat.value}</div>
                  <div className="font-medium" style={{ color: '#374151' }}>{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <ChevronDown className="w-10 h-10 text-orange-500" />
        </motion.div>

        {/* Decorative Kolam Pattern */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-[url('https://www.transparenttextures.com/patterns/otis-redding.png')] opacity-10"></div>
      </section>

      {/* Kolam Types Section */}
      <section className="py-24 relative" id="kolam-types">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-orange-100 rounded-full font-semibold" style={{ color: '#9a3412' }}>
              <Flower2 className="w-4 h-4 mr-2" />
              8 Traditional Art Forms
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span style={{ color: '#1f2937' }}>Explore India's Rich</span>
              <span style={{ color: '#ea580c' }}> Floor Art Heritage</span>
            </h2>
            <p className="text-xl max-w-3xl mx-auto" style={{ color: '#374151' }}>
              Each region of India has its unique floor art tradition, passed down through generations. 
              Discover and create them all with Kolamist.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {kolamTypes.map((kolam, index) => (
              <motion.div
                key={kolam.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card 
                  className="group cursor-pointer overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl bg-white"
                  onClick={() => onPageChange(kolam.page)}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={kolam.image} 
                      alt={kolam.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                    <Badge className="absolute top-4 right-4 bg-white/90 text-gray-800 rounded-full">
                      {kolam.region}
                    </Badge>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 group-hover:text-orange-600 transition-colors" style={{ color: '#1f2937' }}>
                      {kolam.name}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: '#374151' }}>
                      {kolam.description}
                    </p>
                    <div className="mt-4 flex items-center font-semibold" style={{ color: '#ea580c' }}>
                      <span>Create Now</span>
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white relative" id="features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-purple-100 rounded-full font-semibold" style={{ color: '#6b21a8' }}>
              <Zap className="w-4 h-4 mr-2" />
              Powerful Features
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span style={{ color: '#1f2937' }}>Everything You Need to</span>
              <span style={{ color: '#9333ea' }}> Master Kolam Art</span>
            </h2>
            <p className="text-xl max-w-3xl mx-auto" style={{ color: '#374151' }}>
              From AI-powered recognition to step-by-step tutorials, Kolamist provides all the tools 
              you need to create, learn, and share traditional patterns.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 rounded-3xl overflow-hidden group bg-white">
                  <CardContent className="p-8">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-3" style={{ color: '#1f2937' }}>
                      {feature.title}
                    </h3>
                    <p className="leading-relaxed" style={{ color: '#374151' }}>
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Kolamist Section */}
      <section className="py-24 bg-gradient-to-br from-orange-600 via-red-600 to-purple-700 relative overflow-hidden">
        {/* Decorative Pattern Overlay */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-white/20 text-white rounded-full backdrop-blur-sm">
              <Heart className="w-4 h-4 mr-2" />
              Why Choose Us
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              More Than Just a Tool —
              <span className="block">A Cultural Movement</span>
            </h2>
            <p className="text-xl text-white/80 max-w-3xl mx-auto">
              We're on a mission to preserve and promote India's beautiful floor art traditions 
              while making them accessible to everyone, everywhere.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {uniquePoints.map((point, index) => (
              <motion.div
                key={point.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6">
                  <point.icon className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  {point.title}
                </h3>
                <p className="text-white/80 leading-relaxed">
                  {point.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <Badge className="mb-4 px-4 py-2 bg-green-100 font-semibold rounded-full" style={{ color: '#166534' }}>
              <Users className="w-4 h-4 mr-2" />
              Community Love
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span style={{ color: '#1f2937' }}>Loved by Artists</span>
              <span style={{ color: '#16a34a' }}> Worldwide</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full border-0 shadow-lg rounded-3xl overflow-hidden bg-white">
                  <CardContent className="p-8">
                    <div className="flex items-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-current" style={{ color: '#eab308' }} />
                      ))}
                    </div>
                    <p className="leading-relaxed mb-6 italic" style={{ color: '#1f2937' }}>
                      "{testimonial.content}"
                    </p>
                    <div className="flex items-center">
                      <img 
                        src={testimonial.avatar} 
                        alt={testimonial.name}
                        className="w-12 h-12 rounded-full object-cover mr-4"
                      />
                      <div>
                        <div className="font-bold" style={{ color: '#1f2937' }}>{testimonial.name}</div>
                        <div className="text-sm font-medium" style={{ color: '#4b5563' }}>{testimonial.role}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 bg-gradient-to-r from-orange-500 via-red-500 to-purple-600 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, white 2px, transparent 2px),
                             radial-gradient(circle at 75% 75%, white 2px, transparent 2px)`,
            backgroundSize: '50px 50px'
          }}></div>
        </div>

        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <Sun className="w-16 h-16 text-yellow-300 mx-auto animate-pulse" />
            <h2 className="text-4xl md:text-6xl font-bold text-white">
              Ready to Create Your First Kolam?
            </h2>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Join thousands of artists preserving and celebrating India's beautiful floor art traditions. 
              Start your journey today — it's free!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button 
                size="lg"
                onClick={() => onPageChange('login')}
                className="px-12 py-8 text-xl rounded-full bg-white text-orange-600 hover:bg-gray-100 shadow-xl"
              >
                Get Started Free
                <ArrowRight className="w-6 h-6 ml-2" />
              </Button>
            </div>
            <p className="text-white/80 text-sm font-medium">
              No credit card required • Free forever for basic features
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12">
            <div className="space-y-4">
              <img 
                src="/bg/kolamist-logo.png" 
                alt="Kolamist" 
                className="w-24 h-24 object-contain brightness-0 invert"
              />
              <p className="text-gray-300">
                Preserving and promoting India's rich floor art heritage through AI-powered technology.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-white">Art Forms</h4>
              <ul className="space-y-2 text-gray-300">
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Sikku Kolam</li>
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Aipan Art</li>
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Alpona</li>
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Mandala</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-white">Features</h4>
              <ul className="space-y-2 text-gray-300">
                <li className="hover:text-orange-400 cursor-pointer transition-colors">AI Recognition</li>
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Pattern Recreators</li>
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Trace & Learn</li>
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Cultural Courses</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-white">Connect</h4>
              <ul className="space-y-2 text-gray-300">
                <li className="hover:text-orange-400 cursor-pointer transition-colors">About Us</li>
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Contact</li>
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Privacy Policy</li>
                <li className="hover:text-orange-400 cursor-pointer transition-colors">Terms of Service</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>© 2024 Kolamist. Made with ❤️ for Indian Cultural Heritage</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
