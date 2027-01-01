<script lang="ts">
  import Cible from '../Cible.svelte'
  // Tableau de révision des nombres (v0.16.3, demande de Léo du 2026-12-12) : feuille par-dessus le Marché,
  // ouverte depuis l'accueil du jeu et après chaque erreur. La fermer ramène exactement où on était.
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import { onMount } from 'svelte'
  import { LEI_EXEMPLES, nombreEnLettres, nombresTable, piegesDuTableau, prixEnLettres } from '../../engine/minijeu'
  import { canSpeak, speakTarget } from '../speech'

  let { onclose }: { onclose: () => void } = $props()
  const blocs = nombresTable()
  const pieges = piegesDuTableau()
  const roumain = getTargetLang() === 'ro'
  let box = $state<HTMLDivElement | undefined>()
  onMount(() => box?.focus({ preventScroll: true }))
  const say = (texte: string) => canSpeak() && speakTarget(texte)
  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onclose()
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-label={t('tableauNombres.aria')} tabindex="-1" bind:this={box}>
  <div class="handle" aria-hidden="true"></div>
  <div class="head">
    <h2>{t('tableauNombres.titre')}</h2>
    <button class="close" aria-label={t('tableauNombres.fermer')} onclick={onclose}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <div class="frise" aria-hidden="true"></div>
  <div class="scroll">
    <p class="muted s13">{canSpeak() ? `${t('tableauNombres.toucher')} ` : ''}{t('tableauNombres.fermerTableau')}</p>
    {#each blocs as b (b.title)}
      <section>
        <h3>{b.title}</h3>
        {#if b.note}<p class="note">{b.note}</p>{/if}
        <div class="grid">
          {#each b.rows as r (r.n)}
            <button class="row" onclick={() => say(r.ro)}>
              <b class="n">{r.n}</b>
              <span class="ro" lang={getTargetLang()}><Cible text={r.ro} />{#if r.fem}<span class="muted">{t('tableauNombres.fem', { n: r.fem })}</span>{/if}</span>
              {#if r.oral}<span class="oral" lang={getTargetLang()}>{t('tableauNombres.oral', { n: r.oral })}</span>{/if}
            </button>
          {/each}
        </div>
      </section>
    {/each}
    <section>
      <h3>{t('tableauNombres.pieges')}</h3>
      <p class="note">{roumain ? t('tableauNombres.piegesNote') : t('tableauNombres.piegesNoteAutre')}</p>
      <div class="grid">
        {#each pieges as [a, b] (a)}
          <button class="row pair" onclick={() => say(`${nombreEnLettres(a)}, ${nombreEnLettres(b)}`)}>
            <span><b class="n">{a}</b> <span lang={getTargetLang()}><Cible text={nombreEnLettres(a)} /></span></span>
            <span><b class="n">{b}</b> <span lang={getTargetLang()}><Cible text={nombreEnLettres(b)} /></span></span>
          </button>
        {/each}
      </div>
    </section>
    <section>
      <h3>{t('tableauNombres.dire')}</h3>
      {#if roumain}<p class="note">{t('tableauNombres.direA')} {t('tableauNombres.direDouazeci')} <b>{t('tableauNombres.direDe')}</b> {t('tableauNombres.direLei')}</p>{/if}
      <div class="grid">
        {#each LEI_EXEMPLES as n (n)}
          <button class="row" onclick={() => say(prixEnLettres(n))}><b class="n">{n}</b><span class="ro" lang={getTargetLang()}><Cible text={prixEnLettres(n)} /></span></button>
        {/each}
      </div>
    </section>
  </div>
  <button class="btn block" onclick={onclose}>{t('tableauNombres.revenir')}</button>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; animation: fade .15s ease-out; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto; max-height: 86dvh; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 16px calc(16px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; animation: up .2s ease-out; outline: none; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  .head { display: flex; align-items: center; justify-content: space-between; }
  h2 { margin: 0; font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  h3 { margin: 6px 0 2px; font-family: var(--font-title); font-size: 17px; color: var(--ocre); }
  .close { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; margin-right: -10px; }
  .frise { height: 6px; background: repeating-linear-gradient(90deg, var(--accent) 0 6px, transparent 6px 9px, var(--ocre) 9px 15px, transparent 15px 18px); opacity: .8; border-radius: 2px; }
  .scroll { overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-bottom: 6px; }
  .note { margin: 0 0 6px; font-size: 13px; color: var(--text-2); line-height: 1.4; }
  .grid { display: flex; flex-direction: column; gap: 4px; }
  .row { display: flex; align-items: baseline; gap: 12px; width: 100%; min-height: 44px; padding: 8px 12px; text-align: left; background: var(--surface-2); color: var(--text); border: 0; border-radius: var(--radius-s); font: inherit; font-size: 15px; cursor: pointer; flex-wrap: wrap; }
  .row.pair { justify-content: space-between; }
  .n { font-family: var(--font-title); color: var(--ocre); min-width: 30px; }
  .ro { font-weight: 600; flex: 1; }
  .oral { font-size: 12.5px; color: var(--text-2); }
  .muted { color: var(--text-2); font-weight: 400; } .s13 { font-size: 13px; margin: 0; }
  @keyframes up { from { transform: translateY(24px); opacity: 0; } }
  @keyframes fade { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .sheet, .scrim { animation: none; } }
</style>
