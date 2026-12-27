<script lang="ts">
  import { t } from '../../i18n'
  import Haut from './Haut.svelte'
  let { email = 'leo@exemple.fr' }: { email?: string } = $props()
  let code = $state('482')
</script>

<div class="cpt">
  <Haut titre={t('compte.code.titre')} retour="#/profil/compte/connexion" />
  <p class="aide">{t('compte.code.envoye', { email })}</p>
  <!-- Un seul vrai champ (collage et remplissage automatique), dessiné en six cases. -->
  <label class="cases">
    <input inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label={t('compte.code.champ')} bind:value={code} />
    {#each Array(6) as _, i}<span class:plein={i < code.length} class:ici={i === code.length} aria-hidden="true">{code[i] ?? ''}</span>{/each}
  </label>
  <button class="btn block" disabled={code.length < 6}>{t('compte.code.valider')}</button>
  <p class="aide">{t('compte.code.renvoyer', { n: 42 })}</p>
  <a class="lien discret" href="#/profil/compte/connexion">{t('compte.code.changer')}</a>
</div>

<style>
  .cases { position: relative; display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin: 8px 0; }
  .cases input { position: absolute; inset: 0; width: 100%; opacity: 0; font-size: 16px; }
  .cases span { height: 64px; border-radius: 10px; background: var(--surface); border: 1.5px solid var(--line); display: grid; place-items: center; font-size: 28px; font-weight: 700; }
  .cases .ici { border-color: var(--text); }
</style>
