import React from 'react';
import { Card } from '../../components/ui/card';

export default function Pricing() {
  return (
    <div data-testid="pricing-page">
      <h1 className="text-3xl font-heading font-bold text-foreground mb-4">
        Pricing Management
      </h1>
      <Card className="p-8">
        <p className="text-muted-foreground">Pricing management UI - Configure city-wise pricing for services</p>
      </Card>
    </div>
  );
}
