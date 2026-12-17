<script lang="ts">
  // E3 · Fête accomplie (maquette E3-fin, lot 10) : la fête est marquée faite dès cet écran, souvenir
  // rangé dans le calendrier, XP de la session, et proposition d'ajouter ses mots aux révisions.
  import { onMount } from 'svelte'
  import Cigogne from '../Cigogne.svelte'
  import XpFin from '../xp/XpFin.svelte'
  import { bumpChemin } from '../../db/jour-data'
  import { addFeteWords, completeFete, feteItems, loadFetesContext, parseOccurrence } from '../../db/fetes-data'
  import { go } from '../router.svelte'
  import { feteIcon, fetesLive } from './store'

  let { occKey, firstTry, total, since }: { occKey: string; firstTry: number; total: number; since: Date } = $props()
  const ctx = fetesLive()
  let occ = $derived(parseOccurrence(occKey, $ctx?.birthday))
  let fete = $derived(occ?.fete)
  let words = $derived(fete ? feteItems(fete) : [])
  let already = $derived(!!fete && !!$ctx?.added.has(fete.pack))
  let added = $state<number | undefined>(undefined)

  onMount(() => {
    const o = parseOccurrence(occKey)
    if (!o) return
    // Menu de fête (v0.36) : les mots de la fête sont l'étape 1 du chemin du jour, si c'est bien la fête du menu.
    void loadFetesContext().then(async (c) => {
      if (c.menu?.key === o.key) await bumpChemin('jour')
      await completeFete(o)
    })
  })

  async function add() {
    if (fete) added = await addFeteWords(fete)
  }
</script>

{#if fete}
  <section class="fin">
    <div class="head">
      <span class="label ocre">Fête accomplie</span>
      <h1 lang="ro">{fete.salut.ro}</h1>
      <span class="muted s14">{firstTry} bonne{firstTry > 1 ? 's' : ''} réponse{firstTry > 1 ? 's' : ''} sur {total} du premier coup</span>
    </div>
    <div class="stage">
      <Cigogne humeur="fiere" taille={130} />
      <span class="souvenir"><img src={feteIcon(fete.icone)} alt="Souvenir : {fete.fr}" width="56" height="56" /></span>
    </div>
    <div class="card row"><img class="px" src={feteIcon(fete.icone)} alt="" width="20" height="20" /><span><b>Souvenir : {fete.fr.toLowerCase().startsWith('ton') ? fete.fr.toLowerCase() : fete.fr}</b> <span class="muted">· rangé dans ton calendrier</span></span></div>
    <XpFin {since} />
    {#if already || added !== undefined}
      <div class="card words"><b>{words.length} mots de la fête</b><span class="muted s13">{added ? `${added} mots ajoutés : ils passent en tête de tes nouveaux mots du jour.` : 'Ils sont déjà dans tes révisions.'}</span></div>
      <div class="spacer"></div>
      <button class="btn block big" onclick={() => go('accueil')}>Continuer</button>
    {:else}
      <div class="card words"><b>{words.length} mots de la fête</b>
        <span class="muted s13" lang="ro">{words.slice(0, 5).map((w) => w.ro).join(', ')}…</span>
        <span class="muted s13">Les ajouter à tes révisions ? Ils passent en tête de tes nouveaux mots, au rythme habituel de 10 par jour.</span></div>
      <div class="spacer"></div>
      <button class="btn block big" onclick={add}>Ajouter à mes révisions</button>
      <button class="link" onclick={() => go('accueil')}>Non merci, continuer</button>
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
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; }
  .link { background: none; border: 0; color: var(--text-2); font-size: 14px; min-height: 44px; cursor: pointer; }
</style>
