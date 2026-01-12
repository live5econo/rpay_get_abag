import React from 'react';
import { Card } from '../../components/ui/card';

export default function StaffBookings() {
  return (
    <div data-testid="staff-bookings-page">
      <h1 className="text-2xl font-heading font-bold mb-4">My Jobs</h1>
      <Card className="p-6">
        <p className="text-muted-foreground text-center">No jobs assigned yet</p>
      </Card>
    </div>
  );
}
