<script lang="ts">
  // Écran 7 : « Dans un mois, tu pourras… » selon les raisons ET le niveau ressenti, puis le frère de Barza.
  // Barza compte sur ses plumes : chaque promesse s'ouvre dans une bulle juste au-dessus de lui et pousse les précédentes vers le haut.
  // À la fin, il joint les ailes et demande de l'aide. Toucher la scène passe à la suite ; « S'engager » marche dès le début.
  import { onMount } from 'svelte'
  import { t } from '../../../i18n'
  import { msg } from '../../../i18n/lazy'
  import { bandeDe, capacites, type RaisonChoix } from '../../../engine/parcours'
  import type { Ressenti } from '../../../engine/placement'
  import Cigogne from '../../Cigogne.svelte'
  import { Film } from '../../film/film.svelte'
  import { borne, doux, pop } from '../../film/temps'
  import { chargerPromesse, deroulerPromesse, imagesPromesse, sonsPromesse } from '../scenes/promesse'
  import Haut from './Haut.svelte'
  import { FONDS, PICTOS, urlPicto } from './pictos-promesse'

  let { etape, total, raisons, ressenti, onretour, onsuite }: { etape: number; total: number; raisons: RaisonChoix[]; ressenti: Ressenti; onretour: () => void; onsuite: () => void } = $props()

  // Les réponses des écrans précédents ne changent plus une fois ici.
  // svelte-ignore state_referenced_locally
  const bande = bandeDe(ressenti)
  // svelte-ignore state_referenced_locally
  const promesses = capacites(raisons).map((c) => ({
    titre: msg(`parcours.cap.${c}.${bande}.t`), detail: msg(`parcours.cap.${c}.${bande}.s`), picto: urlPicto(PICTOS[c][bande]), fond: FONDS[c],
  }))
  // Le temps de lire le titre et, quand l'écran a la place de le montrer, une partie du détail (les bulles restent affichées ensuite).
  const detaille = window.matchMedia('(min-height: 741px)').matches
  const aLire = promesses.map((p) => (detaille ? p.titre + p.detail.slice(0, p.detail.length / 2) : p.titre))
  const d = deroulerPromesse([t('parcours.promesse.titre'), ...aLire])
  const film = new Film({ charger: chargerPromesse, image: imagesPromesse(d), sons: sonsPromesse(d), fixe: d.supplie, gardees: 64 })
  const PIXELS = 720
  /** La dernière bulle : la demande de Barza. */
  const DEMANDE = d.bulles.length - 1
  /** Durée de la poussée vers le haut quand une bulle arrive. */
  const POUSSEE = 0.26
  /** Les bulles déjà là commencent à monter juste avant : la nouvelle arrive dans une place libre. */
  const AVANCE = 0.16

  let toile = $state<HTMLCanvasElement>()
  let hauteurs = $state<number[]>([])
  let immobile = $derived(film.fixe || film.secours)
  /** Barza joint les ailes : sur un petit écran, l'annonce lui laisse sa place. */
  let demande = $derived(!immobile && (film.horloge ?? 0) >= d.joint)

  /** Les bulles sont posées à leur place finale ; chacune est retenue plus bas tant que les suivantes ne sont pas ouvertes. */
  function styleBulle(i: number): string {
    if (immobile) return ''
    const x = film.horloge ?? -1
    const age = x - d.bulles[i]
    const retenue = d.bulles.reduce((y, ouvre, j) => (j > i ? y + (hauteurs[j] ?? 0) * (1 - doux((x - ouvre + AVANCE) / POUSSEE)) : y), 0)
    return `opacity: ${borne(age / 0.08)}; transform: translateY(${retenue}px) scale(${0.6 + 0.4 * pop(age / 0.28)})`
  }
  /** La pointe désigne Barza : seule la dernière bulle ouverte la garde. */
  const pointe = (i: number) => (immobile ? i === d.bulles.length - 1 : i === d.bulles.findLastIndex((ouvre) => (film.horloge ?? 0) >= ouvre))

  function suite() {
    const x = film.horloge
    const prochaine = x === null ? undefined : d.paroles.find((debut) => debut > x)
    if (prochaine !== undefined) film.aller(prochaine)
  }

  onMount(() => (toile ? film.monter(toile) : undefined))
</script>

{#snippet queue()}
  <svg class="queue" viewBox="0 0 26 14" aria-hidden="true">
    <path d="M2 0L13 12L24 0" fill="#fffdf8" stroke="#e0d5c0" stroke-width="1.5" stroke-linejoin="round" />
    <path d="M1 -1H25V.6H1z" fill="#fffdf8" />
  </svg>
{/snippet}

<div class="ob promesse">
  <Haut {etape} {total} {onretour} />
  <!-- Toucher la scène ne fait que la passer plus vite : tout le texte est déjà lisible par un lecteur d'écran. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="scene" onclick={suite}>
    <div class="place annonce" class:demande bind:offsetHeight={hauteurs[0]}><h1 class="bulle" style={styleBulle(0)}>{t('parcours.promesse.titre')}{#if pointe(0)}{@render queue()}{/if}</h1></div>
    <ul>
      {#each promesses as p, i}
        <li class="place" bind:offsetHeight={hauteurs[i + 1]}>
          <div class="bulle carte" style={styleBulle(i + 1)}>
            <span class="picto" style:background={p.fond} aria-hidden="true"><img src={p.picto} alt="" /></span>
            <span class="txt"><b>{p.titre}</b><span>{p.detail}</span></span>
            {#if pointe(i + 1)}{@render queue()}{/if}
          </div>
        </li>
      {/each}
    </ul>
    <div class="place" bind:offsetHeight={hauteurs[DEMANDE]}><p class="bulle frere" style={styleBulle(DEMANDE)}>{t('parcours.promesse.frere')}{#if pointe(DEMANDE)}{@render queue()}{/if}</p></div>
    <div class="barza">
      {#if film.secours}<Cigogne humeur="fiere" taille={180} />{/if}
      <canvas bind:this={toile} width={PIXELS} height={PIXELS} class:cachee={film.horloge === null} aria-hidden="true"></canvas>
    </div>
  </div>
  <div class="ob-cta"><button class="btn block" onclick={onsuite}>{t('parcours.promesse.engager')}</button></div>
</div>

<style>
  .promesse { min-height: max(100dvh, 600px); overflow-x: clip; }
  .scene { flex: 1; display: flex; flex-direction: column; padding-top: 8px; cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
  ul { list-style: none; margin: 0; padding: 0; }
  .place { padding-bottom: 8px; display: flex; justify-content: center; }

  /* Papier clair dans tous les thèmes, comme les bulles des autres scènes. */
  .bulle { position: relative; margin: 0; background: #fffdf8; color: #2a1d16; border: 1.5px solid #e0d5c0; border-radius: 18px; transform-origin: 50% calc(100% + 40px); }
  h1.bulle, .frere { padding: 9px 18px; font-size: 19px; font-weight: 800; line-height: 1.25; text-align: center; text-wrap: balance; }
  .carte { width: 100%; display: flex; align-items: center; gap: 12px; padding: 8px 14px 8px 8px; }
  .picto { flex: none; width: 48px; height: 48px; border-radius: 13px; display: grid; place-items: center; }
  .picto img { width: 38px; height: 38px; }
  .txt { display: flex; flex-direction: column; gap: 1px; text-align: left; }
  .txt b { font-size: 16px; font-weight: 800; line-height: 1.25; }
  .txt span { font-size: 13.5px; line-height: 1.35; color: #6b5a4c; }
  .queue { position: absolute; top: calc(100% - 1.5px); left: 50%; width: 26px; height: 14px; margin-left: -13px; overflow: visible; }

  .barza { flex: 1; min-height: 200px; position: relative; margin-top: 10px; display: grid; place-items: end center; }
  /* Le dessin laisse un peu d'air autour de Barza : on le rogne pour qu'il soit le plus grand possible. */
  canvas { position: absolute; left: 50%; bottom: -5%; height: 112%; max-width: none; aspect-ratio: 1; translate: -50% 0; pointer-events: none; }
  .cachee { visibility: hidden; }

  /* Petits écrans : l'essentiel de chaque promesse, pour que Barza garde sa place. */
  @media (max-height: 740px) {
    .place { padding-bottom: 6px; }
    .barza { margin-top: 4px; }
    .annonce { max-height: 60px; transition: max-height .4s ease, opacity .2s ease; }
    .annonce.demande { max-height: 0; padding: 0; opacity: 0; }
    h1.bulle, .frere { padding: 7px 16px; font-size: 17px; }
    .carte { gap: 10px; padding: 6px 12px 6px 6px; }
    .picto { width: 40px; height: 40px; border-radius: 12px; }
    .picto img { width: 32px; height: 32px; }
    .txt b { font-size: 15px; }
    .txt span { display: none; }
  }
</style>
