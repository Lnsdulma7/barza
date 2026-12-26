<script lang="ts">
  // « Pour toi maintenant » (carte T1, état payant de la maquette validée le 2026-12-20) : conversation parlée avec Lilia.
  // Avec Plus, « Parler » ouvre la conversation avec Lilia ; sinon c'est une vitrine, le bouton ne fait rien (demande de Léo du 2026-12-24).
  import { t } from '../../i18n'
  import { allySprite } from '../voyage/assets'
  import { reveal } from '../reveal'
  import Etiquette from '../Etiquette.svelte'
  import { abonnement } from '../plus/actif.svelte'
  import { go } from '../router.svelte'

  const parler = () => { if (abonnement.actif) go('lire', 'conversation/conv.lilia.piata') }
</script>

<h2 class="lab" use:reveal>{t('accueil.pourToi')}</h2>
<div class="carte" use:reveal>
  <div class="txt">
    <span class="kicker">{t('accueil.parlerKicker')} <Etiquette>{t('accueil.ia')}</Etiquette></span>
    <span class="titre">{t('accueil.parlerTitre')}</span>
    <span class="sous">{t('accueil.parlerAvecLiliaSous')}</span>
    <button type="button" class="go" onclick={parler}>{t('accueil.parler')}</button>
  </div>
  <img src={allySprite('lilia', 'content')} alt="" width="92" height="104" />
</div>

<style>
  .lab { margin: 34px 0 -4px; font-size: 17px; font-weight: 700; line-height: 1.45; color: var(--text); }
  .carte { display: flex; align-items: center; gap: 12px; padding: 16px; border-radius: 18px; background: var(--surface); }
  .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
  .kicker { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 800; color: var(--juste); }
  .titre { font-size: 19px; font-weight: 800; line-height: 1.2; }
  .sous { font-size: 14px; color: var(--text-2); }
  .go { margin-top: 4px; min-height: 44px; padding: 0 22px; border: 0; border-radius: 999px; background: var(--vigne-text); color: var(--vigne-bg); font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }
  .go:active { transform: scale(.95); }
  img { flex: none; object-fit: contain; }
</style>
