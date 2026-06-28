import { Link } from 'react-router-dom';
import { ArrowRight, Scan, History, Star, ChevronDown } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const PHENOTYPE_EXAMPLES = [
  { code: 'MSC-SEB-G2', label: 'Łojotokowa', sub: 'Stopień strukturalny' },
  { code: 'MSC-VAS-G1', label: 'Naczynkowa', sub: 'Stopień powierzchowny' },
  { code: 'MSC-AGE-G3', label: 'Dojrzała', sub: 'Stopień utrwalony' },
  { code: 'MSC-NOR-G0', label: 'Normalna', sub: 'Równowaga' },
  { code: 'MSC-XER-G2', label: 'Sucha', sub: 'Stopień strukturalny' },
  { code: 'MSC-MIX-G1', label: 'Mieszana', sub: 'Stopień powierzchowny' },
];

const HOW_STEPS = [
  {
    number: '01',
    title: 'Wypełnij kwestionariusz',
    description: 'Odpowiedz na 10 pytań dotyczących Twojej skóry — jak reaguje, co Cię niepokoi i jakie masz doświadczenia.',
  },
  {
    number: '02',
    title: 'Algorytm oblicza Twój kod',
    description: 'Nasz system MSC-MATRIX analizuje Twoje odpowiedzi i przypisuje skórę do jednej z 9 klinicznych klas.',
  },
  {
    number: '03',
    title: 'Otrzymujesz spersonalizowane zalecenia',
    description: 'Kod MSC to Twój paszport skóry — czytelny dla każdego dermatologa i kosmetologa. Plus konkretne zalecenia pielęgnacyjne.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/3762875/pexels-photo-3762875.jpeg?auto=compress&cs=tinysrgb&w=1600"
            alt="Pielęgnacja skóry"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/85 via-navy-900/70 to-navy-950/30" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 py-32 md:py-40">
          <div className="max-w-2xl animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/80 text-xs font-sans uppercase tracking-[0.2em] px-4 py-2 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse-slow" />
              System MSC-MATRIX V2
            </div>

            <h1 className="font-serif text-5xl md:text-7xl font-light text-white leading-[1.1] mb-6">
              Twój unikalny
              <br />
              <span className="text-gold-300 italic">kod skóry</span>
            </h1>

            <p className="text-lg text-white/70 font-sans font-light leading-relaxed mb-10 max-w-lg">
              Zaawansowana analiza oparta na 9 klinicznych klasach skóry.
              Jeden kwestionariusz. Twój kod MSC. Spersonalizowane zalecenia.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/analiza"
                className="inline-flex items-center justify-center gap-2 bg-gold-500 text-white px-8 py-4 rounded-full font-sans font-medium text-sm tracking-wide transition-all duration-300 hover:bg-gold-600 hover:shadow-xl hover:-translate-y-0.5 group"
              >
                Rozpocznij analizę
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#jak-to-dziala"
                className="inline-flex items-center justify-center gap-2 border border-white/30 text-white px-8 py-4 rounded-full font-sans font-medium text-sm tracking-wide transition-all duration-300 hover:bg-white/10 hover:-translate-y-0.5"
              >
                Dowiedz się więcej
              </a>
            </div>

            <div className="flex items-center gap-6 mt-10 pt-8 border-t border-white/10">
              {[
                { value: '9', label: 'Klas skóry' },
                { value: '4', label: 'Stopnie nasilenia' },
                { value: '10', label: 'Pytań w teście' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="font-serif text-2xl text-white font-light">{stat.value}</div>
                  <div className="text-xs text-white/50 font-sans">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <a
          href="#jak-to-dziala"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 hover:text-white/80 transition-colors animate-bounce"
          aria-label="Przewiń w dół"
        >
          <ChevronDown size={24} />
        </a>
      </section>

      {/* Code examples marquee */}
      <section className="bg-navy-900 py-4 overflow-hidden">
        <div className="flex gap-6 animate-[scroll_20s_linear_infinite]" style={{ width: 'max-content' }}>
          {[...PHENOTYPE_EXAMPLES, ...PHENOTYPE_EXAMPLES].map((ex, i) => (
            <div key={i} className="flex items-center gap-3 px-4">
              <span className="font-serif text-lg text-gold-300 whitespace-nowrap">{ex.code}</span>
              <span className="text-navy-400 text-xs font-sans whitespace-nowrap">— {ex.label}</span>
              <span className="text-navy-700 mx-2">·</span>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="jak-to-dziala" className="py-24 bg-skin-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-xs font-sans uppercase tracking-[0.2em] text-gold-600 mb-3">Jak to działa</p>
            <h2 className="section-title">Trzy kroki do Twojego kodu</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_STEPS.map((step) => (
              <div key={step.number} className="relative">
                <div className="font-serif text-6xl font-light text-skin-200 mb-4 leading-none">
                  {step.number}
                </div>
                <h3 className="font-serif text-xl text-navy-900 mb-3">{step.title}</h3>
                <p className="text-sm text-navy-500 font-sans leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/analiza" className="btn-primary inline-flex items-center gap-2 group">
              Rozpocznij bezpłatnie
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* 9 phenotypes */}
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-xs font-sans uppercase tracking-[0.2em] text-gold-600 mb-3">System MSC-MATRIX</p>
            <h2 className="section-title">9 klinicznych klas skóry</h2>
            <p className="text-sm text-navy-500 font-sans mt-4 max-w-xl mx-auto leading-relaxed">
              Format kodu: <strong className="text-navy-700">MSC-[FENOTYP]-[STOPIEŃ]</strong> lub wielofenotypowy{' '}
              <strong className="text-navy-700">MSC-[FENOTYP]-[STOPIEŃ]/[FENOTYP]-[STOPIEŃ]</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { code: 'SEB', name: 'Łojotokowa', icon: '💧', desc: 'Nadmiar sebum, rozszerzone pory, skłonność do trądziku' },
              { code: 'XER', name: 'Sucha', icon: '🌾', desc: 'Zaburzona bariera, uczucie ściągania, łuszczenie' },
              { code: 'VAS', name: 'Naczynkowa', icon: '🌸', desc: 'Widoczne naczynka, rumień, nadwrażliwość' },
              { code: 'AGE', name: 'Dojrzała', icon: '⏳', desc: 'Zmarszczki, utrata napięcia, fotostarzenie' },
              { code: 'OIL', name: 'Tłusta', icon: '✨', desc: 'Intensywne błyszczenie, zapchane pory' },
              { code: 'MIX', name: 'Mieszana', icon: '⚖️', desc: 'Tłusta strefa T, suche policzki' },
              { code: 'NOR', name: 'Normalna', icon: '🌿', desc: 'Dobra równowaga, minimalne problemy' },
              { code: 'CIC', name: 'Z bliznami', icon: '🔬', desc: 'Blizny, przebarwienia, ślady pozapalne' },
              { code: 'REM', name: 'Przebudowana', icon: '🔄', desc: 'Po zabiegach estetycznych, w fazie remodeling' },
            ].map((ph) => (
              <div
                key={ph.code}
                className="bg-skin-50 rounded-xl p-5 border border-skin-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="text-2xl mb-2">{ph.icon}</div>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="font-serif text-lg text-navy-900">{ph.name}</span>
                  <span className="text-xs font-sans text-gold-600 font-medium">{ph.code}</span>
                </div>
                <p className="text-xs text-navy-500 font-sans leading-relaxed">{ph.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="py-20 bg-navy-900">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { Icon: Scan, title: 'Precyzyjna klasyfikacja', desc: '9 fenotypów × 4 stopnie nasilenia = 36 możliwych kombinacji kodu MSC.' },
              { Icon: Star, title: 'Spersonalizowane zalecenia', desc: 'Konkretne produkty i zabiegi dobrane do Twojego kodu. Nie ogólne porady.' },
              { Icon: History, title: 'Historia leczenia', desc: 'Śledź zmiany swojego kodu w czasie. Mierz postęp pielęgnacji.' },
            ].map(({ Icon, title, desc }) => (
              <div key={title} className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-navy-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon size={18} className="text-gold-400" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-white mb-2">{title}</h3>
                  <p className="text-sm text-navy-400 font-sans leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-skin-50">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <p className="text-xs font-sans uppercase tracking-[0.2em] text-gold-600 mb-4">Gotowa?</p>
          <h2 className="font-serif text-4xl md:text-5xl text-navy-900 font-light leading-tight mb-6">
            Poznaj swój kod skóry już teraz
          </h2>
          <p className="text-navy-500 font-sans text-sm leading-relaxed mb-8">
            Bezpłatny kwestionariusz zajmuje 3 minuty. Na koniec otrzymujesz kod MSC i spersonalizowane zalecenia pielęgnacyjne.
          </p>
          <Link to="/analiza" className="btn-gold inline-flex items-center gap-2 group">
            Rozpocznij analizę
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <Footer />

      <style>{`
        @keyframes scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
