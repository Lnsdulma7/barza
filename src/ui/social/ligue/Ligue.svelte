<script lang="ts">
  // Le classement de la semaine : groupe de 20 du même rang, XP additionnées du lundi au dimanche.
  import { tick } from 'svelte'
  import { t } from '../../../i18n'
  import { MOUVEMENTS, RANGS, TAILLE_GROUPE, joursRestants, xpPourMonter, type RangId } from '../../../engine/social'
  import { go } from '../../router.svelte'
  import { jouer } from '../anim/jouer'
  import { partitionClassement } from '../anim/classement'
  import BoutonAjouter from '../BoutonAjouter.svelte'
  import Entete from '../Entete.svelte'
  import Onglets from '../Onglets.svelte'
  import { etat, PSEUDO_DEFAUT } from '../etat.svelte'
  import { HALOS } from './embleme'
  import Embleme from './Embleme.svelte'
  import Ligne from './Ligne.svelte'
  import Semaine from './Semaine.svelte'
  import Zone from './Zone.svelte'
  import { classement, type Scene } from './classement'
  import { nombre } from './nombre'

  /** Rang de l'exemple. */
  const RANG: RangId = 'or'
  const i = RANGS.indexOf(RANG)

  let scene = $state<Scene | null>(null)
  /** Change à chaque rejeu pour repartir d'un classement neuf. */
  let tour = $state(0)
  let racine = $state<HTMLElement>()
  let vue = $derived(classement(etat.pseudo || PSEUDO_DEFAUT, etat.foulard, scene))
  let joueurs = $derived(vue.joueurs)
  let place = $derived(joueurs.findIndex((j) => j.moi) + 1)
  let moi = $derived(joueurs[place - 1])
  let manque = $derived(xpPourMonter(joueurs, RANG))
  const restants = joursRestants(new Date())
  const { montent, descendent } = MOUVEMENTS[RANG]

  async function rejouer(s: Scene) {
    scene = s
    tour++
    window.scrollTo(0, 0)
    await tick()
  }

  $effect(() => {
    const depart = vue.depart
    if (!racine || !depart || !tour) return
    const liste = joueurs
    return jouer(racine, (p) => partitionClassement(p, liste, depart, etat.foulard))
  })
</script>

<div class="fond" style:--r={HALOS[RANG]}></div>
{#key tour}
  <div class="ligue" bind:this={racine}>
    <Entete titre={t('social.titre')}>
      {#snippet action()}<BoutonAjouter />{/snippet}
    </Entete>
    <div class="corps">
      <Onglets actif="ligue" />
      <a class="rangs" href="#/social/rangs" aria-label={t('socialLigue.voirRangs')}>
        <Embleme rang={RANGS[i - 1]} largeur={62} />
        <Embleme rang={RANG} largeur={176} />
        <span class="pale"><Embleme rang={RANGS[i + 1]} largeur={62} grise /></span>
      </a>
      <div class="titre-ligue">
        <h2>{t('socialLigue.nom', { rang: t(`socialLigue.rang.${RANG}`) })}</h2>
        <p>{restants ? t('socialLigue.encore', { n: restants }) : t('socialLigue.dernierJour')}</p>
      </div>
      <ol class="carte liste">
        {#each joueurs as j, k (j.id)}
          {#if montent > 0 && k === montent}<li class="bande"><Zone zone="montee" /></li>{/if}
          {#if k === TAILLE_GROUPE - descendent}<li class="bande"><Zone zone="descente" /></li>{/if}
          <Ligne joueur={j} place={k + 1} />
        {/each}
      </ol>
      <Semaine total={moi.xp} aujourdhui={moi.jour} />
      <p class="note">{t('social.apercuTexte')}</p>
      <button class="lien" onclick={() => rejouer('gain')}>{t('socialLigue.voirGain')}</button>
      <button class="lien" onclick={() => rejouer('perte')}>{t('socialLigue.voirPerte')}</button>
      <a class="lien" href="#/social/montee">{t('socialLigue.voirMontee')}</a>
      <a class="lien" href="#/social/descente">{t('socialLigue.voirDescente')}</a>
    </div>
    <div class="colle">
      <span class="g">
        <b class="ma-place">{t('socialLigue.place', { n: place })}</b>
        <small class="mon-mot">{place <= montent ? t('socialLigue.enPromotion') : t('socialLigue.pourMonter', { xp: nombre(manque) })}</small>
      </span>
      <button class="btn" onclick={() => go('accueil')}>{t('socialLigue.gagner')}</button>
    </div>
  </div>
{/key}
