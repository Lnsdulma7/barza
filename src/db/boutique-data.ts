// Boutique et vestiaire côté base locale (v0.12.7). Un achat = une ligne `lei:achat` négative dans `xpLog`
// (clé unique `achat:<objet>`, ou `achat:gel:<horodatage>` pour le gel, consommable). Ce qu'on porte va dans
// le profil (`accessory`, `look`). Pas de nouvelle table, pas de migration de sauvegarde.
import { BY_ID, canBuy, CATALOGUE, DEFAULT_LOOK, saleOfDay, type Emplacement, type Objet } from '../engine/boutique'
import { dayKey } from '../engine/xp'
import { msg } from '../i18n/lazy'
import { db, DEFAULT_PROFILE, type BarzaDB, type Profile } from './db'
import { STAGES } from './journey-data'
import { leiBalance, LEI_PREFIX } from './lei-data'
import { loadXpContext } from './xp-data'
import { exploitAccessories } from './succes-data'

export interface Gagne { value: string; nom: string; origine: string }

export interface ShopContext {
  balance: number
  /** Objets du catalogue acquis (ids). */
  owned: Set<string>
  /** Accessoires gagnés par exploits (voyage…), rangés au vestiaire avec les achats. */
  earned: Gagne[]
  sale?: Objet
  gelReserve: number
  wish?: Objet
  /** Lei gagnés par jour, en moyenne sur 7 jours (estimation « encore X jours »). */
  perDay: number
  accessory?: string
  look: { theme: string; frise: string; timbre: string; titre?: string; confettis?: string; cri?: string; cadre?: string; bulle?: string; tenue_lilia?: string; tenue_nicu?: string; tenue_bunica?: string }
}

export async function loadShop(now = new Date(), base: BarzaDB = db): Promise<ShopContext> {
  const [log, profile, achievements, xp] = await Promise.all([
    base.xpLog.toArray(), base.profile.get('me'), base.achievements.toArray(), loadXpContext(now, base),
  ])
  const lei = log.filter((e) => e.reason.startsWith(LEI_PREFIX))
  const balance = lei.reduce((n, e) => n + e.amount, 0)
  const owned = new Set(lei.filter((e) => e.reason === 'lei:achat' && e.itemId && e.itemId !== 'gel').map((e) => e.itemId!))
  const seen = new Set(achievements.map((a) => a.id))
  const earned: Gagne[] = STAGES.filter((s) => s.accessory && seen.has(`etape:${s.id}`)).map((s) => ({ value: s.accessory!, nom: msg('accessoires.sac.nom'), origine: msg('boutiqueMoteur.gagneA', { ville: s.name }) }))
  // v0.15 : accessoires d'exploit gagnés (succès, rang C1, mărțișor en mars).
  for (const x of await exploitAccessories(now, base)) if (x.earned) earned.push({ value: x.value, nom: x.nom, origine: x.origine })
  const week = now.getTime() - 7 * 86_400_000
  const perDay = Math.round(lei.filter((e) => e.amount > 0 && e.reason !== 'lei:etape' && e.reason !== 'lei:palier' && e.at.getTime() >= week).reduce((n, e) => n + e.amount, 0) / 7)
  const p: Profile = { ...DEFAULT_PROFILE, ...profile }
  return {
    balance,
    owned,
    earned,
    sale: saleOfDay(dayKey(now), owned),
    gelReserve: xp.streak.boughtLeft,
    wish: p.wish ? BY_ID.get(p.wish) : undefined,
    perDay,
    accessory: p.accessory,
    look: { ...DEFAULT_LOOK, ...p.look },
  }
}

/** Achat : vérifie le solde et la possession dans la même transaction. Renvoie le prix payé. */
export async function buy(id: string, now = new Date(), base: BarzaDB = db): Promise<number> {
  const o = BY_ID.get(id)
  if (!o) throw new Error(`Objet inconnu : ${id}`)
  const shop = await loadShop(now, base)
  return base.transaction('rw', [base.xpLog, base.profile], async () => {
    const balance = await leiBalance(base)
    const check = canBuy(o, balance, shop.owned, shop.gelReserve, shop.sale)
    if (!check.ok) throw new Error(check.why === 'solde' ? 'Pas assez de lei.' : check.why === 'reserve' ? 'Tu as déjà un gel en réserve.' : 'Déjà acquis.')
    const key = o.id === 'gel' ? `achat:gel:${now.getTime()}` : `achat:${o.id}`
    await base.xpLog.add({ at: now, amount: -check.price, reason: 'lei:achat', itemId: o.id, key })
    // Un souhait exaucé disparaît de la liste.
    const profile = await base.profile.get('me')
    if (profile?.wish === o.id) await base.profile.update('me', { wish: undefined })
    return check.price
  })
}

/** Porte (ou retire, `value` absent) un objet acquis dans un emplacement du vestiaire. */
export async function wear(slot: Emplacement, value: string | undefined, base: BarzaDB = db): Promise<void> {
  const profile = { ...DEFAULT_PROFILE, ...(await base.profile.get('me')) }
  if (slot === 'accessoire') {
    await base.profile.put({ ...profile, accessory: value })
    return
  }
  await base.profile.put({ ...profile, look: { ...profile.look, [slot]: value } })
}

export async function setWish(id: string | undefined, base: BarzaDB = db): Promise<void> {
  const profile = { ...DEFAULT_PROFILE, ...(await base.profile.get('me')) }
  await base.profile.put({ ...profile, wish: id })
}

/** Objets d'un emplacement que l'on peut porter : défaut gratuit, achats, accessoires gagnés. */
export function wearable(slot: Emplacement, shop: ShopContext): { value: string; nom: string; origine?: string }[] {
  const bought = CATALOGUE.filter((o) => o.slot === slot && shop.owned.has(o.id)).map((o) => ({ value: o.value, nom: o.nom }))
  if (slot === 'accessoire') return [...shop.earned.map((g) => ({ value: g.value, nom: g.nom, origine: g.origine })), ...bought]
  if (slot === 'theme') return [{ value: 'broderie', nom: msg('vestiaire.themeBroderie') }, { value: 'ivoire', nom: msg('vestiaire.themeIvoire') }, ...bought]
  if (slot === 'frise') return [{ value: 'damier', nom: msg('vestiaire.vide.frise') }, ...bought]
  if (slot === 'timbre') return [{ value: 'bois', nom: msg('vestiaire.vide.timbre') }, ...bought]
  return bought
}
