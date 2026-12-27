<script lang="ts">
  import { t } from '../../i18n'
  import Cigogne from '../Cigogne.svelte'
  import Haut from './Haut.svelte'
  import Marques from './Marques.svelte'
</script>

<div class="cpt">
  <Haut titre={t('compte.creer.titre')} retour="#/profil/compte/entree" />
  <div class="barza"><Cigogne humeur="encourage" taille={112} accessoire={null} /></div>
  <p class="aide fort">{t('compte.creer.accroche')}</p>
  <div class="champs">
    <div class="champ"><input type="text" autocomplete="given-name" aria-label={t('compte.prenom')} placeholder={t('compte.prenom')} /></div>
    <div class="champ"><input type="email" autocomplete="email" aria-label={t('compte.email')} placeholder={t('compte.email')} /></div>
  </div>
  <button class="btn block" disabled>{t('compte.creer.suite')}</button>
  <div class="bas"><div class="ou">{t('compte.connexion.ou')}</div><Marques /></div>
</div>

<style>.fort { font-size: 17px; font-weight: 600; color: var(--text); }</style>
