<script lang="ts">
  // Code à 6 chiffres reçu par e-mail.
  import { onMount } from 'svelte'
  import { t } from '../../i18n'
  import { ATTENTE_CODE, chiffres, LONGUEUR_CODE, normaliserEmail } from '../../engine/compte'
  import Apercu from './Apercu.svelte'
  import { saisie } from './etat.svelte'
  import Haut from './Haut.svelte'
  import { lireNav } from './nav'
  import { demanderCode, verifierCode } from './service'

  const nav = lireNav()
  let champ = $state<HTMLInputElement>()
  let code = $state('')
  let refuse = $state(false)
  let envoi = $state(Date.now())
  let maintenant = $state(Date.now())
  let reste = $derived(Math.max(0, ATTENTE_CODE - Math.floor((maintenant - envoi) / 1000)))
  const revenir = () => nav.aller(saisie.depuis)

  onMount(() => {
    // Page rechargée : l'adresse tapée est perdue, on la redemande.
    if (!saisie.email) return nav.aller('connexion', true)
    champ?.focus()
    const tic = setInterval(() => (maintenant = Date.now()), 1000)
    return () => clearInterval(tic)
  })

  function taper(e: Event & { currentTarget: HTMLInputElement }) {
    code = e.currentTarget.value = chiffres(e.currentTarget.value)
    refuse = false
  }
  async function valider(e: SubmitEvent) {
    e.preventDefault()
    if (code.length < LONGUEUR_CODE) return
    if (await verifierCode(saisie.depuis === 'creer' ? saisie.prenom : '', saisie.email, code)) {
      Object.assign(saisie, { prenom: '', email: '' })
      nav.fini()
    } else {
      code = ''
      refuse = true
      champ?.focus()
    }
  }
  async function renvoyer() {
    await demanderCode(saisie.email)
    envoi = maintenant = Date.now()
    refuse = false
  }
</script>

<form class="cpt" onsubmit={valider}>
  <Haut titre={t('compte.code.titre')} onretour={revenir} />
  <p class="aide">{t('compte.code.envoye', { email: normaliserEmail(saisie.email) })}</p>
  <Apercu code />
  <!-- Un seul vrai champ (collage et remplissage automatique), dessiné en six cases. Pas de maxlength : « 482 913 » collé resterait coupé. -->
  <label class="cases" class:refuse>
    <input bind:this={champ} inputmode="numeric" autocomplete="one-time-code" aria-label={t('compte.code.champ')} aria-invalid={refuse} aria-describedby="code-erreur" value={code} oninput={taper} />
    {#each { length: LONGUEUR_CODE } as _, i}<span class:ici={i === Math.min(code.length, LONGUEUR_CODE - 1)} aria-hidden="true">{code[i] ?? ''}</span>{/each}
  </label>
  <p class="erreur" id="code-erreur" role="alert">{refuse ? t('compte.code.refuse') : ''}</p>
  <button class="btn block" type="submit" disabled={code.length < LONGUEUR_CODE}>{t('compte.code.valider')}</button>
  {#if reste}<p class="aide attente">{t('compte.code.attendre', { n: reste })}</p>
  {:else}<button type="button" class="lien" onclick={renvoyer}>{t('compte.code.renvoyer')}</button>{/if}
  <button type="button" class="lien discret" onclick={revenir}>{t('compte.code.changer')}</button>
</form>

<style>
  .cases { position: relative; display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-top: 8px; border-radius: 10px; }
  .cases input { position: absolute; inset: 0; width: 100%; opacity: 0; font-size: 16px; }
  .cases span { height: 64px; border-radius: 10px; background: var(--surface); border: 1.5px solid var(--line); display: grid; place-items: center; font-size: 28px; font-weight: 700; }
  .cases:focus-within .ici { border: 2.5px solid var(--text); }
  .cases.refuse span { background: var(--faux-bg); }
  .erreur { margin: -8px 0 0; min-height: 22px; font-size: 15px; font-weight: 600; text-align: center; color: var(--faux-tx); }
  .attente { min-height: 44px; display: grid; place-items: center; }
</style>
