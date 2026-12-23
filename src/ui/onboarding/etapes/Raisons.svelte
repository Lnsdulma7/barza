<script lang="ts">
  // Écran 3 : raisons d'apprendre (plusieurs possibles). Elles préfèrent, à niveau égal, une question du même thème au test.
  import { t } from '../../../i18n'
  import { RAISONS_ORDRE, type RaisonChoix } from '../../../engine/parcours'
  import Haut from './Haut.svelte'
  import Bulle from './Bulle.svelte'
  import maison from '../../../assets/icones/parcours/maison.svg'
  import mallette from '../../../assets/icones/parcours/mallette.svg'
  import boussole from '../../../assets/icones/parcours/boussole.svg'
  import chapeau from '../../../assets/icones/parcours/chapeau.svg'
  import cle from '../../../assets/icones/parcours/cle.svg'
  import note from '../../../assets/icones/parcours/note.svg'
  import etoile from '../../../assets/icones/parcours/etoile.svg'

  let { etape, total, valeur = $bindable(), langue, onretour, onsuite }: { etape: number; total: number; valeur: RaisonChoix[]; langue: string; onretour: () => void; onsuite: () => void } = $props()

  /** Un fond de couleur différent par raison, pour que chaque picto ressorte (planche parcours4, écran 3). */
  const PICTO: Record<RaisonChoix, { src?: string; fond: string }> = {
    famille: { src: maison, fond: '#fde1d2' }, travail: { src: mallette, fond: '#dbe7f7' }, voyage: { src: boussole, fond: '#d6efe2' },
    etudes: { src: chapeau, fond: '#e8def8' }, installer: { src: cle, fond: '#f8efcf' }, culture: { src: note, fond: '#f7e1e8' },
    plaisir: { src: etoile, fond: '#fff0b8' }, autre: { fond: '#ece6dc' },
  }
</script>

<div class="ob">
  <Haut {etape} {total} {onretour} />
  <Bulle texte={t('parcours.raisons.titre', { langue })} />
  <div class="rz" role="group" aria-label={t('parcours.raisons.titre', { langue })}>
    {#each RAISONS_ORDRE as r}
      <label class="rz-ligne sq-row">
        <span class="picto" style:background={PICTO[r].fond} aria-hidden="true">
          {#if PICTO[r].src}<img src={PICTO[r].src} alt="" />{:else}<b>···</b>{/if}
        </span>
        <span class="nom">{t(`parcours.raisons.liste.${r}`)}</span>
        <input type="checkbox" class="sq" value={r} bind:group={valeur} />
      </label>
    {/each}
  </div>
  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" onclick={onsuite}>{t('parcours.continuer')}</button></div>
</div>

<style>
  .rz { display: flex; flex-direction: column; gap: 7px; }
  .rz-ligne { display: flex; align-items: center; gap: 12px; min-height: 54px; padding: 6px 14px; background: var(--surface); border: 2px solid var(--line); border-radius: 16px; cursor: pointer; }
  .picto { width: 40px; height: 40px; flex: none; border-radius: 12px; display: grid; place-items: center; color: #6a5444; }
  .picto img { width: 40px; height: 40px; display: block; }
  .nom { flex: 1; font-size: 16px; font-weight: 700; }
</style>
