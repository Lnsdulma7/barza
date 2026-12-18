<script lang="ts">
  // A1 · Le voyage, version « tableau en tuiles » (maquette M3, lot 21, VALIDÉE le 2026-12-13) :
  // la ville en cours en grand, puis le super boss, les souvenirs du frère, l'itinéraire, la ville suivante,
  // les boss d'Apprendre et l'allié de l'étape. Histoire A « Le nid vide ».
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { ALLIES, STAGES } from '../../db/journey-data'
  import { QUETE } from '../../db/quete-data'
  import { GRAM_BOSS_BY_ID } from '../../engine/boss'
  import { CONJ_BOSS_TEMPS_BY_ID } from '../../engine/conj-boss'
  import { cityOf, openStageIndex, souvenirsFound, superBossAchievement } from '../../engine/quete'
  import Cigogne from '../Cigogne.svelte'
  import SubHead from '../progress/SubHead.svelte'
  import { allySprite, bossSprite } from './assets'
  import Decor from './Decor.svelte'
  import { fmt, journeyLive } from './store'

  const j = journeyLive()
  const ach = liveQuery(() => db.achievements.toArray())
  let p = $derived($j?.journey)
  let beaten = $derived(new Set(QUETE.cities.filter((c) => ($ach ?? []).some((a) => a.id === superBossAchievement(c.superBoss.id))).map((c) => c.superBoss.id)))
  // La ville ouverte : l'XP de l'étape ET le super boss de la précédente (VALIDÉ le 2026-12-13).
  let cur = $derived(p ? openStageIndex(QUETE, p.index, beaten) : 0)
  let xpOk = $derived(!!p && (cur >= STAGES.length - 1 || p.index > cur))
  let stage = $derived(STAGES[cur])
  let next = $derived(STAGES[cur + 1])
  let city = $derived(cityOf(QUETE, stage?.id ?? ''))
  let souv = $derived(new Set(souvenirsFound(QUETE, beaten)))
  let retrouve = $derived(beaten.has(QUETE.cities[QUETE.cities.length - 1].superBoss.id))
  let apprendreRoute = $derived(!city ? undefined : CONJ_BOSS_TEMPS_BY_ID.has(city.apprendreBoss.id) ? `apprendre/conjugaisons/boss-temps/${city.apprendreBoss.id}` : GRAM_BOSS_BY_ID.has(city.apprendreBoss.id) ? `apprendre/grammaire/boss/${city.apprendreBoss.id}` : undefined)
  let who = $derived(stage ? ALLIES.get(stage.greeting.ally) : undefined)
</script>

<section class="voyage">
  <SubHead over="Accueil" title="Sur la piste de {QUETE.story.brother}" back="#/accueil" />

  {#if p && $j && stage && city}
    <div class="grid">
      <!-- Ville en cours -->
      <a class="tile hero" href="#/accueil/etape/{stage.id}" aria-label="{stage.name}, étape {cur + 1} sur {STAGES.length} : continuer">
        <div class="scene"><Decor ville={stage.id} /></div>
        <div class="stork"><Cigogne humeur="contente" taille={74} /></div>
        <span class="chip">Étape {cur + 1} sur {STAGES.length}</span>
        <div class="heroTxt">
          <span class="city">{stage.name}</span>
          <span class="sm">{p.next ? `${fmt($j.xp)} / ${fmt(p.next.xp)} XP` : `${fmt($j.xp)} XP`}</span>
          <span class="go">Continuer</span>
        </div>
      </a>

      {#if retrouve}
        <div class="tile finale" role="status">
          <span class="kick red">Retrouvailles</span>
          <div class="fr"><Cigogne humeur="fiere" taille={56} /><p><b>{QUETE.story.brother}</b> : « {QUETE.story.finale.ro} »<br /><i>{QUETE.story.finale.fr}</i></p></div>
        </div>
      {/if}

      <!-- Super boss -->
      <div class="tile sup">
        <span class="kick red">Super boss</span>
        <img class="px" src={bossSprite(city.superBoss.id)} alt={city.superBoss.name} width="64" height="69" />
        <span><b class="nm">{city.superBoss.name}</b><span class="sm muted">garde : {city.superBoss.place}</span></span>
        {#if beaten.has(city.superBoss.id)}<a class="tag ok" href="#/accueil/superboss/{city.superBoss.id}" aria-label="Vaincu. Revanche d’honneur contre {city.superBoss.name}">vaincu · revanche</a>
        {:else if xpOk}<a class="fight btn braise" href="#/accueil/superboss/{city.superBoss.id}" aria-label="Défier {city.superBoss.name}">Défier</a>
        {:else}<span class="tag">dès {fmt(next?.xp ?? 0)} XP</span>{/if}
      </div>

      <!-- Souvenirs du frère -->
      <div class="tile souv">
        <span class="kick ocre">Souvenirs du frère</span>
        <div class="slots" aria-hidden="true">
          {#each QUETE.cities as c (c.stage)}<span class="slot" class:on={souv.has(c.souvenir.id)}>{#if souv.has(c.souvenir.id)}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round"><path d="M20 4C11 4 6 10 5 19"/><path d="M20 4c0 8-6 12-12 12"/><path d="M5 19l-2 2"/></svg>{/if}</span>{/each}
        </div>
        <span><b class="nm">{souv.size} sur {QUETE.cities.length}</b> <span class="sm muted">{souv.size ? 'trouvés sur la route' : 'un par super boss vaincu'}</span></span>
      </div>

      <!-- Itinéraire -->
      <div class="tile wide route">
        <div class="rt"><span class="kick muted">Itinéraire</span><span class="sm muted">{STAGES[0].name} → {STAGES[STAGES.length - 1].name}</span></div>
        <div class="steps" role="img" aria-label="Ville {cur + 1} sur {STAGES.length}">
          {#each STAGES as s, k (s.id)}
            <span class="dot" class:done={k < cur} class:now={k === cur}></span>
            {#if k < STAGES.length - 1}<span class="seg" class:done={k < cur}></span><span class="lozenge" class:done={beaten.has(QUETE.cities[k].superBoss.id)}></span><span class="seg" class:done={k < cur - 1}></span>{/if}
          {/each}
        </div>
        <div class="names">{#each [...new Set([0, cur, Math.min(cur + 1, STAGES.length - 1), STAGES.length - 1])] as k (k)}<span class:now={k === cur}>{STAGES[k].name}</span>{/each}</div>
      </div>

      <!-- Ville suivante -->
      {#if next}
        <div class="tile nxt">
          <div class="scene"><Decor ville={next.id} gris /></div>
          <span class="lab"><span class="kick muted">Ensuite</span><b class="city sm2">{next.name}</b>
            <span class="sm muted">{fmt(next.xp)} XP + le super boss de {stage.name}</span></span>
        </div>
      {:else}
        <div class="tile nxt end"><span class="kick ocre">Terminus</span><b class="nm">Tu as traversé la Moldavie</b></div>
      {/if}

      <!-- Boss d'Apprendre -->
      <div class="tile bap">
        <span class="kick muted">Boss d’Apprendre</span>
        <div class="two">
          <a href={stage.boss.route ? `#/${stage.boss.route}` : undefined} aria-label={stage.boss.name}><img class="px" src={bossSprite(stage.boss.id)} alt={stage.boss.name} width="44" height="47" /></a>
          {#if apprendreRoute}
            <a href="#/{apprendreRoute}" aria-label={city.apprendreBoss.name}><img class="px" src={bossSprite(city.apprendreBoss.id)} alt={city.apprendreBoss.name} width="44" height="47" /></a>
          {:else}
            <span class="dim"><img class="px" src={bossSprite(city.apprendreBoss.id)} alt={city.apprendreBoss.name} width="44" height="47" /></span>
          {/if}
        </div>
        <span class="nm">{apprendreRoute ? `${stage.boss.name} · ${city.apprendreBoss.name}` : stage.boss.route ? stage.boss.name : 'Bientôt'}</span>
      </div>

      <!-- Allié -->
      {#if who}
        <div class="tile wide ally">
          <img class="px" src={allySprite(who.id, 'parle')} alt={who.name} width="54" height="58" />
          <span class="say"><span class="kick muted">{who.name}</span><span lang="ro" class="ro">{stage.greeting.ro}</span><span class="sm muted">{stage.greeting.fr}</span></span>
        </div>
      {/if}
    </div>
  {/if}
</section>

<style>
  .voyage { display: flex; flex-direction: column; gap: 12px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .finale { grid-column: 1 / -1; padding: 14px; background: color-mix(in srgb, var(--or, #c9a24a) 16%, var(--surface-2)); }
  .finale .fr { display: flex; gap: 12px; align-items: center; }
  .finale p { margin: 0; line-height: 1.4; }
  .tile { position: relative; border-radius: 18px; background: var(--surface); border: 0; overflow: hidden; min-width: 0; text-decoration: none; color: var(--text); }
  .wide, .hero { grid-column: span 2; }
  .muted { color: var(--text-2); }
  .kick { display: block; font-size: 13px; font-weight: 700; }
  .red { color: #EF6A5C; } .ocre { color: var(--ocre); }
  .sm { font-size: 12px; display: block; } .nm { font-size: 15px; font-weight: 700; display: block; }
  .px { image-rendering: pixelated; }
  .scene { position: absolute; inset: 0; }
  .hero { height: 230px; }
  .hero::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #17120F00 30%, #17120Fd9 100%); }
  .stork { position: absolute; left: 22px; bottom: 36px; z-index: 1; }
  .chip { position: absolute; right: 16px; top: 16px; z-index: 2; font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 999px; background: #221B17b8; backdrop-filter: blur(10px); }
  .heroTxt { position: absolute; right: 16px; bottom: 16px; z-index: 2; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; text-align: right; color: #F6EEE4; }
  .city { font-family: var(--font-title); font-size: 40px; font-weight: 700; line-height: 1; }
  .go { margin-top: 6px; background: var(--accent-btn); color: #fff; border-radius: 18px; padding: 10px 16px; font-size: 15px; font-weight: 700; }
  .sup { min-height: 170px; padding: 12px 12px 40px; display: flex; flex-direction: column; justify-content: space-between; background: linear-gradient(160deg, #4a1f18, var(--surface)); }
  .sup .px { align-self: center; }
  /* Seuil d'XP et « vaincu » sous le nom du boss, plus sur l'étiquette SUPER BOSS (audit UX, option A). */
  .sup .tag { top: auto; right: auto; bottom: 12px; left: 12px; }
  .tag.ok { color: #1c140c; background: #8FC489; }
  a.tag.ok { text-decoration: none; padding: 6px 10px; }
  /* Défier : action qui rapporte, réagit au toucher (Braise). */
  .fight { position: absolute; right: 10px; top: 10px; border-radius: 10px; padding: 0 14px; font-size: 14px; text-decoration: none; min-height: 40px; }
  .tag { position: absolute; right: 10px; top: 10px; font-size: 11px; font-weight: 700; color: var(--text-2); border: 0; border-radius: 10px; padding: 1px 6px; }
  .souv { height: 170px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; }
  .slots { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .slot { height: 26px; border-radius: 10px; background: var(--surface-2); display: grid; place-items: center; }
  .slot.on { background: #3a2e1a; }
  .route { padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
  .rt { display: flex; justify-content: space-between; }
  .steps { display: flex; align-items: center; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--line); flex: none; }
  .dot.done { background: #8FC489; } .dot.now { width: 14px; height: 14px; background: var(--ocre); box-shadow: 0 0 0 4px #E9B87244; }
  .seg { flex: 1; height: 2px; background: var(--line); } .seg.done { background: #8FC489; }
  .lozenge { width: 8px; height: 8px; transform: rotate(45deg); background: #EF6A5C; flex: none; } .lozenge.done { background: #8FC489; }
  .names { display: flex; justify-content: space-between; font-size: 11px; color: var(--text-2); }
  .names .now { color: var(--ocre); font-weight: 700; }
  .nxt { height: 150px; }
  .nxt .lab { position: absolute; left: 12px; bottom: 10px; right: 8px; z-index: 1; display: flex; flex-direction: column; gap: 1px; text-shadow: 0 1px 6px #000a; }
  .sm2 { font-family: var(--font-title); font-size: 20px; }
  .nxt.end { padding: 14px; display: flex; flex-direction: column; justify-content: center; gap: 4px; }
  .bap { height: 150px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; }
  .two { display: flex; gap: 6px; } .dim { opacity: .45; }
  .ally { height: 96px; padding: 12px; display: flex; gap: 10px; align-items: center; }
  .say { display: flex; flex-direction: column; gap: 1px; min-width: 0; } .ro { font-size: 15px; font-weight: 700; }
</style>
