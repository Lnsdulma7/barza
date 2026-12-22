<script lang="ts">
  // Page d'information avant la conversation (hors connexion, plafond atteint, accord pour l'IA) : Bunica, un titre, un texte et deux boutons.
  import type { AllyId } from '../../engine/journey'
  import { allySprite } from '../voyage/assets'
  import { t } from '../../i18n'
  let { ally, mood = 'content', title, text, soft = '', cta, ctaGhost = '', link = '', onlink, onquit, onconfirm, onghost }: {
    ally: AllyId; mood?: 'content' | 'parle' | 'pensif' | 'surpris'; title: string; text: string; soft?: string
    cta: string; ctaGhost?: string; link?: string; onlink?: () => void; onquit: () => void; onconfirm: () => void; onghost?: () => void
  } = $props()
</script>

<section class="info">
  <button class="x" aria-label={t('conversation.quitter')} onclick={onquit}>
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
  </button>
  <div class="mid">
    <img src={allySprite(ally, mood)} alt="" width="190" height="214" />
    <h1>{title}</h1>
    <p class="lead">{text}</p>
    {#if soft}<p class="soft">{soft}</p>{/if}
    {#if link}<button class="link" onclick={onlink}>{link}</button>{/if}
  </div>
  <div class="foot">
    <button class="btn block" onclick={onconfirm}>{cta}</button>
    {#if ctaGhost}<button class="btn secondary block" onclick={onghost ?? onquit}>{ctaGhost}</button>{/if}
  </div>
</section>

<style>
  .info { display: flex; flex-direction: column; gap: 12px; }
  .x { width: 44px; height: 44px; margin-left: -9px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; }
  .mid { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 8px; padding-bottom: 12px; }
  img { max-width: 60%; height: auto; }
  h1 { margin: 12px 0 0; font-size: 26px; }
  .lead { margin: 8px 0 0; font-size: 18px; line-height: 1.5; font-weight: 500; }
  .soft { margin: 8px 0 0; font-size: 15px; line-height: 1.5; color: var(--text-2); }
  .link { background: none; border: 0; padding: 8px; min-height: 44px; font: inherit; font-size: 15px; font-weight: 600; color: var(--text); text-decoration: underline; cursor: pointer; }
  .foot { display: flex; flex-direction: column; gap: 10px; }
</style>
