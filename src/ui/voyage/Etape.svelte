<script lang="ts">
  import Cible from '../Cible.svelte'
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import { BOOT_TARGET_LANG, gloss, tx } from '../../engine/langs'
  import SonIcone from '../SonIcone.svelte'
  // A2 · Étape du voyage (maquette A2-etape, lot 9) : l'allié qui t'accueille, le lieu, ce qui est débloqué.
  import SubHead from '../progress/SubHead.svelte'
  import { ALLIES, STAGES } from '../../db/journey-data'
  import { RETROUVAILLES } from '../../engine/films-ville'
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
    <SubHead over={t('etapeVoyage.sur', { n: k + 1 })} title={s.name} back="#/accueil/voyage" />
    {#if $j && !reached}
      <p class="muted">{t('etapeVoyage.seDebloque', { xp: s.xp.toLocaleString(localeOf()) })}</p>
    {:else if $j && who}
      <div class="card hello">
        <img class="ally" src={allySprite(who.id, 'parle')} alt={t('etapeVoyage.parle', { nom: who.name })} width="88" height="94" />
        <div class="say">
          <span class="who">{t('etapeVoyage.agePlace', { nom: who.name, age: tx(who.age) })}</span>
          <span lang={BOOT_TARGET_LANG} class="ro"><Cible text={s.greeting.ro} /></span>
          <span class="muted s13">{gloss(s.greeting)}</span>
          <button class="listen" onclick={() => speakAlly(who.id, s.greeting.ro)}>
            <SonIcone size={16} /> {t('voyage.ecouter')}
          </button>
        </div>
      </div>
      <p class="intro muted">{tx(s.intro)}</p>
      {#each $j.filmsVus.filter((f) => f.etape === s.id) as f (f.numero)}
        <a class="btn secondary revoir" href="#/accueil/film/{s.id}{f.numero === RETROUVAILLES ? '/fin' : ''}">{f.numero === RETROUVAILLES ? t('filmsVille.revoirFin') : t('filmsVille.revoir')}</a>
      {/each}

      <div class="card list">
        <span class="label">{t('etapeVoyage.debloqueA', { ville: s.name })}</span>
        {#if s.accessory}
          <div class="row"><span class="ico"><img src={iconUrl('sac')} alt="" width="30" height="30" /></span>
            <span class="r-t"><b>{t('etapeVoyage.sac')}</b><span class="muted s12">{t('etapeVoyage.accessoireCigogne')}</span></span><span class="tag ok">{t('etapeVoyage.debloque')}</span></div>
        {/if}
        {#each s.allies as a (a)}
          <a class="row" href="#/profil/carnet/{a}"><span class="ico"><img src={iconUrl('carnet')} alt="" width="30" height="30" /></span>
            <span class="r-t"><b>{k === 0 ? ALLIES.get(a)?.name : t('etapeVoyage.dansCarnet', { prenom: ALLIES.get(a)?.name.split(' ')[0] ?? '' })}</b><span class="muted s12">{k === 0 ? tx(ALLIES.get(a)?.place) : t('etapeVoyage.ficheRepliques')}</span></span><span class="tag ok">{t('etapeVoyage.debloque')}</span></a>
        {/each}
        {#if s.boss.route}
          <a class="row" href="#/{s.boss.route}"><span class="ico"><img src={bossSprite(s.boss.id)} alt="" width="34" height="38" /></span>
            <span class="r-t"><b>{t('etapeVoyage.boss', { nom: s.boss.name })}</b><span class="muted s12">{tx(s.boss.topic)}</span></span><span class="tag ok">{t('etapeVoyage.ouvert')}</span></a>
        {:else}
          <div class="row"><span class="ico"><img src={bossSprite(s.boss.id)} alt="" width="34" height="38" /></span>
            <span class="r-t"><b>{t('etapeVoyage.boss', { nom: s.boss.name })}</b><span class="muted s12">{tx(s.boss.topic)}</span></span><span class="tag">{t('etapeVoyage.bientot')}</span></div>
        {/if}
        <div class="row"><span class="ico"><img src={iconUrl(s.culture.icon)} alt="" width="30" height="30" /></span>
          <span class="r-t"><b>{tx(s.culture.title)}</b><span class="muted s12">{tx(s.culture.sub)}</span></span><span class="tag">{t('etapeVoyage.phase5')}</span></div>
      </div>
    {/if}
  {:else}
    <SubHead title={t('etapeVoyage.inconnue')} back="#/accueil/voyage" />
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
  .listen { align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 12px; border-radius: 999px; background: var(--surface-2); border: 0; color: var(--text); font-size: 13px; font-weight: 600; cursor: pointer; }
  .revoir { min-height: 48px; text-decoration: none; }
  .intro { margin: 0; font-size: 14px; line-height: 1.45; }
  .list { padding: 4px 14px; display: flex; flex-direction: column; }
  .label { display: block; padding-top: 8px; font-size: 13px; font-weight: 700; color: var(--text-2); }
  .row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--line); color: var(--text); text-decoration: none; }
  .row:last-child { border-bottom: 0; }
  .ico { width: 40px; height: 40px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .r-t { flex: 1; display: flex; flex-direction: column; gap: 2px; font-size: 15px; }
  .r-t b { font-weight: 600; }
  .tag { font-size: 11px; font-weight: 700; color: var(--text-2); border: 0; border-radius: 10px; padding: 1px 6px; white-space: nowrap; }
  .tag.ok { color: var(--bg); background: var(--ocre); }
</style>
