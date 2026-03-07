import {
  Heart, Baby, Users, UserCircle, SmilePlus, User, CircleUser,
  Scale, Shield, Calculator, Briefcase, ClipboardList,
  Hammer, Flower2, Building2, Handshake, Truck, UserCheck, UserCog,
  Home, Landmark, TrendingUp, PiggyBank, Bitcoin, Car, Gem, Package,
  ScrollText, FileCheck, FileText, HeartHandshake, Umbrella, ShieldCheck,
  Building, Receipt, Clock, Globe, CreditCard, MoreHorizontal,
  type LucideIcon,
} from 'lucide-react'

export interface ItemDef {
  id: string
  label: string
  icon: LucideIcon
}

export interface CategoryDef {
  id: string
  label: string
  color: string
  colorHex: string
  items: ItemDef[]
}

export const categories: CategoryDef[] = [
  {
    id: 'proche',
    label: 'Proche',
    color: 'indigo',
    colorHex: '#6366f1',
    items: [
      { id: 'moi', label: 'Moi', icon: CircleUser },
      { id: 'conjoint', label: 'Conjoint(e)', icon: Heart },
      { id: 'enfant', label: 'Enfant', icon: Baby },
      { id: 'parent', label: 'Parent', icon: Users },
      { id: 'frere-soeur', label: 'Frère/Soeur', icon: UserCircle },
      { id: 'petit-enfant', label: 'Petit enfant', icon: SmilePlus },
      { id: 'neveu-niece', label: 'Neveu/Nièce', icon: User },
      { id: 'ami', label: 'Ami', icon: HeartHandshake },
      { id: 'autre-membre', label: 'Autre membre', icon: UserCircle },
    ],
  },
  {
    id: 'professionnel',
    label: 'Professionnel',
    color: 'sky',
    colorHex: '#0ea5e9',
    items: [
      { id: 'notaire', label: 'Notaire', icon: Scale },
      { id: 'assureur', label: 'Assureur', icon: Shield },
      { id: 'expert-comptable', label: 'Expert comptable', icon: Calculator },
      { id: 'gestionnaire-patrimoine', label: 'Gest. patrimoine', icon: Briefcase },
      { id: 'gestionnaire-admin', label: 'Gest. administratif', icon: ClipboardList },
      { id: 'commissaire-priseur', label: 'Commissaire priseur', icon: Hammer },
      { id: 'pompes-funebres', label: 'Pompes funèbres', icon: Flower2 },
      { id: 'employeur', label: 'Employeur', icon: Building2 },
      { id: 'associe', label: 'Associé', icon: Handshake },
      { id: 'fournisseur', label: 'Fournisseur', icon: Truck },
      { id: 'client', label: 'Client', icon: UserCheck },
      { id: 'autre-pro', label: 'Autre professionnel', icon: UserCog },
    ],
  },
  {
    id: 'patrimoine',
    label: 'Patrimoine',
    color: 'emerald',
    colorHex: '#10b981',
    items: [
      { id: 'bien-immobilier', label: 'Bien immobilier', icon: Home },
      { id: 'compte-bancaire', label: 'Compte bancaire', icon: Landmark },
      { id: 'placement-financier', label: 'Placement financier', icon: TrendingUp },
      { id: 'epargne', label: 'Épargne', icon: PiggyBank },
      { id: 'cryptomonnaie', label: 'Cryptomonnaie', icon: Bitcoin },
      { id: 'entreprise', label: 'Entreprise', icon: Building2 },
      { id: 'vehicule', label: 'Véhicule', icon: Car },
      { id: 'objets-precieux', label: 'Objets précieux', icon: Gem },
      { id: 'autre-bien', label: 'Autre bien', icon: Package },
    ],
  },
  {
    id: 'protection',
    label: 'Protection',
    color: 'amber',
    colorHex: '#f59e0b',
    items: [
      { id: 'contrat-assurance', label: 'Contrat d\'assurance', icon: Shield },
      { id: 'testament', label: 'Testament', icon: ScrollText },
      { id: 'mandat-protection', label: 'Mandat de protection', icon: FileCheck },
      { id: 'directives-anticipees', label: 'Directives anticipées', icon: FileText },
      { id: 'don-organes', label: 'Don d\'organes', icon: Heart },
      { id: 'tutelle-curatelle', label: 'Tutelle / Curatelle', icon: Scale },
      { id: 'volontes-funeraires', label: 'Volontés funéraires', icon: Flower2 },
      { id: 'prevoyance', label: 'Prévoyance', icon: Umbrella },
      { id: 'autre-protection', label: 'Autre protection', icon: ShieldCheck },
    ],
  },
  {
    id: 'autre',
    label: 'Autre',
    color: 'slate',
    colorHex: '#64748b',
    items: [
      { id: 'organisme', label: 'Organisme', icon: Building },
      { id: 'impots', label: 'Impôts', icon: Receipt },
      { id: 'caf', label: 'CAF', icon: Building },
      { id: 'retraite', label: 'Retraite', icon: Clock },
      { id: 'plateforme-numerique', label: 'Plateforme numérique', icon: Globe },
      { id: 'abonnement', label: 'Abonnement', icon: CreditCard },
      { id: 'autre-item', label: 'Autre', icon: MoreHorizontal },
    ],
  },
]

export const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]))

export function findCategory(itemId: string): CategoryDef | undefined {
  return categories.find((c) => c.items.some((i) => i.id === itemId))
}

export function findItem(itemId: string): ItemDef | undefined {
  for (const cat of categories) {
    const item = cat.items.find((i) => i.id === itemId)
    if (item) return item
  }
  return undefined
}
