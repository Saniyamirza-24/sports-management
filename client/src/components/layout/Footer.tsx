import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-10 mt-16">
      <div className="container-max section-padding">
        <div className="flex flex-col md:flex-row justify-between gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 font-bold text-lg text-white">
              <Trophy className="w-5 h-5 text-blue-400" />
              SportsHub
            </Link>
            <p className="text-sm mt-2 max-w-xs">
              Empowering athletes and students through organized sports and events.
            </p>
          </div>
          <div className="flex gap-12">
            <div>
              <h4 className="text-white font-semibold text-sm mb-3">Navigation</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/events" className="hover:text-white transition-colors">Events</Link></li>
                <li><Link to="/rules" className="hover:text-white transition-colors">Rules</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-3">Account</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/auth" className="hover:text-white transition-colors">Login</Link></li>
                <li><Link to="/auth?tab=register" className="hover:text-white transition-colors">Register</Link></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6 text-sm text-center">
          © {new Date().getFullYear()} SportsHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
