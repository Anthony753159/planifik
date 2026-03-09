import { type Node, type Edge } from 'reactflow'
import { computeSuccession, type SuccessionResult, formatEuro } from './succession'
import { getPctUsufruit } from './demembrement'

// ── Types ──

export interface OptimizationAction {
  id: string
  label: string
  description: string
  economie: number
  type: 'assurance-vie' | 'donation' | 'demembrement' | 'testament' | 'clause-beneficiaire'
}

export interface OptimizedScenario {
  avant: SuccessionResult
  apres: SuccessionResult
  actions: OptimizationAction[]
  totalEconomie: number
  protectionsBefore: { label: string; ok: boolean }[]
  protectionsAfter: { label: string; ok: boolean }[]
}

// ── Helpers ──

function parseAmount(s?: string): number {
  if (!s) return 0
  return parseFloat(String(s).replace(/[^\d.,]/g, '').replace(',', '.')) || 0
}

function cloneNodes(nodes: Node[]): Node[] {
  return nodes.map((n) => ({ ...n, data: { ...n.data } }))
}

function cloneEdges(edges: Edge[]): Edge[] {
  return edges.map((e) => ({ ...e }))
}

let _optId = 9000

// ── Optimization engine ──

export function computeOptimizedScenario(nodes: Node[], edges: Edge[]): OptimizedScenario {
  const avant = computeSuccession(nodes, edges)
  const actions: OptimizationAction[] = []

  const optNodes = cloneNodes(nodes)
  const optEdges = cloneEdges(edges)

  const byItem = (id: string) => optNodes.filter((n) => n.data?.itemId === id)
  const moiNode = optNodes.find((n) => n.data?.itemId === 'moi')
  const moiId = moiNode?.id || 'moi-0'

  const enfants = byItem('enfant')
  const conjointNode = optNodes.find((n) => n.data?.itemId === 'conjoint')
  const hasTestament = byItem('testament').length > 0
  const hasAssuranceVie = byItem('contrat-assurance').length > 0
  const immobilierNodes = byItem('bien-immobilier')
  const regimeMatrimonial = (conjointNode?.data?.regimeMatrimonial as string) || ''
  const isConjointUnprotected =
    conjointNode &&
    (regimeMatrimonial === 'pacse' || regimeMatrimonial === 'concubin' || regimeMatrimonial === 'union-libre') &&
    !hasTestament

  // Track which protections are present
  const protectionsBefore = [
    { label: 'Testament', ok: hasTestament },
    { label: 'Assurance-vie', ok: hasAssuranceVie },
    { label: 'Donation anticipée', ok: false },
    { label: 'Démembrement', ok: immobilierNodes.some((n) => n.data?.regime === 'nue-propriete') },
    { label: 'Clause bénéficiaire optimisée', ok: false },
  ]

  // 1. Add testament if missing and partner needs protection
  if (!hasTestament && (conjointNode || enfants.length > 1)) {
    const testamentId = `testament-opt-${_optId++}`
    optNodes.push({
      id: testamentId,
      type: 'protection',
      position: { x: 0, y: 0 },
      data: { label: 'Testament', categoryId: 'protection', itemId: 'testament' },
    })
    optEdges.push({ id: `e-opt-${_optId++}`, source: moiId, target: testamentId })
    if (conjointNode) {
      optEdges.push({ id: `e-opt-${_optId++}`, source: testamentId, target: conjointNode.id })
    }

    const desc = isConjointUnprotected
      ? `Protège votre partenaire (${regimeMatrimonial === 'pacse' ? 'pacsé·e' : 'concubin·e'}) qui n'hérite de rien sans testament`
      : 'Clarifie vos volontés et protège vos héritiers'

    actions.push({
      id: 'add-testament',
      label: 'Rédiger un testament',
      description: desc,
      economie: 0,
      type: 'testament',
    })
  }

  // 2. Assurance-vie — use 152,500€ abatement per beneficiary
  if (!hasAssuranceVie && (enfants.length > 0 || conjointNode) && avant.actifSuccessoral > 50_000) {
    const beneficiaries = [...enfants]
    if (conjointNode) beneficiaries.push(conjointNode)
    const nbBenef = Math.max(beneficiaries.length, 1)
    const capitalSuggested = Math.min(
      avant.actifSuccessoral * 0.3,
      nbBenef * 152_500
    )

    const avId = `contrat-assurance-opt-${_optId++}`
    optNodes.push({
      id: avId,
      type: 'protection',
      position: { x: 0, y: 0 },
      data: {
        label: 'Assurance-vie optimisée',
        categoryId: 'protection',
        itemId: 'contrat-assurance',
        capitalAssure: String(Math.round(capitalSuggested)),
        primesAvant70: String(Math.round(capitalSuggested)),
        primesApres70: '0',
      },
    })
    optEdges.push({ id: `e-opt-${_optId++}`, source: moiId, target: avId })
    for (const b of beneficiaries) {
      optEdges.push({ id: `e-opt-${_optId++}`, source: avId, target: b.id })
    }

    // Reduce patrimoine value to account for AV capital extracted
    // (In reality, AV capital is separate from succession)
    // The economy comes from the 152,500€ abatement per beneficiary
    const potentialAbatement = nbBenef * 152_500
    const estimatedEconomie = Math.round(Math.min(potentialAbatement, capitalSuggested) * 0.20)

    actions.push({
      id: 'add-assurance-vie',
      label: 'Souscrire une assurance-vie',
      description: `${formatEuro(capitalSuggested)} versés avant 70 ans · ${nbBenef} bénéficiaire${nbBenef > 1 ? 's' : ''} · 152 500 € d'abattement chacun`,
      economie: estimatedEconomie,
      type: 'assurance-vie',
    })
  }

  // 3. Donation anticipée — use 100k€ abatement per child
  if (enfants.length > 0 && avant.actifSuccessoral > 100_000) {
    let totalDonation = 0
    let totalEconomieDonation = 0

    for (let i = 0; i < enfants.length; i++) {
      const montantDonation = Math.min(100_000, avant.actifSuccessoral / enfants.length)
      totalDonation += montantDonation
      // Tax saved: what would have been paid on this amount in succession
      totalEconomieDonation += Math.round(montantDonation * avant.effectiveRate)
    }

    if (totalDonation > 0) {
      actions.push({
        id: 'donation-anticipee',
        label: 'Donation anticipée aux enfants',
        description: `${formatEuro(Math.min(100_000, avant.actifSuccessoral / enfants.length))} par enfant (dans l'abattement de 100 000 €, renouvelable tous les 15 ans)`,
        economie: totalEconomieDonation,
        type: 'donation',
      })

      // Reduce patrimoine in optimized scenario
      for (const pn of optNodes.filter((n) => n.data?.categoryId === 'patrimoine')) {
        const val = parseAmount(pn.data?.valeur)
        if (val > 0) {
          const reduction = Math.min(val, totalDonation)
          pn.data.valeur = String(Math.round(val - reduction))
          totalDonation -= reduction
          if (totalDonation <= 0) break
        }
      }
    }
  }

  // 4. Démembrement of real estate
  for (const immo of immobilierNodes) {
    if (immo.data?.regime === 'nue-propriete') continue
    const valeur = parseAmount(immo.data?.valeur)
    if (valeur < 100_000 || enfants.length === 0) continue

    const age = 55 // Assume a common age for estimation
    const pctNP = 1 - getPctUsufruit(age)
    const reduction = valeur - Math.round(valeur * pctNP)
    const economie = Math.round(reduction * avant.effectiveRate)

    // Apply démembrement in optimized nodes
    const optImmo = optNodes.find((n) => n.id === immo.id)
    if (optImmo) {
      optImmo.data.regime = 'nue-propriete'
      optImmo.data.ageUsufruitier = String(age)
    }

    actions.push({
      id: `demembrement-${immo.id}`,
      label: `Démembrement : ${immo.data?.label || 'Bien immobilier'}`,
      description: `Donation en nue-propriété (${Math.round(pctNP * 100)}% de la valeur taxable) · Conservation de l'usufruit`,
      economie,
      type: 'demembrement',
    })
  }

  // 5. Clause bénéficiaire optimization (if AV exists but not connected to all children)
  if (hasAssuranceVie && enfants.length > 0) {
    const avNodes = byItem('contrat-assurance')
    const childIds = new Set(enfants.map((c) => c.id))
    let unconnected = 0
    for (const av of avNodes) {
      const connected = optEdges.filter(
        (e) =>
          (e.source === av.id || e.target === av.id) &&
          (childIds.has(e.source) || childIds.has(e.target))
      )
      const missing = enfants.length - connected.length
      if (missing > 0) {
        unconnected += missing
        // Auto-connect missing children
        for (const child of enfants) {
          const alreadyConnected = connected.some(
            (c) => c.source === child.id || c.target === child.id
          )
          if (!alreadyConnected) {
            optEdges.push({ id: `e-opt-${_optId++}`, source: av.id, target: child.id })
          }
        }
      }
    }
    if (unconnected > 0) {
      actions.push({
        id: 'clause-beneficiaire',
        label: 'Optimiser la clause bénéficiaire',
        description: `Désigner tous les enfants comme bénéficiaires pour maximiser les abattements (152 500 € chacun)`,
        economie: Math.round(unconnected * 152_500 * 0.20),
        type: 'clause-beneficiaire',
      })
    }
  }

  // Compute optimized succession
  const apres = computeSuccession(optNodes, optEdges)
  const totalEconomie = Math.max(0, avant.totalTax - apres.totalTax)

  // Adjust action economies proportionally if total doesn't match
  const sumActionEconomies = actions.reduce((s, a) => s + a.economie, 0)
  if (sumActionEconomies > 0 && totalEconomie > 0 && Math.abs(sumActionEconomies - totalEconomie) > 100) {
    const ratio = totalEconomie / sumActionEconomies
    for (const a of actions) {
      a.economie = Math.round(a.economie * ratio)
    }
  }

  const protectionsAfter = [
    { label: 'Testament', ok: hasTestament || actions.some((a) => a.type === 'testament') },
    { label: 'Assurance-vie', ok: hasAssuranceVie || actions.some((a) => a.type === 'assurance-vie') },
    { label: 'Donation anticipée', ok: actions.some((a) => a.type === 'donation') },
    { label: 'Démembrement', ok: immobilierNodes.some((n) => n.data?.regime === 'nue-propriete') || actions.some((a) => a.type === 'demembrement') },
    { label: 'Clause bénéficiaire optimisée', ok: hasAssuranceVie || actions.some((a) => a.type === 'assurance-vie' || a.type === 'clause-beneficiaire') },
  ]

  return {
    avant,
    apres,
    actions,
    totalEconomie,
    protectionsBefore,
    protectionsAfter,
  }
}
