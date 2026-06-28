import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Share2, History, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MSCCodeBadge from '../components/MSCCodeBadge';
import PhenotypeCard from '../components/PhenotypeCard';
import { supabase } from '../lib/supabase';
import { PHENOTYPE_LABELS, DEGREE_LABELS, PHENOTYPE_DESCRIPTIONS } from '../lib/mscMatrix';
import type { Phenotype, Degree } from '../types';
import type { Recommendation } from '../types/database';

interface Analysis {
  id: string;
  share_token: string;
  created_at: string;
  patient_name: string | null;
  patient_age: number | null;
  msc_primary_phenotype: string;
  msc_primary_degree: string;
  msc_secondary_phenotype: string | null;
  msc_secondary_degree: string | null;
  msc_code: string;
  phenotype_scores: Record<string, number>;
  recommendations: Recommendation[];
  notes: string | null;
}

const PRIORITY_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  high: { bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-400' },
  medium: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400' },
  low: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-400' },
};

const PRIORITY_LABELS: Record<string, string> = {
  high: 'Priorytet wysoki',
  medium: 'Priorytet średni',
  low: 'Priorytet niski',
};

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('analyses')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (err || !data) {
          setError('Nie znaleziono wyników analizy.');
        } else {
          setAnalysis(data as Analysis);
        }
        setLoading(false);
      });
  }, [id]);

  const handleShare = () => {
    if (!analysis) return;
    const url = `${window.location.origin}/historia/${analysis.share_token}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-skin-50">
        <Header />
        <main className="flex-1 flex items-center justify-center pt-16">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full border-2 border-skin-200 border-t-gold-500 animate-spin mx-auto mb-4" />
            <p className="text-navy-400 font-sans text-sm">Wczytywanie wyników…</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen flex flex-col bg-skin-50">
        <Header />
        <main className="flex-1 flex items-center justify-center pt-16 px-6">
          <div className="text-center max-w-sm">
            <AlertCircle size={40} className="text-rose-400 mx-auto mb-4" />
            <h2 className="font-serif text-xl text-navy-900 mb-2">Nie znaleziono wyników</h2>
            <p className="text-navy-500 font-sans text-sm mb-6">{error || 'Ten link jest nieprawidłowy lub analiza została usunięta.'}</p>
            <Link to="/analiza" className="btn-primary inline-flex items-center gap-2">
              <RefreshCw size={14} />
              Nowa analiza
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const primaryPhenotype = analysis.msc_primary_phenotype as Phenotype;
  const primaryDegree = analysis.msc_primary_degree as Degree;
  const secondaryPhenotype = analysis.msc_secondary_phenotype as Phenotype | undefined;
  const secondaryDegree = analysis.msc_secondary_degree as Degree | undefined;

  const scores = analysis.phenotype_scores;
  const maxScore = Math.max(...Object.values(scores));
  const sortedPhenotypes = (Object.entries(scores) as [Phenotype, number][])
    .sort((a, b) => b[1] - a[1])
    .filter(([, score]) => score > 0);

  const date = new Date(analysis.created_at).toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen flex flex-col bg-skin-50">
      <Header />

      <main className="flex-1 pt-16">
        <div className="max-w-3xl mx-auto px-6 py-12">

          {/* Back + date */}
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="flex items-center gap-1.5 text-navy-400 hover:text-navy-700 text-sm font-sans transition-colors">
              <ArrowLeft size={14} />
              Strona główna
            </Link>
            <span className="text-xs text-navy-400 font-sans">{date}</span>
          </div>

          {/* Patient greeting */}
          {analysis.patient_name && (
            <p className="text-sm text-navy-400 font-sans mb-2">
              Wyniki dla: <span className="text-navy-700 font-medium">{analysis.patient_name}</span>
              {analysis.patient_age && <span className="text-navy-500">, {analysis.patient_age} lat</span>}
            </p>
          )}

          <h1 className="font-serif text-3xl md:text-4xl text-navy-900 font-light mb-8 leading-tight">
            Twoje wyniki analizy skóry
          </h1>

          {/* MSC Code badge */}
          <div className="mb-8">
            <MSCCodeBadge
              code={analysis.msc_code}
              primaryPhenotype={primaryPhenotype}
              primaryDegree={primaryDegree}
              secondaryPhenotype={secondaryPhenotype}
              secondaryDegree={secondaryDegree}
              size="lg"
            />
          </div>

          {/* Primary phenotype description */}
          <div className="card mb-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-navy-400 font-sans uppercase tracking-wider mb-1">Główna klasa skóry</p>
                <h2 className="font-serif text-2xl text-navy-900">
                  Skóra {PHENOTYPE_LABELS[primaryPhenotype].toLowerCase()}
                </h2>
                <p className="text-sm text-gold-600 font-sans mt-0.5">
                  Stopień: {DEGREE_LABELS[primaryDegree]} ({primaryDegree})
                </p>
              </div>
              <div className="bg-navy-100 rounded-xl px-3 py-1.5 text-center flex-shrink-0">
                <div className="font-serif text-lg text-navy-800">{analysis.msc_primary_phenotype}</div>
                <div className="text-xs text-navy-500 font-sans">{analysis.msc_primary_degree}</div>
              </div>
            </div>
            <p className="text-sm text-navy-600 font-sans leading-relaxed">
              {PHENOTYPE_DESCRIPTIONS[primaryPhenotype]}
            </p>

            {secondaryPhenotype && (
              <div className="mt-4 pt-4 border-t border-skin-100">
                <p className="text-xs text-navy-400 font-sans uppercase tracking-wider mb-2">Komponent drugorzędny</p>
                <p className="text-sm text-navy-600 font-sans">
                  <strong className="text-navy-800">{PHENOTYPE_LABELS[secondaryPhenotype]}</strong> ({secondaryPhenotype}-{secondaryDegree}) —{' '}
                  {PHENOTYPE_DESCRIPTIONS[secondaryPhenotype].split('.')[0]}.
                </p>
              </div>
            )}
          </div>

          {/* Phenotype scores */}
          <div className="mb-8">
            <h2 className="font-serif text-xl text-navy-900 mb-4">Profil fenotypów</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sortedPhenotypes.map(([ph, score]) => (
                <PhenotypeCard
                  key={ph}
                  phenotype={ph}
                  score={score}
                  maxScore={maxScore}
                  isPrimary={ph === primaryPhenotype}
                />
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="mb-8">
            <h2 className="font-serif text-xl text-navy-900 mb-4">Zalecenia pielęgnacyjne</h2>
            <div className="space-y-3">
              {analysis.recommendations.map((rec, i) => {
                const pColors = PRIORITY_COLORS[rec.priority] ?? PRIORITY_COLORS['medium'];
                return (
                  <div key={i} className="card hover:shadow-md transition-shadow duration-200">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle size={14} className="text-gold-500 flex-shrink-0 mt-0.5" />
                        <span className="text-xs text-navy-400 font-sans uppercase tracking-wider">{rec.category}</span>
                      </div>
                      <span className={`inline-flex items-center gap-1 text-xs font-sans px-2 py-0.5 rounded-full ${pColors.bg} ${pColors.text} flex-shrink-0`}>
                        <span className={`w-1 h-1 rounded-full ${pColors.dot}`} />
                        {PRIORITY_LABELS[rec.priority]}
                      </span>
                    </div>
                    <h3 className="font-serif text-base text-navy-900 mb-1">{rec.title}</h3>
                    <p className="text-sm text-navy-500 font-sans leading-relaxed">{rec.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-2xl border border-skin-100 p-6">
            <h3 className="font-serif text-lg text-navy-900 mb-4">Zapisz i udostępnij</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={handleShare}
                className="flex items-center justify-center gap-2 border border-skin-200 bg-skin-50 text-navy-700 px-4 py-3 rounded-xl text-sm font-sans font-medium hover:bg-skin-100 transition-colors"
              >
                {copied ? <CheckCircle size={14} className="text-green-500" /> : <Share2 size={14} />}
                {copied ? 'Skopiowano!' : 'Kopiuj link historii'}
              </button>
              <Link
                to={`/historia/${analysis.share_token}`}
                className="flex items-center justify-center gap-2 border border-skin-200 bg-skin-50 text-navy-700 px-4 py-3 rounded-xl text-sm font-sans font-medium hover:bg-skin-100 transition-colors"
              >
                <History size={14} />
                Historia analiz
              </Link>
              <Link
                to="/analiza"
                className="flex items-center justify-center gap-2 bg-navy-800 text-white px-4 py-3 rounded-xl text-sm font-sans font-medium hover:bg-navy-900 transition-colors"
              >
                <RefreshCw size={14} />
                Nowa analiza
              </Link>
            </div>
          </div>

          <p className="text-xs text-navy-400 font-sans text-center mt-6 leading-relaxed">
            Wyniki mają charakter informacyjny i edukacyjny. Nie stanowią diagnozy medycznej.
            W przypadku problemów skórnych skonsultuj się z dermatologiem.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
