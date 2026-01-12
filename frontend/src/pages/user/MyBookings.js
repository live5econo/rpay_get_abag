import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { db } from '../../config/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Calendar, MapPin, Clock, IndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';

const statusColors = {
  REQUESTED: 'bg-info text-white',
  CONFIRMED: 'bg-success text-white',
  ASSIGNED: 'bg-warning text-white',
  IN_PROGRESS: 'bg-primary text-white',
  COMPLETED: 'bg-success text-white',
  CLOSED: 'bg-muted text-muted-foreground'
};

export default function MyBookings() {
  const { currentUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const q = query(
        collection(db, 'bookings'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const bookingsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(bookingsData);
    } catch (error) {
      console.error('Error loading bookings:', error);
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

  return (
    <div className="min-h-screen bg-background py-8" data-testid="my-bookings-page">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-bold text-foreground mb-4">
            My Bookings
          </h1>
          <p className="text-lg text-muted-foreground">
            Track and manage all your service bookings
          </p>
        </div>

        {bookings.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No bookings yet</p>
            <Button asChild>
              <Link to="/services">Browse Services</Link>
            </Button>
          </Card>
        ) : (
          <div className="space-y-4" data-testid="bookings-list">
            {bookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="p-6 hover:shadow-lg transition-shadow" data-testid={`booking-card-${booking.id}`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-xl font-heading font-semibold text-foreground">
                          {booking.serviceName}
                        </h3>
                        <Badge className={statusColors[booking.status]} data-testid={`booking-status-${booking.id}`}>
                          {booking.status}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          {booking.scheduledDate} at {booking.scheduledTime}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-2" />
                          {booking.address}
                        </div>
                        <div className="flex items-center font-semibold text-foreground">
                          <IndianRupee className="w-4 h-4 mr-1" />
                          {booking.price}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button asChild data-testid={`view-details-${booking.id}`}>
                        <Link to={`/bookings/${booking.id}`}>View Details</Link>
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}