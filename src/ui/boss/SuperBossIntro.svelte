<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { tx } from '../../engine/langs'
  // Intro d'un super boss de ville (v0.19) : il garde la sortie de la ville. jusqu'à 20 questions mélangées (tous les mots,
  // tous les types) ; 3 écus puis 7 vies à faire tomber ; une erreur = un cœur, défaite à 0 cœur. Le vaincre ouvre la ville suivante.
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { STAGES } from '../../db/journey-data'
  import { QUETE } from '../../db/quete-data'
  import { BOSS_LIFE, BOSS_QUESTIONS, BOSS_SHIELDS } from '../../engine/boss'
  import { defiDialogue, superBossAchievement, superBossOf } from '../../engine/quete'
  import CoeursLigne from '../coeurs/CoeursLigne.svelte'
  import { heartsLive } from '../coeurs/store'
  import { practice } from '../practice.svelte'
  import { go } from '../router.svelte'
  import { bossSprite } from '../voyage/assets'
  import DefiDialogue from './DefiDialogue.svelte'

  let { bossId }: { bossId: string } = $props()
  let city = $derived(superBossOf(QUETE, bossId))
  let stage = $derived(STAGES.find((s) => s.id === city?.stage))
  const won = liveQuery(() => db.achievements.get(superBossAchievement(bossId)))
  let h = $derived($heartsLive)
  let defi = $state(false)

  function fight() {
    practice.current = { title: t('superBossIntro.titre', { nom: city!.superBoss.name }), itemIds: [], kinds: [], superBoss: bossId }
    go('reviser', 'quiz')
  }
</script>

{#if city && stage}
<section class="intro">
  <div class="close"><button class="icon" aria-label={t('superBossIntro.fermer')} onclick={() => go('accueil', 'voyage')}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
  </button></div>
  <div class="hero">
    <img class="px" src={bossSprite(bossId, $won ? 'vaincu' : 'defi')} alt={city.superBoss.name} width="150" height="161" />
    <span class="kicker">{t('superBossIntro.kicker', { etape: stage.name })}</span>
    <h1 lang={getTargetLang()}>{city.superBoss.name}</h1>
    <span class="muted">{t('superBossIntro.garde', { lieu: tx(city.superBoss.place) })}</span>
  </div>
  <div class="frise" aria-hidden="true"></div>
  <div class="card facts">
    <div><span class="muted">{t('superBossIntro.epreuve')}</span><span class="b">{t('superBossIntro.questions', { n: BOSS_QUESTIONS })}</span></div>
    <div><span class="muted">{t('superBossIntro.gagner')}</span><span class="b">{t('superBossIntro.coups', { ecus: BOSS_SHIELDS, vies: BOSS_LIFE })}</span></div>
    <div><span class="muted">{t('superBossIntro.erreur')}</span><span class="b">{t('superBossIntro.erreurs')}</span></div>
    <div class="last"><span class="muted">{t('superBossIntro.coeurs')}</span><span class="b row">{#if h}<CoeursLigne count={h.count} size={16} />{/if}<span class="muted thin">{t('superBossIntro.uneErreur')}</span></span></div>
  </div>
  <p class="muted note">{$won ? t('superBossIntro.noteVaincu') : t('superBossIntro.noteNeuf')}</p>
  <div class="grow"></div>
  <div class="actions">
    <button class="btn block big braise" disabled={!!h && h.count <= 0} onclick={() => (defi = true)}>{h && h.count <= 0 ? t('superBossIntro.unCoeur') : ($won ? t('superBossIntro.revanche') : t('superBossIntro.affronter', { nom: city.superBoss.name }))}</button>
    <button class="later" onclick={() => go('reviser')}>{t('superBossIntro.reviser')}</button>
  </div>
</section>
{#if defi}
  <DefiDialogue sup bossId={bossId} name={city.superBoss.name} kicker={t('superBossIntro.kickerDefi', { etape: stage.name })} bubbles={defiDialogue(QUETE, city.superBoss, !!$won)} onstart={fight} onskip={() => (defi = false)} />
{/if}
{/if}

<style>
  .intro { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .close { display: flex; justify-content: flex-end; }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; }
  .hero { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
  .hero h1 { margin: 0; font-size: 30px; font-weight: 700; color: var(--ocre); }
  .kicker { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .facts { display: flex; flex-direction: column; padding: 4px 14px; }
  .facts > div { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
  .facts > div.last { border-bottom: 0; }
  .b { font-weight: 600; text-align: right; } .row { display: flex; align-items: center; gap: 6px; } .thin { font-weight: 500; }
  .note { font-size: 13px; margin: 0; line-height: 1.45; }
  .grow { flex: 1; }
  .actions { position: sticky; bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 4px; padding: 8px 0 6px; background: linear-gradient(to bottom, transparent, var(--bg) 14px); }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  .later { min-height: 48px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .px { image-rendering: pixelated; } .muted { color: var(--text-2); }
</style>
