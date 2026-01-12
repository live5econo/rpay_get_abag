import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/card';
import { db } from '../../config/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Users, Briefcase, Calendar, MapPin, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCities: 0,
    totalServices: 0,
    totalBookings: 0,
    totalStaff: 0,
    pendingBookings: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [citiesSnap, servicesSnap, bookingsSnap, staffSnap] = await Promise.all([
        getDocs(collection(db, 'cities')),
        getDocs(collection(db, 'services')),
        getDocs(collection(db, 'bookings')),
        getDocs(collection(db, 'staff'))
      ]);

      const bookings = bookingsSnap.docs.map(doc => doc.data());
      const pendingCount = bookings.filter(b => b.status === 'REQUESTED').length;

      setStats({
        totalCities: citiesSnap.size,
        totalServices: servicesSnap.size,
        totalBookings: bookingsSnap.size,
        totalStaff: staffSnap.size,
        pendingBookings: pendingCount
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Cities',
      value: stats.totalCities,
      icon: MapPin,
      color: 'text-primary',
      bg: 'bg-primary/10'
    },
    {
      title: 'Active Services',
      value: stats.totalServices,
      icon: Briefcase,
      color: 'text-info',
      bg: 'bg-info/10'
    },
    {
      title: 'Total Bookings',
      value: stats.totalBookings,
      icon: Calendar,
      color: 'text-success',
      bg: 'bg-success/10'
    },
    {
      title: 'Staff Members',
      value: stats.totalStaff,
      icon: Users,
      color: 'text-accent',
      bg: 'bg-accent/10'
    },
    {
      title: 'Pending Requests',
      value: stats.pendingBookings,
      icon: TrendingUp,
      color: 'text-warning',
      bg: 'bg-warning/10'
    }
  ];

  return (
    <div data-testid="admin-dashboard">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
          Dashboard Overview
        </h1>
        <p className="text-muted-foreground">
          Welcome back! Here's what's happening today.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading stats...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Card className="p-6" data-testid={`stat-card-${stat.title.toLowerCase().replace(/ /g, '-')}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-lg ${stat.bg} flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                    <p className="text-3xl font-heading font-bold text-foreground">{stat.value}</p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-2xl font-heading font-bold text-foreground mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="font-semibold mb-2">Add New Service</h3>
            <p className="text-sm text-muted-foreground">Create a new service offering</p>
          </Card>
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="font-semibold mb-2">Manage Bookings</h3>
            <p className="text-sm text-muted-foreground">View and process bookings</p>
          </Card>
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="font-semibold mb-2">Add Staff Member</h3>
            <p className="text-sm text-muted-foreground">Onboard new service staff</p>
          </Card>
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="font-semibold mb-2">View Reports</h3>
            <p className="text-sm text-muted-foreground">Check analytics and insights</p>
          </Card>
        </div>
      </div>
    </div>
  );
}