import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { ArrowRight, MapPin, Star, Wrench, Sparkles, Home as HomeIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { db } from '../../config/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

export default function UserHome() {
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCities();
  }, []);

  useEffect(() => {
    if (selectedCity) {
      loadCategories();
    }
  }, [selectedCity]);

  const loadCities = async () => {
    try {
      const q = query(collection(db, 'cities'), where('isActive', '==', true));
      const snapshot = await getDocs(q);
      const citiesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCities(citiesData);
    } catch (error) {
      console.error('Error loading cities:', error);
    }
  };

  const loadCategories = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'categories'), where('isActive', '==', true));
      const snapshot = await getDocs(q);
      const categoriesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="user-home-page">
      {/* Hero Section */}
      <section
        className="relative bg-gradient-to-br from-primary to-primary/80 text-white overflow-hidden"
        style={{ minHeight: '500px' }}
      >
        <div className="absolute inset-0 noise-overlay" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <h1 className="text-5xl md:text-6xl font-heading font-bold leading-tight mb-6">
              Premium Home Services at Your Doorstep
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8">
              Book trusted professionals for all your home service needs.
            </p>

            {/* City Selector */}
            <div className="bg-white rounded-xl p-6 shadow-2xl max-w-md" data-testid="city-selector-card">
              <Label className="text-sm font-medium text-foreground mb-2 block">
                Select Your City
              </Label>
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger className="h-12" data-testid="city-select-trigger">
                  <SelectValue placeholder="Choose your city" />
                </SelectTrigger>
                <SelectContent>
                  {cities.map((city) => (
                    <SelectItem key={city.id} value={city.id} data-testid={`city-option-${city.id}`}>
                      {city.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedCity && (
                <Button
                  className="w-full mt-4 h-12"
                  asChild
                  data-testid="explore-services-button"
                >
                  <Link to="/services">
                    Explore Services
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      {selectedCity && categories.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-heading font-bold text-foreground mb-4">
                Popular Categories
              </h2>
              <p className="text-lg text-muted-foreground">
                Choose from our wide range of services
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6" data-testid="categories-grid">
              {categories.map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Link to={`/services?category=${category.id}`}>
                    <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer" data-testid={`category-card-${category.id}`}>
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                        <Wrench className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
                        {category.name}
                      </h3>
                      {category.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {category.description}
                        </p>
                      )}
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-16 bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-heading font-bold text-foreground mb-4">
              Why Choose Us?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <Star className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">Verified Professionals</h3>
              <p className="text-muted-foreground">
                All our service providers are background verified and trained.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <MapPin className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">Doorstep Service</h3>
              <p className="text-muted-foreground">
                We come to you. No need to visit service centers.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-heading font-semibold mb-2">Quality Guaranteed</h3>
              <p className="text-muted-foreground">
                100% satisfaction guarantee on all our services.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Label({ children, className }) {
  return <label className={className}>{children}</label>;
}