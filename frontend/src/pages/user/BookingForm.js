import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { db } from '../../config/firebase';
import { doc, getDoc, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { toast } from 'sonner';
import { ArrowLeft, Calendar } from 'lucide-react';

export default function BookingForm() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const [service, setService] = useState(null);
  const [cities, setCities] = useState([]);
  const [areas, setAreas] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [address, setAddress] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadService();
    loadCities();
  }, [serviceId]);

  useEffect(() => {
    if (selectedCity) {
      loadAreas(selectedCity);
    }
  }, [selectedCity]);

  const loadService = async () => {
    try {
      const docRef = doc(db, 'services', serviceId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setService({ id: docSnap.id, ...docSnap.data() });
      }
    } catch (error) {
      console.error('Error loading service:', error);
    }
  };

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

  const loadAreas = async (cityId) => {
    try {
      const q = query(
        collection(db, 'areas'),
        where('cityId', '==', cityId),
        where('isActive', '==', true)
      );
      const snapshot = await getDocs(q);
      const areasData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAreas(areasData);
    } catch (error) {
      console.error('Error loading areas:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedCity || !selectedArea || !address || !date || !time) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const bookingData = {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        serviceId: service.id,
        serviceName: service.name,
        cityId: selectedCity,
        areaId: selectedArea,
        address,
        scheduledDate: date,
        scheduledTime: time,
        notes,
        status: 'REQUESTED',
        price: service.basePrice || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'bookings'), bookingData);
      toast.success('Booking request submitted successfully!');
      navigate('/bookings');
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8" data-testid="booking-form-page">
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
          <div className="mb-6">
            <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
              Book Service
            </h1>
            <p className="text-muted-foreground">{service.name}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" data-testid="booking-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Select value={selectedCity} onValueChange={setSelectedCity} required>
                  <SelectTrigger id="city" data-testid="city-select">
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city.id} value={city.id}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="area">Area *</Label>
                <Select value={selectedArea} onValueChange={setSelectedArea} required disabled={!selectedCity}>
                  <SelectTrigger id="area" data-testid="area-select">
                    <SelectValue placeholder="Select area" />
                  </SelectTrigger>
                  <SelectContent>
                    {areas.map((area) => (
                      <SelectItem key={area.id} value={area.id}>
                        {area.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Complete Address *</Label>
              <Textarea
                id="address"
                placeholder="Enter your complete address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                data-testid="address-input"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="date">Preferred Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  data-testid="date-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="time">Preferred Time *</Label>
                <Input
                  id="time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  data-testid="time-input"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any special instructions or requirements?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                data-testid="notes-input"
                rows={3}
              />
            </div>

            <div className="bg-muted p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Estimated Price</span>
                <span className="text-2xl font-bold text-foreground">₹{service.basePrice}</span>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-base"
              data-testid="submit-booking-button"
            >
              {loading ? 'Submitting...' : (
                <>
                  <Calendar className="w-4 h-4 mr-2" />
                  Request Booking
                </>
              )}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}