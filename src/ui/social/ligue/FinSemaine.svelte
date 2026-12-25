<script lang="ts">
  // Dimanche soir : montée (d'Or en Platine) ou descente (d'Or en Argent).
  import { onMount } from 'svelte'
  import { t } from '../../../i18n'
  import type { RangId } from '../../../engine/social'
  import { go } from '../../router.svelte'
  import { jouer } from '../anim/jouer'
  import { partitionDescente } from '../anim/descente'
  import { partitionMontee } from '../anim/montee'
  import { etat } from '../etat.svelte'
  import { COFFRE } from '../images'
  import Oiseau from '../Oiseau.svelte'
  import { HALOS } from './embleme'
  import Embleme from './Embleme.svelte'
  import { nombre } from './nombre'

  let { sens }: { sens: 'montee' | 'descente' } = $props()
  const AVANT: RangId = 'or'
  let apres = $derived<RangId>(sens === 'montee' ? 'platine' : 'argent')
  let racine = $state<HTMLElement>()

  onMount(() => jouer(racine!, sens === 'montee' ? partitionMontee : (p) => partitionDescente(p)))
</script>

<div class="final" bind:this={racine}>
  <div class="ciel-final avant" style:--r={HALOS[AVANT]}></div>
  <div class="ciel-final apres" style:--r={HALOS[apres]}></div>
  {#if sens === 'montee'}<div class="rayons"></div>{/if}
  <div class="onde"></div>
  <div class="flash"></div>
  <div class="resultat">
    <div class="socle">
      <div class="vieux"><Embleme rang={AVANT} largeur={310} /></div>
      <div class="neuf"><Embleme rang={apres} largeur={310} /></div>
    </div>
    <p class="ancienne">{t('socialLigue.nom', { rang: t(`socialLigue.rang.${AVANT}`) })}</p>
    <div class="porteur" class:vole={sens === 'descente'}><Oiseau pose={sens === 'montee' ? 'ravi' : 'vol'} foulard={etat.foulard} /></div>
  </div>
  <div class="pied centre">
    <h2 class="grand">{t(sens === 'montee' ? 'socialLigue.monteTitre' : 'socialLigue.descendTitre', { rang: t(`socialLigue.rang.${apres}`) })}</h2>
    <p class="gs">{sens === 'montee' ? t('socialLigue.monteTexte', { xp: nombre(2640) }) : t('socialLigue.descendTexte')}</p>
    {#if sens === 'montee'}<p class="gain"><img src={COFFRE} alt="" />{t('socialLigue.coffreRare')}</p>{/if}
    <button class="btn block" onclick={() => go('social', 'ligue')}>{t(sens === 'montee' ? 'socialLigue.ouvrirCoffre' : 'socialLigue.reparti')}</button>
    <p class="note">{t('social.apercuTexte')}</p>
  </div>
</div>
