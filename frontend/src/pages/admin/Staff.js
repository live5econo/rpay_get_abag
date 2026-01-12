import React from 'react';
import { Card } from '../../components/ui/card';

export default function StaffManagement() {
  return (
    <div data-testid="staff-page">
      <h1 className="text-3xl font-heading font-bold text-foreground mb-4">
        Staff Management
      </h1>
      <Card className="p-8">
        <p className="text-muted-foreground">Staff management UI - Add and manage service staff</p>
      </Card>
    </div>
  );
}
