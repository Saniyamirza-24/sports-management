import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { EventCard } from '@/components/events/EventCard';
import { Trophy, Users, Calendar, Flame } from 'lucide-react';

interface Sport { id: string; name: string; slug: string; description: string; imageUrl: string; }
interface Event { id: string; title: string; description: string; venue: string; startDate: string; endDate: string; status: string; sport: { name: string; slug: string }; _count: { registrations: number }; }
interface Stats { sports: number; eventsHeld: number; participants: number; }

const sportGradients: Record<string, string> = {
  cricket: 'from-green-800 to-green-600',
  'kho-kho': 'from-orange-700 to-yellow-500',
  kabaddi: 'from-blue-800 to-indigo-600',
};

export function HomePage() {
  const [sports, setSports] = useState<Sport[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [registeredEventIds, setRegisteredEventIds] = useState<Set<string>>(new Set());
  const { user } = useAuth();
  const canSeeParticipants = user?.role === 'ADMIN' || user?.role === 'MAINTAINER';

  useEffect(() => {
    Promise.all([
      api.get('/sports'),
      api.get('/events'),
      api.get('/events/stats'),
    ]).then(([s, e, st]) => {
      setSports(s.data);
      setEvents(e.data);
      setStats(st.data);
    }).catch(console.error);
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

  const ongoing = events.filter(e => e.status === 'ONGOING');
  const upcoming = events.filter(e => e.status === 'UPCOMING');

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-800 to-indigo-900 text-white py-20">
        <div className="container-max section-padding text-center">
          <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-400" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Where Champions Are Made</h1>
          <p className="text-xl text-blue-200 max-w-2xl mx-auto mb-8">
            Discover sports events, compete with peers, and forge memories that last a lifetime.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/events" className="bg-yellow-400 text-blue-900 font-bold px-6 py-3 rounded-lg hover:bg-yellow-300 transition-colors">
              View Events
            </Link>
            <Link to="/auth?tab=register" className="border-2 border-white text-white font-bold px-6 py-3 rounded-lg hover:bg-white hover:text-blue-900 transition-colors">
              Join Now
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      {stats && (
        <section className="bg-blue-700 text-white py-8">
          <div className="container-max section-padding">
            <div className={`grid divide-x divide-blue-500 ${canSeeParticipants ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {[
                { icon: Trophy, label: 'Sports', value: stats.sports },
                { icon: Calendar, label: 'Events Held', value: stats.eventsHeld },
                ...(canSeeParticipants ? [{ icon: Users, label: 'Participants', value: stats.participants }] : []),
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="text-center py-2">
                  <Icon className="w-6 h-6 mx-auto mb-1 text-blue-200" />
                  <div className="text-2xl font-bold">{value}</div>
                  <div className="text-blue-200 text-sm">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sports Carousel */}
      <section className="py-16 bg-gray-50">
        <div className="container-max section-padding">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Our Sports</h2>
          <p className="text-gray-500 mb-8">Explore the sports we celebrate and compete in.</p>
          {sports.length > 0 && (
            <Swiper
              modules={[Autoplay, Pagination]}
              spaceBetween={24}
              slidesPerView={1}
              breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
              autoplay={{ delay: 3500, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              className="pb-10"
            >
              {sports.map(sport => (
                <SwiperSlide key={sport.id}>
                  <div className={`bg-gradient-to-br ${sportGradients[sport.slug] || 'from-gray-700 to-gray-500'} rounded-2xl p-8 text-white h-52 flex flex-col justify-between`}>
                    <div>
                      <h3 className="text-2xl font-bold">{sport.name}</h3>
                      <p className="text-white/75 text-sm mt-1 line-clamp-2">{sport.description}</p>
                    </div>
                    <Link
                      to={`/rules#${sport.slug}`}
                      className="self-start text-sm font-semibold bg-white/20 hover:bg-white/30 px-4 py-1.5 rounded-full transition-colors"
                    >
                      View Rules →
                    </Link>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </div>
      </section>

      {/* Ongoing Events */}
      {ongoing.length > 0 && (
        <section className="py-12 bg-red-50">
          <div className="container-max section-padding">
            <div className="flex items-center gap-2 mb-6">
              <Flame className="w-6 h-6 text-red-600" />
              <h2 className="text-2xl font-bold text-gray-900">Ongoing Events</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {ongoing.map(e => <EventCard key={e.id} event={e} showSignup={false} isRegistered={registeredEventIds.has(e.id)} />)}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section className="py-12">
        <div className="container-max section-padding">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Upcoming Events</h2>
          {upcoming.length === 0 ? (
            <p className="text-gray-400 py-8 text-center">No upcoming events — check back soon.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcoming.map(e => <EventCard key={e.id} event={e} showSignup isRegistered={registeredEventIds.has(e.id)} />)}
            </div>
          )}
        </div>
      </section>

      {/* Motivation */}
      <section className="py-16 bg-gradient-to-br from-indigo-900 to-blue-800 text-white">
        <div className="container-max section-padding text-center max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">More Than a Game</h2>
          <p className="text-blue-200 text-lg leading-relaxed">
            Sports teach us discipline, teamwork, and resilience — skills that transcend the field.
            Whether you're a seasoned athlete or playing for the first time, SportsHub is your arena.
            Sign up for an event, compete with spirit, and grow beyond limits.
          </p>
          <Link to="/events" className="inline-block mt-8 bg-yellow-400 text-blue-900 font-bold px-8 py-3 rounded-lg hover:bg-yellow-300 transition-colors">
            Find Your Event
          </Link>
        </div>
      </section>
    </div>
  );
}
