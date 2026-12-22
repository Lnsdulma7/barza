<script lang="ts">
  // Page « Confidentialité » : ce qui reste sur l'appareil et ce qui part vers l'IA (texte vrai tant que l'IA est simulée).
  import { t } from '../../i18n'
  import SubHead from '../progress/SubHead.svelte'
  const nom = 'Bunica'
</script>

<SubHead title={t('confidentialite.titre')} subtitle={t('confidentialite.sous')} />

<div class="card">
  <h2>{t('confidentialite.locale.titre')}</h2>
  <p>{t('confidentialite.locale.texte')}</p>
</div>
<div class="card">
  <h2>{t('confidentialite.guide.titre')}</h2>
  <p>{t('confidentialite.guide.texte')}</p>
</div>
<div class="card">
  <h2>{t('confidentialite.libre.titre')}</h2>
  <p>{t('confidentialite.libre.texte', { nom })}</p>
</div>
<div class="card">
  <h2>{t('confidentialite.voix.titre')}</h2>
  <p>{t('confidentialite.voix.texte')}</p>
</div>
<div class="card">
  <h2>{t('confidentialite.test.titre')}</h2>
  <p>{t('confidentialite.test.texte')}</p>
</div>

<style>
  .card { margin-top: 14px; }
  h2 { margin: 0 0 6px; font-size: 18px; }
  p { margin: 0; font-size: 16px; line-height: 1.5; color: var(--text-2); }
</style>
