<script lang="ts">
  // L2 · Liste des histoires (lot 18) : niveau B1 (B2 et C1 à venir), état de chaque histoire.
  import { STORIES } from '../../db/histoires-data'
  import { wordCount } from '../../engine/histoires'
  import SubHead from '../progress/SubHead.svelte'
  import { allySprite } from '../voyage/assets'
  import { storiesLive } from './store'

  const progress = storiesLive()
</script>

<section class="list">
  <SubHead title="Histoires" subtitle="Lis, écoute, puis réponds à 4 questions." back="#/lire" />
  <div class="levels" role="tablist" aria-label="Niveau">
    <span class="lv on" role="tab" aria-selected="true">B1</span>
    <span class="lv" role="tab" aria-selected="false" aria-disabled="true">B2 · bientôt</span>
    <span class="lv" role="tab" aria-selected="false" aria-disabled="true">C1 · bientôt</span>
  </div>
  {#each STORIES as s (s.id)}
    {@const p = $progress?.[s.id]}
    {@const state = p?.doneAt ? 'lu' : p && (p.pos > 0 || p.touched.length) ? 'cours' : 'neuf'}
    <a class="story" class:cours={state === 'cours'} href={`#/lire/histoire/${s.id}`}>
      <span class="av"><img src={allySprite(s.ally)} alt="" width="40" height="43" /></span>
      <span class="col">
        <span class="t" lang="ro">{s.title}</span>
        <span class="muted s13">{s.titleFr}</span>
        <span class="muted s12">{s.where} · {wordCount(s)} mots</span>
      </span>
      {#if state === 'lu'}
        <span class="ok"><span class="dot" aria-hidden="true">✓</span>{p?.best ?? 0}/4</span>
      {:else if state === 'cours'}
        <span class="enc">En cours</span>
      {:else}
        <span class="new">nouveau</span>
      {/if}
    </a>
  {/each}
</section>

<style>
  .list { display: flex; flex-direction: column; gap: 8px; }
  .levels { display: flex; gap: 8px; margin: 6px 0 4px; }
  .lv { font-size: 13px; font-weight: 600; color: var(--text-2); border: 1px solid var(--line); border-radius: 99px; padding: 6px 14px; }
  .lv.on { background: var(--accent-btn); color: #fff; border-color: var(--accent-btn); font-weight: 700; }
  .story { display: flex; gap: 12px; align-items: center; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; color: var(--text); text-decoration: none; }
  .story.cours { border-color: var(--ocre); }
  .av { width: 50px; height: 54px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .av img { image-rendering: pixelated; }
  .col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
  .t { font-size: 16px; font-weight: 700; }
  .s13 { font-size: 13px; } .s12 { font-size: 12px; }
  .ok { display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 700; color: var(--juste); }
  .dot { width: 18px; height: 18px; border-radius: 99px; background: var(--juste); color: var(--bg); display: grid; place-items: center; font-size: 11px; }
  .enc { font-size: 12px; font-weight: 700; color: var(--ocre); }
  .new { font-size: 11px; font-weight: 700; color: var(--ocre); border: 1px solid var(--ocre); border-radius: 6px; padding: 1px 6px; }
</style>
