<script lang="ts">
  import { t } from '../../i18n'
  import { go } from '../router.svelte'
  import Avatar from './Avatar.svelte'
  import Entete from './Entete.svelte'
  import { changer } from './etat.svelte'
  import { nomDeLangue } from './nid/textes'
  import Oiseau from './Oiseau.svelte'

  /** Code d'exemple : les vrais codes viendront avec les comptes. */
  const CODE = 'BARZA 7K4Q'
  const DEMANDEUR = 'Noa'
  let copie = $state(false)
  let demande = $state(true)
  let partage = $state(false)

  function copier() {
    void navigator.clipboard?.writeText(CODE).catch(() => undefined)
    copie = true
  }

  function accepter() {
    changer({ amis: true })
    go('social')
  }
</script>

<Entete retour="#/social" />
<div class="corps">
  <div class="joie"><Oiseau pose="ravi" /></div>
  <h2 class="grand centre">{t('socialNid.inviterTitre')}</h2>
  <div class="code">
    <span><small class="s">{t('socialNid.tonCode')}</small><b>{CODE}</b></span>
    <button class="mot" class:on={copie} onclick={copier}>{copie ? t('socialNid.copie') : t('socialNid.copier')}</button>
  </div>
  <h2 class="titre">{t('socialNid.codeRecu')}</h2>
  <input class="champ" aria-label={t('socialNid.codeAmi')} placeholder={t('socialNid.codeAmi')} autocomplete="off" />
  <p class="s">{t('socialNid.sansCompte')}</p>
  {#if demande}
    <h2 class="titre">{t('socialNid.demandes')}</h2>
    <div class="carte">
      <div class="li">
        <Avatar foulard="noa" />
        <span class="g"><b>{DEMANDEUR}</b><small>{t('socialNid.langueNiveau', { langue: nomDeLangue('it'), niveau: 'A1' })}</small></span>
        <button class="refus" aria-label={t('socialNid.refuser', { nom: DEMANDEUR })} onclick={() => (demande = false)}>✕</button>
        <button class="mot" onclick={accepter}>{t('socialNid.accepter')}</button>
      </div>
    </div>
  {/if}
  <p class="note">{t('social.apercuTexte')}</p>
  {#if partage}<p class="note" role="status">{t('socialNid.partagePlusTard')}</p>{/if}
</div>
<div class="pied"><button class="btn block" onclick={() => (partage = true)}>{t('socialNid.partager')}</button></div>
