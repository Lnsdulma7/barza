<script lang="ts">
  // M8 · Aperçu d'un objet (maquettes M8-apercu et M8-theme, lot 12, validées) : aperçu, prix, achat, souhait.
  import { avecPrenom, phraseAvecPrenom, prenomJoueur } from '../compte/etat.svelte'
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import { BY_ID, canBuy, OPTIONNELS, daysToEarn, priceOf } from '../../engine/boutique'
  import { buy, setWish, wear } from '../../db/boutique-data'
  import type { Timbre } from '../../engine/sfx-motifs'
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import Leu from '../lei/Leu.svelte'
  import { cri, playMotif } from '../sfx'
  import { confetti } from '../fx/confetti'
  import type { TenueId } from '../cosmetiques'
  import { tenueSprite } from '../voyage/assets'
  import Icone from './Icone.svelte'
  import AchatScene from './AchatScene.svelte'
  import { annonceAchat, isFestive } from '../../engine/achat'
  import { tick } from 'svelte'
  import { shopLive } from './store'
  import { getTargetLang } from '../../engine/langs'
  import { sansTraduction } from '../../engine/phrases-langue'

  let { id }: { id: string } = $props()
  const shop = shopLive()
  let o = $derived(BY_ID.get(id))
  let error = $state('')
  let busy = $state(false)
  // Animation d'achat (v0.48) : le solde du bandeau décompte pendant l'animation, « Porter » s'ouvre à la révélation.
  let scene = $state<{ nom: string; prix: number; from: number; festive: boolean; btn: DOMRect } | null>(null)
  let balShown = $state<number | null>(null)
  let announce = $state('')
  let halo = $state(false)
  let stageEl = $state<HTMLElement>()
  let balEl = $state<HTMLElement>()
  let buyBtn = $state<HTMLButtonElement>()
  let porterBtn = $state<HTMLButtonElement>()
  let check = $derived(o && $shop ? canBuy(o, $shop.balance, $shop.owned, $shop.gelReserve, $shop.sale) : undefined)
  let owned = $derived(!!o && o.id !== 'gel' && !!$shop?.owned.has(o.id))
  let worn = $derived.by(() => {
    if (!o?.slot || !$shop) return false
    if (o.slot === 'accessoire') return $shop.accessory === o.value
    return $shop.look[o.slot] === o.value
  })

  async function purchase() {
    if (!o || busy || !$shop || !check?.ok) return
    busy = true
    error = ''
    const festive = isFestive(o, $shop.wish?.id)
    const from = $shop.balance
    const prix = check.price
    const rect = buyBtn?.getBoundingClientRect()
    try {
      await buy(o.id)
    } catch (e) {
      error = (e as Error).message
      busy = false
      return
    }
    announce = annonceAchat(o.nom, from - prix)
    if (stageEl && balEl && rect) {
      balShown = from
      scene = { nom: o.nom, prix, from, festive, btn: rect }
    } else busy = false
  }
  /** Révélation : « Porter » devient utilisable et reçoit le focus (le bouton Acheter a disparu). */
  async function revealed() {
    busy = false
    halo = true
    await tick()
    porterBtn?.focus({ preventScroll: true })
    setTimeout(() => { halo = false }, 1900)
  }
  const listen = () => {
    if (!o) return
    playMotif('juste', o.value as Timbre)
    setTimeout(() => playMotif('combo', o!.value as Timbre), 500)
  }
</script>

{#if o && $shop && check}
  <section class="fiche">
    <div class="top">
      <SubHead over={t('objetFiche.boutique')} title={o.nom} back="#/profil/boutique" />
      <span class="bal" bind:this={balEl} aria-label={t('boutique.soldeAria', { n: balShown ?? $shop.balance })}><Leu size={18} />{(balShown ?? $shop.balance).toLocaleString(localeOf())}</span>
    </div>

    <div class="stage" bind:this={stageEl}>
      {#if o.slot === 'accessoire'}
        <Cigogne humeur="contente" taille={170} accessoire={o.value} />
        <span class="muted s12">{t('objetFiche.apercuBarza')}</span>
      {:else if o.slot === 'theme'}
        <div class="mini theme-{o.value}" role="img" aria-label={t('objetFiche.apercuTheme', { nom: o.nom })}>
          <b class="mt" lang={getTargetLang()}>{phraseAvecPrenom('bonjourNom')}</b>
          <div class="frise" aria-hidden="true"></div>
          <div class="mcard"><span class="muted">{t('objetFiche.objectif')}</span><b>{t('objetFiche.xp')}</b><span class="mbar"><span></span></span></div>
          <div class="mbtn">{t('objetFiche.vocabulaire')}</div>
        </div>
      {:else if o.slot === 'frise'}
        <div class="frise big f-{o.value}" aria-hidden="true"></div>
        <span class="muted s12">{t('objetFiche.hautEcran')}</span>
      {:else if o.slot === 'timbre'}
        <Icone objet={o} size={64} />
        <button class="btn secondary" onclick={listen}>{t('objetFiche.ecouter')}</button>
      {:else if o.slot === 'titre'}
        <span class="ttl"><b>{prenomJoueur() ?? t('compte.monProfil')}</b><span lang="ro">« {o.value} »</span></span>
      {:else if o.slot === 'confettis'}
        <Icone objet={o} size={64} />
        <button class="btn secondary" onclick={() => confetti({ x: innerWidth / 2, y: innerHeight * 0.4 }, 60, undefined, o!.value)}>{t('objetFiche.voirConfettis')}</button>
      {:else if o.slot === 'cri'}
        <Icone objet={o} size={64} />
        <button class="btn secondary" onclick={() => cri(o!.value)}>{t('objetFiche.ecouter')}</button>
      {:else if o.slot === 'cadre'}
        <div class="cadre-p cadre-{o.value}"><Cigogne humeur="contente" taille={110} /></div>
        <span class="muted s12">{t('objetFiche.autourProfil')}</span>
      {:else if o.slot === 'bulle'}
        <div class="bul bulle-{o.value}"><b lang={getTargetLang()}>{phraseAvecPrenom('bonjourNom')}</b>{#if !sansTraduction()}<span>{avecPrenom('objetFiche.bulleFr')}</span>{/if}</div>
      {:else if o.slot?.startsWith('tenue_')}
        <img class="px" src={tenueSprite(o.value as TenueId)} alt="" width="112" height="120" />
        <span class="muted s12">{t('objetFiche.toutesScenes')}</span>
      {:else}
        <Icone objet={o} size={72} />
        <span class="muted s12">{$shop.gelReserve ? t('objetFiche.gelReserve') : t('objetFiche.gelAucun')}</span>
      {/if}
    </div>

    <div class="info">
      <div class="nh"><h2>{o.nom}</h2>{#if !owned}<span class="pr"><Leu size={18} />{check.price.toLocaleString(localeOf())}</span>{/if}</div>
      <p>{o.desc}</p>
      {#if owned}
        <p class="ok">{worn ? t('objetFiche.acquisPorte') : t('objetFiche.acquis')}</p>
      {:else if check.ok}
        <div class="card line"><span class="muted">{t('objetFiche.soldeApres')}</span><span class="pr"><Leu size={14} />{($shop.balance - check.price).toLocaleString(localeOf())}</span></div>
      {:else if check.why === 'solde'}
        <div class="card miss">
          <div class="line"><span>{t('objetFiche.ilTeManque')}</span><span class="pr"><Leu size={14} />{check.missing}</span></div>
          <span class="bar" aria-hidden="true"><span style:width="{Math.min(100, ($shop.balance / check.price) * 100)}%"></span></span>
          <span class="muted s12">{t('objetFiche.jours', { n: daysToEarn(check.missing ?? 0, $shop.perDay) })}</span>
        </div>
      {/if}
      {#if error}<p class="err" role="alert">{error}</p>{/if}
    </div>

    <div class="actions">
      {#if owned && o.slot}
        <button class="btn block" class:halo bind:this={porterBtn} disabled={worn || busy} onclick={() => wear(o!.slot!, o!.value)}>{worn ? t('objetFiche.porte') : t('objetFiche.porter')}</button>
        {#if worn && (OPTIONNELS.includes(o.slot))}<button class="btn secondary block" onclick={() => wear(o!.slot!, undefined)}>{t('objetFiche.retirer')}</button>{/if}
      {:else if check.ok}
        <button class="btn block" bind:this={buyBtn} disabled={busy} onclick={purchase}>{t('objetFiche.acheter', { n: check.price.toLocaleString(localeOf()) })}</button>
      {:else}
        <button class="btn block" disabled>{check.why === 'reserve' ? t('objetFiche.gelDejaReserve') : t('objetFiche.pasAssez')}</button>
      {/if}
      {#if !owned && o.id !== 'gel'}
        {#if $shop.wish?.id === o.id}
          <button class="link" onclick={() => setWish(undefined)}>{t('objetFiche.souhaitRetirer')}</button>
        {:else}
          <button class="link" onclick={() => setWish(o!.id)}>{t('objetFiche.souhaitAjouter')}</button>
        {/if}
      {/if}
      {#if owned}<a class="link" href="#/profil/vestiaire">{t('objetFiche.voirVestiaire')}</a>{/if}
    </div>
  </section>
{/if}
{#if scene && o}
  <AchatScene nom={scene.nom} prix={scene.prix} from={scene.from} festive={scene.festive} btn={scene.btn} stage={stageEl!} bal={balEl!}
    onbal={(n) => (balShown = n)} onreveal={revealed} ondone={() => { scene = null; balShown = null; busy = false }} />
{/if}
<p class="sr" role="status" aria-live="polite">{announce}</p>

<style>
  .cadre-p { padding: 6px 14px 0; border-radius: 18px; border: 3px solid transparent; }
  .bul { display: flex; flex-direction: column; gap: 3px; background: var(--surface-2); border: 0; border-radius: 18px; padding: 12px 16px; font-size: 15px; }
  .px { image-rendering: pixelated; }
  .fiche { display: flex; flex-direction: column; gap: 14px; }
  .top { position: relative; }
  /* Réserve la place du solde : un nom long passe sur deux lignes au lieu de glisser dessous. */
  .top :global(.head) { padding-right: 112px; }
  .top :global(.titles) { min-width: 0; }
  .top :global(.head h1) { line-height: 1.15; overflow-wrap: anywhere; }
  .bal { position: absolute; right: 0; top: 6px; display: inline-flex; align-items: center; gap: 6px; background: var(--surface); border: 0; border-radius: 999px; padding: 6px 12px; font-weight: 700; color: var(--ocre); font-size: 15px; }
  .stage { background: var(--surface-2); border-radius: var(--radius); padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 10px; min-height: 200px; justify-content: center; }
  .mini { width: 220px; border-radius: 18px; background: var(--bg); color: var(--text); border: 0; display: flex; flex-direction: column; gap: 10px; padding: 14px; }
  .mt { font-family: var(--font-title); font-size: 16px; }
  .mcard { background: var(--surface); border: 0; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
  .mbar { height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .mbar span { display: block; width: 65%; height: 100%; background: var(--accent); }
  .mbtn { background: var(--accent-btn); color: #fff; border-radius: 10px; padding: 10px; font-family: var(--font-title); font-weight: 700; font-size: 14px; }
  .frise.big { width: 100%; height: 16px; background-size: 16px 16px; }
  .ttl { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 22px; font-family: var(--font-title); }
  .ttl span { font-size: 15px; color: var(--ocre); font-family: var(--font-text); font-weight: 600; }
  .info { display: flex; flex-direction: column; gap: 8px; }
  .nh { display: flex; align-items: center; gap: 8px; }
  .nh h2 { flex: 1; margin: 0; font-size: 22px; }
  .pr { display: inline-flex; align-items: center; gap: 5px; font-weight: 700; color: var(--ocre); }
  p { margin: 0; font-size: 15px; line-height: 1.45; }
  .ok { color: var(--juste); font-weight: 600; }
  .err { color: var(--accent); }
  .line { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; font-size: 14px; }
  .miss { padding: 10px 14px; display: flex; flex-direction: column; gap: 6px; }
  .miss .line { padding: 0; }
  .bar { height: 8px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .actions { display: flex; flex-direction: column; gap: 10px; align-items: stretch; }
  .link { min-height: 44px; background: none; border: 0; color: var(--text); font-weight: 600; font-size: 14px; cursor: pointer; text-align: center; display: flex; align-items: center; justify-content: center; text-decoration: none; }
  .s12 { font-size: 12px; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; margin: 0; }
  /* Halo de « Porter » à la révélation : pseudo-élément animé en transform/opacité seulement. */
  .btn { position: relative; }
  .halo::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 3px solid #ffd27a; pointer-events: none; animation: halo .9s ease-out 2; }
  @keyframes halo { from { transform: scale(1); opacity: .9; } to { transform: scale(1.08, 1.4); opacity: 0; } }
  :global(.reduce-motion) .halo::after { animation: none; opacity: 0; }
</style>
