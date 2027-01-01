<script lang="ts">
  // E3 · Fête accomplie (maquette E3-fin, lot 10) : la fête est marquée faite dès cet écran, souvenir
  // rangé dans le calendrier, XP de la session, et proposition d'ajouter ses mots aux révisions.
  import Cible from '../Cible.svelte'
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { feteTrophee, type TropheeUp } from '../../db/trophees-data'
  import TropheeGagne from '../trophees/TropheeGagne.svelte'
  import { feteReussie } from '../../engine/skins'
  import { onMount } from 'svelte'
  import Cigogne from '../Cigogne.svelte'
  import XpFin from '../xp/XpFin.svelte'
  import { bumpChemin } from '../../db/jour-data'
  import { addFeteWords, completeFete, feteItems, loadFetesContext, parseOccurrence } from '../../db/fetes-data'
  import { go } from '../router.svelte'
  import { grantFeteChest, type FeteChestStatus } from '../../db/objets-data'
  import { chestImages } from '../origami/chest'
  import { FETE_REUSSIE } from '../../engine/skins'
  import { feteIcon, fetesLive } from './store'

  let { occKey, firstTry, total, since }: { occKey: string; firstTry: number; total: number; since: Date } = $props()
  const ctx = fetesLive()
  let occ = $derived(parseOccurrence(occKey, $ctx?.birthday))
  let fete = $derived(occ?.fete)
  let words = $derived(fete ? feteItems(fete) : [])
  let already = $derived(!!fete && !!$ctx?.added.has(fete.pack))
  let added = $state<number | undefined>(undefined)

  // Coffre de fête (v0.37) : gagné si la fête est réussie (70 % du premier coup), sinon on peut retenter.
  let chest = $state<FeteChestStatus | undefined>()
  let tropheeUps = $state<TropheeUp[]>([])
  const layers = chestImages('fete')

  onMount(() => {
    const o = parseOccurrence(occKey)
    if (!o) return
    // Menu de fête (v0.36) : les mots de la fête sont l'étape 1 du chemin du jour, si c'est bien la fête du menu.
    void loadFetesContext().then(async (c) => {
      if (c.menu?.key === o.key) await bumpChemin('jour')
      await completeFete(o)
      chest = await grantFeteChest(occKey, firstTry, total)
      // Trophée « Le calendrier complet » (v0.47) : fête réussie, comptée une fois par année.
      if (feteReussie(firstTry, total)) tropheeUps = await feteTrophee(o.fete.id, String(o.date.getFullYear()))
    })
  })

  async function add() {
    if (fete) added = await addFeteWords(fete)
  }
</script>

{#if fete}
  <section class="fin">
    <div class="head">
      <span class="label ocre">{t('feteFinFetes.accomplie')}</span>
      <h1 lang={getTargetLang()}><Cible text={fete.salut.ro} /></h1>
      <span class="muted s14">{t('feteFinFetes.bonnes', { n: firstTry, total })}</span>
    </div>
    {#if tropheeUps.length}<TropheeGagne ups={tropheeUps} />{/if}
    <div class="stage">
      <Cigogne humeur="fiere" taille={130} />
      <span class="souvenir"><img src={feteIcon(fete.icone)} alt={t('feteFinFetes.souvenirAlt', { fr: fete.fr })} width="56" height="56" /></span>
    </div>
    <div class="card row"><img class="px" src={feteIcon(fete.icone)} alt="" width="20" height="20" /><span><b>{t('feteFinFetes.souvenir', { fr: fete.fr.toLowerCase().startsWith('ton') ? fete.fr.toLowerCase() : fete.fr })}</b> <span class="muted">{t('feteFinFetes.range')}</span></span></div>
    {#if chest?.kind === 'gagne'}
      <a class="card chest won" href={`#/profil/coffre/${encodeURIComponent(chest.key)}`}>
        <span class="mini" aria-hidden="true"><img src={layers.corps} alt="" /><img src={layers.couvercle} alt="" /></span>
        <span class="c-t"><b>{t('feteFinFetes.coffreGagne')}</b><span class="muted s13">{t('feteFinFetes.coffreGagneSous')}</span></span>
        <span class="btn act">{t('feteFinFetes.ouvrir')}</span>
      </a>
    {:else if chest?.kind === 'rate'}
      <div class="card chest">
        <span class="mini off" aria-hidden="true"><img src={layers.corps} alt="" /><img src={layers.couvercle} alt="" /></span>
        <span class="c-t"><b>{t('feteFinFetes.coffre')}</b><span class="muted s13">{t('feteFinFetes.coffreRate', { seuil: Math.round(FETE_REUSSIE * 100), pct: chest.pct })}</span></span>
        <a class="btn act ghost" href={`#/accueil/fete/${encodeURIComponent(occKey)}`}>{t('feteFinFetes.retenter')}</a>
      </div>
    {/if}
    <XpFin {since} />
    {#if already || added !== undefined}
      <div class="card words"><b>{t('feteFinFetes.motsFete', { n: words.length })}</b><span class="muted s13">{added ? t('feteFinFetes.ajoutes', { n: added }) : t('feteFinFetes.dejaDans')}</span></div>
      <div class="spacer"></div>
      <button class="btn block big" onclick={() => go('accueil')}>{t('feteFinFetes.continuer')}</button>
    {:else}
      <div class="card words"><b>{t('feteFinFetes.motsFete', { n: words.length })}</b>
        <span class="muted s13" lang={getTargetLang()}>{words.slice(0, 5).map((w) => w.text).join(', ')}…</span>
        <span class="muted s13">{t('feteFinFetes.ajouterQ')}</span></div>
      <div class="spacer"></div>
      <button class="btn block big" onclick={add}>{t('feteFinFetes.ajouter')}</button>
      <button class="link" onclick={() => go('accueil')}>{t('feteFinFetes.nonMerci')}</button>
    {/if}
  </section>
{/if}

<style>
  .fin { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px); }
  .head { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding-top: 24px; }
  .head h1 { margin: 0; font-size: 30px; }
  .label { font-size: 13px; font-weight: 700; }
  .ocre { color: var(--ocre); }
  .s14 { font-size: 14px; }
  .s13 { font-size: 13px; }
  .stage { display: flex; justify-content: center; align-items: flex-end; gap: 6px; }
  .souvenir { width: 76px; height: 76px; margin-bottom: 8px; display: grid; place-items: center; background: var(--surface); border: 0; border-radius: 10px; box-shadow: inset 0 0 0 3px var(--surface), inset 0 0 0 4px rgba(239, 106, 92, .55); }
  .souvenir img, .px { image-rendering: pixelated; }
  .row { display: flex; align-items: center; gap: 8px; padding: 10px 14px; font-size: 14px; }
  .words { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; line-height: 1.4; }
  .spacer { flex: 1; }
  .chest { display: flex; align-items: center; gap: 12px; padding: 10px 12px; color: var(--text); text-decoration: none; }
  .chest.won { box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ocre) 60%, transparent); }
  .mini { position: relative; width: 52px; height: 52px; flex: none; }
  .mini img { position: absolute; inset: 0; width: 100%; height: 100%; }
  .mini.off { opacity: .55; }
  .c-t { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; line-height: 1.35; }
  .act { flex: none; width: auto; min-height: 0; padding: 8px 14px; text-decoration: none; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; }
  .link { background: none; border: 0; color: var(--text-2); font-size: 14px; min-height: 44px; cursor: pointer; }
</style>
