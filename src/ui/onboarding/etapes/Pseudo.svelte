<script lang="ts">
  // Dernière page du parcours, juste avant l'animation de la série : Barza demande comment l'appeler.
  // Le pseudo est enregistré dans `profile.prenom` (le champ que l'accueil et le Profil lisent déjà). Vide : on passe sans rien enregistrer.
  import '../onboarding.css'
  import { t } from '../../../i18n'
  import Cigogne from '../../Cigogne.svelte'

  let { valeur = $bindable(), onsuite }: { valeur: string; onsuite: () => void } = $props()

  function valider(e: SubmitEvent) {
    e.preventDefault()
    onsuite()
  }
</script>

<form class="ob" onsubmit={valider}>
  <div class="pseudo">
    <div class="scene" aria-hidden="true"><Cigogne humeur="contente" taille={150} /></div>
    <h1>{t('parcours.pseudo.titre')}</h1>
    <input class="champ" type="text" maxlength="30" autocomplete="nickname" autocapitalize="words" enterkeyhint="done"
      aria-label={t('parcours.pseudo.champ')} placeholder={t('parcours.pseudo.champ')} bind:value={valeur} />
    <p class="aide">{t('parcours.pseudo.aide')}</p>
  </div>
  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" type="submit">{valeur.trim() ? t('parcours.continuer') : t('parcours.passer')}</button></div>
</form>

<style>
  .pseudo { display: flex; flex-direction: column; align-items: center; gap: 14px; padding-top: 28px; text-align: center; }
  .scene { display: grid; place-items: center; width: 190px; height: 190px; border-radius: 50%; background: color-mix(in srgb, var(--ocre) 16%, var(--surface)); }
  h1 { margin: 6px 0 0; font-size: 26px; line-height: 1.2; font-weight: 800; }
  .champ { width: 100%; max-width: 340px; min-height: 58px; padding: 0 18px; border: 2px solid var(--line); border-radius: 18px; background: var(--surface); color: var(--text); font: inherit; font-size: 22px; font-weight: 700; text-align: center; }
  .champ:focus { outline: none; border-color: var(--ocre); }
  .aide { margin: 0; max-width: 320px; font-size: 14px; color: var(--text-2); }
  .ob-cta { position: sticky; bottom: 0; background: var(--bg); padding-bottom: 8px; }
</style>
