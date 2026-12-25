<script lang="ts">
  import { t } from '../../i18n'
  import { FOULARDS } from '../../engine/social'
  import { go } from '../router.svelte'
  import Entete from './Entete.svelte'
  import { COULEURS } from './couleurs'
  import { changer, etat, PSEUDO_DEFAUT } from './etat.svelte'
  import { grand } from './images'

  /** Vrai quand on vient de la ligue : on y retourne. */
  let { ligue = false }: { ligue?: boolean } = $props()

  const choix = FOULARDS.filter((f) => f !== 'vera')
  let pseudo = $state(etat.pseudo || PSEUDO_DEFAUT)
  let foulard = $state(etat.foulard)

  function continuer(e: SubmitEvent) {
    e.preventDefault()
    changer({ pseudo: pseudo.trim() || PSEUDO_DEFAUT, foulard })
    go('social', ligue ? 'ligue' : '')
  }
</script>

<Entete retour={ligue ? '#/social/ligue' : '#/social'} />
<form class="formulaire" onsubmit={continuer}>
  <div class="corps">
    <img class="portrait" src={grand(foulard)} alt="" />
    <h2 class="grand centre">{t('socialNid.pseudoTitre')}</h2>
    <input class="champ" aria-label={t('socialNid.pseudo')} maxlength="16" autocomplete="off" bind:value={pseudo} />
    <p class="s">{t('socialNid.pseudoConseil')}</p>
    <h2 class="titre">{t('socialNid.foulard')}</h2>
    <div class="foulards" role="radiogroup" aria-label={t('socialNid.foulard')}>
      {#each choix as f (f)}
        <button type="button" role="radio" aria-checked={f === foulard} aria-label={t(`socialNid.couleur.${f}`)} style:--c={COULEURS[f]} onclick={() => (foulard = f)}></button>
      {/each}
    </div>
  </div>
  <div class="pied">
    <button class="btn block" type="submit">{t('socialNid.continuer')}</button>
    <p>{t('socialNid.age')}</p>
  </div>
</form>
