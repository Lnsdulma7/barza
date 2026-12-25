<script lang="ts">
  // Le maître de l'école des cigognes présente la page Réviser : il se tient derrière les onglets, comme derrière son bureau,
  // et sa bulle dit en deux lignes ce qu'il y a à faire. Même modèle 3D que la scène de l'école d'accueil.
  import type { Snippet } from 'svelte'
  import presente from '../../assets/maitre/presente.webp'
  import fier from '../../assets/maitre/fier.webp'
  import { t } from '../../i18n'
  import { phrase, type PhraseId } from '../../engine/phrases-langue'
  import { getTargetLang } from '../../engine/langs'

  let { pose, phraseId, texte, children }: { pose: 'presente' | 'fier'; phraseId: PhraseId; texte: string; children?: Snippet } = $props()
  const langue = getTargetLang()
</script>

<header class="maitre">
  <div class="mg">
    <h1>{t('reviser.titre')}</h1>
    <p class="bulle"><b lang={langue}>{phrase(phraseId)}</b>{texte}</p>
  </div>
  <img src={pose === 'fier' ? fier : presente} alt={t('reviser.maitre.alt')} width="184" height="139" />
  {@render children?.()}
</header>

<style>
  .maitre { position: relative; min-height: 166px; margin-bottom: 0; }
  .maitre img { position: absolute; right: 0; bottom: 0; width: 184px; height: auto; pointer-events: none; }
  .mg { position: relative; z-index: 1; width: 176px; padding-bottom: 8px; }
  h1 { margin: 0; font-size: 28px; font-weight: 800; line-height: 1.2; }
  .bulle { position: relative; margin: 8px 0 0; padding: 10px 12px; border-radius: 16px; background: var(--surface); border: 1px solid var(--card-line, var(--line)); font-size: 15px; line-height: 1.35; color: var(--text); }
  .bulle b { display: block; color: var(--ocre); font-weight: 700; }
  .bulle::after { content: ''; position: absolute; right: -7px; top: 18px; width: 12px; height: 12px; background: var(--surface); border: 1px solid var(--card-line, var(--line)); border-width: 1px 1px 0 0; transform: rotate(45deg); }
</style>
