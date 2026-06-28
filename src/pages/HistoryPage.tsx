import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, AlertCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { supabase } from '../lib/supabase';
import { PHENOTYPE_LABELS, DEGREE_LABELS } from '../lib/mscMatrix';
import type { Phenotype, Degree } from '../types';

interface Analysis {
  id: string;
  created_at: string;
  patient_name: string | null;
  patient_age: number | null;
  msc_primary_phenotype: string;
  msc_primary_degree: string;
  msc_secondary_phenotype: string | null;
  msc_secondary_degree: string | null;
  msc_code: string;
}

const DEGREE_ORDER: Record<Degree, number> = { G0: 0, G1: 1, G2: 2, G3: 3 };

function DeltaIcon({ prev, current }: { prev: Degree; current: Degree }) {
  const diff = DEGREE_ORDER[current] - DEGREE_ORDER[prev];
  if (diff < 0) return <TrendingDown size={14} className="text-green-500" />;
  if (diff > 0) return <TrendingUp size={14} className="text-rose-500" />;
  return <Minus size={14} className="text-navy-400" />;
}

export default function HistoryPage() {
  const { token } = useParams<{ token: string }>();
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    supabase
      .from('analyses')
      .select('id, created_at, patient_name, patient_age, msc_primary_phenotype, msc_primary_degree, msc_secondary_phenotype, msc_secondary_degree, msc_code')
      .eq('share_token', token)
      .order('created_at', { ascending: true })
      .then(({ data, error: err }) => {
        if (err) {
          setError('Nie udało się wczytać historii.');
        } else {
          setAnalyses((data as Analysis[]) ?? []);
        }
        setLoading(false);
      });
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-skin-50">
        <Header />
        <main className="flex-1 flex items-center justify-center pt-16">
          <div className="w-10 h-10 rounded-full border-2 border-skin-200 border-t-gold-500 animate-spin" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-skin-50">
      <Header />

      <main className="flex-1 pt-16">
        <div className="max-w-3xl mx-auto px-6 py-12">
          <Link to="/" className="flex items-center gap-1.5 text-navy-400 hover:text-navy-700 text-sm font-sans transition-colors mb-8">
            <ArrowLeft size={14} />
            Strona główna
          </Link>

          <div className="mb-8">
            <p className="text-xs font-sans uppercase tracking-[0.2em] text-gold-600 mb-2">Historia analiz</p>
            <h1 className="font-serif text-3xl text-navy-900 font-light">
              {analyses[0]?.patient_name
                ? `Historia skóry — ${analyses[0].patient_name}`
                : 'Historia analiz skóry'}
            </h1>
            {analyses[0]?.patient_age && (
              <p className="text-sm text-navy-400 font-sans mt-1">{analyses[0].patient_age} lat</p>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3 items-center mb-6">
              <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700 font-sans">{error}</p>
            </div>
          )}

          {!error && analyses.length === 0 && (
            <div className="card text-center py-12">
              <p className="text-navy-400 font-sans text-sm mb-4">Brak analiz przypisanych do tego tokenu.</p>
              <Link to="/analiza" className="btn-primary inline-flex items-center gap-2">
                Wykonaj pierwszą analizę
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {analyses.length > 0 && (
            <>
              {/* Summary card */}
              <div className="card mb-8 bg-navy-900 text-white border-0">
                <p className="text-xs font-sans uppercase tracking-[0.2em] text-navy-400 mb-4">Podsumowanie</p>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="font-serif text-3xl text-white font-light">{analyses.length}</div>
                    <div className="text-xs text-navy-400 font-sans mt-1">Analiz łącznie</div>
                  </div>
                  <div>
                    <div className="font-serif text-3xl text-gold-300 font-light">
                      {analyses[analyses.length - 1].msc_code.split('-')[1]}
                    </div>
                    <div className="text-xs text-navy-400 font-sans mt-1">Aktualny fenotyp</div>
                  </div>
                  <div>
                    <div className="font-serif text-3xl text-white font-light">
                      {analyses[analyses.length - 1].msc_primary_degree}
                    </div>
                    <div className="text-xs text-navy-400 font-sans mt-1">Aktualny stopień</div>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-px bg-skin-200" />

                <div className="space-y-6">
                  {analyses.map((analysis, i) => {
                    const prevAnalysis = i > 0 ? analyses[i - 1] : null;
                    const isLatest = i === analyses.length - 1;
                    const date = new Date(analysis.created_at).toLocaleDateString('pl-PL', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    });

                    return (
                      <div key={analysis.id} className="relative flex gap-6">
                        <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center z-10 border-2
                          ${isLatest
                            ? 'bg-gold-500 border-gold-400 shadow-md shadow-gold-200'
                            : 'bg-white border-skin-200'
                          }`}
                        >
                          <span className={`font-sans text-xs font-medium ${isLatest ? 'text-white' : 'text-navy-500'}`}>
                            {i + 1}
                          </span>
                        </div>

                        <div className="flex-1 pb-2">
                          <div className="card hover:shadow-md transition-shadow duration-200">
                            <div className="flex items-start justify-between gap-4 mb-3">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-serif text-xl text-navy-900">{analysis.msc_code}</span>
                                  {isLatest && (
                                    <span className="text-xs font-sans bg-gold-100 text-gold-700 px-2 py-0.5 rounded-full border border-gold-200">
                                      Aktualny
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-navy-400 font-sans">{date}</p>
                              </div>

                              <Link
                                to={`/wyniki/${analysis.id}`}
                                className="flex items-center gap-1 text-xs font-sans text-navy-500 hover:text-navy-800 transition-colors flex-shrink-0"
                              >
                                Szczegóły
                                <ArrowRight size={12} />
                              </Link>
                            </div>

                            <div className="flex items-center gap-4 text-sm">
                              <div>
                                <span className="text-xs text-navy-400 font-sans">Fenotyp: </span>
                                <span className="text-navy-700 font-sans font-medium">
                                  {PHENOTYPE_LABELS[analysis.msc_primary_phenotype as Phenotype]}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-navy-400 font-sans">Stopień: </span>
                                <span className="text-navy-700 font-sans font-medium">
                                  {DEGREE_LABELS[analysis.msc_primary_degree as Degree]}
                                </span>
                                {prevAnalysis && (
                                  <DeltaIcon
                                    prev={prevAnalysis.msc_primary_degree as Degree}
                                    current={analysis.msc_primary_degree as Degree}
                                  />
                                )}
                              </div>
                            </div>

                            {analysis.msc_secondary_phenotype && (
                              <p className="text-xs text-navy-400 font-sans mt-2">
                                + {PHENOTYPE_LABELS[analysis.msc_secondary_phenotype as Phenotype]}{' '}
                                ({analysis.msc_secondary_degree})
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-10 text-center">
                <Link to="/analiza" className="btn-outline inline-flex items-center gap-2 group">
                  Dodaj kolejną analizę
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
