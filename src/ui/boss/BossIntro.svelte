<script lang="ts">
  // B0 · Intro d'un boss de grammaire (lot 15, VALIDÉ le 2026-12-11).
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { bossAchievement, BOSS_LIFE, BOSS_MAX_ERRORS, BOSS_QUESTIONS, GRAM_BOSS_BY_ID } from '../../engine/boss'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive, objetIcon } from '../coeurs/store'
  import { go } from '../router.svelte'
  import { bossSprite } from '../voyage/assets'
  import { apprendreBubbles } from '../../db/quete-data'
  import DefiDialogue from './DefiDialogue.svelte'

  let defi = $state(false)

  let { bossId }: { bossId: string } = $props()
  let boss = $derived(GRAM_BOSS_BY_ID.get(bossId))
  const won = liveQuery(() => db.achievements.get(bossAchievement(bossId)))
  let h = $derived($heartsLive)
</script>

{#if boss}
<section class="intro">
  <div class="close">
    <button class="icon" aria-label="Fermer" onclick={() => history.back()}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <div class="hero">
    <img class="px" src={bossSprite(boss.id, $won ? 'vaincu' : 'defi')} alt="{boss.name}" width="132" height="141" />
    <span class="kicker">Boss de {boss.stageName}</span>
    <h1>{boss.title}</h1>
    <span lang="ro" class="muted">„{boss.intro.ro}”</span>
  </div>
  <div class="frise" aria-hidden="true"></div>
  <div class="card facts">
    <div><span class="muted">Leçons</span><span class="b" lang="ro">{boss.lessonsLabel}</span></div>
    <div><span class="muted">Épreuve</span><span class="b">{BOSS_QUESTIONS} questions mélangées</span></div>
    <div><span class="muted">Pour gagner</span><span class="b">{BOSS_LIFE} coups au but (sa vie : {BOSS_LIFE})</span></div>
    <div><span class="muted">Droit à l’erreur</span><span class="b">{BOSS_MAX_ERRORS} erreurs au plus</span></div>
    <div><span class="muted">Tes cœurs</span><span class="b row">{#if h}<CoeursLigne count={h.count} size={16} />{/if}<span class="muted thin">une erreur = un cœur</span></span></div>
    <div class="last"><span class="muted">1re victoire</span><span class="b ocre row"><img class="px" src={objetIcon('coffre')} alt="" width="22" height="22" />{$won ? 'Coffre déjà gagné' : 'Coffre · 40 lei'}</span></div>
  </div>
  <p class="muted note">{$won ? 'Déjà vaincu : chaque nouvelle victoire a 1 chance sur 3 de lâcher un objet bonus (une fois par jour).' : 'Ensuite, chaque victoire a 1 chance sur 3 de lâcher un objet bonus (une fois par jour et par boss).'}</p>
  <div class="grow"></div>
  <button class="btn block big" disabled={!!h && h.count <= 0} onclick={() => (defi = true)}>{h && h.count <= 0 ? 'Il te faut au moins 1 cœur' : `Affronter ${boss.name}`}</button>
  <button class="later" onclick={() => go('apprendre', `grammaire/lecon/${encodeURIComponent(boss!.lessons[0])}`)}>Revoir les leçons d’abord</button>
</section>
{#if defi}
  <DefiDialogue bossId={boss.id} name={boss.name} kicker="Boss d’Apprendre · {boss.stageName}" bubbles={apprendreBubbles(boss.id, boss.intro, !!$won)}
    onstart={() => go('apprendre', `grammaire/boss/${boss!.id}/combat`)} onskip={() => (defi = false)} />
{/if}
{/if}

<style>
  .intro { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .close { display: flex; justify-content: flex-end; }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; }
  .hero { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
  .hero h1 { margin: 0; font-size: 30px; font-weight: 700; }
  .kicker { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--ocre); }
  .facts { display: flex; flex-direction: column; padding: 4px 14px; }
  .facts > div { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
  .facts > div.last { border-bottom: 0; }
  .b { font-weight: 600; text-align: right; }
  .row { display: flex; align-items: center; gap: 6px; }
  .thin { font-weight: 500; }
  .ocre { color: var(--ocre); }
  .note { font-size: 13px; margin: 0; line-height: 1.45; }
  .grow { flex: 1; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  .big:disabled { background: var(--surface-2); color: var(--text-2); }
  .later { min-height: 48px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .px { image-rendering: pixelated; }
  .muted { color: var(--text-2); }
</style>
