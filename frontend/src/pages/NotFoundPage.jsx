import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/StateViews';

const NotFoundPage = () => (
  <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}>
    <EmptyState
      icon={Compass}
      title="Page not found"
      description="The page you are looking for does not exist or has been moved."
      action={
        <Link to="/dashboard" className="btn btn-primary">
          Go to Dashboard
        </Link>
      }
    />
  </div>
);

export default NotFoundPage;
