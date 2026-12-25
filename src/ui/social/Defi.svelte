<script lang="ts">
  // Défi à deux : 5 questions chacun à son heure ; les œufs montrent les réussites communes, sans dire de qui.
  import { t } from '../../i18n'
  import { AMIS, type AmiId } from '../../engine/social-exemples'
  import { SEUIL_COFFRE, defiGagne } from '../../engine/social'
  import { go } from '../router.svelte'
  import Entete from './Entete.svelte'
  import { etat } from './etat.svelte'
  import { COFFRE } from './images'
  import Oeufs from './Oeufs.svelte'
  import Scene from './nid/Scene.svelte'

  export type EtatDefi = 'defi' | 'attente' | 'reussi' | 'manque'
  let { ami, moment }: { ami: AmiId; moment: EtatDefi } = $props()
  let a = $derived(AMIS[ami])

  /** Réussites communes montrées à chaque moment de l'exemple. */
  const REUSSITES: Record<EtatDefi, number> = { defi: 0, attente: 4, reussi: SEUIL_COFFRE + 1, manque: SEUIL_COFFRE - 1 }
  let textes = $derived(
    {
      defi: { titre: t('socialDefi.viser'), texte: t('socialDefi.chacun'), bouton: t('socialNid.jouer'), vers: `attente/${ami}` },
      attente: { titre: t('socialDefi.deja'), texte: t(/^[AEIOUI]/.test(a.nom) ? 'socialDefi.tour' : 'socialDefi.tourDe', { nom: a.nom }), bouton: t('socialDefi.retourNid'), vers: '' },
      reussi: { titre: t('socialDefi.neuf'), texte: t('socialDefi.coffre'), bouton: t('socialDefi.ouvrirCoffre'), vers: '' },
      manque: { titre: t('socialDefi.sept'), texte: t('socialDefi.gardeXp'), bouton: t('socialDefi.nouveau'), vers: `defi/${ami}` },
    }[moment],
  )
  let joie = $derived(defiGagne(REUSSITES[moment]))
</script>

<Entete titre={t('socialDefi.titre')} retour="#/social" />
<Scene pose={joie ? 'ravi' : 'assis'} moi={etat.foulard} autre={a.foulard} nom={a.nom} />
<div class="corps sous-duo centre">
  <h2 class="grand">{textes.titre}</h2>
  <p class="gs">{textes.texte}</p>
  {#if moment === 'reussi'}<img class="coffre" src={COFFRE} alt="" />{:else}<Oeufs reussites={REUSSITES[moment]} />{/if}
  {#if moment === 'defi'}<p class="note">{t('socialDefi.sansQuestions')}</p>{/if}
  {#if moment === 'attente'}
    <a class="lien" href="#/social/reussi/{ami}">{t('socialDefi.voirReussi')}</a>
    <a class="lien" href="#/social/manque/{ami}">{t('socialDefi.voirSept')}</a>
  {/if}
</div>
<div class="pied"><button class="btn block" onclick={() => go('social', textes.vers)}>{textes.bouton}</button></div>
