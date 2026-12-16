<script lang="ts">
  // Accueil : « Un mot de chez nous » (avis du designer, VALIDÉ par Léo le 2026-12-16). Un mot moldave (MD) par jour,
  // avec sa phrase et sa note. Lecture seule : pas d'XP, pas de score. Pris dans les packs installés.
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { dayKey } from '../../engine/xp'
  import { motDuJour, motsMD } from '../../engine/motdujour'
  import { canSpeak, speakRo } from '../speech'
  import { reveal } from '../reveal'

  const mot = liveQuery(async () => {
    const packs = await db.packs.toArray()
    return motDuJour(motsMD(packs.flatMap((p) => p.data.items)), dayKey(new Date()))
  })
  let ex = $derived($mot?.examples[0])
  let aConfirmer = $derived($mot?.review?.status === 'natif-requis')
</script>

{#if $mot && ex}
  <span class="lab" use:reveal>Un mot de chez nous</span>
  <div class="mot" use:reveal>
    <div class="top">
      <div class="w">
        <span class="ro" lang="ro">{$mot.ro}<span class="md">MD</span></span>
        <span class="fr">{$mot.fr}</span>
      </div>
      {#if canSpeak()}
        <button class="ear" aria-label="Écouter {$mot.ro}" onclick={() => speakRo($mot!.ro)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>
        </button>
      {/if}
    </div>
    <p class="ex" lang="ro">{ex.ro}<small>{ex.fr}</small></p>
    <p class="note">{$mot.md?.note}</p>
    {#if aConfirmer}<p class="nat">Usage à confirmer auprès d’un locuteur natif.</p>{/if}
  </div>
{/if}

<style>
  .lab { margin-top: 34px; margin-bottom: -4px; font-size: 17px; font-weight: 700; color: var(--text); }
  .mot { background: var(--surface); border-radius: 18px; padding: 18px 18px 16px; display: flex; flex-direction: column; gap: 10px; }
  .top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
  .w { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .ro { font-family: var(--font-title); font-size: 30px; font-weight: 800; line-height: 1.1; overflow-wrap: anywhere; }
  .md { font-family: var(--font-body, inherit); font-size: 12px; font-weight: 800; color: #2b1d08; background: var(--ocre); border-radius: 999px; padding: 2px 8px; margin-left: 8px; vertical-align: middle; }
  .fr { font-size: 15px; color: var(--text-2); }
  .ear { width: 48px; height: 48px; flex: none; border-radius: 999px; border: 0; background: var(--surface-2); display: grid; place-items: center; box-shadow: 0 3px 0 color-mix(in srgb, var(--bg) 70%, #000); cursor: pointer; }
  .ear:active { transform: translateY(2px); box-shadow: none; }
  .ex { margin: 0; font-size: 15px; line-height: 1.45; }
  .ex small { display: block; color: var(--text-2); font-size: 13.5px; margin-top: 2px; }
  .note { margin: 0; font-size: 13.5px; line-height: 1.45; color: var(--ocre); }
  .nat { margin: 0; font-size: 12.5px; color: var(--text-2); }
</style>
