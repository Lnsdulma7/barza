<script lang="ts">
  // Le niveau sans âge ni classe : on choisit l'exercice qui ressemble à ceux de son cours (réponses en vert).
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import { nextLevelIndex, splitForms, type Level, type Subject } from '../../engine/examen'
  import { go } from '../router.svelte'
  import { setSubjectLevel } from './draft.svelte'

  let { subjects, index }: { subjects: Subject[]; index: number } = $props()
  let subject = $derived(subjects[index] ?? subjects[0])
  let picked = $state<Level | 'inconnu' | undefined>(undefined)
  const next = () => {
    if (picked === 'inconnu') return go('accueil', `examen/test/${index}`)
    setSubjectLevel(subject.id, picked!, index === 0)
    const i = nextLevelIndex(subjects, index + 1)
    go('accueil', i >= 0 ? `examen/niveau/${i}` : 'examen/date')
  }
</script>

<h1>{subject.title}</h1>
<p class="muted">{t('examen.niveau.question')}</p>
<div class="list" role="radiogroup" aria-label={t('examen.niveau.question')}>
  {#each subject.levels as l (l.level)}
    <button class="opt" role="radio" aria-checked={picked === l.level} onclick={() => (picked = l.level)}>
      {#each l.examples as ex}
        <span class="ex" lang={getTargetLang()}>{#each splitForms(ex) as part, i}{#if i % 2}<b>{part}</b>{:else}{part}{/if}{/each}</span>
      {/each}
      <small>{l.label}</small>
    </button>
  {/each}
  <button class="opt" role="radio" aria-checked={picked === 'inconnu'} onclick={() => (picked = 'inconnu')}>
    <span class="ex">{t('examen.niveau.inconnu')}</span><small>{t('examen.niveau.inconnuSous')}</small>
  </button>
</div>
<div class="grow"></div>
<button class="exam-cta" disabled={!picked} onclick={next}>{t('examen.continuer')}</button>

<style>
  .list { display: flex; flex-direction: column; gap: 10px; }
  .ex { font-size: 17px; font-weight: 600; }
  .ex b { color: var(--juste-tx); }
  /* Thèmes sombres : --juste-tx est pensé pour un fond clair de verdict, on prend le vert vif. */
  :global(:root:not([data-theme='ivoire'])) .ex b { color: var(--juste); }
  .grow { flex: 1; }
</style>
