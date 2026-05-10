import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Users, X } from 'lucide-react';
import { formatDate, daysUntil } from '@/utils/dateUtils';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { cn } from '@/utils/cn';

interface Player { name: string; email?: string; }

interface Participant {
  id: string;
  teamName?: string;
  players?: Player[];
  user: { name: string };
}

interface EventCardProps {
  event: {
    id: string;
    title: string;
    venue: string;
    startDate: string;
    endDate: string;
    status: string;
    registrationDeadline?: string;
    maxParticipants?: number | null;
    sport: { name: string; slug: string };
    _count: { registrations: number };
  };
  showSignup: boolean;
  isRegistered?: boolean;
}

const statusColors: Record<string, string> = {
  UPCOMING: 'bg-blue-100 text-blue-700',
  ONGOING: 'bg-red-100 text-red-700',
  COMPLETED: 'bg-gray-100 text-gray-600',
  CANCELLED: 'bg-red-50 text-red-400',
};

export function EventCard({ event, showSignup, isRegistered = false }: EventCardProps) {
  const { user } = useAuth();
  const [showParticipants, setShowParticipants] = useState(false);
  const [participants, setParticipants] = useState<Participant[] | null>(null);
  const [loadingP, setLoadingP] = useState(false);
  const [participantsError, setParticipantsError] = useState(false);

  const isOngoing = event.status === 'ONGOING';
  const slotsLeft = !isOngoing && event.maxParticipants != null
    ? event.maxParticipants - event._count.registrations
    : null;
  const deadline = event.registrationDeadline ? daysUntil(event.registrationDeadline) : null;

  const openParticipants = async () => {
    setShowParticipants(true);
    if (participants !== null) return;
    setLoadingP(true);
    setParticipantsError(false);
    try {
      const r = await api.get(`/events/${event.id}/participants`);
      setParticipants(r.data);
    } catch {
      setParticipants([]);
      setParticipantsError(true);
    } finally {
      setLoadingP(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 text-base leading-tight">{event.title}</h3>
          <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium shrink-0', statusColors[event.status])}>
            {event.status}
          </span>
        </div>

        <div className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded w-fit">
          {event.sport.name}
        </div>

        <div className="space-y-1.5 text-sm text-gray-500">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 shrink-0" />
            {formatDate(event.startDate)} – {formatDate(event.endDate)}
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 shrink-0" />
            {event.venue}
          </div>
          {slotsLeft !== null && (
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 shrink-0" />
              {slotsLeft > 0 ? `${slotsLeft} slots remaining` : 'Event full (waitlist open)'}
            </div>
          )}
          {isOngoing && (
            <div className="flex items-center gap-1.5 text-red-600 font-medium">
              <Users className="w-4 h-4 shrink-0" />
              {event._count.registrations} participant{event._count.registrations !== 1 ? 's' : ''} competing
            </div>
          )}
        </div>

        {deadline !== null && deadline > 0 && event.status === 'UPCOMING' && (
          <p className="text-xs text-amber-600 font-medium">
            Registration closes in {deadline} day{deadline !== 1 ? 's' : ''}
          </p>
        )}

        <div className="flex gap-2 mt-auto pt-1 flex-wrap">
          <a
            href={`/rules#${event.sport.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs border border-green-600 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-50 transition-colors"
          >
            View Rules
          </a>

          {isOngoing && (
            <button
              onClick={openParticipants}
              className="text-xs border border-red-500 text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
            >
              Who's Playing
            </button>
          )}

          {showSignup && event.status === 'UPCOMING' && (
            isRegistered ? (
              <span className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-lg font-medium">
                ✓ Registered
              </span>
            ) : user?.role === 'STUDENT' ? (
              <Link
                to={`/events/${event.id}/signup`}
                className="text-xs bg-blue-700 text-white px-3 py-1.5 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Sign Up
              </Link>
            ) : !user ? (
              <Link
                to="/auth"
                className="text-xs border border-gray-300 text-gray-500 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Login to Register
              </Link>
            ) : null
          )}
        </div>
      </div>

      {/* Participants modal */}
      {showParticipants && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowParticipants(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h3 className="font-semibold text-gray-900">{event.title}</h3>
                <p className="text-xs text-gray-500 mt-0.5">Currently competing</p>
              </div>
              <button onClick={() => setShowParticipants(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-2">
              {loadingP && (
                <p className="text-sm text-gray-400 text-center py-4">Loading...</p>
              )}
              {!loadingP && participantsError && (
                <p className="text-sm text-red-400 text-center py-4">Could not load participants. Try restarting the server.</p>
              )}
              {!loadingP && !participantsError && participants?.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">No participants registered yet.</p>
              )}
              {!loadingP && participants && participants.map((p, i) => (
                <div key={p.id} className="flex items-start gap-3 bg-gray-50 rounded-xl px-4 py-3">
                  <div className="w-6 h-6 rounded-full bg-red-100 text-red-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-gray-900 text-sm">
                      {p.teamName ?? p.user.name}
                    </div>
                    {p.teamName && (
                      <div className="text-xs text-gray-500">Registered by: {p.user.name}</div>
                    )}
                    {p.players && p.players.length > 0 && (
                      <div className="text-xs text-gray-400 mt-0.5">
                        {p.players.map((pl: Player) => pl.name).join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-400">
                {participants?.length ?? 0} participant{(participants?.length ?? 0) !== 1 ? 's' : ''} in this event
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
