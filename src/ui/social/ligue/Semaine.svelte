<script lang="ts">
  // Les XP de la semaine, un bâton par jour.
  import { t, type MessageKey } from '../../../i18n'
  import { jourDeSemaine, xpParJour } from '../../../engine/social'
  import { localeOf } from '../../../i18n/helpers'
  import { nombre } from './nombre'

  let { total, aujourdhui }: { total: number; aujourdhui: number } = $props()
  const jour = jourDeSemaine(new Date())
  let jours = $derived(xpParJour(total, aujourdhui, jour))
  let max = $derived(Math.max(...jours, 1))
  /** Initiales des jours, du lundi (5 janvier 2026) au dimanche. */
  const initiales = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(localeOf(), { weekday: 'narrow' }).format(new Date(2026, 0, 5 + i)))
</script>

<div class="carte semaine">
  <div class="total"><b>{t('socialLigue.parJour')}</b><b>{nombre(total)}</b></div>
  <div class="batons">
    {#each jours as xp, i (i)}
      <div class:auj={i === jour}>
        <small>{xp || ''}</small>
        <i class:vide={!xp} style:height="{xp ? Math.max(8, (xp / max) * 58) : 4}px"></i>
        <span>{initiales[i]}</span>
      </div>
    {/each}
  </div>
</div>
