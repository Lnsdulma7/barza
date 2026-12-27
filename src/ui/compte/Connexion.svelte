<script lang="ts">
  import { t } from '../../i18n'
  import Haut from './Haut.svelte'
  import Marques from './Marques.svelte'
  let { variante = 'code' }: { variante?: string } = $props()
  let email = $state(''), mdp = $state(''), voir = $state(false)
  const EMAIL = /^\S+@\S+\.\S+$/
</script>

<div class="cpt">
  <Haut titre={t('compte.connexion.titre')} retour="#/profil/compte/entree" />
  {#if variante === 'mdp'}
    <div class="champs">
      <div class="champ"><input type="email" autocomplete="email" aria-label={t('compte.email')} placeholder={t('compte.email')} bind:value={email} /></div>
      <div class="champ"><input type={voir ? 'text' : 'password'} autocomplete="current-password" aria-label={t('compte.motDePasse.champ')} placeholder={t('compte.motDePasse.champ')} bind:value={mdp} />
        <button class="oeil" aria-label={t('compte.motDePasse.voir')} aria-pressed={voir} onclick={() => (voir = !voir)}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg></button></div>
    </div>
    <button class="btn block" disabled={!EMAIL.test(email) || !mdp}>{t('compte.motDePasse.connecter')}</button>
    <button class="lien">{t('compte.motDePasse.oublie')}</button>
  {:else}
    <div class="champs"><div class="champ"><input type="email" autocomplete="email" aria-label={t('compte.email')} placeholder={t('compte.email')} bind:value={email} /></div></div>
    <button class="btn block" disabled={!EMAIL.test(email)}>{t('compte.connexion.recevoir')}</button>
    <p class="aide">{t('compte.connexion.aide')}</p>
  {/if}
  <div class="bas"><div class="ou">{t('compte.connexion.ou')}</div><Marques apple={variante === 'iphone'} /></div>
</div>
