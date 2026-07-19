import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 login-pattern">
      <div className="text-center max-w-md animate-fade-in">
        <p className="text-primary-600 text-sm uppercase tracking-[0.2em] mb-3">Oops</p>
        <div className="font-display text-8xl font-bold text-primary-600 mb-4">404</div>
        <h1 className="font-display text-3xl font-bold text-secondary-900 mb-2">
          Page Not Found
        </h1>
        <p className="text-secondary-500 mb-8">
          This page doesn&apos;t exist. Perhaps it was removed from the menu.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            icon={<ArrowLeft size={16} />}
            onClick={() => window.history.back()}
          >
            Go Back
          </Button>
          <Link to="/">
            <Button icon={<Home size={16} />}>
              Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
