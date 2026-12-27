<script lang="ts">
  // Connexion sur un téléphone qui a déjà une progression différente de celle du compte : l'apprenant choisit, rien ne se mélange.
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import Apercu from './Apercu.svelte'
  import { lireNav } from './nav'
  const nav = lireNav()
  let choix = $state<'telephone' | 'enLigne'>('enLigne')
  /** Chiffres d'exemple tant que la sauvegarde en ligne n'existe pas. */
  const LIGNES = [
    { id: 'enLigne', xp: 12480, mots: 684 },
    { id: 'telephone', xp: 320, mots: 41 },
  ] as const
</script>

<div class="cpt">
  <div class="centre">
    <h2>{t('compte.choisir.titre')}</h2>
    <p class="aide">{t('compte.choisir.texte')}</p>
    <div role="radiogroup" aria-label={t('compte.choisir.titre')} class="deux">
      {#each LIGNES as l}
        <label class="card" class:on={choix === l.id}>
          <input type="radio" class="sq" name="progression" value={l.id} bind:group={choix} />
          <b>{t(`compte.choisir.${l.id}`)}</b><span>{t('compte.choisir.detail', { xp: l.xp.toLocaleString(localeOf()), mots: l.mots })}</span>
        </label>
      {/each}
    </div>
    <p class="aide">{t('compte.choisir.copie')}</p>
  </div>
  <Apercu />
  <button class="btn block" onclick={() => nav.aller('compte')}>{t(choix === 'enLigne' ? 'compte.choisir.suiteEnLigne' : 'compte.choisir.suiteTelephone')}</button>
  <button class="lien discret" onclick={() => nav.aller('compte')}>{t('compte.choisir.plusTard')}</button>
</div>

<style>
  .deux { display: grid; gap: 12px; }
  .deux label { display: flex; flex-direction: column; gap: 4px; text-align: left; position: relative; color: var(--text); cursor: pointer; border-width: 2px; }
  .deux b { font-size: 18px; } .deux span { font-size: 15px; color: var(--text-2); }
  .deux input { position: absolute; right: 16px; top: 16px; }
  .deux .on { border-color: var(--sq-line-on); background: var(--sq-card-on); }
</style>
