import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { formatDate } from '@/utils/dateUtils';
import { cn } from '@/utils/cn';

interface Registration {
  id: string;
  status: string;
  teamName?: string;
  registeredAt: string;
  event: {
    id: string; title: string; startDate: string; endDate: string;
    venue: string; status: string;
    sport: { name: string; slug: string };
  };
}

const statusColors: Record<string, string> = {
  CONFIRMED: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  WAITLISTED: 'bg-orange-100 text-orange-700',
  CANCELLED: 'bg-gray-100 text-gray-500',
};

export function StudentDashboard() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    api.get('/registrations/my').then(r => setRegistrations(r.data)).catch(() => toast('Failed to load registrations', 'error'));
  }, []);

  const handleCancel = async (eventId: string) => {
    try {
      await api.delete(`/registrations/events/${eventId}`);
      setRegistrations(prev => prev.map(r => r.event.id === eventId ? { ...r, status: 'CANCELLED' } : r));
      toast('Registration cancelled', 'info');
    } catch (err: any) {
      toast(err.response?.data?.error || 'Failed to cancel', 'error');
    }
  };

  const active = registrations.filter(r => r.status !== 'CANCELLED');
  const cancelled = registrations.filter(r => r.status === 'CANCELLED');

  return (
    <div className="container-max section-padding py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">My Dashboard</h1>
      {user && <p className="text-gray-500 mb-8">Welcome, {user.name}.</p>}

      <h2 className="text-lg font-semibold text-gray-800 mb-4">My Registrations ({active.length})</h2>

      {active.length === 0 ? (
        <p className="text-gray-400 text-sm py-4">No active registrations. <Link to="/events" className="text-blue-600 hover:underline">Browse events →</Link></p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {active.map(r => (
            <div key={r.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{r.event.sport.name}</span>
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusColors[r.status])}>
                  {r.status}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{r.event.title}</h3>
              <div className="text-sm text-gray-500 space-y-1 mb-3">
                <p>{formatDate(r.event.startDate)} – {formatDate(r.event.endDate)}</p>
                <p>{r.event.venue}</p>
                {r.teamName && <p className="text-xs font-medium text-gray-600">Team: {r.teamName}</p>}
                <p className="text-xs text-gray-400">Registered {formatDate(r.registeredAt)}</p>
              </div>
              {r.event.status === 'UPCOMING' && r.status !== 'CANCELLED' && (
                <button
                  onClick={() => handleCancel(r.event.id)}
                  className="text-xs text-red-600 border border-red-200 px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Cancel Registration
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {cancelled.length > 0 && (
        <>
          <h2 className="text-base font-semibold text-gray-500 mb-3">Cancelled ({cancelled.length})</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 opacity-60">
            {cancelled.map(r => (
              <div key={r.id} className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                <p className="font-medium text-gray-700 text-sm">{r.event.title}</p>
                <p className="text-xs text-gray-400">{r.event.sport.name} · {formatDate(r.event.startDate)}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
