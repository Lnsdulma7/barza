<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  // Langue apprise : attribut `lang` du texte appris (lecteurs d'écran, correcteur du clavier).
  const langue = getTargetLang()
  // R2 · Points faibles : cartes oubliées 6 fois ou plus. Suspendre = pause sans perte d'historique.
  import { t } from '../../i18n'
  import { sens } from '../../i18n/helpers'
  import { liveQuery } from 'dexie'
  import { LEECH_LAPSES } from '../../engine/srs'
  import { loadReviewContext } from '../../db/review-data'
  import { setSuspended } from '../../db/reviews'

  const ctx = liveQuery(() => loadReviewContext())

  let rows = $derived.by(() => {
    const c = $ctx
    if (!c) return null
    return c.cards
      .filter((card) => card.leech && c.items.has(card.itemId))
      .sort((a, b) => Number(!!a.suspended) - Number(!!b.suspended) || b.lapses - a.lapses)
      .map((card) => ({ card, item: c.items.get(card.itemId)! }))
  })
</script>

<section>
  <div class="head">
    <a href="#/reviser" aria-label={t('commun.retour')} class="back">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </a>
    <div>
      <h1>{t('pointsFaibles.titre')}</h1>
      <span class="muted small12">{t('pointsFaibles.sous')}</span>
    </div>
  </div>
  <div class="frise" aria-hidden="true"></div>

  <p class="muted small13">
    {t('pointsFaibles.explication', { n: LEECH_LAPSES })}
    {t('pointsFaibles.explication2')}
  </p>

  {#if rows && rows.length === 0}
    <div class="card center">
      <p class="m0">{t('pointsFaibles.aucun')}</p>
    </div>
  {:else if rows}
    {#each rows as { card, item } (card.id)}
      <div class="card weak" class:paused={card.suspended}>
        <div class="row">
          <span lang={langue} class="word">{card.direction === 'rec' ? item.text : item.fr}</span>
          <span class="pill">{t('pointsFaibles.oubliee', { n: card.lapses })}</span>
        </div>
        <span class="muted small14">
          {card.direction === 'rec' ? item.fr : item.text} · {sens(card.direction)}
        </span>
        {#if item.examples[0]}
          <div class="ex">
            <span lang={langue}>{item.examples[0].text}</span>
            <span class="muted">{item.examples[0].fr}</span>
          </div>
        {/if}
        {#if card.suspended}
          <button class="btn secondary" onclick={() => setSuspended([card.id], false)}>{t('commun.reactiver')}</button>
        {:else}
          <button class="btn secondary" onclick={() => setSuspended([card.id], true)}>{t('commun.suspendre')}</button>
        {/if}
      </div>
    {/each}
  {/if}
</section>

<style>
  section { display: grid; gap: 14px; }
  .head { display: flex; align-items: center; gap: 4px; margin-left: -8px; }
  .head h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .back { width: 44px; height: 44px; display: grid; place-items: center; }
  .small12 { font-size: 12px; }
  .small13 { font-size: 13px; line-height: 1.45; margin: 0; }
  .small14 { font-size: 14px; }
  .m0 { margin: 0; }
  .center { text-align: center; }
  .weak { display: flex; flex-direction: column; gap: 8px; padding: 14px; }
  .weak.paused { opacity: .6; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .word { font-family: var(--font-title); font-size: 20px; font-weight: 700; }
  .pill { font-size: 11px; font-weight: 700; color: var(--accent); border: 0; border-radius: 999px; padding: 2px 8px; white-space: nowrap; }
  .ex { background: var(--surface-2); border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; font-size: 14px; line-height: 1.4; }
  .btn { min-height: 44px; font-size: 14px; }
</style>
