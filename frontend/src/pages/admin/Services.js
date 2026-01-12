import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Switch } from '../../components/ui/switch';
import { db } from '../../config/firebase';
import { collection, addDoc, getDocs, updateDoc, doc, query, where } from 'firebase/firestore';
import { toast } from 'sonner';
import { Plus, Briefcase } from 'lucide-react';

export default function Services() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [duration, setDuration] = useState('');

  useEffect(() => {
    loadCategories();
    loadServices();
  }, []);

  const loadCategories = async () => {
    try {
      const q = query(collection(db, 'categories'), where('isActive', '==', true));
      const snapshot = await getDocs(q);
      const categoriesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadServices = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'services'));
      const servicesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setServices(servicesData);
    } catch (error) {
      console.error('Error loading services:', error);
      toast.error('Failed to load services');
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!name.trim() || !categoryId) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'services'), {
        name,
        description,
        categoryId,
        basePrice: parseInt(basePrice) || 0,
        duration: parseInt(duration) || 60,
        isActive: true,
        createdAt: new Date().toISOString()
      });
      toast.success('Service added successfully');
      setName('');
      setDescription('');
      setCategoryId('');
      setBasePrice('');
      setDuration('');
      setDialogOpen(false);
      loadServices();
    } catch (error) {
      console.error('Error adding service:', error);
      toast.error('Failed to add service');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (serviceId, currentStatus) => {
    try {
      await updateDoc(doc(db, 'services', serviceId), {
        isActive: !currentStatus
      });
      toast.success('Service status updated');
      loadServices();
    } catch (error) {
      toast.error('Failed to update service');
    }
  };

  return (
    <div data-testid="services-page">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
            Services Management
          </h1>
          <p className="text-muted-foreground">Manage all service offerings</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="add-service-button">
              <Plus className="w-4 h-4 mr-2" />
              Add Service
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Service</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddService} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Service Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Pipe Repair"
                  required
                  data-testid="service-name-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={categoryId} onValueChange={setCategoryId} required>
                  <SelectTrigger data-testid="category-select">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Service description"
                  data-testid="service-description-input"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="basePrice">Base Price (₹)</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="500"
                    data-testid="base-price-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (mins)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="60"
                    data-testid="duration-input"
                  />
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full" data-testid="submit-service-button">
                {loading ? 'Adding...' : 'Add Service'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="services-grid">
        {services.map((service) => (
          <Card key={service.id} className="p-6" data-testid={`service-card-${service.id}`}>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <Switch
                checked={service.isActive}
                onCheckedChange={() => toggleStatus(service.id, service.isActive)}
                data-testid={`service-toggle-${service.id}`}
              />
            </div>
            <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
              {service.name}
            </h3>
            {service.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {service.description}
              </p>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">₹{service.basePrice || 0}</span>
              <span className="text-muted-foreground">{service.duration || 60} mins</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
