import { useEffect, useState } from 'react';
import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { EventCard } from '@/components/events/EventCard';
import { formatDate } from '@/utils/dateUtils';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface Event {
  id: string; title: string; description: string; venue: string;
  startDate: string; endDate: string; status: string;
  registrationDeadline: string; maxParticipants?: number | null;
  resultsNotes?: string; resultImageUrl?: string;
  sport: { name: string; slug: string };
  _count: { registrations: number };
}
interface Sport { id: string; name: string; slug: string; }

export function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [filterSport, setFilterSport] = useState('');
  const [showPast, setShowPast] = useState(false);
  const [registeredEventIds, setRegisteredEventIds] = useState<Set<string>>(new Set());
  const { user } = useAuth();

  useEffect(() => {
    Promise.all([api.get('/events'), api.get('/sports')])
      .then(([e, s]) => { setEvents(e.data); setSports(s.data); })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!user || user.role === 'GUEST') return;
    api.get('/registrations/my')
      .then(r => {
        const ids = new Set<string>(
          r.data
            .filter((reg: { status: string }) => reg.status !== 'CANCELLED')
            .map((reg: { event: { id: string } }) => reg.event.id)
        );
        setRegisteredEventIds(ids);
      })
      .catch(() => {});
  }, [user]);

  const filtered = filterSport ? events.filter(e => e.sport.slug === filterSport) : events;
  const ongoing = filtered.filter(e => e.status === 'ONGOING');
  const upcoming = filtered.filter(e => e.status === 'UPCOMING');
  const past = filtered.filter(e => e.status === 'COMPLETED' || e.status === 'CANCELLED');

  return (
    <div className="container-max section-padding py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Events</h1>
          <p className="text-gray-500 mt-1">Browse all sports events. Sign up for upcoming ones.</p>
        </div>
        <select
          value={filterSport}
          onChange={e => setFilterSport(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Sports</option>
          {sports.map(s => <option key={s.id} value={s.slug}>{s.name}</option>)}
        </select>
      </div>

      {/* Ongoing */}
      {ongoing.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-semibold text-red-700 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
            Ongoing Events
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ongoing.map(e => (
              <EventCard key={e.id} event={e} showSignup={false} isRegistered={registeredEventIds.has(e.id)} />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming */}
      <section className="mb-10">
        <h2 className="text-xl font-semibold text-blue-800 mb-4">Upcoming Events</h2>
        {upcoming.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No upcoming events. Check back soon.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcoming.map(e => (
              <EventCard key={e.id} event={e} showSignup isRegistered={registeredEventIds.has(e.id)} />
            ))}
          </div>
        )}
      </section>

      {/* Past Results */}
      {past.length > 0 && (
        <section>
          <button
            onClick={() => setShowPast(o => !o)}
            className="flex items-center gap-2 text-xl font-semibold text-gray-700 mb-4"
          >
            {showPast ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            Past Events & Results ({past.length})
          </button>
          {showPast && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {past.map(e => (
                <div key={e.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{e.sport.name}</span>
                    <span className="text-xs text-gray-400">{formatDate(e.endDate)}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{e.title}</h3>
                  <p className="text-sm text-gray-500 mb-2">{e.venue}</p>
                  {e.resultsNotes && (
                    <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700">
                      <p className="font-medium text-gray-900 mb-1">Results</p>
                      <p>{e.resultsNotes}</p>
                    </div>
                  )}
                  {e.resultImageUrl && (
                    <img src={e.resultImageUrl} alt="Results" className="mt-2 rounded-lg w-full object-cover max-h-40" />
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
