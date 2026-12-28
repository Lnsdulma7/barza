<script lang="ts">
  // La semaine par défaut, le mois en option. Les envois viendront avec les comptes.
  import { t } from '../../i18n'
  import SubHead from '../progress/SubHead.svelte'
  import { ENFANTS, type EnfantId } from './exemples'

  let { famille }: { famille: boolean } = $props()
  const RYTHMES = ['semaine', 'mois', 'controle'] as const
  let coches = $state<Record<(typeof RYTHMES)[number], boolean>>({ semaine: true, mois: false, controle: false })
  let ids = $derived<EnfantId[]>(famille ? ['lina', 'tom'] : ['lina'])
  let pour = $state<Record<EnfantId, boolean>>({ lina: true, tom: true })
</script>

<SubHead title={t('suivi.bilans.titre')} back="#/profil/suivi" />
<div class="card liste">
  {#each RYTHMES as r (r)}
    <label class="ligne"><span><b>{t(`suivi.bilans.${r}`)}</b><small>{t(`suivi.bilans.${r}Sous`)}</small></span><input type="checkbox" class="sq" bind:checked={coches[r]} /></label>
  {/each}
</div>
<h2 class="titre">{t('suivi.bilans.pourQui')}</h2>
<div class="card liste">
  {#each ids as id (id)}
    <label class="ligne"><b>{ENFANTS[id].nom}</b><input type="checkbox" class="sq" bind:checked={pour[id]} /></label>
  {/each}
</div>
<p class="note">{t('suivi.bilans.note')}</p>
