<script lang="ts">
  // M8 · Aperçu d'un objet (maquettes M8-apercu et M8-theme, lot 12, validées) : aperçu, prix, achat, souhait.
  import { BY_ID, canBuy, OPTIONNELS, daysToEarn, priceOf } from '../../engine/boutique'
  import { buy, setWish, wear } from '../../db/boutique-data'
  import type { Timbre } from '../../engine/sfx-motifs'
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import Leu from '../lei/Leu.svelte'
  import { cri, feedback, playMotif } from '../sfx'
  import { confetti } from '../fx/confetti'
  import { decorSvg, dressAlly, type DecorId, type TenueId } from '../cosmetiques'
  import { allySprite } from '../voyage/assets'
  import Icone from './Icone.svelte'
  import { shopLive } from './store'

  let { id }: { id: string } = $props()
  // Aperçu d'une tenue : le sprite de l'allié recolorié, même si on ne la porte pas encore.
  async function apercuTenue(a: TenueId): Promise<string> {
    const svg = dressAlly(await (await fetch(allySprite(a, 'content'))).text(), a)
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`
  }
  const shop = shopLive()
  let o = $derived(BY_ID.get(id))
  let error = $state('')
  let busy = $state(false)
  let check = $derived(o && $shop ? canBuy(o, $shop.balance, $shop.owned, $shop.gelReserve, $shop.sale) : undefined)
  let owned = $derived(!!o && o.id !== 'gel' && !!$shop?.owned.has(o.id))
  let worn = $derived.by(() => {
    if (!o?.slot || !$shop) return false
    if (o.slot === 'accessoire') return $shop.accessory === o.value
    return $shop.look[o.slot] === o.value
  })

  async function purchase() {
    if (!o || busy) return
    busy = true
    error = ''
    try {
      await buy(o.id)
      feedback('objectif')
    } catch (e) {
      error = (e as Error).message
    } finally {
      busy = false
    }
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
      <SubHead over="Boutique" title={o.nom} back="#/profil/boutique" />
      <span class="bal" aria-label="Solde : {$shop.balance} lei"><Leu size={18} />{$shop.balance.toLocaleString('fr-FR')}</span>
    </div>

    <div class="stage">
      {#if o.slot === 'accessoire'}
        <Cigogne humeur="contente" taille={170} accessoire={o.value} />
        <span class="muted s12">Aperçu sur Barza</span>
      {:else if o.slot === 'theme'}
        <div class="mini theme-{o.value}" role="img" aria-label="Aperçu du thème {o.nom}">
          <b class="mt">Bună seara, Léo</b>
          <div class="frise" aria-hidden="true"></div>
          <div class="mcard"><span class="muted">Objectif du jour</span><b>260 / 400 XP</b><span class="mbar"><span></span></span></div>
          <div class="mbtn">Session du jour</div>
        </div>
      {:else if o.slot === 'frise'}
        <div class="frise big f-{o.value}" aria-hidden="true"></div>
        <span class="muted s12">En haut de chaque écran</span>
      {:else if o.slot === 'timbre'}
        <Icone objet={o} size={64} />
        <button class="btn secondary" onclick={listen}>Écouter</button>
      {:else if o.slot === 'titre'}
        <span class="ttl"><b>Léo</b><span lang="ro">« {o.value} »</span></span>
      {:else if o.slot === 'decor'}
        <span class="dec" aria-hidden="true">{@html decorSvg(o.value as DecorId)}<span class="dec-b"><Cigogne humeur="contente" taille={90} accessoire={null} /></span></span>
        <span class="muted s12">Derrière Barza, sur l’accueil</span>
      {:else if o.slot === 'confettis'}
        <Icone objet={o} size={64} />
        <button class="btn secondary" onclick={() => confetti({ x: innerWidth / 2, y: innerHeight * 0.4 }, 60, undefined, o!.value)}>Voir les confettis</button>
      {:else if o.slot === 'cri'}
        <Icone objet={o} size={64} />
        <button class="btn secondary" onclick={() => cri(o!.value)}>Écouter</button>
      {:else if o.slot === 'cadre'}
        <div class="cadre-p cadre-{o.value}"><Cigogne humeur="contente" taille={110} /></div>
        <span class="muted s12">Autour de ta pastille et de Barza dans le Profil</span>
      {:else if o.slot === 'bulle'}
        <div class="bul bulle-{o.value}"><b lang="ro">Bună ziua, Léo!</b><span>Bonjour, Léo !</span></div>
      {:else if o.slot?.startsWith('tenue_')}
        {#await apercuTenue(o.value as TenueId) then src}<img class="px" {src} alt="" width="112" height="120" />{/await}
        <span class="muted s12">Dans toutes les scènes</span>
      {:else}
        <Icone objet={o} size={72} />
        <span class="muted s12">{$shop.gelReserve ? 'Un gel acheté t’attend déjà en réserve.' : 'Aucun gel acheté en réserve.'}</span>
      {/if}
    </div>

    <div class="info">
      <div class="nh"><h2>{o.nom}</h2>{#if !owned}<span class="pr"><Leu size={18} />{check.price.toLocaleString('fr-FR')}</span>{/if}</div>
      <p>{o.desc}</p>
      {#if owned}
        <p class="ok">Acquis{worn ? ' · tu le portes' : ''}</p>
      {:else if check.ok}
        <div class="card line"><span class="muted">Solde après l’achat</span><span class="pr"><Leu size={14} />{($shop.balance - check.price).toLocaleString('fr-FR')}</span></div>
      {:else if check.why === 'solde'}
        <div class="card miss">
          <div class="line"><span>Il te manque</span><span class="pr"><Leu size={14} />{check.missing}</span></div>
          <span class="bar" aria-hidden="true"><span style:width="{Math.min(100, ($shop.balance / check.price) * 100)}%"></span></span>
          <span class="muted s12">Environ {daysToEarn(check.missing ?? 0, $shop.perDay)} jour{daysToEarn(check.missing ?? 0, $shop.perDay) > 1 ? 's' : ''} à ton rythme habituel</span>
        </div>
      {/if}
      {#if error}<p class="err" role="alert">{error}</p>{/if}
    </div>

    <div class="actions">
      {#if owned && o.slot}
        <button class="btn block" disabled={worn} onclick={() => wear(o!.slot!, o!.value)}>{worn ? 'Porté' : 'Porter'}</button>
        {#if worn && (OPTIONNELS.includes(o.slot))}<button class="btn secondary block" onclick={() => wear(o!.slot!, undefined)}>Retirer</button>{/if}
      {:else if check.ok}
        <button class="btn block" disabled={busy} onclick={purchase}>Acheter pour {check.price.toLocaleString('fr-FR')} lei</button>
      {:else}
        <button class="btn block" disabled>{check.why === 'reserve' ? 'Un gel déjà en réserve' : 'Pas encore assez de lei'}</button>
      {/if}
      {#if !owned && o.id !== 'gel'}
        {#if $shop.wish?.id === o.id}
          <button class="link" onclick={() => setWish(undefined)}>Dans tes souhaits · retirer</button>
        {:else}
          <button class="link" onclick={() => setWish(o!.id)}>Ajouter à mes souhaits</button>
        {/if}
      {/if}
      {#if owned}<a class="link" href="#/profil/vestiaire">Voir le vestiaire →</a>{/if}
    </div>
  </section>
{/if}

<style>
  .dec { position: relative; width: 150px; height: 150px; border-radius: 50%; overflow: hidden; border: 3px solid var(--line); display: block; }
  .dec :global(svg) { width: 100%; height: 100%; display: block; image-rendering: pixelated; }
  .dec-b { position: absolute; inset: 0; display: grid; place-items: end center; }
  .cadre-p { padding: 6px 14px 0; border-radius: 22px; border: 3px solid transparent; }
  .bul { display: flex; flex-direction: column; gap: 3px; background: var(--surface-2); border: 1px solid var(--line); border-radius: 14px; padding: 12px 16px; font-size: 15px; }
  .px { image-rendering: pixelated; }
  .fiche { display: flex; flex-direction: column; gap: 14px; }
  .top { position: relative; }
  .bal { position: absolute; right: 0; top: 6px; display: inline-flex; align-items: center; gap: 6px; background: var(--surface); border: 1px solid var(--ocre); border-radius: 999px; padding: 6px 12px; font-weight: 700; color: var(--ocre); font-size: 15px; }
  .stage { background: var(--surface-2); border-radius: var(--radius); padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 10px; min-height: 200px; justify-content: center; }
  .mini { width: 220px; border-radius: 16px; background: var(--bg); color: var(--text); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 10px; padding: 14px; }
  .mt { font-family: var(--font-title); font-size: 16px; }
  .mcard { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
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
  .link { min-height: 44px; background: none; border: 0; color: var(--ocre); font-weight: 600; font-size: 14px; cursor: pointer; text-align: center; display: flex; align-items: center; justify-content: center; text-decoration: none; }
  .s12 { font-size: 12px; }
</style>
