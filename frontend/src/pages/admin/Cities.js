import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Switch } from '../../components/ui/switch';
import { db } from '../../config/firebase';
import { collection, addDoc, getDocs, updateDoc, doc } from 'firebase/firestore';
import { toast } from 'sonner';
import { Plus, Edit, MapPin } from 'lucide-react';

export default function Cities() {
  const [cities, setCities] = useState([]);
  const [areas, setAreas] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [areaDialogOpen, setAreaDialogOpen] = useState(false);
  const [cityName, setCityName] = useState('');
  const [areaName, setAreaName] = useState('');
  const [pincode, setPincode] = useState('');

  useEffect(() => {
    loadCities();
  }, []);

  useEffect(() => {
    if (selectedCity) {
      loadAreas(selectedCity);
    }
  }, [selectedCity]);

  const loadCities = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'cities'));
      const citiesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCities(citiesData);
    } catch (error) {
      console.error('Error loading cities:', error);
      toast.error('Failed to load cities');
    }
  };

  const loadAreas = async (cityId) => {
    try {
      const snapshot = await getDocs(collection(db, 'areas'));
      const areasData = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(area => area.cityId === cityId);
      setAreas(areasData);
    } catch (error) {
      console.error('Error loading areas:', error);
    }
  };

  const handleAddCity = async (e) => {
    e.preventDefault();
    if (!cityName.trim()) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'cities'), {
        name: cityName,
        isActive: true,
        createdAt: new Date().toISOString()
      });
      toast.success('City added successfully');
      setCityName('');
      setDialogOpen(false);
      loadCities();
    } catch (error) {
      console.error('Error adding city:', error);
      toast.error('Failed to add city');
    } finally {
      setLoading(false);
    }
  };

  const handleAddArea = async (e) => {
    e.preventDefault();
    if (!areaName.trim() || !selectedCity) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'areas'), {
        name: areaName,
        cityId: selectedCity,
        pincode: pincode || '',
        isActive: true,
        createdAt: new Date().toISOString()
      });
      toast.success('Area added successfully');
      setAreaName('');
      setPincode('');
      setAreaDialogOpen(false);
      loadAreas(selectedCity);
    } catch (error) {
      console.error('Error adding area:', error);
      toast.error('Failed to add area');
    } finally {
      setLoading(false);
    }
  };

  const toggleCityStatus = async (cityId, currentStatus) => {
    try {
      await updateDoc(doc(db, 'cities', cityId), {
        isActive: !currentStatus
      });
      toast.success('City status updated');
      loadCities();
    } catch (error) {
      toast.error('Failed to update city');
    }
  };

  return (
    <div data-testid="cities-page">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
            Cities & Areas Management
          </h1>
          <p className="text-muted-foreground">Manage serviceable cities and areas</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="add-city-button">
              <Plus className="w-4 h-4 mr-2" />
              Add City
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New City</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddCity} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cityName">City Name</Label>
                <Input
                  id="cityName"
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  placeholder="Enter city name"
                  required
                  data-testid="city-name-input"
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full" data-testid="submit-city-button">
                {loading ? 'Adding...' : 'Add City'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Cities List */}
        <Card className="p-6">
          <h2 className="text-xl font-heading font-semibold mb-4">Cities</h2>
          <div className="space-y-3" data-testid="cities-list">
            {cities.map((city) => (
              <div
                key={city.id}
                className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${
                  selectedCity === city.id ? 'bg-primary/5 border-primary' : 'hover:bg-muted'
                }`}
                onClick={() => setSelectedCity(city.id)}
                data-testid={`city-item-${city.id}`}
              >
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 mr-3 text-primary" />
                  <span className="font-medium">{city.name}</span>
                </div>
                <Switch
                  checked={city.isActive}
                  onCheckedChange={() => toggleCityStatus(city.id, city.isActive)}
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`city-toggle-${city.id}`}
                />
              </div>
            ))}
          </div>
        </Card>

        {/* Areas List */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-heading font-semibold">Areas</h2>
            {selectedCity && (
              <Dialog open={areaDialogOpen} onOpenChange={setAreaDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" data-testid="add-area-button">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Area
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Area</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddArea} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="areaName">Area Name</Label>
                      <Input
                        id="areaName"
                        value={areaName}
                        onChange={(e) => setAreaName(e.target.value)}
                        placeholder="Enter area name"
                        required
                        data-testid="area-name-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pincode">Pincode (Optional)</Label>
                      <Input
                        id="pincode"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="Enter pincode"
                        data-testid="pincode-input"
                      />
                    </div>
                    <Button type="submit" disabled={loading} className="w-full" data-testid="submit-area-button">
                      {loading ? 'Adding...' : 'Add Area'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
          {!selectedCity ? (
            <p className="text-center text-muted-foreground py-8">Select a city to view areas</p>
          ) : areas.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No areas added yet</p>
          ) : (
            <div className="space-y-2" data-testid="areas-list">
              {areas.map((area) => (
                <div
                  key={area.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                  data-testid={`area-item-${area.id}`}
                >
                  <div>
                    <span className="font-medium">{area.name}</span>
                    {area.pincode && (
                      <span className="text-sm text-muted-foreground ml-2">({area.pincode})</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}