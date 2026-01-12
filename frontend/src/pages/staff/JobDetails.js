import React from 'react';
import { Card } from '../../components/ui/card';

export default function StaffJobDetails() {
  return (
    <div data-testid="staff-job-details-page">
      <h1 className="text-2xl font-heading font-bold mb-4">Job Details</h1>
      <Card className="p-6">
        <p className="text-muted-foreground">Job details will appear here</p>
      </Card>
    </div>
  );
}
