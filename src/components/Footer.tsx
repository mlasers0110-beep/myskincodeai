import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-navy-300 py-12 mt-auto">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="font-serif text-lg font-medium text-white mb-3">
              MySkin<span className="text-gold-400">Code</span>
            </div>
            <p className="text-sm leading-relaxed text-navy-400">
              Zaawansowana analiza skóry oparta na systemie kodowania MSC-MATRIX.
              9 klinicznych klas skóry. Spersonalizowane zalecenia.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-medium text-white mb-3 uppercase tracking-wider">Nawigacja</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">Strona główna</Link></li>
              <li><Link to="/analiza" className="hover:text-white transition-colors">Analiza skóry</Link></li>
              <li><a href="#jak-to-dziala" className="hover:text-white transition-colors">Jak to działa</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-medium text-white mb-3 uppercase tracking-wider">Informacje</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="text-navy-400">System MSC-MATRIX V2</span></li>
              <li><span className="text-navy-400">9 fenotypów klinicznych</span></li>
              <li><span className="text-navy-400">4 stopnie nasilenia</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-navy-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-navy-500">
          <p>&copy; {new Date().getFullYear()} MySkinCode. Wszelkie prawa zastrzeżone.</p>
          <p className="text-center md:text-right">
            Informacje mają charakter edukacyjny i nie zastępują konsultacji lekarskiej.
          </p>
        </div>
      </div>
    </footer>
  );
}
