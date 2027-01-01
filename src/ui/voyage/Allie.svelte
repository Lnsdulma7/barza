<script lang="ts">
  import Cible from '../Cible.svelte'
  import { t } from '../../i18n'
  import { BOOT_TARGET_LANG, gloss, tx } from '../../engine/langs'
  import SonIcone from '../SonIcone.svelte'
  // M7 · Fiche d'un allié : présentation, façon de parler, répliques avec l'audio (planche des fiches validée).
  import SubHead from '../progress/SubHead.svelte'
  import { allyStage, type AllyId } from '../../engine/journey'
  import { ALLIES, STAGES } from '../../db/journey-data'
  import { allySprite, speakAlly, type AllyMood } from './assets'
  import { journeyLive } from './store'

  let { allyId }: { allyId: string } = $props()
  const j = journeyLive()
  let a = $derived(ALLIES.get(allyId as AllyId))
  let met = $derived(!!$j && $j.met.includes(allyId as AllyId))
  let mood = $state<AllyMood>('content')
  function say(text: string) {
    mood = 'parle'
    speakAlly(allyId as AllyId, text)
    setTimeout(() => (mood = 'content'), 1800)
  }
</script>

<section class="fiche">
  {#if a && met}
    <SubHead over={t('allie.carnet')} title={a.name} back="#/profil/carnet" />
    <div class="card who">
      <img src={allySprite(a.id, mood)} alt={mood === 'parle' ? t('etapeVoyage.parle', { nom: a.name }) : a.name} width="96" height="103" />
      <div class="id">
        <span class="meta">{tx(a.age)} · {tx(a.place)}</span>
        <span class="muted s13">{t('allie.rencontre', { ville: STAGES[allyStage(STAGES, a.id)].name })}</span>
      </div>
    </div>
    <p class="bio">{tx(a.bio)}</p>
    <div class="card facts">
      <div><span class="label">{t('allie.facon')}</span><span>{tx(a.register)}</span></div>
      <div><span class="label">{t('allie.grammaire')}</span><span>{tx(a.grammar)}</span></div>
      <div><span class="label">{t('allie.sujets')}</span><span>{tx(a.themes)}</span></div>
    </div>
    <div class="card lines">
      <span class="label">{t('allie.repliques')}</span>
      {#each a.lines as l (l.ro)}
        <button class="line" onclick={() => say(l.ro)}>
          <span style="color:var(--ocre);display:inline-flex"><SonIcone size={18} /></span>
          <span class="l-t"><span lang={BOOT_TARGET_LANG} class="ro"><Cible text={l.ro} /></span><span class="muted s13">{gloss(l)}</span>
            {#if l.region}<span class="md"><b>{l.region.code.toUpperCase()}</b> {tx(l.region.note)}</span>{/if}</span>
        </button>
      {/each}
    </div>
    {#if a.review.status !== 'ok'}
      <p class="muted s12">{t('allie.relire')}{a.review.status === 'natif-requis' ? t('allie.relireMd') : ''}.</p>
    {/if}
  {:else if $j}
    <SubHead title={t('allie.pasRencontre')} back="#/profil/carnet" />
  {/if}
</section>

<style>
  .fiche { display: flex; flex-direction: column; gap: 12px; }
  .who { display: flex; gap: 14px; align-items: center; padding: 14px; }
  .who img { image-rendering: pixelated; flex: none; }
  .id { display: flex; flex-direction: column; gap: 4px; }
  .meta { font-size: 14px; color: var(--ocre); font-weight: 600; }
  .bio { margin: 0; font-size: 15px; line-height: 1.5; }
  .facts { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; font-size: 14px; }
  .facts div { display: flex; flex-direction: column; gap: 2px; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .lines { display: flex; flex-direction: column; padding: 10px 14px 4px; }
  .line { display: flex; gap: 10px; align-items: flex-start; text-align: left; background: none; border: 0; border-top: 1px solid var(--line); padding: 10px 0; color: var(--text); font: inherit; cursor: pointer; min-height: 48px; }
  .label + .line { border-top: 0; }
  .line svg { margin-top: 3px; flex: none; }
  .l-t { display: flex; flex-direction: column; gap: 2px; }
  .ro { font-size: 16px; font-weight: 600; }
  .md { font-size: 12px; color: var(--text-2); }
  .md b { color: var(--ocre); margin-right: 4px; }
  .s13 { font-size: 13px; }
  .s12 { font-size: 12px; }
</style>
