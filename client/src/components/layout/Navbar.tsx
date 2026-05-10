import { useState } from 'react';
import { Link, useNavigate, NavLink } from 'react-router-dom';
import { Menu, X, Trophy, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/utils/cn';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/events', label: 'Events' },
  { to: '/rules', label: 'Rules & Regulations' },
];

const dashboardPath: Record<string, string> = {
  ADMIN: '/dashboard/admin',
  MAINTAINER: '/dashboard/maintainer',
  STUDENT: '/dashboard/student',
};

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast('Logged out successfully', 'info');
    navigate('/');
    setOpen(false);
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="container-max section-padding">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-blue-700">
            <Trophy className="w-6 h-6" />
            SportsHub
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) => cn(
                  'text-sm font-medium transition-colors hover:text-blue-700',
                  isActive ? 'text-blue-700' : 'text-gray-600',
                )}
              >
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {dashboardPath[user.role] && (
                  <Link
                    to={dashboardPath[user.role]}
                    className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-700"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Link>
                )}
                <span className="text-sm text-gray-500">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/auth" className="text-sm font-medium text-gray-600 hover:text-blue-700">
                  Login
                </Link>
                <Link
                  to="/auth?tab=register"
                  className="bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-md text-gray-600"
            onClick={() => setOpen(o => !o)}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 flex flex-col gap-3">
          {navLinks.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) => cn(
                'text-sm font-medium py-1',
                isActive ? 'text-blue-700' : 'text-gray-600',
              )}
            >
              {l.label}
            </NavLink>
          ))}
          <div className="border-t border-gray-100 pt-3 flex flex-col gap-2">
            {user ? (
              <>
                <span className="text-sm text-gray-500 flex items-center gap-1"><User className="w-4 h-4" />{user.name}</span>
                {dashboardPath[user.role] && (
                  <Link to={dashboardPath[user.role]} onClick={() => setOpen(false)} className="text-sm text-blue-700">Dashboard</Link>
                )}
                <button onClick={handleLogout} className="text-sm text-red-600 text-left">Logout</button>
              </>
            ) : (
              <>
                <Link to="/auth" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-700">Login</Link>
                <Link to="/auth?tab=register" onClick={() => setOpen(false)} className="bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg text-center">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
