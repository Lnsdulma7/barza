<script lang="ts">
  // X1 · Comment gagner de l'XP (maquette validée, lot 8). Feuille modale.
  let { onclose }: { onclose: () => void } = $props()
  type Row = [string, string, string?]
  const blocks: [string, Row[]][] = [
    ['Par bonne réponse', [
      ['Révision à l’échéance', '10'],
      ['Mot presque oublié retrouvé', '15', 'carte en retard, que tu avais de bonnes chances d’oublier'],
      ['Nouveau mot appris', '5'],
      ['Quiz', '4 à 6', 'QCM 4 · à taper, à trous, dans l’ordre 6'],
      ['Exercice de grammaire', '8', 'rappel de leçon réussi : +15'],
      ['Conjugaison', '2 à 5', 'case de tableau 2 · sprint, roulette, choix du temps 5'],
    ]],
    ['Multiplicateurs', [
      ['Niveau du contenu', '×1 · ×1,2 · ×1,4', 'B1 · B2 · C1'],
      ['Combo de 5 · 10 · 20', '+10 · +20 · +30 %', '« presque juste » ne fait pas monter le combo'],
      ['Presque juste (diacritiques)', '× ½'],
    ]],
    ['Anti-farming', [
      ['Même élément, même jour', '× ½ puis × ¼, puis 0'],
      ['Mot maîtrisé revu sans être dû', '× ½', 'quiz sur des mots déjà stables à 21 jours'],
    ]],
  ]
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="bareme-title">
  <div class="head">
    <button class="close" aria-label="Fermer" onclick={onclose}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <h1 id="bareme-title">Comment gagner de l’XP</h1>
  </div>
  <div class="frise" aria-hidden="true"></div>
  <div class="body">
    <p class="muted intro">L’XP récompense ce que tu retiens, pas le temps passé. Une erreur ne coûte rien.</p>
    {#each blocks as [title, rows]}
      <div class="card blk">
        <span class="label">{title}</span>
        {#each rows as [lab, val, sub]}
          <div class="row"><span>{lab}{#if sub}<span class="sub">{sub}</span>{/if}</span><span class="val">{val}</span></div>
        {/each}
      </div>
    {/each}
    <p class="muted intro">Objectif du jour : la somme de l’XP de la journée. La série se valide dès 100 XP ; un gel se gagne tous les 7 jours de série (2 au plus) et protège tout seul un jour manqué.</p>
  </div>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; top: 6vh; z-index: 31; max-width: 560px; margin: 0 auto; background: var(--bg); border: 1px solid var(--line); border-radius: 18px 18px 0 0; display: flex; flex-direction: column; overflow: hidden; }
  .head { display: flex; align-items: center; gap: 4px; padding: 10px 12px 8px; }
  .head h1 { margin: 0; font-size: 22px; font-weight: 700; }
  .close { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; color: var(--text); }
  .frise { margin: 0 20px; }
  .body { overflow-y: auto; padding: 12px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; }
  .intro { font-size: 14px; line-height: 1.45; margin: 0; }
  .blk { padding: 10px 14px; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .row { display: flex; justify-content: space-between; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
  .row:last-child { border-bottom: 0; }
  .sub { display: block; font-size: 12px; color: var(--text-2); margin-top: 1px; }
  .val { font-weight: 700; color: var(--ocre); white-space: nowrap; }
</style>
