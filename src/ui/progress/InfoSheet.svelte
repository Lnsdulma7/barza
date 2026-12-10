<script lang="ts">
  // K2 · Rétention et K3 · Mots par état (maquettes du lot 13) : explications ouvertes en touchant
  // les cases des Statistiques (et la case « rétention » du Profil).
  import { onMount } from 'svelte'
  import { pct, type StateCounts } from '../../engine/progress'
  import { openSeenWords } from '../cards-filter.svelte'

  type Props =
    | { kind: 'retention'; value: number | undefined; reviewed: number; recalled: number; periodLabel: string; onclose: () => void }
    | { kind: 'etats'; states: StateCounts & { suspendues: number }; onclose: () => void }
  let props: Props = $props()

  let btn: HTMLButtonElement | undefined = $state()
  onMount(() => {
    btn?.focus()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && props.onclose()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  })
  const total = (s: StateCounts) => s.nouvelles + s.enCours + s.maitrisees
  const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`
</script>

<div class="scrim" role="presentation" onclick={props.onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="info-title">
  <div class="handle" aria-hidden="true"></div>
  {#if props.kind === 'retention'}
    <h1 id="info-title">Rétention</h1>
    <div class="big-row">
      <span class="big">{pct(props.value)}</span>
      <span class="muted s13">{props.periodLabel} · {props.reviewed
        ? `${plural(props.reviewed, 'carte')} arrivée${props.reviewed > 1 ? 's' : ''} à échéance, ${props.recalled} retrouvée${props.recalled > 1 ? 's' : ''}`
        : 'pas encore de carte arrivée à échéance'}</span>
    </div>
    <p><b>C’est quoi ?</b> Parmi les cartes que tu connaissais déjà et qui revenaient à leur date prévue, la part que tu as retrouvée (Difficile, Bien ou Facile) plutôt que ratée (À revoir). Les nouvelles cartes et les quiz n’entrent pas dans ce chiffre.</p>
    <p><b>À quoi ça sert ?</b> C’est le vrai thermomètre de ta mémoire à long terme. Barza règle les intervalles pour viser <b>90 %</b> : assez haut pour que tu retiennes, assez bas pour ne pas te faire réviser trop souvent.</p>
    <div class="scale">
      <span><b class="ok">85 à 95 %</b> · tout va bien</span>
      <span><b class="ocre">Moins de 80 %</b> · trop de nouveaux mots d’un coup, ou des cartes mal formulées (va voir les points faibles)</span>
      <span><b class="givre">Près de 100 %</b> · normal au début ; sur la durée, tu pourrais prendre plus de nouveaux mots</span>
    </div>
    <p class="muted s12">Avec peu de cartes, le chiffre bouge beaucoup : il devient fiable après une centaine de révisions.</p>
  {:else}
    <h1 id="info-title">Mots par état</h1>
    <p>Chaque mot de tes packs passe par trois étapes. La barre montre où en sont tes {plural(total(props.states), 'mot')}.</p>
    <div class="rows">
      <div class="r"><i class="sw s-new"></i><span class="r-t"><span class="r-h"><b>Pas encore vus</b><b>{props.states.nouvelles}</b></span>
        <span class="muted s13">Jamais révisés. Ils arrivent peu à peu dans tes révisions, au rythme des nouveaux mots du jour.</span></span></div>
      <div class="r"><i class="sw s-mid"></i><span class="r-t"><span class="r-h"><b>En cours</b><b>{props.states.enCours}</b></span>
        <span class="muted s13">Déjà vus, encore fragiles : ils reviennent souvent, à quelques jours d’intervalle.</span></span></div>
      <div class="r"><i class="sw s-done"></i><span class="r-t"><span class="r-h"><b>Maîtrisés</b><b>{props.states.maitrisees}</b></span>
        <span class="muted s13">Ta mémoire les tient au moins 3 semaines (intervalle de 21 jours ou plus). Ils reviennent rarement.</span></span></div>
    </div>
    <p class="muted s13">{props.states.suspendues ? `Les ${props.states.suspendues} mots suspendus ne sont pas comptés.` : 'Les mots suspendus ne sont pas comptés.'} Un mot maîtrisé raté redevient « en cours ».</p>
    <a class="link" href="#/reviser/cartes" onclick={openSeenWords}>Voir les mots déjà vus dans Mes cartes
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>
  {/if}
  <button class="btn secondary block" bind:this={btn} onclick={props.onclose}>Compris</button>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.6); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; max-height: 88vh; overflow-y: auto; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; flex: none; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  p { margin: 0; font-size: 14px; line-height: 1.5; }
  .big-row { display: flex; align-items: baseline; gap: 10px; }
  .big { font-family: var(--font-title); font-size: 34px; font-weight: 700; color: var(--ocre); flex: none; }
  .scale { background: var(--bg); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; line-height: 1.4; }
  .ok { color: var(--juste); }
  .ocre { color: var(--ocre); }
  .givre { color: #8fcbea; }
  .rows { display: flex; flex-direction: column; }
  .r { display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .r-t { flex: 1; display: flex; flex-direction: column; gap: 3px; }
  .r-h { display: flex; justify-content: space-between; font-size: 15px; }
  .sw { width: 14px; height: 14px; margin-top: 3px; border-radius: 4px; flex: none; }
  .s-new { background: #4a3d35; }
  .s-mid { background: var(--ocre); }
  .s-done { background: var(--accent); }
  .link { display: flex; justify-content: space-between; align-items: center; background: var(--bg); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 12px 14px; color: var(--text); font-weight: 600; font-size: 14px; text-decoration: none; }
  .s12 { font-size: 12px; }
  .s13 { font-size: 13px; line-height: 1.45; }
</style>
