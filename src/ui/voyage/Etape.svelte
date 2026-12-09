<script lang="ts">
  // A2 · Étape du voyage (maquette A2-etape, lot 9) : l'allié qui t'accueille, le lieu, ce qui est débloqué.
  import SubHead from '../progress/SubHead.svelte'
  import { ALLIES, STAGES } from '../../db/journey-data'
  import { allySprite, bossSprite, iconUrl, speakAlly } from './assets'
  import { journeyLive } from './store'

  let { stageId }: { stageId: string } = $props()
  const j = journeyLive()
  let k = $derived(STAGES.findIndex((s) => s.id === stageId))
  let s = $derived(STAGES[k])
  let reached = $derived(!!$j && k >= 0 && k <= $j.journey.index)
  let who = $derived(s ? ALLIES.get(s.greeting.ally) : undefined)
</script>

<section class="etape">
  {#if s}
    <SubHead over="Le voyage · étape {k + 1}" title={s.name} back="#/accueil/voyage" />
    {#if $j && !reached}
      <p class="muted">Cette étape se débloque à {s.xp.toLocaleString('fr-FR')} XP.</p>
    {:else if $j && who}
      <div class="card hello">
        <img class="ally" src={allySprite(who.id, 'parle')} alt="{who.name} parle" width="88" height="94" />
        <div class="say">
          <span class="who">{who.name} · {who.age}</span>
          <span lang="ro" class="ro">{s.greeting.ro}</span>
          <span class="muted s13">{s.greeting.fr}</span>
          <button class="listen" onclick={() => speakAlly(who.id, s.greeting.ro)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>Écouter
          </button>
        </div>
      </div>
      <p class="intro muted">{s.intro}</p>

      <div class="card list">
        <span class="label">Débloqué à {s.name}</span>
        {#if s.accessory}
          <div class="row"><span class="ico"><img src={iconUrl('sac')} alt="" width="30" height="30" /></span>
            <span class="r-t"><b>Sac de voyage</b><span class="muted s12">accessoire de la cigogne</span></span><span class="tag ok">débloqué</span></div>
        {/if}
        {#each s.allies as a (a)}
          <a class="row" href="#/profil/carnet/{a}"><span class="ico"><img src={iconUrl('carnet')} alt="" width="30" height="30" /></span>
            <span class="r-t"><b>{k === 0 ? ALLIES.get(a)?.name : `${ALLIES.get(a)?.name.split(' ')[0]} dans ton carnet de famille`}</b><span class="muted s12">{k === 0 ? ALLIES.get(a)?.place : 'sa fiche et ses répliques'}</span></span><span class="tag ok">débloqué</span></a>
        {/each}
        {#if s.boss.route}
          <a class="row" href="#/{s.boss.route}"><span class="ico"><img src={bossSprite(s.boss.id)} alt="" width="34" height="38" /></span>
            <span class="r-t"><b>Boss : {s.boss.name}</b><span class="muted s12">{s.boss.topic}</span></span><span class="tag ok">ouvert</span></a>
        {:else}
          <div class="row"><span class="ico"><img src={bossSprite(s.boss.id)} alt="" width="34" height="38" /></span>
            <span class="r-t"><b>Boss : {s.boss.name}</b><span class="muted s12">{s.boss.topic}</span></span><span class="tag">bientôt</span></div>
        {/if}
        <div class="row"><span class="ico"><img src={iconUrl(s.culture.icon)} alt="" width="30" height="30" /></span>
          <span class="r-t"><b>{s.culture.title}</b><span class="muted s12">{s.culture.sub}</span></span><span class="tag">phase 5</span></div>
      </div>
    {/if}
  {:else}
    <SubHead title="Étape inconnue" back="#/accueil/voyage" />
  {/if}
</section>

<style>
  .etape { display: flex; flex-direction: column; gap: 12px; }
  .hello { display: flex; gap: 12px; align-items: flex-end; padding: 14px; }
  .ally { image-rendering: pixelated; flex: none; }
  .say { display: flex; flex-direction: column; gap: 6px; padding-bottom: 6px; min-width: 0; }
  .who { font-size: 12px; color: var(--ocre); font-weight: 600; }
  .ro { font-size: 17px; font-weight: 700; line-height: 1.3; }
  .s13 { font-size: 13px; }
  .s12 { font-size: 12px; }
  .listen { align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 12px; border-radius: 999px; background: var(--surface-2); border: 1px solid var(--line); color: var(--text); font-size: 13px; font-weight: 600; cursor: pointer; }
  .intro { margin: 0; font-size: 14px; line-height: 1.45; }
  .list { padding: 4px 14px; display: flex; flex-direction: column; }
  .label { display: block; padding-top: 8px; font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--line); color: var(--text); text-decoration: none; }
  .row:last-child { border-bottom: 0; }
  .ico { width: 40px; height: 40px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .r-t { flex: 1; display: flex; flex-direction: column; gap: 2px; font-size: 15px; }
  .r-t b { font-weight: 600; }
  .tag { font-size: 11px; font-weight: 700; color: var(--text-2); border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px; white-space: nowrap; }
  .tag.ok { color: #1c140c; background: var(--ocre); border-color: var(--ocre); }
</style>
