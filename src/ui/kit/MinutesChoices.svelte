<script lang="ts">
  // Choix du rythme (minutes par jour), partagé par le parcours d'entrée et les Réglages (planche parcours4, écrans 5 et 17).
  // Cases carrées en relief ; le rythme déjà enregistré à 20 min (cran hérité) reste proposé tant qu'il est le réglage en cours.
  import { t } from '../../i18n'
  import { MINUTES_CHOICES, type Minutes } from '../../engine/minutes'

  let { value = $bindable(), name, legacy }: { value: Minutes; name: string; legacy?: Minutes } = $props()
  let choices = $derived<Minutes[]>(legacy && !MINUTES_CHOICES.includes(legacy) ? [...MINUTES_CHOICES, legacy].sort((a, b) => a - b) : [...MINUTES_CHOICES])
</script>

<div class="mins" role="radiogroup" aria-label={t('minutes.aria')}>
  {#each choices as m}
    <label class="min sq-row">
      <span class="n">{m}<small> {t('minutes.min')}</small></span>
      <span class="d">{t(`minutes.rythme.${m}`)}</span>
      <input type="radio" class="sq" {name} value={m} bind:group={value} />
    </label>
  {/each}
</div>

<style>
  .mins { display: flex; flex-direction: column; gap: 8px; }
  .min { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 6px 14px; background: var(--surface); border: 2px solid var(--line); border-radius: 16px; cursor: pointer; }
  .n small { margin-left: 3px; }
  .n { font-family: var(--font-title); font-size: 22px; font-weight: 800; min-width: 62px; }
  .n small { font-size: 12px; font-weight: 600; color: var(--text-2); }
  .d { flex: 1; font-size: 14px; color: var(--text-2); }
</style>
