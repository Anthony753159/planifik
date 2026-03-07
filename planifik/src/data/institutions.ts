export interface Institution {
  id: string
  name: string
  domain: string
  color: string
  initials: string
  type: 'bank' | 'insurer'
}

export const banks: Institution[] = [
  { id: 'bnp-paribas', name: 'BNP Paribas', domain: 'bnpparibas.com', color: '#009a44', initials: 'BNP', type: 'bank' },
  { id: 'societe-generale', name: 'Société Générale', domain: 'societegenerale.fr', color: '#e4002b', initials: 'SG', type: 'bank' },
  { id: 'credit-agricole', name: 'Crédit Agricole', domain: 'credit-agricole.fr', color: '#005e3a', initials: 'CA', type: 'bank' },
  { id: 'lcl', name: 'LCL', domain: 'lcl.fr', color: '#003da5', initials: 'LCL', type: 'bank' },
  { id: 'credit-mutuel', name: 'Crédit Mutuel', domain: 'creditmutuel.fr', color: '#005da2', initials: 'CM', type: 'bank' },
  { id: 'banque-populaire', name: 'Banque Populaire', domain: 'banquepopulaire.fr', color: '#00a3e0', initials: 'BP', type: 'bank' },
  { id: 'caisse-epargne', name: 'Caisse d\'Épargne', domain: 'caisse-epargne.fr', color: '#e4002b', initials: 'CE', type: 'bank' },
  { id: 'la-banque-postale', name: 'La Banque Postale', domain: 'labanquepostale.fr', color: '#003da5', initials: 'LBP', type: 'bank' },
  { id: 'hsbc', name: 'HSBC France', domain: 'hsbc.fr', color: '#db0011', initials: 'HSBC', type: 'bank' },
  { id: 'boursorama', name: 'Boursorama', domain: 'boursorama.com', color: '#00a1e4', initials: 'BRS', type: 'bank' },
  { id: 'fortuneo', name: 'Fortuneo', domain: 'fortuneo.fr', color: '#8c8c8c', initials: 'FO', type: 'bank' },
  { id: 'hello-bank', name: 'Hello bank!', domain: 'hellobank.fr', color: '#00b5a5', initials: 'HB', type: 'bank' },
  { id: 'n26', name: 'N26', domain: 'n26.com', color: '#36a18b', initials: 'N26', type: 'bank' },
  { id: 'revolut', name: 'Revolut', domain: 'revolut.com', color: '#0075eb', initials: 'REV', type: 'bank' },
  { id: 'cic', name: 'CIC', domain: 'cic.fr', color: '#e30613', initials: 'CIC', type: 'bank' },
]

export const insurers: Institution[] = [
  { id: 'axa', name: 'AXA', domain: 'axa.fr', color: '#00008f', initials: 'AXA', type: 'insurer' },
  { id: 'allianz', name: 'Allianz', domain: 'allianz.fr', color: '#003781', initials: 'ALZ', type: 'insurer' },
  { id: 'generali', name: 'Generali', domain: 'generali.fr', color: '#c8102e', initials: 'GEN', type: 'insurer' },
  { id: 'maif', name: 'MAIF', domain: 'maif.fr', color: '#009fe3', initials: 'MAIF', type: 'insurer' },
  { id: 'macif', name: 'MACIF', domain: 'macif.fr', color: '#00a651', initials: 'MAC', type: 'insurer' },
  { id: 'maaf', name: 'MAAF', domain: 'maaf.fr', color: '#005c29', initials: 'MAAF', type: 'insurer' },
  { id: 'mma', name: 'MMA', domain: 'mma.fr', color: '#0055a4', initials: 'MMA', type: 'insurer' },
  { id: 'groupama', name: 'Groupama', domain: 'groupama.fr', color: '#009a44', initials: 'GRP', type: 'insurer' },
  { id: 'ag2r', name: 'AG2R La Mondiale', domain: 'ag2rlamondiale.fr', color: '#e4002b', initials: 'AG2R', type: 'insurer' },
  { id: 'cnp', name: 'CNP Assurances', domain: 'cnp.fr', color: '#005f9e', initials: 'CNP', type: 'insurer' },
  { id: 'swiss-life', name: 'Swiss Life', domain: 'swisslife.fr', color: '#e30613', initials: 'SL', type: 'insurer' },
  { id: 'cardif', name: 'Cardif (BNP)', domain: 'cardif.fr', color: '#009a44', initials: 'CDF', type: 'insurer' },
  { id: 'harmonie-mutuelle', name: 'Harmonie Mutuelle', domain: 'harmonie-mutuelle.fr', color: '#e30044', initials: 'HM', type: 'insurer' },
  { id: 'april', name: 'April', domain: 'april.fr', color: '#ff6600', initials: 'APR', type: 'insurer' },
]

export const allInstitutions = [...banks, ...insurers]

export function findInstitution(id: string): Institution | undefined {
  return allInstitutions.find((i) => i.id === id)
}

export function getLogoUrl(domain: string, size = 40): string {
  return `https://logo.clearbit.com/${domain}?size=${size}`
}
