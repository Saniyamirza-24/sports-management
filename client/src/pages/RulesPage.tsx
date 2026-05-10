import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '@/services/api';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/utils/cn';

interface RuleSection { title: string; content: string; }
interface Sport { id: string; name: string; slug: string; description: string; imageUrl: string; rules: { sections: RuleSection[] }; }

function RulesAccordion({ sections }: { sections: RuleSection[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
      {sections.map((s, i) => (
        <div key={i}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
          >
            <span className="font-medium text-gray-900">{s.title}</span>
            {open === i ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />}
          </button>
          {open === i && (
            <div className="px-5 pb-5 text-sm text-gray-600 leading-relaxed">
              {s.content}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function RulesPage() {
  const [sports, setSports] = useState<Sport[]>([]);
  const [activeSport, setActiveSport] = useState<string>('');
  const location = useLocation();
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    api.get('/sports').then(r => {
      const data: Sport[] = r.data;
      // Fetch full sport data with rules
      Promise.all(data.map(s => api.get(`/sports/${s.slug}`))).then(results => {
        setSports(results.map(r => r.data));
        if (results.length > 0) setActiveSport(results[0].data.slug);
      });
    }).catch(console.error);
  }, []);

  useEffect(() => {
    const hash = location.hash.slice(1);
    if (hash && sectionRefs.current[hash]) {
      setTimeout(() => sectionRefs.current[hash]?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
      setActiveSport(hash);
    }
  }, [location.hash, sports]);

  return (
    <div className="container-max section-padding py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Rules & Regulations</h1>
        <p className="text-gray-500 mt-2">Official rules for each sport. Review before signing up for an event.</p>
      </div>

      {/* Sport tab nav */}
      <div className="flex flex-wrap gap-2 mb-10 sticky top-16 bg-white py-2 z-10">
        {sports.map(s => (
          <a
            key={s.slug}
            href={`#${s.slug}`}
            onClick={() => setActiveSport(s.slug)}
            className={cn(
              'px-4 py-1.5 rounded-full text-sm font-medium transition-colors border',
              activeSport === s.slug
                ? 'bg-blue-700 text-white border-blue-700'
                : 'border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-700',
            )}
          >
            {s.name}
          </a>
        ))}
      </div>

      <div className="space-y-16">
        {sports.map(sport => (
          <section
            key={sport.slug}
            id={sport.slug}
            ref={el => { sectionRefs.current[sport.slug] = el; }}
            className="scroll-mt-32"
          >
            <div className="flex flex-col sm:flex-row gap-6 mb-6">
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">{sport.name}</h2>
                <p className="text-gray-500 text-sm">{sport.description}</p>
              </div>
            </div>
            <RulesAccordion sections={sport.rules.sections} />
          </section>
        ))}
      </div>
    </div>
  );
}
