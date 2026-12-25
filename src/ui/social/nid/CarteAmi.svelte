<script lang="ts">
  // La nouvelle de l'ami choisi : sa fiche au toucher, trois mots tout faits et le défi à deux.
  import { t } from '../../../i18n'
  import { AMIS, type AmiId } from '../../../engine/social-exemples'
  import { go } from '../../router.svelte'
  import Avatar from '../Avatar.svelte'
  import MotsBravo from './MotsBravo.svelte'
  import { langueNiveau, nouvelle } from './textes'

  let { ami, onfiche }: { ami: AmiId; onfiche: () => void } = $props()
  let a = $derived(AMIS[ami])
</script>

<section class="carte ami">
  <button class="li" onclick={onfiche}>
    <Avatar foulard={a.foulard} />
    <span class="g"><b>{nouvelle(a)}</b><small>{langueNiveau(a)}</small></span>
    <svg class="chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
  </button>
  {#key ami}<MotsBravo mots={a.bravos} langue={a.langue} />{/key}
  <button class="btn block" onclick={() => go('social', `defi/${ami}`)}>{ami === 'mihai' ? t('socialNid.jouer') : t('socialNid.defiAvec', { nom: a.nom })}</button>
  <p class="s centre">{t('socialNid.regle')}</p>
</section>
