<script lang="ts">
  import { t } from '../../../i18n'
  let { zone }: { zone: 'montee' | 'descente' } = $props()
</script>

<div class="zone {zone}">
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d={zone === 'montee' ? 'M12 19V6M6 11.5L12 5.5l6 6' : 'M12 5v13M6 12.5l6 6 6-6'} />
  </svg>
  <span>{t(zone === 'montee' ? 'socialLigue.promotion' : 'socialLigue.descente')}</span>
</div>
