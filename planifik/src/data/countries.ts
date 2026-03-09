export interface Country {
  code: string
  label: string
  flag: string
  color: string
  bgColor: string
  borderColor: string
  hasConvention: boolean
  conventionNote?: string
}

export const countries: Country[] = [
  { code: 'FR', label: 'France', flag: '🇫🇷', color: '#3b82f6', bgColor: 'rgba(59,130,246,0.04)', borderColor: 'rgba(59,130,246,0.2)', hasConvention: false },
  { code: 'ES', label: 'Espagne', flag: '🇪🇸', color: '#ef4444', bgColor: 'rgba(239,68,68,0.04)', borderColor: 'rgba(239,68,68,0.2)', hasConvention: true, conventionNote: 'Convention franco-espagnole · Crédit d\'impôt sur les droits payés localement' },
  { code: 'PT', label: 'Portugal', flag: '🇵🇹', color: '#22c55e', bgColor: 'rgba(34,197,94,0.04)', borderColor: 'rgba(34,197,94,0.2)', hasConvention: true, conventionNote: 'Convention franco-portugaise · Succession sur immeubles : loi du lieu de situation' },
  { code: 'IT', label: 'Italie', flag: '🇮🇹', color: '#22c55e', bgColor: 'rgba(34,197,94,0.04)', borderColor: 'rgba(34,197,94,0.18)', hasConvention: true, conventionNote: 'Convention franco-italienne · Imposta sulle successioni (4-8%)' },
  { code: 'BE', label: 'Belgique', flag: '🇧🇪', color: '#eab308', bgColor: 'rgba(234,179,8,0.04)', borderColor: 'rgba(234,179,8,0.2)', hasConvention: true, conventionNote: 'Convention franco-belge · Droits de succession élevés (jusqu\'à 80% en Wallonie)' },
  { code: 'CH', label: 'Suisse', flag: '🇨🇭', color: '#ef4444', bgColor: 'rgba(239,68,68,0.04)', borderColor: 'rgba(239,68,68,0.18)', hasConvention: true, conventionNote: 'Convention franco-suisse · Succession immobilière : loi du canton de situation' },
  { code: 'LU', label: 'Luxembourg', flag: '🇱🇺', color: '#3b82f6', bgColor: 'rgba(59,130,246,0.04)', borderColor: 'rgba(59,130,246,0.18)', hasConvention: true, conventionNote: 'Convention franco-luxembourgeoise · Droits de succession modérés en ligne directe' },
  { code: 'DE', label: 'Allemagne', flag: '🇩🇪', color: '#f59e0b', bgColor: 'rgba(245,158,11,0.04)', borderColor: 'rgba(245,158,11,0.2)', hasConvention: true, conventionNote: 'Convention franco-allemande · Erbschaftsteuer (7-50%)' },
  { code: 'GB', label: 'Royaume-Uni', flag: '🇬🇧', color: '#6366f1', bgColor: 'rgba(99,102,241,0.04)', borderColor: 'rgba(99,102,241,0.2)', hasConvention: true, conventionNote: 'Convention franco-britannique · Inheritance Tax (IHT) 40% au-delà de £325k' },
  { code: 'US', label: 'États-Unis', flag: '🇺🇸', color: '#3b82f6', bgColor: 'rgba(59,130,246,0.04)', borderColor: 'rgba(59,130,246,0.18)', hasConvention: true, conventionNote: 'Convention franco-américaine · Estate Tax fédéral + state tax possible' },
  { code: 'MA', label: 'Maroc', flag: '🇲🇦', color: '#16a34a', bgColor: 'rgba(22,163,74,0.04)', borderColor: 'rgba(22,163,74,0.2)', hasConvention: true, conventionNote: 'Convention franco-marocaine · Pas de droits de succession au Maroc pour les résidents FR' },
  { code: 'TN', label: 'Tunisie', flag: '🇹🇳', color: '#ef4444', bgColor: 'rgba(239,68,68,0.04)', borderColor: 'rgba(239,68,68,0.18)', hasConvention: true, conventionNote: 'Convention franco-tunisienne · Droits de succession: 2,5 – 25%' },
  { code: 'DZ', label: 'Algérie', flag: '🇩🇿', color: '#16a34a', bgColor: 'rgba(22,163,74,0.04)', borderColor: 'rgba(22,163,74,0.18)', hasConvention: true, conventionNote: 'Convention franco-algérienne · Droit musulman applicable si héritiers algériens' },
  { code: 'CN', label: 'Chine', flag: '🇨🇳', color: '#dc2626', bgColor: 'rgba(220,38,38,0.04)', borderColor: 'rgba(220,38,38,0.2)', hasConvention: false, conventionNote: 'Pas de convention fiscale sur les successions · Pas de droits de succession en Chine (2024)' },
  { code: 'AE', label: 'Émirats arabes unis', flag: '🇦🇪', color: '#16a34a', bgColor: 'rgba(22,163,74,0.04)', borderColor: 'rgba(22,163,74,0.18)', hasConvention: false, conventionNote: 'Pas de droits de succession aux EAU · Attention au droit musulman par défaut (Sharia)' },
  { code: 'SN', label: 'Sénégal', flag: '🇸🇳', color: '#16a34a', bgColor: 'rgba(22,163,74,0.04)', borderColor: 'rgba(22,163,74,0.18)', hasConvention: true, conventionNote: 'Convention franco-sénégalaise · Droits de succession: 1 – 60%' },
  { code: 'CA', label: 'Canada', flag: '🇨🇦', color: '#ef4444', bgColor: 'rgba(239,68,68,0.04)', borderColor: 'rgba(239,68,68,0.18)', hasConvention: true, conventionNote: 'Convention franco-canadienne · Pas de droits de succession, mais impôt sur les gains en capital au décès' },
  { code: 'MU', label: 'Île Maurice', flag: '🇲🇺', color: '#6366f1', bgColor: 'rgba(99,102,241,0.04)', borderColor: 'rgba(99,102,241,0.18)', hasConvention: true, conventionNote: 'Convention franco-mauricienne · Pas de droits de succession à Maurice' },
]

export function findCountry(code: string): Country | undefined {
  return countries.find((c) => c.code === code)
}

export const DEFAULT_ZONE_WIDTH = 400
export const DEFAULT_ZONE_HEIGHT = 350
