<script lang="ts">
  // Fiche d'un ami, en feuille montant du bas.
  import { t } from '../../../i18n'
  import { AMIS, type AmiId } from '../../../engine/social-exemples'
  import { go } from '../../router.svelte'
  import Avatar from '../Avatar.svelte'
  import MotsBravo from './MotsBravo.svelte'
  import { langueNiveau } from './textes'

  let { ami, onfermer }: { ami: AmiId; onfermer: () => void } = $props()
  let a = $derived(AMIS[ami])
  let note = $state(false)
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onfermer()} />

<button class="voile" aria-label={t('social.fermer')} onclick={onfermer}></button>
<div class="feuille" role="dialog" aria-modal="true" aria-label={a.nom}>
  <div class="centre">
    <Avatar foulard={a.foulard} />
    <h2>{a.nom}</h2>
    <p class="s">{langueNiveau(a)}</p>
  </div>
  <div class="chiffres">
    <div><b>{a.mots}</b><small>{t('socialNid.motsRetenus')}</small></div>
    <div><b>{a.histoires}</b><small>{t('socialNid.histoiresLues')}</small></div>
    <div><b>{a.ville}</b><small>{t('socialNid.villeAtteinte')}</small></div>
  </div>
  <MotsBravo mots={a.bravos} />
  <button class="btn block" onclick={() => go('social', `defi/${ami}`)}>{t('socialNid.defi')}</button>
  <div class="liens">
    <button onclick={() => (note = true)}>{t('socialNid.retirer')}</button>
    <button onclick={() => (note = true)}>{t('socialNid.bloquer')}</button>
    <button onclick={() => (note = true)}>{t('socialNid.signaler')}</button>
  </div>
  {#if note}<p class="s centre" role="status">{t('socialNid.sansCompte')}</p>{/if}
</div>
