<script module lang="ts">
  // Les trois petites ceintures de la barre Plus (demande de Léo, 2026-12-26) : « çà et là », chacune avec sa taille et son inclinaison.
  /** `taille` = grand axe en px (la barre fait 48 px) ; `aplat` = petit axe / grand axe ; `penche` en degrés depuis la verticale ;
   *  `tour` = durée d'un tour en secondes ; `etoiles` = départ de chacune (part de tour) ; `devant` = côté qui passe devant la barre. */
  export const CEINTURES = [
    { taille: 68, aplat: 0.3, penche: 20, tour: 7, etoiles: [0, 0.5], devant: 'gauche', sens: 'normal' },
    { taille: 66, aplat: 0.24, penche: -15, tour: 9, etoiles: [0.3], devant: 'droite', sens: 'reverse' },
    { taille: 62, aplat: 0.34, penche: -32, tour: 8, etoiles: [0.15, 0.65], devant: 'droite', sens: 'normal' },
  ] as const
</script>

<script lang="ts">
  // Une ceinture : fine ellipse qui serre la barre comme l'anneau d'une planète, avec des étoiles qui en font le tour sans fin.
  // Elle est dessinée deux fois : la moitié arrière sous la barre, la moitié avant dessus (mais sous le texte). Une étoile change de
  // moitié en haut et en bas, hors de la barre : le relais ne se voit pas. Seuls `transform` et `opacity` bougent, pour rester fluide.
  import { endormir } from '../fx/endormir'
  let { n }: { /** Rang dans CEINTURES. */ n: 0 | 1 | 2 } = $props()

  const COTES = ['arriere', 'avant'] as const
  let c = $derived(CEINTURES[n])
  /** L'ellipse est décrite couchée, moitié avant en bas : on la redresse vers la gauche ou vers la droite. */
  let penche = $derived((c.devant === 'gauche' ? 90 : -90) + c.penche)
  /** Angle de départ d'une étoile (0 à 180° : devant la barre). Seul visible quand les animations sont réduites. */
  const angle = (depart: number) => 360 * (c.sens === 'reverse' ? 1 - depart : depart)
  const visible = (a: number, cote: (typeof COTES)[number]) => a < 180 === (cote === 'avant')
</script>

<span class="ceinture" aria-hidden="true" use:endormir={{ defilement: true }}
  style="--taille: {c.taille}px; --aplat: {c.aplat}; --penche: {penche}deg; --tour: {c.tour}s; --sens: {c.sens}; --i: {n}">
  {#each COTES as cote}
    <span class="moitie {cote}">
      <span class="trait"></span>
      {#each c.etoiles as depart}
        <span class="orbite" style="--depart: {-depart * c.tour}s; --angle: {angle(depart)}deg; --visible: {visible(angle(depart), cote) ? 1 : 0}">
          <span class="tour"><span class="droit"><span class="redresse">
            <svg class="etoile" viewBox="0 0 24 24"><path d="M12 1.5c1.3 6.4 4.1 9.2 10.5 10.5C16.1 13.3 13.3 16.1 12 22.5 10.7 16.1 7.9 13.3 1.5 12 7.9 10.7 10.7 7.9 12 1.5z" /></svg>
          </span></span></span>
        </span>
      {/each}
    </span>
  {/each}
</span>

<style>
  /* Point d'ancrage sans largeur, au milieu de la hauteur de la barre : le parent le place entre deux blocs. */
  .ceinture { width: 0; height: 0; flex: none; pointer-events: none; }
  .ceinture span { display: block; }
  .moitie { position: relative; width: 0; height: 0; }
  .avant { z-index: 1; }
  .arriere { z-index: -1; }
  .trait, .orbite { position: absolute; width: var(--taille); left: calc(var(--taille) / -2); }
  .trait { height: calc(var(--taille) * var(--aplat)); top: calc(var(--taille) * var(--aplat) / -2); border: 1.3px solid var(--ceinture); border-radius: 50%; transform: rotate(var(--penche)); }
  .avant .trait { clip-path: inset(50% -2px -2px -2px); opacity: .85; }
  .arriere .trait { clip-path: inset(-2px -2px 50% -2px); opacity: .5; }

  /* L'orbite est un cercle écrasé : l'étoile y tourne à vitesse régulière, puis on la redresse. */
  .orbite { height: var(--taille); top: calc(var(--taille) / -2); transform: rotate(var(--penche)) scaleY(var(--aplat)); }
  .tour { position: absolute; inset: 0; transform: rotate(var(--angle)); animation: ceinture-tour var(--tour) linear infinite var(--sens); animation-delay: var(--depart); }
  .droit { position: absolute; left: 100%; top: 50%; width: 0; height: 0; transform: rotate(calc(-1 * var(--angle))); animation: ceinture-contre var(--tour) linear infinite var(--sens); animation-delay: var(--depart); }
  .redresse { width: 0; height: 0; transform: scaleY(calc(1 / var(--aplat))) rotate(calc(-1 * var(--penche))); }
  .etoile { position: absolute; width: 12px; height: 12px; left: -6px; top: -6px; fill: var(--etoile); opacity: var(--visible); animation: ceinture-profondeur var(--tour) linear infinite var(--sens), ceinture-devant var(--tour) steps(1, end) infinite var(--sens); animation-delay: var(--depart); }
  .arriere .etoile { animation-name: ceinture-profondeur, ceinture-derriere; }

  @keyframes ceinture-tour { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes ceinture-contre { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
  /* Plus grande devant, plus petite derrière. */
  @keyframes ceinture-profondeur { 0%, 50%, 100% { transform: scale(.85); } 25% { transform: scale(1.1); } 75% { transform: scale(.6); } }
  @keyframes ceinture-devant { 0% { opacity: 1; } 50%, 100% { opacity: 0; } }
  @keyframes ceinture-derriere { 0% { opacity: 0; } 50%, 100% { opacity: 1; } }
</style>
