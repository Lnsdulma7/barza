<script lang="ts">
  // Première visite de l'onglet Amis : rien n'est partagé avant le bouton.
  import { t } from '../../i18n'
  import Entete from './Entete.svelte'
  import Nid from './nid/Nid.svelte'
  import Promesses from './Promesses.svelte'

  const PROMESSES = [
    { couleur: '#3a78bd', trace: '<circle cx="9" cy="8.3" r="3.6"/><path d="M2.5 19.8c.4-3.8 2.9-5.8 6.5-5.8s6.1 2 6.5 5.8M15.3 5a3.6 3.6 0 0 1 0 6.6M18 14.5c2.1.8 3.3 2.6 3.5 5.3"/>', texte: t('socialNid.debutVu') },
    { couleur: '#3f8d57', trace: '<path d="M12 3.5l7 2.5v5.5c0 4.3-2.9 7.4-7 9-4.1-1.6-7-4.7-7-9V6z"/><path d="M9 12l2.2 2.2L15.3 10"/>', texte: t('socialNid.debutPseudo') },
    { couleur: '#a06a10', trace: '<path d="M4 7h16M4 12h10M4 17h7"/><path d="M15 16.5l2 2 4-4.5"/>', texte: t('socialNid.debutLibre') },
  ]
</script>

<Entete titre={t('social.titre')} />
<Nid bulle="Vii?" noms={false} />
<div class="corps sous-nid">
  <h2 class="grand">{t('socialNid.debutTitre')}</h2>
  <Promesses liste={PROMESSES} />
</div>
<div class="pied"><a class="btn block" href="#/social/pseudo">{t('socialNid.choisirPseudo')}</a></div>
