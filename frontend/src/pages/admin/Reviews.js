import React from 'react';
import { Card } from '../../components/ui/card';

export default function Reviews() {
  return (
    <div data-testid="reviews-page">
      <h1 className="text-3xl font-heading font-bold text-foreground mb-4">
        Reviews Management
      </h1>
      <Card className="p-8">
        <p className="text-muted-foreground">Reviews management UI - View and moderate customer reviews</p>
      </Card>
    </div>
  );
}
