<script lang="ts">
  // « Tu as déjà un compte ? » : ouverte depuis le Profil et depuis « Ajouter un autre compte ».
  import { t } from '../../i18n'
  import Cigogne from '../Cigogne.svelte'
  import Haut from './Haut.svelte'
</script>

<div class="cpt">
  <Haut retour="#/profil" />
  <div class="centre">
    <div class="barza"><Cigogne humeur="contente" taille={132} accessoire={null} /></div>
    <h2>{t('compte.entree.deja')}</h2>
    <a class="btn block" href="#/profil/compte/connexion">{t('compte.entree.connecter')}</a>
    <div class="trait"></div>
    <h2>{t('compte.entree.nouveau')}</h2>
    <a class="btn secondary block" href="#/profil/compte/creer">{t('compte.entree.creer')}</a>
    <p class="aide">{t('compte.entree.aide')}</p>
  </div>
</div>
