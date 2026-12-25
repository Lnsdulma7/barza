<script lang="ts">
  // Voix de synthèse d'une langue apprise : liste des voix de l'appareil, essai, aide d'installation sur Android.
  import { onMount } from 'svelte'
  import { t } from '../i18n'
  import { db } from '../db/db'
  import { patchSettings } from '../db/onboarding'
  import { LANG_NAMES, getUiLang, type LangCode } from '../engine/langs'
  import { PHRASE_VOIX, savedVoice, accentOf, accentsAvailable, flagOf, voiceKind } from '../engine/voix'
  import { canSpeak, speakTarget, voicesOfLang } from './speech'
  import SonIcone from './SonIcone.svelte'

  let { lang, onclose }: { lang: LangCode; onclose: () => void } = $props()
  const langue = LANG_NAMES[lang]

  let voices = $state<SpeechSynthesisVoice[] | null>(null)
  let choisie = $state<string>('')
  let accent = $state('')
  // Pastilles d'accent seulement si l'appareil a des voix d'au moins deux régions pour cette langue.
  const accents = $derived(voices ? accentsAvailable(voices, lang) : [])
  const regionNames = new Intl.DisplayNames([getUiLang()], { type: 'region' })
  const visibles = $derived(voices && accents.length && accent ? voices.filter((v) => accentOf(v, lang) === accent) : (voices ?? []))

  async function charger() {
    voices = null
    const list = await voicesOfLang(lang)
    const me = await db.settings.get('me')
    choisie = savedVoice(list, me?.voices?.[lang])?.voiceURI ?? ''
    const voixChoisie = list.find((v) => v.voiceURI === choisie)
    const dispo = accentsAvailable(list, lang)
    const prefere = me?.accents?.[lang]
    accent = ((voixChoisie && accentOf(voixChoisie, lang)) || dispo.find((a) => a === prefere) || dispo[0] || '') 
    voices = list
  }
  onMount(charger)

  function essayer() {
    speakTarget(PHRASE_VOIX[lang], { lang })
  }
  async function choisirAccent(a: string) {
    accent = a
    const me = await db.settings.get('me')
    const voixChoisie = voices?.find((v) => v.voiceURI === choisie)
    const patch: { accents: Record<string, string>; voices?: Record<string, string> } = { accents: { ...me?.accents, [lang]: a } }
    // Une voix d'un autre accent ne reste pas choisie : « Automatique » prend la première de ce nouvel accent.
    if (voixChoisie && accentOf(voixChoisie, lang) !== a) {
      const rest = { ...me?.voices }
      delete rest[lang]
      patch.voices = rest
      choisie = ''
    }
    await patchSettings(patch)
    essayer()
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
  <div class="essai">
    <button class="listen" aria-label={t('voix.ecouterAria')} onclick={essayer} disabled={!canSpeak()}><SonIcone size={24} /></button>
    <span class="phrase" {lang}>{PHRASE_VOIX[lang]}</span>
  </div>

  {#if voices === null}
    <p class="muted" role="status">{t('voix.recherche')}</p>
  {:else if voices.length}
    {#if accents.length}
      <div class="chips" role="group" aria-label={t('voix.accentAria')}>
        {#each accents as a}
          <button class="chip" class:on={accent === a} aria-pressed={accent === a} onclick={() => choisirAccent(a)}>{flagOf(a)} {regionNames.of(a)}</button>
        {/each}
      </div>
    {/if}
    <div class="liste" role="radiogroup" aria-label={t('voix.aria')}>
      <label class="v sq-row">
        <span>{t('voix.auto')}</span>
        <input type="radio" class="sq" name="voix" value="" checked={choisie === ''} onchange={() => choisir('')} />
      </label>
      {#each visibles as v, i}
        {@const kind = voiceKind(v)}
        <label class="v sq-row">
          {#if accents.length}
            <span>{t('voix.voixN', { n: i + 1 })}{kind ? ` · ${t(kind === 'f' ? 'voix.feminine' : 'voix.masculine')}` : ''}<small>{v.name}</small></span>
          {:else}<span>{v.name}</span>{/if}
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
  .essai { display: flex; align-items: center; gap: 12px; padding: 10px 14px; background: var(--bg); border: 2px solid var(--line); border-radius: 16px; }
  .listen { flex: none; width: 48px; height: 48px; border-radius: 999px; border: 0; background: var(--surface-2); color: var(--accent); display: grid; place-items: center; cursor: pointer; }
  .listen:disabled { opacity: .4; }
  .phrase { font-size: 17px; font-weight: 700; }
  .liste { display: flex; flex-direction: column; gap: 8px; }
  .v { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; padding: 6px 14px; background: var(--bg); border: 2px solid var(--line); border-radius: 16px; font-size: 15px; font-weight: 600; cursor: pointer; }
  .chips { display: flex; gap: 6px; flex-wrap: wrap; }
  .chip { min-height: 44px; padding: 0 14px; border-radius: 999px; border: 2px solid var(--line); background: var(--surface); color: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
  .chip.on { background: var(--accent-btn); border-color: var(--accent-btn); color: #fff; }
  .v small { display: block; font-size: 11px; font-weight: 400; color: var(--muted, #7a6652); }
  .aide { font-size: 14px; }
  .aide ol { margin: 8px 0 12px; padding-left: 1.2em; display: grid; gap: 4px; }
</style>
