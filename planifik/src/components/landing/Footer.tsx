import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 pt-12 pb-8">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-10 pb-10">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
                <span className="text-white font-bold text-xs">P</span>
              </div>
              <span className="text-[15px] font-semibold tracking-tight text-gray-900">PLANIFIK</span>
            </Link>
            <p className="mt-4 text-[13px] text-gray-400 leading-relaxed">
              Simplifiez la gestion et la transmission de votre patrimoine.
            </p>
          </div>

          {[
            {
              title: 'Produit',
              links: ['Fonctionnalités', 'Tarifs', 'Sécurité', 'Mises à jour'],
            },
            {
              title: 'Ressources',
              links: ['Guide patrimoine', 'Blog', 'Centre d\'aide', 'Webinaires'],
            },
            {
              title: 'Légal',
              links: ['Mentions légales', 'Confidentialité', 'CGU', 'Cookies'],
            },
          ].map((group) => (
            <div key={group.title}>
              <h4 className="text-[12px] font-semibold uppercase tracking-wider text-gray-400 mb-4">
                {group.title}
              </h4>
              <ul className="space-y-2.5">
                {group.links.map((item) => (
                  <li key={item}>
                    <a href="#" className="text-[13px] text-gray-500 hover:text-gray-900 transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-[12px] text-gray-400">
            &copy; {new Date().getFullYear()} PLANIFIK. Tous droits réservés.
          </p>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] text-gray-400">Opérationnel</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
