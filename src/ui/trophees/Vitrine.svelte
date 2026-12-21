<script lang="ts">
  // Salle des trophées (v0.47, #/accueil/trophees) : la vitrine par famille, et la fiche d'un trophée
  // (médaille qu'on incline du doigt, paliers avec ce qu'il manque). Rien ne s'y gagne : c'est un tableau d'honneur.
  import { t } from '../../i18n'
  import SubHead from '../progress/SubHead.svelte'
  import { mesure, palier, TROPHEES } from '../../db/trophees-data'
  import { CAT_FR, PALIER_FR, type Palier, type TropheeCat, type TropheeDef } from '../../engine/trophees'
  import { reducedMotion } from '../fx/confetti'
  import Medaille from './Medaille.svelte'
  import Planche from './Planche.svelte'
  import { tropheesLive } from './store'
  import { localeOf } from '../../i18n/helpers'

  const st = tropheesLive()
  const CATS: TropheeCat[] = ['super', 'boss', 'jeu', 'bonus', 'spe']
  const BASE = TROPHEES.filter((t) => t.cat !== 'spe')
  const p = (d: TropheeDef): Palier => ($st ? palier(d, $st) : 0)
  let counts = $derived($st ? [3, 2, 1].map((k) => BASE.filter((d) => palier(d, $st!) === k).length) : [0, 0, 0])
  let total = $derived(counts.reduce((a, b) => a + b, 0))

  let open = $state<TropheeDef>()
  let tilt = $state('')
  const fmt = (day?: string) => day ? new Date(`${day}T12:00:00`).toLocaleDateString(localeOf(), { day: 'numeric', month: 'short' }).replace('.', '') : ''
  const qty = (d: TropheeDef, n: number) => (d.mesure ? `${n} ${d.mesure}` : t('vitrine.victoires', { n }))
  function move(e: PointerEvent) {
    if (reducedMotion()) return
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    tilt = `rotateY(${(x * 34).toFixed(1)}deg) rotateX(${(-y * 26).toFixed(1)}deg)`
  }
  function sub(d: TropheeDef) {
    if (d.cat === 'super') return t('vitrine.superBoss', { ville: d.ville ?? '' })
    return ({ boss: t('vitrine.boss'), jeu: t('vitrine.jeu'), bonus: t('vitrine.bonus'), spe: t('vitrine.spe') } as const)[d.cat]
  }
  function onkey(e: KeyboardEvent) { if (e.key === 'Escape') open = undefined }
</script>

<svelte:window onkeydown={onkey} />

<section class="vit">
  <SubHead title={t('vitrine.titre')} back="#/accueil" />
  <div class="hero">
    <span><b class="tot">{total}</b> <span class="sur">{t('vitrine.sur', { n: BASE.length })}</span><span class="lb">{t('vitrine.gagnes')}</span></span>
    <span class="tiers">
      {#each counts as c, k}<span><i class="dot p{3 - k}"></i><b>{c}</b><small>{PALIER_FR[3 - k]}</small></span>{/each}
    </span>
  </div>

  {#each CATS as cat}
    {@const list = TROPHEES.filter((t) => t.cat === cat)}
    <div class="gsec">
      <h2>{CAT_FR[cat].nom} {#if cat !== 'spe'}<span class="muted">{list.filter((d) => p(d) > 0).length} / {list.length}</span>{/if}</h2>
      <p class="muted">{CAT_FR[cat].aide}</p>
      <div class="grid">
        {#each list as d (d.id)}
          <div class="cell">
            <button class="tr" onclick={() => { open = d; tilt = '' }} aria-label={t('vitrine.cellAria', { nom: d.nom, palier: PALIER_FR[p(d)] })}><Medaille def={d} palier={p(d)} taille={84} /></button>
            <Planche />
            <span class="nm" class:off={!p(d)}>{d.nom}</span>
          </div>
        {/each}
      </div>
    </div>
  {/each}
</section>

{#if open && $st}
  {@const d = open}
  {@const pa = p(d)}
  {@const n = mesure(d, $st)}
  {@const rec = $st.recs[d.id]}
  <div class="veil" role="presentation" onclick={(e) => { if (e.target === e.currentTarget) open = undefined }}>
    <div class="sh" role="dialog" aria-modal="true" aria-label={d.nom}>
      <span class="grab" aria-hidden="true"></span>
      <div class="stage" role="presentation" onpointermove={move} onpointerleave={() => (tilt = '')}>
        <span class="tilt" style:transform={tilt}><Medaille def={d} palier={pa} taille={176} /></span>
      </div>
      <h3>{d.nom}</h3>
      <p class="rk">{PALIER_FR[pa]} <span class="muted">· {sub(d)}</span></p>
      <p class="info muted">
        {#if d.cat === 'spe'}{d.aide}{:else if n}{rec?.p ? t('vitrine.infoParfait', { qty: qty(d, n), date: fmt(rec?.first) }) : t('vitrine.info', { qty: qty(d, n), date: fmt(rec?.first) })}{:else}{t('vitrine.pasGagne')}{/if}
      </p>
      <div class="ladder">
        {#each [1, 2, 3] as k}
          {@const s = d.seuils[k - 1]}
          {@const ok = pa >= k}
          <div class="step" class:ok>
            <i class="dot p{k}"></i><b>{PALIER_FR[k]}</b>
            <span>{d.id === 'nid' ? t('vitrine.retrouver') : qty(d, s)}{k === 3 && d.parfait ? ` ${t('vitrine.dontUn')}` : ''}</span>
            <span class="stt">{ok ? t('vitrine.obtenu') : k === pa + 1 ? (n >= s ? t('vitrine.manqueParfait') : `${n} / ${s}`) : ''}</span>
          </div>
        {/each}
      </div>
      <p class="muted s13">{t('vitrine.regle')}</p>
      <button class="btn block" onclick={() => (open = undefined)}>{t('vitrine.fermer')}</button>
    </div>
  </div>
{/if}

<style>
  .vit { display: flex; flex-direction: column; gap: 6px; padding-bottom: 30px; }
  .hero { margin-top: 10px; background: #3a2418; color: #f6eee2; border-radius: 20px; padding: 16px; display: flex; align-items: center; gap: 12px; }
  .tot { font-size: 32px; font-weight: 800; line-height: 1; }
  .sur { font-size: 15px; color: #e6d6c0; }
  .lb { display: block; font-size: 13px; color: #e6d6c0; margin-top: 4px; }
  .tiers { margin-left: auto; display: flex; gap: 12px; }
  .tiers span { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 15px; }
  .tiers small { font-size: 12.5px; color: #e6d6c0; }
  .dot { width: 20px; height: 20px; border-radius: 50%; display: inline-block; flex: none; }
  .dot.p1 { background: radial-gradient(circle at 35% 30%, #f2c08c, #a8652f 60%, #6e3f1c); }
  .dot.p2 { background: radial-gradient(circle at 35% 30%, #fff, #b9c0c8 60%, #6d7480); }
  .dot.p3 { background: radial-gradient(circle at 35% 30%, #fff3b8, #d9a527 60%, #8a5d0e); }
  .gsec { margin-top: 22px; }
  h2 { font-size: 17px; margin: 0; }
  h2 .muted { font-weight: 600; }
  .gsec > p { margin: 2px 0 8px; font-size: 13px; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px 8px; }
  .cell { display: flex; flex-direction: column; align-items: center; padding-top: 6px; }
  .tr { background: none; border: 0; padding: 0; cursor: pointer; display: block; position: relative; z-index: 1; }
  .tr:active { transform: scale(.94); }
  .nm { font-size: 12px; font-weight: 700; text-align: center; line-height: 1.2; margin-top: 4px; min-height: 2.4em; }
  .nm.off { color: var(--text-2); font-weight: 600; }
  .veil { position: fixed; inset: 0; z-index: 60; background: rgba(30, 18, 10, .45); display: flex; align-items: flex-end; justify-content: center; }
  .sh { background: var(--surface); color: var(--text); width: 100%; max-width: 520px; border-radius: 26px 26px 0 0; padding: 10px 18px calc(20px + env(safe-area-inset-bottom)); max-height: 92dvh; overflow: auto; animation: up .28s ease-out; }
  @keyframes up { from { transform: translateY(40%); opacity: 0; } }
  .grab { display: block; width: 40px; height: 5px; border-radius: 9px; background: var(--card-line, #dccdb6); margin: 0 auto 6px; }
  .stage { display: grid; place-items: center; height: 240px; perspective: 700px; touch-action: none; }
  .tilt { display: inline-block; transition: transform .12s ease-out; transform-style: preserve-3d; }
  h3 { font-family: var(--font-title); font-size: 24px; margin: 2px 0 0; text-align: center; }
  .rk { text-align: center; font-weight: 700; margin: 2px 0 6px; }
  .rk .muted { font-weight: 600; }
  .info { text-align: center; font-size: 14px; margin: 0 0 10px; }
  .ladder { display: flex; flex-direction: column; gap: 8px; margin-bottom: 10px; }
  .step { display: flex; align-items: center; gap: 10px; font-size: 14px; padding: 8px 10px; border-radius: 12px; background: color-mix(in srgb, var(--text) 5%, transparent); }
  .step.ok { background: color-mix(in srgb, var(--juste, #8fc489) 22%, transparent); }
  .step .dot { width: 18px; height: 18px; }
  .step b { min-width: 52px; }
  .stt { margin-left: auto; font-weight: 700; font-size: 13px; white-space: nowrap; }
  .s13 { font-size: 13px; text-align: center; margin: 0 0 12px; }
  @media (prefers-reduced-motion: reduce) { .sh { animation: none; } .tilt { transition: none; } }
  :global(.reduce-motion) .sh { animation: none; }
</style>
