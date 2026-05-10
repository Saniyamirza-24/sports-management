import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { formatDate } from '@/utils/dateUtils';
import { ArrowLeft, Users } from 'lucide-react';

interface Player { name: string; email?: string; }

interface Registration {
  id: string;
  status: 'PENDING' | 'CONFIRMED' | 'WAITLISTED' | 'CANCELLED';
  teamName?: string;
  collegeName?: string;
  contactPhone?: string;
  contactEmail?: string;
  players?: Player[];
  notes?: string;
  registeredAt: string;
  user: { id: string; name: string; email: string };
}

interface EventSummary {
  id: string; title: string; eventType: 'SOLO' | 'TEAM';
  sport: { name: string };
}

const statusBadge: Record<string, string> = {
  CONFIRMED: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  WAITLISTED: 'bg-amber-100 text-amber-700',
  CANCELLED: 'bg-red-100 text-red-600',
};

export function EventRegistrationsPage() {
  const { id } = useParams<{ id: string }>();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [event, setEvent] = useState<EventSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const backTo = user?.role === 'MAINTAINER' ? '/dashboard/maintainer' : '/dashboard/admin';

  useEffect(() => {
    Promise.all([
      api.get(`/events/${id}`),
      api.get(`/registrations/events/${id}`),
    ])
      .then(([ev, regs]) => {
        setEvent(ev.data);
        setRegistrations(regs.data);
      })
      .catch(() => toast('Failed to load registrations', 'error'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>;

  const confirmed = registrations.filter(r => r.status === 'CONFIRMED').length;
  const waitlisted = registrations.filter(r => r.status === 'WAITLISTED').length;

  return (
    <div className="container-max section-padding py-10">
      <Link to={backTo} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{event?.title}</h1>
        <p className="text-sm text-gray-500 mt-1">{event?.sport.name} · {event?.eventType === 'TEAM' ? 'Team Event' : 'Solo Event'}</p>
      </div>

      {/* Summary strip */}
      <div className="flex gap-4 mb-8">
        {[
          { label: 'Total', value: registrations.length, color: 'text-gray-700' },
          { label: 'Confirmed', value: confirmed, color: 'text-green-700' },
          { label: 'Waitlisted', value: waitlisted, color: 'text-amber-700' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center gap-3">
            <Users className={`w-5 h-5 ${color}`} />
            <div>
              <div className={`text-xl font-bold ${color}`}>{value}</div>
              <div className="text-xs text-gray-500">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {registrations.length === 0 ? (
        <p className="text-gray-400 text-sm">No registrations yet.</p>
      ) : (
        <div className="space-y-3">
          {registrations.map(reg => (
            <div key={reg.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              {/* Row header */}
              <button
                onClick={() => setExpanded(expanded === reg.id ? null : reg.id)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="flex items-center gap-4">
                  <div>
                    <div className="font-medium text-gray-900">{reg.user.name}</div>
                    <div className="text-xs text-gray-500">{reg.user.email}</div>
                  </div>
                  {reg.teamName && (
                    <div className="text-sm text-gray-600">
                      Team: <span className="font-medium">{reg.teamName}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge[reg.status]}`}>
                    {reg.status}
                  </span>
                  <span className="text-xs text-gray-400">{formatDate(reg.registeredAt)}</span>
                  <span className="text-gray-400 text-xs">{expanded === reg.id ? '▲' : '▼'}</span>
                </div>
              </button>

              {/* Expanded details */}
              {expanded === reg.id && (
                <div className="border-t border-gray-100 px-5 py-4 space-y-3 text-sm text-gray-700">
                  <div className="grid sm:grid-cols-2 gap-3">
                    {reg.collegeName && (
                      <div><span className="text-gray-500">College:</span> {reg.collegeName}</div>
                    )}
                    {reg.contactPhone && (
                      <div><span className="text-gray-500">Phone:</span> {reg.contactPhone}</div>
                    )}
                    {reg.contactEmail && (
                      <div><span className="text-gray-500">Contact Email:</span> {reg.contactEmail}</div>
                    )}
                  </div>

                  {reg.players && reg.players.length > 0 && (
                    <div>
                      <div className="text-gray-500 mb-1 font-medium">Players ({reg.players.length})</div>
                      <div className="space-y-1">
                        {reg.players.map((p, i) => (
                          <div key={i} className="flex gap-2 text-xs bg-gray-50 rounded px-3 py-1.5">
                            <span className="font-medium">{p.name}</span>
                            {p.email && <span className="text-gray-400">{p.email}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {reg.notes && (
                    <div>
                      <span className="text-gray-500">Notes:</span>
                      <p className="mt-0.5 text-gray-700">{reg.notes}</p>
                    </div>
                  )}

                  <div className="text-xs text-gray-400">Registration ID: {reg.id}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
