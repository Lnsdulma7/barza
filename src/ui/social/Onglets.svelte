<script lang="ts">
  import { t } from '../../i18n'
  let { actif }: { actif: 'amis' | 'ligue' } = $props()
  const ONGLETS = [
    { id: 'amis', href: '#/social', cle: 'social.amis' },
    { id: 'ligue', href: '#/social/ligue', cle: 'social.ligue' },
  ] as const
</script>

<nav class="onglets" aria-label={t('social.onglets')}>
  {#each ONGLETS as o (o.id)}
    <a href={o.href} aria-current={actif === o.id ? 'page' : undefined}>{t(o.cle)}</a>
  {/each}
</nav>
