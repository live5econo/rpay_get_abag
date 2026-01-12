import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { db } from '../../config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, Calendar, MapPin, Clock, IndianRupee, User } from 'lucide-react';

const statusColors = {
  REQUESTED: 'bg-info text-white',
  CONFIRMED: 'bg-success text-white',
  ASSIGNED: 'bg-warning text-white',
  IN_PROGRESS: 'bg-primary text-white',
  COMPLETED: 'bg-success text-white',
  CLOSED: 'bg-muted text-muted-foreground'
};

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBooking();
  }, [id]);

  const loadBooking = async () => {
    try {
      const docRef = doc(db, 'bookings', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setBooking({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (error) {
      console.error('Error loading booking:', error);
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

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Booking not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8" data-testid="booking-details-page">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <Card className="p-8">
          <div className="flex items-start justify-between mb-6">
            <h1 className="text-3xl font-heading font-bold text-foreground">
              Booking Details
            </h1>
            <Badge className={statusColors[booking.status]} data-testid="booking-status">
              {booking.status}
            </Badge>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-heading font-semibold mb-4">
                Service Information
              </h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-muted-foreground">Service</span>
                  <span className="font-semibold">{booking.serviceName}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-semibold flex items-center">
                    <IndianRupee className="w-4 h-4 mr-1" />
                    {booking.price}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-heading font-semibold mb-4">
                Schedule
              </h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-muted-foreground flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Date
                  </span>
                  <span className="font-semibold">{booking.scheduledDate}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b">
                  <span className="text-muted-foreground flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    Time
                  </span>
                  <span className="font-semibold">{booking.scheduledTime}</span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-heading font-semibold mb-4">
                Location
              </h2>
              <div className="flex items-start py-2">
                <MapPin className="w-5 h-5 mr-2 mt-0.5 text-muted-foreground" />
                <span className="text-muted-foreground">{booking.address}</span>
              </div>
            </div>

            {booking.notes && (
              <div>
                <h2 className="text-xl font-heading font-semibold mb-4">
                  Additional Notes
                </h2>
                <p className="text-muted-foreground">{booking.notes}</p>
              </div>
            )}

            {booking.staffId && (
              <div>
                <h2 className="text-xl font-heading font-semibold mb-4">
                  Assigned Staff
                </h2>
                <div className="flex items-center">
                  <User className="w-5 h-5 mr-2 text-muted-foreground" />
                  <span className="text-muted-foreground">Staff ID: {booking.staffId}</span>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}