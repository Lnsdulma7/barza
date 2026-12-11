<script lang="ts">
  // X2 · Comment gagner des lei (maquette validée, lot 12). Feuille modale, même gabarit que X1.
  import { GRADES, GRADE_MIN, LEI_BONUS, LEI_PER_10 } from '../../engine/lei'
  import Leu from './Leu.svelte'
  let { onclose }: { onclose: () => void } = $props()
  const range = (i: number) => {
    const g = GRADES[i]
    if (g === 'S+') return `${GRADE_MIN['S+']} et plus, sans faute`
    if (g === 'D') return `moins de ${GRADE_MIN.C}`
    return `${GRADE_MIN[g]} à ${GRADE_MIN[GRADES[i + 1]] - 1}`
  }
  const others: [string, number, string?][] = [
    ['Objectif du jour atteint', LEI_BONUS.objectif],
    ['7 jours de série', LEI_BONUS.serie7],
    ['Nouvelle étape du voyage', LEI_BONUS.etape],
    ['Nouveau palier de rang', LEI_BONUS.palier],
    ['Record personnel battu', LEI_BONUS.record, 'tu bats ton fantôme : meilleur score sur ce type d’exercice, 8 questions ou plus'],
    ['Boss vaincu (1re fois)', LEI_BONUS.boss, 'avec un coffre'],
    ['Badge de succès', 10, 'bronze 10, argent 25, or 50'],
  ]
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="lei-title">
  <div class="head">
    <button class="close" aria-label="Fermer" onclick={onclose}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <h1 id="lei-title">Comment gagner des lei</h1>
  </div>
  <div class="frise" aria-hidden="true"></div>
  <div class="body">
    <div class="card blk">
      <span class="label">La note de fin d’exercice</span>
      <p class="intro"><b>Précision</b> sur 80 (presque juste = ½) · <b>Rythme</b> sur 10, un bonus seulement · <b>Rattrapage</b> sur 10 : +5 par erreur passée réussie du premier coup.</p>
      <p class="sub">Pas de chrono en révisions. L’écoute audio ne compte pas dans le temps.</p>
    </div>
    <div class="card blk">
      <span class="label">Lei pour 10 questions</span>
      {#each [...GRADES].reverse() as g, k}
        <div class="row"><span><b>{g}</b> <span class="sub inline">{range(GRADES.length - 1 - k)}</span></span><span class="val">{LEI_PER_10[g]} <Leu size={14} /></span></div>
      {/each}
      <p class="sub">Jusqu’à 20 questions comptées · B2 ×1,2, C1 ×1,4</p>
    </div>
    <div class="card blk">
      <span class="label">Autres gains</span>
      {#each others as [lab, n, sub]}
        <div class="row"><span>{lab}{#if sub}<span class="sub">{sub}</span>{/if}</span><span class="val">{n} <Leu size={14} /></span></div>
      {/each}
    </div>
    <div class="card blk">
      <span class="label">Même contenu le même jour</span>
      <p class="intro">2<sup>e</sup> fois ½, 3<sup>e</sup> fois ¼, ensuite 0. Un mot maîtrisé revu sans être dû compte ½.</p>
    </div>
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
  .inline { display: inline; }
  .val { display: inline-flex; align-items: center; gap: 4px; }
  .intro { margin: 6px 0 4px; }
</style>
