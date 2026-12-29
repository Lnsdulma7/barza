<script lang="ts">
  // Journal d'écriture : le sujet du jour, puis mes textes (corrigés ou en brouillon).
  import { onMount } from 'svelte'
  import { t } from '../../i18n'
  import type { MessageKey } from '../../i18n'
  import { getTargetLang, getUiLang } from '../../engine/langs'
  import { phrase, sansTraduction } from '../../engine/phrases-langue'
  import { topicOf } from '../../engine/journal'
  import { listJournal } from '../../db/journal-data'
  import type { JournalEntry } from '../../db/db'
  import { allySprite } from '../voyage/assets'

  let entries = $state<JournalEntry[] | null>(null)
  const topic = topicOf(new Date())
  const date = new Intl.DateTimeFormat(getUiLang(), { day: 'numeric', month: 'short' })
  onMount(async () => { entries = await listJournal().catch(() => []) })
</script>

<section class="journal">
  <header>
    <a class="back" href="#/lire" aria-label={t('journal.retour')}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
    </a>
    <h1>{t('journal.titre')}</h1>
  </header>

  <div class="hello">
    <img src={allySprite('bunica', 'pensif')} alt="" width="104" height="117" />
    <div class="bub"><p lang={getTargetLang()}>{phrase('journee')}</p>{#if !sansTraduction()}<small>{t('journal.bulle')}</small>{/if}</div>
  </div>

  <a class="card topic" href="#/lire/journal/nouveau">
    <span class="kicker">{t('journal.sujetDuJour')}</span>
    <strong>{t(`journal.sujets.${topic}.titre` as MessageKey)}</strong>
    <span class="muted">{t(`journal.sujets.${topic}.consigne` as MessageKey)}</span>
  </a>

  <h2>{t('journal.mesTextes')}</h2>
  {#if entries && entries.length}
    <ul>
      {#each entries as e (e.id)}
        <li>
          <a class="card row" href={`#/lire/journal/${encodeURIComponent(e.id)}`}>
            <span class="col"><strong lang={getTargetLang()} class="title">{e.text.split('\n')[0]}</strong><span class="muted">{date.format(e.updatedAt)}</span></span>
            <span class="chip" class:done={!!e.correction}>{e.correction ? t('journal.corrige') : t('journal.brouillon')}</span>
          </a>
        </li>
      {/each}
    </ul>
  {:else if entries}
    <p class="muted">{t('journal.vide')}</p>
  {/if}

  <div class="foot"><a class="btn block" href="#/lire/journal/nouveau">{t('journal.ecrire')}</a></div>
</section>

<style>
  .journal { display: flex; flex-direction: column; gap: 14px; min-height: calc(100dvh - 120px); }
  header { display: flex; align-items: center; gap: 6px; }
  header h1 { margin: 0; font-size: 22px; }
  .back { width: 44px; height: 44px; margin-left: -9px; display: grid; place-items: center; }
  .hello { display: flex; align-items: flex-start; gap: 4px; }
  .hello img { margin: -14px 0 0 -10px; flex: none; }
  .bub { flex: 1; background: var(--surface); border: 1px solid var(--card-line, var(--surface-2)); border-radius: 18px; padding: 14px 16px; margin-top: 8px; }
  .bub p { margin: 0; font-size: 20px; font-weight: 700; line-height: 1.35; }
  .bub small { display: block; margin-top: 6px; font-size: 15px; color: var(--text-2); }
  .card { display: flex; flex-direction: column; gap: 4px; background: var(--surface); border: 1px solid var(--card-line, var(--surface-2)); border-radius: 18px; padding: 16px 18px; color: var(--text); text-decoration: none; min-height: 64px; }
  .card strong { font-size: 19px; line-height: 1.3; }
  .kicker { font-size: 14px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--text-2); }
  .muted { font-size: 15px; color: var(--text-2); }
  h2 { margin: 12px 0 0; font-size: 16px; }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
  .row { flex-direction: row; align-items: center; gap: 12px; }
  .col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .chip { flex: none; font-size: 14px; font-weight: 700; border-radius: 99px; padding: 4px 11px; background: var(--surface-2); color: var(--text-2); }
  .chip.done { background: #d9f3cb; color: #245c18; }
  .foot { margin-top: auto; position: sticky; bottom: 0; background: var(--bg); padding: 10px 0 4px; }
  .foot .btn { display: flex; align-items: center; justify-content: center; text-decoration: none; }
</style>
