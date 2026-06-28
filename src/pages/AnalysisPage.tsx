import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { computeMSCCode, generateRecommendations } from '../lib/mscMatrix';
import { supabase } from '../lib/supabase';
import type { AnalysisRow } from '../types/database';
import type { QuestionnaireAnswers } from '../types';

const QUESTIONS = [
  {
    id: 'q1',
    text: 'Jak wygląda Twoja skóra po oczyszczeniu twarzy?',
    options: [
      { value: 'a', label: 'Natychmiast się błyszczy i jest tłusta' },
      { value: 'b', label: 'Po kilku godzinach tłusta tylko w strefie T (czoło, nos, broda)' },
      { value: 'c', label: 'Czuję ją ściągniętą i suchą' },
      { value: 'd', label: 'Jest komfortowa — nie odczuwam dyskomfortu' },
    ],
  },
  {
    id: 'q2',
    text: 'Czy masz problemy z widocznymi porami lub zaskórnikami?',
    options: [
      { value: 'a', label: 'Tak — wyraźnie rozszerzone pory i zaskórniki na całej twarzy' },
      { value: 'b', label: 'Tylko w strefie T, na nosie i czole' },
      { value: 'c', label: 'Nie, pory są małe, skóra raczej sucha' },
      { value: 'd', label: 'Mam blizny i przebarwienia po dawnym trądziku' },
    ],
  },
  {
    id: 'q3',
    text: 'Jak reaguje Twoja skóra na stres lub zmianę temperatury?',
    options: [
      { value: 'a', label: 'Zaczerwienia się, pojawia się rumień lub piekące uczucie' },
      { value: 'b', label: 'Pojawia się więcej wyprysków lub pryszczy' },
      { value: 'c', label: 'Staje się jeszcze bardziej sucha i napięta' },
      { value: 'd', label: 'Reaguje minimalnie — skóra jest stabilna' },
    ],
  },
  {
    id: 'q4',
    text: 'Jak oceniasz wiek skóry lub jej dojrzałość?',
    options: [
      { value: 'a', label: 'Do 30 lat — bez widocznych oznak starzenia' },
      { value: 'b', label: '30–45 lat — pojawiają się pierwsze zmarszczki' },
      { value: 'c', label: '45+ lat — wyraźne zmarszczki, utrata napięcia' },
      { value: 'd', label: 'Korzystałam/-em z zabiegów medycyny estetycznej' },
    ],
  },
  {
    id: 'q5',
    text: 'Co jest Twoją główną troską dotyczącą skóry?',
    options: [
      { value: 'a', label: 'Tłustość, błyszczenie, pory, trądzik' },
      { value: 'b', label: 'Suchość, łuszczenie, ściąganie' },
      { value: 'c', label: 'Zaczerwienienie, widoczne naczynka, couperose' },
      { value: 'd', label: 'Zmarszczki, utrata elastyczności, szarość cery' },
    ],
  },
  {
    id: 'q6',
    text: 'Jak Twoja skóra reaguje na nowe kosmetyki?',
    options: [
      { value: 'a', label: 'Często się podrażnia, swędzi lub piecze' },
      { value: 'b', label: 'Czasem pojawia się wyprysk lub zaskórniki' },
      { value: 'c', label: 'Toleruje większość produktów dobrze' },
      { value: 'd', label: 'Mam bardzo wrażliwą skórę naczyniową — rumień na ciepło' },
    ],
  },
  {
    id: 'q7',
    text: 'Czy koloryt Twojej skóry jest jednolity?',
    options: [
      { value: 'a', label: 'Nie — mam blizny i przebarwienia po trądziku' },
      { value: 'b', label: 'Mam przebarwienia związane z wiekiem lub słońcem' },
      { value: 'c', label: 'Widzę teleangiektazje i plamki rumienia' },
      { value: 'd', label: 'Tak — koloryt jest w miarę równomierny' },
    ],
  },
  {
    id: 'q8',
    text: 'Czy w ostatnim roku korzystałaś/-eś z zabiegów estetycznych?',
    options: [
      { value: 'a', label: 'Tak, regularnie (botoks, kwas hialuronowy, lasery)' },
      { value: 'b', label: 'Tak, jeden lub dwa zabiegi medyczne' },
      { value: 'c', label: 'Tylko zabiegi kosmetyczne (peelingi, masaże)' },
      { value: 'd', label: 'Nie, tylko codzienna pielęgnacja domowa' },
    ],
  },
  {
    id: 'severity1',
    text: 'Jak bardzo nasilone są objawy Twojej skóry?',
    options: [
      { value: 'a', label: 'Ledwo zauważalne — widzę je tylko ja' },
      { value: 'b', label: 'Wyraźne, ale powierzchowne — widać je z bliska' },
      { value: 'c', label: 'Głęboko zakorzenione, wyraźnie wpływają na wygląd' },
      { value: 'd', label: 'Bardzo nasilone, trudne do ukrycia' },
    ],
  },
  {
    id: 'severity2',
    text: 'Jak długo trwają te problemy skórne?',
    options: [
      { value: 'a', label: 'Pojawiły się niedawno (kilka tygodni)' },
      { value: 'b', label: 'Od kilku miesięcy' },
      { value: 'c', label: 'Od kilku lat' },
      { value: 'd', label: 'Od bardzo dawna — utrwalone, chroniczne zmiany' },
    ],
  },
];

const TOTAL_STEPS = QUESTIONS.length + 2; // +info step +processing

type AnswerKey = keyof QuestionnaireAnswers;

export default function AnalysisPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0 = intro, 1-10 = questions, 11 = processing
  const [answers, setAnswers] = useState<Partial<QuestionnaireAnswers>>({});
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState('');

  const questionIndex = step - 1; // 0-based index into QUESTIONS
  const isIntro = step === 0;
  const isProcessing = step === TOTAL_STEPS - 1;
  const currentQuestion = !isIntro && !isProcessing ? QUESTIONS[questionIndex] : null;
  const progress = Math.round((step / (TOTAL_STEPS - 1)) * 100);

  const handleNext = () => {
    if (isIntro) {
      setStep(1);
      setSelected(null);
      return;
    }

    if (currentQuestion) {
      if (!selected) {
        setError('Wybierz jedną z opcji, aby kontynuować.');
        return;
      }
      setError('');
      setAnswers((prev) => ({ ...prev, [currentQuestion.id as AnswerKey]: selected }));
      setSelected(null);

      if (step === QUESTIONS.length) {
        // Last question — go to processing
        setStep(step + 1);
        runAnalysis({ ...answers, [currentQuestion.id as AnswerKey]: selected });
      } else {
        setStep(step + 1);
      }
    }
  };

  const handleBack = () => {
    if (step === 0) return;
    setError('');
    const prevQ = QUESTIONS[step - 2];
    if (prevQ) {
      setSelected((answers[prevQ.id as AnswerKey] as string) ?? null);
    } else {
      setSelected(null);
    }
    setStep(step - 1);
  };

  const handleOptionSelect = (value: string) => {
    setSelected(value);
    setError('');
  };

  async function runAnalysis(finalAnswers: Partial<QuestionnaireAnswers>) {
    const complete = finalAnswers as QuestionnaireAnswers;
    const { mscCode, phenotypeScores } = computeMSCCode(complete);
    const recommendations = generateRecommendations(mscCode.primary.phenotype, mscCode.primary.degree);

    const payload = {
      patient_name: patientName || null,
      patient_age: patientAge ? parseInt(patientAge) : null,
      msc_primary_phenotype: mscCode.primary.phenotype,
      msc_primary_degree: mscCode.primary.degree,
      msc_secondary_phenotype: mscCode.secondary?.phenotype ?? null,
      msc_secondary_degree: mscCode.secondary?.degree ?? null,
      msc_code: mscCode.code,
      phenotype_scores: phenotypeScores,
      answers: complete as unknown as Record<string, string>,
      recommendations,
      notes: null,
    };

    const { data, error: dbError } = await supabase
      .from('analyses')
      .insert(payload as never)
      .select()
      .maybeSingle();

    if (dbError || !data) {
      setError('Wystąpił błąd podczas zapisywania analizy. Spróbuj ponownie.');
      setStep(QUESTIONS.length);
      return;
    }

    navigate(`/wyniki/${(data as AnalysisRow).id}`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-skin-50">
      <Header />

      <main className="flex-1 pt-16 flex flex-col">
        {!isProcessing && (
          <div className="w-full bg-skin-100 h-1">
            <div
              className="h-1 bg-gold-500 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-xl animate-slide-up">

            {/* Intro step */}
            {isIntro && (
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-navy-900 flex items-center justify-center mx-auto mb-6">
                  <span className="font-serif text-gold-400 text-xl">MSC</span>
                </div>
                <h1 className="font-serif text-3xl text-navy-900 mb-4">Analiza skóry MySkinCode</h1>
                <p className="text-navy-500 font-sans text-sm leading-relaxed mb-8">
                  Odpowiedz na 10 pytań, a algorytm MSC-MATRIX przypisze Twojej skórze unikalny kod kliniczny.
                  Analiza zajmuje około 3 minut.
                </p>

                <div className="bg-white rounded-2xl p-6 mb-8 text-left border border-skin-100">
                  <p className="text-xs text-navy-400 font-sans uppercase tracking-wider mb-4">Dane opcjonalne</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-navy-500 font-sans mb-1.5">Imię (opcjonalnie)</label>
                      <input
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="np. Anna"
                        className="w-full border border-skin-200 rounded-lg px-3 py-2 text-sm font-sans text-navy-800 bg-skin-50 focus:outline-none focus:ring-2 focus:ring-gold-400/40 focus:border-gold-400 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-navy-500 font-sans mb-1.5">Wiek (opcjonalnie)</label>
                      <input
                        type="number"
                        value={patientAge}
                        onChange={(e) => setPatientAge(e.target.value)}
                        placeholder="np. 32"
                        min="10"
                        max="100"
                        className="w-full border border-skin-200 rounded-lg px-3 py-2 text-sm font-sans text-navy-800 bg-skin-50 focus:outline-none focus:ring-2 focus:ring-gold-400/40 focus:border-gold-400 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <button onClick={handleNext} className="btn-gold inline-flex items-center gap-2 group w-full justify-center">
                  Rozpocznij test
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            )}

            {/* Question step */}
            {currentQuestion && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <button
                    onClick={handleBack}
                    className="flex items-center gap-1.5 text-navy-400 hover:text-navy-700 text-sm font-sans transition-colors"
                  >
                    <ArrowLeft size={14} />
                    Wstecz
                  </button>
                  <span className="text-xs text-navy-400 font-sans">
                    {step} / {QUESTIONS.length}
                  </span>
                </div>

                <h2 className="font-serif text-2xl text-navy-900 mb-6 leading-snug">
                  {currentQuestion.text}
                </h2>

                <div className="space-y-3 mb-6">
                  {currentQuestion.options.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleOptionSelect(opt.value)}
                      className={`w-full text-left p-4 rounded-xl border-2 font-sans text-sm leading-relaxed transition-all duration-150
                        ${selected === opt.value
                          ? 'border-gold-400 bg-gold-50 text-navy-900 shadow-sm'
                          : 'border-skin-200 bg-white text-navy-600 hover:border-skin-300 hover:bg-skin-50'
                        }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors
                            ${selected === opt.value ? 'border-gold-400 bg-gold-400' : 'border-skin-300'}`}
                        >
                          {selected === opt.value && (
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </span>
                        {opt.label}
                      </div>
                    </button>
                  ))}
                </div>

                {error && (
                  <p className="text-red-500 text-xs font-sans mb-4 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-red-400 flex-shrink-0" />
                    {error}
                  </p>
                )}

                <button
                  onClick={handleNext}
                  disabled={!selected}
                  className={`w-full py-3.5 rounded-full font-sans font-medium text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 group
                    ${selected
                      ? 'bg-navy-800 text-white hover:bg-navy-900 hover:shadow-lg'
                      : 'bg-skin-200 text-skin-400 cursor-not-allowed'
                    }`}
                >
                  {step === QUESTIONS.length ? 'Oblicz mój kod' : 'Dalej'}
                  <ArrowRight size={16} className={`transition-transform ${selected ? 'group-hover:translate-x-1' : ''}`} />
                </button>
              </div>
            )}

            {/* Processing step */}
            {isProcessing && (
              <div className="text-center">
                <div className="relative w-20 h-20 mx-auto mb-8">
                  <div className="w-20 h-20 rounded-full border-4 border-skin-200" />
                  <div className="absolute inset-0 rounded-full border-4 border-t-gold-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 size={24} className="text-gold-500 animate-spin-slow" />
                  </div>
                </div>

                <h2 className="font-serif text-2xl text-navy-900 mb-3">Obliczam Twój kod skóry…</h2>
                <p className="text-sm text-navy-400 font-sans">Analizuję Twoje odpowiedzi w systemie MSC-MATRIX</p>

                {error && (
                  <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 font-sans">
                    {error}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* Step indicators */}
        {!isIntro && !isProcessing && (
          <div className="flex justify-center gap-1.5 py-6">
            {QUESTIONS.map((_, i) => (
              <div
                key={i}
                className={`rounded-full transition-all duration-300 ${
                  i + 1 < step ? 'w-2 h-2 bg-gold-400' :
                  i + 1 === step ? 'w-4 h-2 bg-navy-800' :
                  'w-2 h-2 bg-skin-200'
                }`}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
