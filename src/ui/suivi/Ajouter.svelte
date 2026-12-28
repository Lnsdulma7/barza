<script lang="ts">
  // L'invitation suffit : pas de question d'âge, l'enfant voit ce que le parent verra avant d'accepter.
  import { t } from '../../i18n'
  import SubHead from '../progress/SubHead.svelte'
  import { go } from '../router.svelte'
  import { suivi } from './etat.svelte'

  const ETAPES = ['invitation', 'accord', 'debut'] as const
  const envoyer = () => {
    suivi.envoye = true
    go('profil', 'suivi')
  }
</script>

<SubHead title={t('suivi.ajouter.titre')} back="#/profil/suivi" />
<h2 class="centre">{t('suivi.ajouter.accroche')}</h2>
<h2 class="titre">{t('suivi.ajouter.comment')}</h2>
<ol class="card liste">
  {#each ETAPES as e, i (e)}
    <li class="ligne"><span><b>{i + 1}. {t(`suivi.ajouter.${e}`)}</b><small>{t(`suivi.ajouter.${e}Sous`)}</small></span></li>
  {/each}
</ol>
<p class="note centre">{t('suivi.ajouter.consentement')}</p>
<button class="btn block" onclick={envoyer}>{t('suivi.ajouter.envoyer')}</button>

<style>
  ol { margin: 0; list-style: none; }
  li.ligne { cursor: default; }
  li.ligne + li.ligne { border-top: 1px solid var(--line); }
</style>
