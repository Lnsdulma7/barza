<script lang="ts">
  // « Revoir mes erreurs » : chaque échange à revoir, avec la réponse donnée et la bonne.
  import { tx, getUiLang, getTargetLang } from '../../engine/langs'
  import type { Conversation, Quality } from '../../engine/conversation'
  import { t } from '../../i18n'
  let { conv, mine, onback }: { conv: Conversation; mine: { turn: number; text: string; quality: Quality; fix?: string; note?: string }[]; onback: () => void } = $props()
  const lang = getUiLang()
  const learned = getTargetLang()
</script>

<section class="revue">
  <div class="head">
    <button class="back" aria-label={t('conversation.revue.retour')} onclick={onback}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </button>
    <h1>{t('conversation.revue.titre')}</h1>
  </div>
  {#each mine as m (m.turn)}
    <div class="card item">
      <p class="q" lang={learned}>{conv.turns[m.turn].say.ro}{#if lang !== learned}<span class="fr">{tx(conv.turns[m.turn].say, lang)}</span>{/if}</p>
      <p class="lab">{t('conversation.revue.ta')}</p>
      <p class="mine" lang={learned}>{m.text}</p>
      <p class="lab">{t('conversation.revue.juste')}</p>
      <p class="ok" lang={learned}>{m.fix}</p>
      {#if m.note}<p class="muted note">{m.note}</p>{/if}
    </div>
  {/each}
  <button class="btn block" onclick={onback}>{t('conversation.revue.retour')}</button>
</section>

<style>
  .revue { display: flex; flex-direction: column; gap: 12px; }
  .head { display: flex; align-items: center; gap: 4px; margin-left: -8px; }
  .head h1 { margin: 0; font-size: 24px; }
  .back { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .item { display: flex; flex-direction: column; gap: 2px; }
  .item p { margin: 0; }
  .q { font-weight: 700; font-size: 17px; }
  .fr { display: block; font-size: 14px; font-weight: 500; color: var(--text-2); }
  .lab { margin-top: 10px !important; font-size: 13px; font-weight: 700; color: var(--text-2); }
  .mine { font-size: 18px; font-weight: 600; color: var(--accent); }
  .ok { font-size: 18px; font-weight: 700; color: var(--juste); }
  .note { font-size: 14px; margin-top: 8px !important; }
</style>
