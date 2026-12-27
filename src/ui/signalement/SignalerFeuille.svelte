<script lang="ts">
  // Feuille « Signaler une erreur » (maquette validée le 2026-12-27) : motif, mot facultatif, puis remerciement
  // avec envoi par e-mail ou copie du texte. Le signalement est d'abord gardé sur l'appareil.
  import { t } from '../../i18n'
  import { MOTIFS, corps, mailto, type Motif } from '../../engine/signalement'
  import { enregistrer, fermer, signalements } from './etat.svelte'

  let motif = $state<Motif>('refusee')
  let note = $state('')
  let message = $state('')

  // Une nouvelle ouverture repart d'un formulaire vierge.
  $effect(() => {
    if (signalements.ouvert) { motif = 'refusee'; note = ''; message = '' }
  })

  async function copier() {
    if (!signalements.envoye) return
    try {
      await navigator.clipboard.writeText(corps(signalements.envoye))
      message = t('signalement.copie')
    } catch {
      message = t('signalement.copieEchec')
    }
  }
  // Écouteur en capture : tant que la feuille est ouverte, les raccourcis clavier de l'exercice derrière ne reçoivent rien
  // (Entrée ne fait pas avancer l'exercice, Échap ne ouvre pas « quitter »).
  function onKey(e: KeyboardEvent) {
    if (!signalements.ouvert) return
    e.stopPropagation()
    if (e.key === 'Escape') fermer()
  }
  /** Le focus entre dans la feuille à l'ouverture. */
  function focus(node: HTMLElement) { node.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true }) }
</script>

<svelte:window onkeydowncapture={onKey} />

{#if signalements.ouvert}
  <div class="scrim" role="presentation" onclick={fermer}></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-label={t('signalement.titre')} use:focus>
    {#if signalements.envoye}
      <h2>{t('signalement.merci')}</h2>
      <p class="aide">{t('signalement.mercie')}</p>
      <a class="btn block" href={mailto(signalements.envoye)} data-fx="aucun" onclick={fermer}>{t('signalement.email')}</a>
      <button class="btn secondary block" onclick={copier}>{t('signalement.copier')}</button>
      {#if message}<p class="aide" role="status">{message}</p>{/if}
      <button class="fermer" onclick={fermer}>{t('signalement.fermer')}</button>
    {:else}
      <h2>{t('signalement.titre')}</h2>
      {#if signalements.ouvert.prompt}<p class="aide">{signalements.ouvert.prompt}</p>{/if}
      <div class="chips" role="radiogroup" aria-label={t('signalement.titre')}>
        {#each MOTIFS as m (m)}
          <button role="radio" aria-checked={motif === m} class="chip" class:on={motif === m} onclick={() => (motif = m)}>{t(`signalement.motifs.${m}`)}</button>
        {/each}
      </div>
      <textarea bind:value={note} maxlength="500" rows="2" placeholder={t('signalement.note')} aria-label={t('signalement.note')}></textarea>
      <button class="btn block" onclick={() => enregistrer(motif, note)}>{t('signalement.envoyer')}</button>
      <button class="btn secondary block" onclick={fermer}>{t('signalement.annuler')}</button>
    {/if}
  </div>
{/if}

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 40; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 41; max-width: 560px; margin: 0 auto; max-height: 85dvh; overflow-y: auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 28px 28px 0 0; padding: 20px 16px calc(16px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  h2 { margin: 0; font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .aide { margin: 0; color: var(--text-2); font-size: 14px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { min-height: 44px; padding: 0 14px; border-radius: 999px; border: 0; background: transparent; color: var(--text); box-shadow: inset 0 0 0 1.5px var(--text-2); font: inherit; font-size: 14px; cursor: pointer; }
  .chip.on { background: var(--accent-btn); color: #fff; box-shadow: none; }
  textarea { background: var(--surface-2); color: var(--text); border: 0; border-radius: 14px; padding: 12px; font: inherit; font-size: 14px; resize: none; }
  a.btn { text-decoration: none; }
  .fermer { min-height: 44px; background: none; border: 0; color: var(--text-2); font: inherit; text-decoration: underline; cursor: pointer; }
  .chip:focus-visible, textarea:focus-visible, .fermer:focus-visible { outline: 3px solid var(--ocre); outline-offset: 2px; }
</style>
