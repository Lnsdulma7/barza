<script lang="ts">
  // Page de félicitations après les premiers mots du pur débutant : Barza, les mots appris, un bouton.
  import './onboarding.css'
  import { t } from '../../i18n'
  import type { LangCode } from '../../engine/langs'
  import type { Mot } from '../../engine/decouverte'
  import hourra from '../../assets/cigogne/hourra.svg'

  let { mots, lang, langue, onsuite }: { mots: Mot[]; lang: LangCode; langue: string; onsuite: () => void } = $props()
</script>

<div class="ob">
  <div class="ob-fill"></div>
  <img src={hourra} alt="" width="160" height="160" />
  <h1>{t('parcours.decouverte.felicitations', { langue })}</h1>
  <!-- Les textes polonais et russe (« 3 słowa », « 3 слова ») supposent NB_MOTS = 3 (engine/decouverte.ts). -->
  <p class="muted texte">{t('parcours.decouverte.felicitationsTexte', { n: mots.length })}</p>
  <ul class="mots">{#each mots as m}<li><span {lang}>{m.text}</span> · {m.sens}</li>{/each}</ul>
  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" onclick={onsuite}>{t('parcours.continuer')}</button></div>
</div>

<style>
  img { align-self: center; }
  h1 { margin: 8px 0 0; text-align: center; font-size: 26px; font-weight: 800; line-height: 1.2; text-wrap: balance; }
  .texte { margin: 8px 0 0; text-align: center; font-size: 15px; line-height: 1.45; }
  .mots { list-style: none; margin: 18px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .mots li { background: var(--surface); border: 1.5px solid var(--line); border-radius: 999px; padding: 6px 14px; font-size: 14px; font-weight: 700; }
</style>
