<script lang="ts">
  // Carte « Jeu du jour » de l'accueil (tuile vert vigne, lot 17) et bouton compact pendant la pause (H5).
  import { t } from '../../i18n'
  import { minigameAvailable } from '../../engine/hearts'
  import { gameFor, ruleOfDay } from '../../engine/minijeu'
  import { silentLive } from '../silent'
  import { dayKey } from '../../engine/xp'
  import { heartsLive, objetIcon } from '../coeurs/store'
  import { vulpita, vulpitaCarte } from './assets'

  let { compact = false }: { compact?: boolean } = $props()
  const today = dayKey(new Date())
  const silent = silentLive()
  let game = $derived(gameFor(today, !!$silent))
  let title = $derived(game === 'vendange' ? ruleOfDay(today).title : t('carteJeu.titreMarche'))
  let h = $derived($heartsLive)
  let open = $derived(!h || minigameAvailable(h.state, today))
  let nom = $derived(game === 'vendange' ? t('carteJeu.vendange') : t('carteJeu.marche'))
</script>

{#if compact}
  <a class="btn secondary block cmp" href={`#/accueil/jeu/${game}`}>
    <img src={vulpita('contente')} alt="" width="26" height="28" />{t('carteJeu.compact')} <img class="px" src={objetIcon('coeur')} alt={t('carteJeu.coeurAlt')} width="18" height="18" />
  </a>
{:else}
  <!-- Variante A (choisie par Léo le 2026-12-19) : Vulpița en très grand, son corps chevauche le bord droit du bloc vert. -->
  <div class="zone">
    <div class="jdj" class:fait={!open}>
      {#if open}
        <a class="carre braise" style="--braise: var(--vigne-text)" href={`#/accueil/jeu/${game}`} aria-label={t('carteJeu.aria', { nom, titre: title })}>
          <span class="lb">{t('carteJeu.kicker', { nom })}</span>
          <span class="t">{title}</span>
          <span class="s">{t('carteJeu.gagne')} <img class="px hrt" src={objetIcon('coeur')} alt={t('carteJeu.unCoeurAlt')} width="16" height="16" /> {t('carteJeu.chaqueJour')}</span>
          <span class="act"><span class="entrer">{t('carteJeu.entrer')}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg></span></span>
        </a>
        <a class="fox" href={`#/accueil/jeu/${game}`} tabindex="-1" aria-hidden="true"><img src={vulpitaCarte(false)} alt="" /></a>
      {:else}
        <div class="carre" role="group" aria-label={t('carteJeu.faitAria')}>
          <span class="lb">{t('carteJeu.kicker', { nom })}</span>
          <span class="t">{title}</span>
          <span class="s">{t('carteJeu.prochain')}</span>
          <span class="act"><span class="gagne">✓ <img class="px hrt" src={objetIcon('coeur')} alt={t('carteJeu.coeurGagne')} width="16" height="16" /> {t('carteJeu.gagneLabel')}</span></span>
        </div>
        <span class="fox" aria-hidden="true"><img src={vulpitaCarte(true)} alt="" /></span>
      {/if}
    </div>
  </div>
{/if}

<style>
  /* Hauteur de Vulpița : 290 px sur un écran de 390, proportionnelle en dessous (81 % de la largeur de colonne). */
  .zone { container-type: inline-size; width: 100%; }
  .jdj { --H: min(290px, 81cqw); position: relative; width: 100%;
    padding-top: calc(var(--H) * .1667 + 6px); padding-bottom: calc(var(--H) * .0444 + 4px); }
  .carre { position: relative; box-sizing: border-box; display: flex; flex-direction: column; justify-content: flex-end;
    width: calc(100cqw - var(--H) * .30); min-height: calc(var(--H) * .6); padding: 16px calc(var(--H) * .36) 16px 16px;
    background: var(--vigne-bg); border-radius: 18px; color: var(--text); text-decoration: none; }
  :global(:root[data-theme="ivoire"]) .carre { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--vigne-line) 55%, transparent); }
  .lb { font-size: 13px; font-weight: 700; color: var(--vigne-label); }
  /* Ivoire : #3f7a45 sur #e1efd9 ne fait que 4,3:1 (sous AA), on prend le vert foncé. */
  :global(:root[data-theme="ivoire"]) .lb { color: var(--vigne-text); }
  .t { margin-top: 6px; font-size: 19px; font-weight: 800; line-height: 1.2; display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .s { margin-top: 4px; font-size: 13px; color: var(--vigne-text); }
  .act { margin-top: 12px; height: 44px; display: flex; align-items: center; }
  .entrer { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 44px; padding: 0 22px; border-radius: 999px;
    font-size: 15px; font-weight: 700; background: var(--vigne-text); color: var(--vigne-bg); }
  .entrer svg { width: 16px; height: 16px; }
  .gagne { font-size: 15px; font-weight: 700; color: var(--vigne-text); }
  .fox { position: absolute; right: 0; bottom: 4px; height: calc(var(--H) * .89);
    transform-origin: 50% 100%; animation: resp 3.2s ease-in-out infinite; display: block; z-index: 2; }
  .fox img { position: relative; display: block; width: auto; height: 100%; }
  /* Ombre de contact sous les pieds. */
  .fox::before { content: ''; position: absolute; left: 14%; right: 12%; bottom: -2.5%; height: 7%; border-radius: 50%; background: radial-gradient(closest-side, rgb(40 22 10 / .34), transparent); }
  /* Thèmes sombres : fin liseré clair pour détacher la fourrure du fond. */
  :global(:root:not([data-theme="ivoire"])) .fox img { filter: drop-shadow(0 0 1px rgb(255 226 190 / .55)); }
  .fait .fox { pointer-events: none; }
  @keyframes resp { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.015); } }
  @media (prefers-reduced-motion: reduce) { .fox { animation: none; } }
  :global(.reduce-motion) .fox { animation: none; }
  @container (max-width: 300px) { .jdj { --H: 72cqw; } .t { font-size: 17px; } }
  .cmp { position: relative; display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; }
  .px { image-rendering: pixelated; flex: none; }
  .hrt { vertical-align: -3px; margin: 0 1px; image-rendering: pixelated; }
</style>
