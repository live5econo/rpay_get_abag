import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { db } from '../../config/firebase';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { toast } from 'sonner';
import { Calendar } from 'lucide-react';

const statusColors = {
  REQUESTED: 'bg-info text-white',
  CONFIRMED: 'bg-success text-white',
  ASSIGNED: 'bg-warning text-white',
  IN_PROGRESS: 'bg-primary text-white',
  COMPLETED: 'bg-success text-white',
  CLOSED: 'bg-muted text-muted-foreground'
};

export default function BookingsManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'bookings'));
      const bookingsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(bookingsData);
    } catch (error) {
      console.error('Error loading bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId, newStatus) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
      toast.success('Booking status updated');
      loadBookings();
    } catch (error) {
      toast.error('Failed to update booking');
    }
  };

  return (
    <div data-testid="bookings-page">
      <h1 className="text-3xl font-heading font-bold text-foreground mb-8">
        Bookings Management
      </h1>
      
      {loading ? (
        <p className="text-muted-foreground">Loading bookings...</p>
      ) : (
        <div className="space-y-4" data-testid="bookings-list">
          {bookings.map((booking) => (
            <Card key={booking.id} className="p-6" data-testid={`booking-card-${booking.id}`}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg mb-2">{booking.serviceName}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{booking.userEmail}</p>
                  <p className="text-sm"><Calendar className="inline w-4 h-4 mr-1" />{booking.scheduledDate} at {booking.scheduledTime}</p>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <Badge className={statusColors[booking.status]}>{booking.status}</Badge>
                  {booking.status === 'REQUESTED' && (
                    <Button size="sm" onClick={() => updateBookingStatus(booking.id, 'CONFIRMED')} data-testid={`confirm-${booking.id}`}>
                      Confirm
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
