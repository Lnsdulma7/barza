<script lang="ts">
  // U1 · Succès et U2 · fiche d'un succès (lot 16, VALIDÉ le 2026-12-11).
  import { onMount } from 'svelte'
  import { loadSucces, syncSucces, ACCESSOIRES_EXPLOIT, type SuccesView } from '../../db/succes-data'
  import { achievementId, FAMILLES, mesure, LEI_NIVEAU, NIVEAU_FR, progressOf, SUCCES, TOTAL_BADGES, type Niveau, type Succes } from '../../engine/succes'
  import SubHead from '../progress/SubHead.svelte'
  import Icone from '../boutique/Icone.svelte'
  import Leu from '../lei/Leu.svelte'
  import { badgeUrl, TIER_COLOR } from './assets'

  let view = $state<SuccesView | undefined>()
  let open = $state<Succes | undefined>()
  onMount(async () => {
    await syncSucces()
    view = await loadSucces()
  })
  const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
</script>

<section class="succes">
  <SubHead over="Profil" title="Succès" />
  {#if view}
    <div class="card top">
      <img class="px" src={badgeUrl('exploit', 2)} alt="" width="40" height="40" />
      <span class="grow">
        <b>{view.count} badge{view.count > 1 ? 's' : ''} sur {TOTAL_BADGES}</b>
        <span class="bar" aria-hidden="true"><span style:width="{(view.count / TOTAL_BADGES) * 100}%"></span></span>
        <span class="muted s12">16 succès × bronze, argent, or · 10, 25 ou 50 lei chacun · {view.lei} lei gagnés</span>
      </span>
    </div>
    {#each FAMILLES as f (f.id)}
      <span class="label sec">{f.nom}</span>
      {#each SUCCES.filter((s) => s.famille === f.id) as s (s.id)}
        {@const v = view.stats[s.stat]}
        {@const p = progressOf(s, v)}
        <button class="card row" onclick={() => (open = s)}>
          <span class="ico"><img class="px" src={badgeUrl(s.famille, p.niveau)} alt="" width="40" height="40" /></span>
          <span class="grow">
            <span class="hd"><b>{s.nom}</b>{#if p.niveau >= 0}<span class="lvl" style:color={TIER_COLOR[p.niveau]}>{NIVEAU_FR[p.niveau as Niveau]}</span>{/if}</span>
            <span class="bar" aria-hidden="true"><span style:width="{p.ratio * 100}%" style:background={p.niveau >= 0 ? TIER_COLOR[p.niveau] : undefined}></span></span>
            <span class="muted s12">{p.next ? `${v} / ${p.next} ${mesure(s, p.next)}` : `Terminé · ${v} ${mesure(s, v)}`}</span>
            {#if s.accessoire && p.next && p.niveau + 1 === s.accessoire.niveau}<span class="ocre s12">Au niveau {NIVEAU_FR[s.accessoire.niveau].toLowerCase()} : {ACCESSOIRES_EXPLOIT[s.accessoire.value].nom}</span>{/if}
          </span>
        </button>
      {/each}
    {/each}
  {:else}
    <p class="muted">Calcul des succès…</p>
  {/if}
</section>

{#if open && view}
  {@const s = open}
  {@const v = view.stats[s.stat]}
  {@const p = progressOf(s, v)}
  <div class="scrim" role="presentation" onclick={() => (open = undefined)}></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-label={s.nom}>
    <div class="grip" aria-hidden="true"></div>
    <div class="sh-top">
      <img class="px" src={badgeUrl(s.famille, p.niveau)} alt="Badge {s.nom}" width="64" height="64" />
      <span class="grow"><span class="label">{FAMILLES.find((f) => f.id === s.famille)?.nom}</span><h2>{s.nom}</h2><span class="muted s13">{s.aide}</span></span>
    </div>
    {#if p.next}
      <span class="bar" aria-hidden="true"><span style:width="{p.ratio * 100}%" style:background={p.niveau >= 0 ? TIER_COLOR[p.niveau] : undefined}></span></span>
      <span class="s13">{v} / {p.next} {mesure(s, p.next)} · encore {p.next - v} pour {NIVEAU_FR[(p.niveau + 1) as Niveau].toLowerCase()}</span>
    {/if}
    <div class="tiers">
      {#each [0, 1, 2] as n}
        {@const at = view.got.get(achievementId(s.id, n as Niveau))}
        <div class="tier" class:dim={!at}>
          <img class="px" src={badgeUrl(s.famille, n)} alt="" width="40" height="40" />
          <span class="grow">
            <b style:color={TIER_COLOR[n]}>{NIVEAU_FR[n]} · {s.seuils[n]} {mesure(s, s.seuils[n])}</b>
            <span class="s13 lei"><Leu size={16} /> +{LEI_NIVEAU[n]} lei</span>
            {#if s.accessoire?.niveau === n}<span class="s13 ocre acc"><Icone objet={{ icone: s.accessoire.value }} size={20} /> + {ACCESSOIRES_EXPLOIT[s.accessoire.value].nom} pour Barza</span>{/if}
          </span>
          {#if at}<span class="ok s12">Obtenu le {fmt(at)}</span>{/if}
        </div>
      {/each}
    </div>
    <span class="muted s12">Les succès ne rapportent pas d’XP : ils comptent ce que tu sais, pas le temps passé.</span>
    <button class="btn secondary block" onclick={() => (open = undefined)}>Fermer</button>
  </div>
{/if}

<style>
  .succes { display: flex; flex-direction: column; gap: 8px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); padding-bottom: env(safe-area-inset-bottom); }
  .top { display: flex; align-items: center; gap: 12px; padding: 12px 14px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); padding-top: 8px; }
  .label.sec { font-size: 17px; color: var(--text); padding-top: 14px; }
  .row { display: flex; gap: 12px; align-items: center; padding: 10px 12px; text-align: left; color: var(--text); font: inherit; width: 100%; cursor: pointer; }
  .ico { width: 48px; height: 48px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .px { image-rendering: pixelated; flex: none; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
  .hd { display: flex; justify-content: space-between; gap: 8px; }
  .hd b { font-size: 15px; }
  .lvl { font-size: 12px; font-weight: 700; }
  .bar { display: block; height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .ocre { color: var(--ocre); }
  .ok { color: #8fc489; font-weight: 700; white-space: nowrap; }
  .s12 { font-size: 12px; }
  .s13 { font-size: 13px; line-height: 1.4; }
  .scrim { position: fixed; inset: 0; background: rgba(10, 7, 5, .6); z-index: 40; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 41; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(18px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; max-height: 88dvh; overflow: auto; max-width: 560px; margin: 0 auto; }
  .grip { width: 40px; height: 4px; background: var(--line); border-radius: 999px; margin: 0 auto 4px; }
  .sh-top { display: flex; gap: 14px; align-items: center; }
  .sh-top h2 { margin: 0; font-size: 22px; }
  .tier { display: flex; gap: 12px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--line); }
  .tier.dim { opacity: .6; }
  .lei, .acc { display: flex; align-items: center; gap: 6px; }
</style>
