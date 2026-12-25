<script lang="ts">
  // Première entrée dans la ligue.
  import { t } from '../../../i18n'
  import Avatar from '../Avatar.svelte'
  import Entete from '../Entete.svelte'
  import Onglets from '../Onglets.svelte'
  import Promesses from '../Promesses.svelte'
  import { changer, etat, PSEUDO_DEFAUT } from '../etat.svelte'
  import { HALOS } from './embleme'
  import Embleme from './Embleme.svelte'
  import { CHAPEAU, ECLAIR, GROUPE } from './traces'
</script>

<div class="fond" style:--r={HALOS.bronze}></div>
<Entete titre={t('social.titre')} />
<div class="corps">
  <Onglets actif="ligue" />
  <div class="centre entree-embleme"><Embleme rang="bronze" largeur={200} /></div>
  <h2 class="grand centre">{t('socialLigue.entreeTitre')}</h2>
  <Promesses liste={[{ couleur: '#3a78bd', trace: GROUPE, texte: t('socialLigue.monde') }, { couleur: '#a06a10', trace: ECLAIR, texte: t('socialLigue.xpSemaine') }, { couleur: '#3f8d57', trace: CHAPEAU, texte: t('socialLigue.tousLesJours') }]} />
  <div class="carte identite">
    <a class="li" href="#/social/pseudo/ligue">
      <Avatar foulard={etat.foulard} />
      <span class="g"><b>{etat.pseudo || PSEUDO_DEFAUT}</b></span>
      <span class="modifier">{t('socialLigue.modifier')}</span>
    </a>
  </div>
  <p class="note">{t('social.apercuTexte')}</p>
</div>
<div class="pied">
  <button class="btn block" onclick={() => changer({ ligue: true, pseudo: etat.pseudo || PSEUDO_DEFAUT })}>{t('socialLigue.participer')}</button>
  <p>{t('socialLigue.arreter')}</p>
</div>
