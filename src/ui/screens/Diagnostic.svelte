<script lang="ts">
  import { lancerDiagnostic } from '../diagnostic'

  let restant = $state(0)
  let rapport = $state('')
  let copie = $state(false)

  async function lancer() {
    rapport = ''
    copie = false
    const r = await lancerDiagnostic((s) => (restant = s))
    restant = 0
    rapport = r.texte
  }
  async function copier() {
    try { await navigator.clipboard.writeText(rapport); copie = true } catch { /* le texte reste affiché, on peut le copier à la main */ }
  }
</script>

<h2>Diagnostic de fluidité</h2>
<p class="muted note">Appuie sur Démarrer, puis navigue 45 secondes dans l'app comme d'habitude (accueil, révisions, une session…). Un rapport s'affiche ici, à copier et à coller à Claude. Rien n'est envoyé.</p>
<button class="btn secondary block" onclick={lancer} disabled={restant > 0}>{restant > 0 ? `${restant} s…` : 'Démarrer le diagnostic'}</button>
{#if rapport}
  <textarea class="note" readonly rows="10" style="width:100%;font:11px monospace">{rapport}</textarea>
  <button class="btn block" onclick={copier}>{copie ? 'Copié' : 'Copier le rapport'}</button>
{/if}
