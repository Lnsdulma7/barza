<script lang="ts">
  // Boutique et Vestiaire côte à côte, illustrés (lot 20) : en bas de l'accueil et dans le Profil.
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import { liveQuery } from 'dexie'
  import { leiBalance } from '../../db/lei-data'
  import Illus from './Illus.svelte'
  let { big = false }: { big?: boolean } = $props()
  const lei = liveQuery(() => leiBalance())
</script>

<div class="duo">
  <a class="shop" href="#/profil/boutique">
    <span class="pic"><Illus kind="boutique" /></span>
    <b>{t('boutiqueVestiaire.boutique')}</b>
    <span class="s">{big ? t('boutiqueVestiaire.boutiqueGrand') : t('boutiqueVestiaire.leiADepenser', { n: ($lei ?? 0).toLocaleString(localeOf()) })}</span>
  </a>
  <a class="shop" href="#/profil/vestiaire">
    <span class="pic"><Illus kind="vestiaire" /></span>
    <b>{t('boutiqueVestiaire.vestiaire')}</b>
    <span class="s">{big ? t('boutiqueVestiaire.vestiaireGrand') : t('boutiqueVestiaire.habille')}</span>
  </a>
</div>

<style>
  .duo { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .shop { border-radius: 18px; background: var(--surface); border: 0; padding: 12px 12px 14px; display: flex; flex-direction: column; gap: 8px; align-items: center; text-align: center; color: var(--text); text-decoration: none; }
  .shop:active { transform: translateY(1px); }
  .pic { width: 100%; }
  b { font-family: var(--font-title); font-size: 18px; }
  .s { font-size: 12.5px; color: var(--text-2); line-height: 1.35; }
</style>
