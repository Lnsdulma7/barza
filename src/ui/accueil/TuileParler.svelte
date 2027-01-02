<script lang="ts">
  // « Pour toi maintenant » (carte T1, état payant de la maquette validée le 2026-12-20) : conversation parlée avec Lilia.
  // Sans Plus, la carte est voilée (« Découvrir avec Plus »), le bouton ne fait rien ; en activant Plus le voile tombe et « Parler » ouvre
  // la conversation, avec l'IA simulée tant que la vraie n'est pas branchée (demandes de Léo des 2026-12-24 et 2026-12-27).
  import { t } from '../../i18n'
  import { allySprite } from '../voyage/assets'
  import { reveal } from '../reveal'
  import Etiquette from '../Etiquette.svelte'
  import Plus from '../Plus.svelte'
  import { abonnement } from '../plus/actif.svelte'
  import { go } from '../router.svelte'
  import { getTargetLang } from '../../engine/langs'

  // Lilia ne parle que roumain : dans les autres langues la carte reste voilée (« Bientôt »), même avec Plus.
  const bientot = getTargetLang() !== 'ro'
  const ouverte = $derived(abonnement.actif && !bientot)
  const parler = () => { if (ouverte) go('lire', 'conversation/conv.lilia.piata') }
</script>

<div class="carte" class:voile={!ouverte} use:reveal>
  <div class="txt">
    <span class="kicker">{t('accueil.parlerKicker')} <Etiquette>{t('accueil.ia')}</Etiquette></span>
    <span class="titre">{t('accueil.parlerTitre')}</span>
    <span class="sous">{t('accueil.parlerAvecLiliaSous')}</span>
    <button type="button" class="go" onclick={parler} disabled={!ouverte} aria-disabled={!ouverte} tabindex={ouverte ? 0 : -1}>{t('accueil.parler')}</button>
  </div>
  <img src={allySprite('lilia', 'content')} alt="" width="92" height="104" />
  {#if !ouverte}
    <a class="cache" href={bientot && abonnement.actif ? undefined : '#/accueil/plus'}>
      <span class="pastille">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
        {#if bientot && abonnement.actif}{t('accueil.bientotDisponible')}{:else}{t('accueil.parlerDecouvrir')} <Plus />{/if}
      </span>
    </a>
  {/if}
</div>

<style>
  .carte { position: relative; overflow: hidden; display: flex; align-items: center; gap: 12px; padding: 16px; border-radius: 18px; background: var(--surface); }
  .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
  .kicker { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 800; color: var(--juste); }
  .titre { font-size: 19px; font-weight: 800; line-height: 1.2; }
  .sous { font-size: 14px; color: var(--text-2); }
  .go { margin-top: 4px; min-height: 44px; padding: 0 22px; border: 0; border-radius: 999px; background: var(--vigne-text); color: var(--vigne-bg); font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }
  .go:active { transform: scale(.95); }
  .cache { text-decoration: none; position: absolute; inset: 0; display: flex; align-items: flex-end; justify-content: flex-end; padding: 0 14px 20px; background: color-mix(in srgb, var(--bg) 52%, transparent); }
  .pastille { display: inline-flex; align-items: center; gap: 7px; min-height: 36px; padding: 0 16px; border-radius: 999px; background: var(--surface); box-shadow: 0 2px 10px rgba(0, 0, 0, .12); font-size: 14px; font-weight: 800; color: var(--text-2); border: 1px solid var(--card-line, var(--surface-2)); }
  .go:disabled { cursor: not-allowed; background: var(--surface-2); color: var(--text-2); box-shadow: none; }
  .go:disabled:active { transform: none; }
  img { flex: none; object-fit: contain; }
</style>
