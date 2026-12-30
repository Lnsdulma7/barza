<script lang="ts">
  import { lancerDiagnostic } from '../diagnostic'

  const CLE = 'barza.diagnostic'
  let restant = $state(0)
  let rapport = $state(localStorage.getItem(CLE) ?? '')
  let copie = $state(false)

  // Le rapport est gardé sur le téléphone : on peut quitter Réglages pendant la mesure et le retrouver ensuite.
  async function lancer() {
    rapport = ''
    copie = false
    localStorage.removeItem(CLE)
    const r = await lancerDiagnostic((s) => (restant = s))
    restant = 0
    localStorage.setItem(CLE, r.texte)
    rapport = r.texte
  }
  async function copier() {
    try { await navigator.clipboard.writeText(rapport); copie = true } catch { /* le texte reste affiché, on peut le copier à la main */ }
  }
</script>

<h2>Diagnostic de fluidité</h2>
<p class="muted note">Appuie sur Démarrer, puis navigue 45 secondes dans l'app comme d'habitude (accueil, révisions, une session…). Reviens ensuite ici : le rapport s'affiche, à copier et à coller à Claude. Rien n'est envoyé.</p>
<button class="btn secondary block" onclick={lancer} disabled={restant > 0}>{restant > 0 ? `${restant} s…` : 'Démarrer le diagnostic'}</button>
{#if rapport}
  <textarea class="note" readonly rows="10" style="width:100%;font:11px monospace">{rapport}</textarea>
  <button class="btn block" onclick={copier}>{copie ? 'Copié' : 'Copier le rapport'}</button>
{/if}
