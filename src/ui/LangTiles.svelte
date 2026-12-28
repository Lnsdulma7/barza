<script lang="ts">
  // Grille des langues : une tuile par langue (drapeau, nom dans sa propre langue, nom dans la langue de l'interface).
  // Les langues sans contenu prêt restent visibles, marquées « Bientôt », et ne se choisissent pas.
  import { t } from '../i18n'
  import { LANGS, LANG_NAMES, type LangCode } from '../engine/langs'
  import { FLAGS } from './flags'

  let { selected, available, onselect }: { selected: LangCode; available: readonly LangCode[]; onselect: (lang: LangCode) => void } = $props()
</script>

<div class="tiles" role="radiogroup" aria-label={t('langTiles.aria')}>
  {#each LANGS as code}
    {@const ok = available.includes(code)}
    <button class="tile" class:on={selected === code} class:last={LANGS.length % 2 === 1 && code === LANGS[LANGS.length - 1]} role="radio" aria-checked={selected === code} disabled={!ok} onclick={() => onselect(code)}>
      <span class="fl">{@html FLAGS[code]}</span>
      <b lang={code}>{LANG_NAMES[code]}</b>
      <small>{ok ? t(`langues.${code}`) : t('langTiles.bientot')}</small>
    </button>
  {/each}
</div>

<style>
  .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .tile { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 96px; padding: 10px; background: var(--surface); border: 2px solid var(--line); border-radius: 18px; color: var(--text); cursor: pointer; transition: border-color .25s, background-color .25s; }
  .tile.last { grid-column: span 2; }
  .tile.on { border-color: var(--sq-line-on); background: var(--sq-card-on); }
  .tile:disabled { cursor: default; background: transparent; }
  .tile:disabled .fl { opacity: .6; }
  .tile:disabled b { color: var(--text-2); }
  .fl { width: 46px; height: 31px; border-radius: 6px; overflow: hidden; box-shadow: 0 0 0 1px color-mix(in srgb, var(--text) 18%, transparent); display: block; }
  .fl :global(svg) { width: 100%; height: 100%; display: block; }
  b { font: 700 18px var(--font-title); }
  small { font: 500 13px var(--font-text); color: var(--text-2); margin-top: -4px; }
  small::first-letter { text-transform: uppercase; }
</style>
