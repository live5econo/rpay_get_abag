import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { db } from '../../config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { IndianRupee, Clock, CheckCircle, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadService();
  }, [id]);

  const loadService = async () => {
    try {
      const docRef = doc(db, 'services', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setService({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (error) {
      console.error('Error loading service:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Service not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8" data-testid="service-details-page">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Service Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            {service.imageUrl ? (
              <div className="rounded-xl overflow-hidden shadow-lg">
                <img
                  src={service.imageUrl}
                  alt={service.name}
                  className="w-full h-96 object-cover"
                />
              </div>
            ) : (
              <div className="rounded-xl bg-muted h-96 flex items-center justify-center">
                <p className="text-muted-foreground">No image available</p>
              </div>
            )}
          </motion.div>

          {/* Service Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="p-8">
              <h1 className="text-3xl font-heading font-bold text-foreground mb-4">
                {service.name}
              </h1>
              
              {service.description && (
                <p className="text-muted-foreground mb-6">
                  {service.description}
                </p>
              )}

              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between py-3 border-b">
                  <div className="flex items-center text-muted-foreground">
                    <Clock className="w-5 h-5 mr-2" />
                    <span>Duration</span>
                  </div>
                  <span className="font-semibold">{service.duration || '60'} mins</span>
                </div>

                <div className="flex items-center justify-between py-3 border-b">
                  <div className="flex items-center text-muted-foreground">
                    <IndianRupee className="w-5 h-5 mr-2" />
                    <span>Price</span>
                  </div>
                  <span className="text-2xl font-bold text-foreground">
                    ₹{service.basePrice || 'N/A'}
                  </span>
                </div>
              </div>

              {service.features && service.features.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-heading font-semibold text-lg mb-4">What's Included</h3>
                  <ul className="space-y-2">
                    {service.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-success mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                className="w-full h-12 text-base"
                onClick={() => navigate(`/book/${service.id}`)}
                data-testid="book-now-button"
              >
                Book Now
              </Button>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}