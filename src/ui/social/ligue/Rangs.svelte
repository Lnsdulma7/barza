<script lang="ts">
  // Les six rangs, le plus haut en premier, et la règle du jeu.
  import { t } from '../../../i18n'
  import { MOUVEMENTS, RANGS, type RangId } from '../../../engine/social'
  import { go } from '../../router.svelte'
  import Entete from '../Entete.svelte'
  import Promesses from '../Promesses.svelte'
  import { changer } from '../etat.svelte'
  import { HALOS } from './embleme'
  import Embleme from './Embleme.svelte'
  import { ECLAIR, GROUPE } from './traces'

  const RANG_ACTUEL: RangId = 'or'

  function mouvements(rang: RangId): string {
    const { montent, descendent } = MOUVEMENTS[rang]
    if (!montent) return t('socialLigue.sommet', { n: descendent })
    if (!descendent) return t('socialLigue.montentZero', { n: montent })
    return t('socialLigue.mouvements', { montent, descendent })
  }

  function quitter() {
    changer({ ligue: false })
    go('social', 'ligue')
  }
</script>

<Entete titre={t('socialLigue.rangs')} retour="#/social/ligue" />
<div class="corps">
  <ul class="echelle">
    {#each [...RANGS].reverse() as rang (rang)}
      <li class:ici={rang === RANG_ACTUEL} style:--r={HALOS[rang]}>
        <Embleme {rang} largeur={104} />
        <span class="g"><b>{t(`socialLigue.rang.${rang}`)}</b><small>{mouvements(rang)}</small></span>
        {#if rang === RANG_ACTUEL}<em>{t('social.toi')}</em>{/if}
      </li>
    {/each}
  </ul>
  <h2 class="titre">{t('socialLigue.comment')}</h2>
  <Promesses liste={[{ couleur: '#3a78bd', trace: GROUPE, texte: t('socialLigue.groupe') }, { couleur: '#a06a10', trace: ECLAIR, texte: t('socialLigue.semaine') }]} />
  <button class="lien" onclick={quitter}>{t('socialLigue.quitter')}</button>
</div>
