<script lang="ts">
  // Voix de synthèse d'une langue apprise : liste des voix de l'appareil, essai, aide d'installation sur Android.
  import { onMount } from 'svelte'
  import { t } from '../i18n'
  import { db } from '../db/db'
  import { patchSettings } from '../db/onboarding'
  import { LANG_NAMES, type LangCode } from '../engine/langs'
  import { PHRASE_VOIX, savedVoice } from '../engine/voix'
  import { canSpeak, speakTarget, voicesOfLang } from './speech'
  import SonIcone from './SonIcone.svelte'

  let { lang, onclose }: { lang: LangCode; onclose: () => void } = $props()
  const langue = LANG_NAMES[lang]

  let voices = $state<SpeechSynthesisVoice[] | null>(null)
  let choisie = $state<string>('')

  async function charger() {
    voices = null
    const list = await voicesOfLang(lang)
    const saved = (await db.settings.get('me'))?.voices?.[lang]
    choisie = savedVoice(list, saved)?.voiceURI ?? ''
    voices = list
  }
  onMount(charger)

  function essayer() {
    speakTarget(PHRASE_VOIX[lang], { lang })
  }
  async function choisir(uri: string) {
    choisie = uri
    const voicesNow = { ...(await db.settings.get('me'))?.voices }
    if (uri) voicesNow[lang] = uri
    else delete voicesNow[lang]
    await patchSettings({ voices: voicesNow })
    essayer()
  }
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="voix-titre">
  <div class="handle" aria-hidden="true"></div>
  <h1 id="voix-titre">{t('voix.titre', { langue })}</h1>
  <p class="muted">{t('voix.intro')}</p>
  <button class="spk" aria-label={t('voix.ecouterAria')} onclick={essayer} disabled={!canSpeak()}><SonIcone size={36} /></button>
  <span class="phrase" {lang}>{PHRASE_VOIX[lang]}</span>

  {#if voices === null}
    <p class="muted" role="status">{t('voix.recherche')}</p>
  {:else if voices.length}
    <div class="liste" role="radiogroup" aria-label={t('voix.aria')}>
      <label class="v sq-row">
        <span>{t('voix.auto')}</span>
        <input type="radio" class="sq" name="voix" value="" checked={choisie === ''} onchange={() => choisir('')} />
      </label>
      {#each voices as v}
        <label class="v sq-row">
          <span>{v.name}</span>
          <input type="radio" class="sq" name="voix" value={v.voiceURI} checked={choisie === v.voiceURI} onchange={() => choisir(v.voiceURI)} />
        </label>
      {/each}
    </div>
  {:else}
    <div class="aide" role="note">
      <p><b>{t('voix.aucune', { langue })}</b></p>
      <p class="muted">{t('voix.installer')}</p>
      <ol>
        <li>{t('voix.etape1')}</li>
        <li>{t('voix.etape2')}</li>
        <li>{t('voix.etape3', { langue })}</li>
        <li>{t('voix.etape4')}</li>
      </ol>
      <button class="btn secondary block" onclick={charger}>{t('voix.reessayer')}</button>
    </div>
  {/if}
  <button class="btn secondary block" onclick={onclose}>{t('voix.fermer')}</button>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto; max-height: 92dvh; overflow-y: auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  p { margin: 0; font-size: 14px; }
  .spk { align-self: center; width: 84px; height: 84px; border-radius: 999px; border: 0; background: var(--accent-btn); color: #fff; display: grid; place-items: center; cursor: pointer; }
  .spk:disabled { opacity: .4; }
  .phrase { text-align: center; font-size: 18px; font-weight: 700; }
  .liste { display: flex; flex-direction: column; gap: 8px; }
  .v { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; padding: 6px 14px; background: var(--bg); border: 2px solid var(--line); border-radius: 16px; font-size: 15px; font-weight: 600; cursor: pointer; }
  .aide { font-size: 14px; }
  .aide ol { margin: 8px 0 12px; padding-left: 1.2em; display: grid; gap: 4px; }
</style>
