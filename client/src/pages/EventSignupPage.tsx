import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm, useFieldArray, FieldError } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/dateUtils';
import { MapPin, Calendar, ExternalLink, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface EventDetail {
  id: string; title: string; description: string; venue: string;
  startDate: string; endDate: string; registrationDeadline: string;
  eventType: 'SOLO' | 'TEAM'; maxParticipants?: number | null;
  minPlayersPerTeam?: number | null; maxPlayersPerTeam?: number | null;
  sport: { name: string; slug: string };
  _count: { registrations: number };
}

const playerSchema = z.object({
  name: z.string().min(1, 'Name required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
});

const makeSchema = (min?: number | null, max?: number | null) => z.object({
  teamName: z.string().min(2, 'Min 2 characters').optional().or(z.literal('')),
  collegeName: z.string().min(2, 'Min 2 characters').optional().or(z.literal('')),
  contactPhone: z.string().regex(/^[0-9+\-\s()]{7,15}$/, 'Invalid phone number').optional().or(z.literal('')),
  contactEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  players: z.array(playerSchema)
    .refine(
      players => !min || players.filter(p => p.name.trim()).length >= min,
      { message: `At least ${min} players required` }
    )
    .refine(
      players => !max || players.filter(p => p.name.trim()).length <= max,
      { message: `Maximum ${max} players allowed` }
    )
    .optional(),
  notes: z.string().max(500).optional(),
});

const schema = makeSchema();

type FormValues = z.infer<typeof schema>;

function Field({ label, error, required, children }: { label: string; error?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

const inputCls = (err?: string) => cn(
  'w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500',
  err ? 'border-red-400' : 'border-gray-300',
);

export function EventSignupPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { players: [{ name: '', email: '' }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'players' });

  useEffect(() => {
    api.get(`/events/${id}`)
      .then(r => {
        setEvent(r.data);
        // Pre-fill min required player slots
        const min = r.data.minPlayersPerTeam;
        if (min && min > 1) {
          const extra = min - 1;
          for (let i = 0; i < extra; i++) append({ name: '', email: '' });
        }
      })
      .catch(() => navigate('/events'))
      .finally(() => setLoading(false));
  }, [id]);

  const onSubmit = handleSubmit(async data => {
    if (!event) return;
    if (event.eventType === 'TEAM' && !data.teamName) {
      toast('Team name is required for this event', 'error');
      return;
    }
    try {
      const payload = {
        ...data,
        players: data.players?.filter(p => p.name.trim()),
      };
      const res = await api.post(`/registrations/events/${event.id}`, payload);
      const status = res.data.registration.status;
      toast(
        status === 'WAITLISTED'
          ? 'Event full — added to waitlist. Confirmation email sent.'
          : 'Registered! Confirmation email sent.',
        status === 'WAITLISTED' ? 'info' : 'success',
      );
      navigate('/dashboard/student');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } } };
      toast(e.response?.data?.error || 'Registration failed', 'error');
    }
  });

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>;
  if (!event) return null;

  const slotsLeft = event.maxParticipants != null ? event.maxParticipants - event._count.registrations : null;
  const isTeam = event.eventType === 'TEAM';

  return (
    <div className="container-max section-padding py-12 max-w-2xl mx-auto">
      <Link to="/events" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Events
      </Link>

      {/* Event summary */}
      <div className="bg-blue-50 rounded-xl p-6 mb-8 border border-blue-100">
        <div className="text-xs font-medium text-blue-700 bg-blue-100 px-2 py-0.5 rounded w-fit mb-2">
          {event.sport.name}
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{event.title}</h1>
        <div className="space-y-2 text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-2"><Calendar className="w-4 h-4 shrink-0" />{formatDate(event.startDate)} – {formatDate(event.endDate)}</div>
          <div className="flex items-center gap-2"><MapPin className="w-4 h-4 shrink-0" />{event.venue}</div>
          <div className="text-xs font-medium text-gray-500">Type: {isTeam ? 'Team Event' : 'Solo Event'}</div>
          {slotsLeft !== null && (
            <div className={cn('font-medium text-sm', slotsLeft > 0 ? 'text-green-700' : 'text-amber-600')}>
              {slotsLeft > 0 ? `${slotsLeft} slots remaining` : 'Event full — you will be added to the waitlist'}
            </div>
          )}
        </div>
        <a
          href={`/rules#${event.sport.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-green-700 border border-green-600 px-4 py-2 rounded-lg hover:bg-green-50 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          View {event.sport.name} Rules (opens in new tab)
        </a>
      </div>

      {/* Registration form */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Registration Details</h2>

        <form onSubmit={onSubmit} className="space-y-5">

          {/* Team / individual info */}
          {isTeam && (
            <Field label="Team Name" required error={em(errors.teamName)}>
              <input {...register('teamName')} placeholder="e.g. CSE Thunderbolts" className={inputCls(em(errors.teamName))} />
            </Field>
          )}

          <Field label="College / Institution Name" error={em(errors.collegeName)}>
            <input {...register('collegeName')} placeholder="e.g. ABC Engineering College" className={inputCls(em(errors.collegeName))} />
          </Field>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Contact Phone" error={em(errors.contactPhone)}>
              <input {...register('contactPhone')} type="tel" placeholder="+91 98765 43210" className={inputCls(em(errors.contactPhone))} />
            </Field>
            <Field label="Confirmation Email" error={em(errors.contactEmail)}>
              <input {...register('contactEmail')} type="email" placeholder="you@email.com" className={inputCls(em(errors.contactEmail))} />
            </Field>
          </div>

          {/* Players */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-700">
                {isTeam ? 'Team Players' : 'Participants'}
                {event?.minPlayersPerTeam && (
                  <span className="ml-2 text-xs font-normal text-red-500">
                    * min {event.minPlayersPerTeam}{event.maxPlayersPerTeam ? `, max ${event.maxPlayersPerTeam}` : ''}
                  </span>
                )}
              </label>
              <button
                type="button"
                onClick={() => append({ name: '', email: '' })}
                className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800"
              >
                <Plus className="w-3.5 h-3.5" /> Add Player
              </button>
            </div>
            {(errors.players as { message?: string } | undefined)?.message && (
              <p className="text-red-500 text-xs mb-2">{(errors.players as { message?: string }).message}</p>
            )}

            <div className="space-y-3">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-start">
                  <div className="flex-1 grid sm:grid-cols-2 gap-2">
                    <div>
                      <input
                        {...register(`players.${index}.name`)}
                        placeholder={`Player ${index + 1} name`}
                        className={inputCls((errors.players?.[index]?.name as FieldError | undefined)?.message)}
                      />
                      {(errors.players?.[index]?.name as FieldError | undefined)?.message && (
                        <p className="text-red-500 text-xs mt-0.5">{(errors.players?.[index]?.name as FieldError).message}</p>
                      )}
                    </div>
                    <div>
                      <input
                        {...register(`players.${index}.email`)}
                        type="email"
                        placeholder="Player email (optional)"
                        className={inputCls((errors.players?.[index]?.email as FieldError | undefined)?.message)}
                      />
                      {(errors.players?.[index]?.email as FieldError | undefined)?.message && (
                        <p className="text-red-500 text-xs mt-0.5">{(errors.players?.[index]?.email as FieldError).message}</p>
                      )}
                    </div>
                  </div>
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(index)} className="mt-1.5 text-red-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Field label="Additional Notes" error={em(errors.notes)}>
            <textarea
              {...register('notes')}
              rows={3}
              placeholder="Any special notes or message to the organizer..."
              className={cn(inputCls(em(errors.notes)), 'resize-none')}
            />
          </Field>

          <p className="text-xs text-gray-400">
            A confirmation email will be sent to your registered address and the contact email provided.
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-700 text-white py-3 rounded-lg font-semibold hover:bg-blue-800 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Registering...' : 'Confirm Registration'}
          </button>
        </form>
      </div>
    </div>
  );
}

function em(e: FieldError | { message?: string } | undefined): string | undefined {
  return e?.message as string | undefined;
}
