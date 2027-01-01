<script lang="ts">
  import Cible from '../Cible.svelte'
  import { getTargetLang, quoted } from '../../engine/langs'
  // B0 · Intro d'un boss de grammaire (lot 15, VALIDÉ le 2026-12-11).
  import { t } from '../../i18n'
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { bossAchievement, BOSS_LIFE, BOSS_SHIELDS, GRAM_BOSS_BY_ID } from '../../engine/boss'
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
  /** « Nom · sujet » : le nom en titre, le sujet en sous-titre. */
  let titre = $derived(boss ? boss.title.split(' · ') : [''])
</script>

{#if boss}
<section class="intro">
  <div class="close">
    <button class="icon" aria-label={t('bossIntro.fermer')} onclick={() => history.back()}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <div class="hero">
    <img class="px" src={bossSprite(boss.id, $won ? 'vaincu' : 'defi')} alt="{boss.name}" width="132" height="141" />
    <span class="kicker">{t('bossIntro.kicker', { etape: boss.stageName })}</span>
    <h1>{titre[0]}</h1>
    {#if titre[1]}<span class="sujet">{titre[1]}</span>{/if}
    <span lang={getTargetLang()} class="muted"><Cible text={boss.intro.ro} cadre={quoted} /></span>
  </div>
  <div class="frise" aria-hidden="true"></div>
  <div class="card facts">
    <div><span class="muted">{t('bossIntro.lecons')}</span><span class="b" lang={getTargetLang()}>{boss.lessonsLabel}</span></div>
    <div><span class="muted">{t('bossIntro.gagner')}</span><span class="b">{t('bossIntro.coups', { ecus: BOSS_SHIELDS, vies: BOSS_LIFE })}</span></div>
    <div><span class="muted">{t('bossIntro.coeurs')}</span><span class="b row">{#if h}<CoeursLigne count={h.count} size={16} />{/if}<span class="muted thin">{t('bossIntro.uneErreur')}</span></span></div>
    <div class="last"><span class="muted">{t('bossIntro.premiere')}</span><span class="b ocre row"><img class="px" src={objetIcon('coffre')} alt="" width="22" height="22" />{$won ? t('bossIntro.coffreDeja') : t('bossIntro.coffre40')}</span></div>
  </div>
  <p class="muted note">{$won ? t('bossIntro.noteVaincu') : t('bossIntro.noteNeuf')}</p>
  <div class="grow"></div>
  <div class="actions">
    <button class="btn block big braise" disabled={!!h && h.count <= 0} onclick={() => (defi = true)}>{h && h.count <= 0 ? t('bossIntro.unCoeur') : t('bossIntro.affronter', { nom: boss.name })}</button>
    <button class="later" onclick={() => go('apprendre', `grammaire/lecon/${encodeURIComponent(boss!.lessons[0])}`)}>{t('bossIntro.revoirD')}</button>
  </div>
</section>
{#if defi}
  <DefiDialogue bossId={boss.id} name={boss.name} kicker={t('bossIntro.kickerDefi', { etape: boss.stageName })} bubbles={apprendreBubbles(boss.id, boss.intro, !!$won)}
    onstart={() => go('apprendre', `grammaire/boss/${boss!.id}/combat`)} onskip={() => (defi = false)} />
{/if}
{/if}

<style>
  .intro { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .close { display: flex; justify-content: flex-end; }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; }
  .hero { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
  .hero h1 { margin: 0; font-size: 30px; font-weight: 700; }
  .sujet { font-size: 15px; font-weight: 600; color: var(--text-2); }
  .kicker { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .facts { display: flex; flex-direction: column; padding: 4px 14px; }
  .facts > div { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
  .facts > div.last { border-bottom: 0; }
  .b { font-weight: 600; text-align: right; }
  .row { display: flex; align-items: center; gap: 6px; }
  .thin { font-weight: 500; }
  .ocre { color: var(--ocre); }
  .note { font-size: 13px; margin: 0; line-height: 1.45; }
  .grow { flex: 1; }
  /* Le bouton reste visible au-dessus de la barre d'onglets, même quand la fiche est plus haute que l'écran. */
  .actions { position: sticky; bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 4px; padding: 8px 0 6px; background: linear-gradient(to bottom, transparent, var(--bg) 14px); }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  .later { min-height: 48px; background: none; border: 0; color: var(--text); opacity: .8; font: inherit; font-size: 15px; cursor: pointer; text-decoration: underline; }
  .px { image-rendering: pixelated; }
  .muted { color: var(--text-2); }
</style>
