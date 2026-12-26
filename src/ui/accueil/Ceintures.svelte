<script lang="ts">
  // Ceintures de la barre Plus : de fines ellipses penchées qui entourent la barre comme les anneaux d'une planète, avec des étoiles
  // qui en font le tour sans fin. Le composant est posé deux fois : la moitié arrière sous la barre, la moitié avant dessus (mais sous
  // le texte). Une étoile change de moitié aux deux bouts, hors de la barre : le relais ne se voit pas.
  // Tout bouge par `transform` et `opacity` seulement, pour laisser le défilement fluide.
  import { endormir } from '../fx/endormir'
  let { cote }: { cote: 'avant' | 'arriere' } = $props()

  /** `aplat` = hauteur / largeur de l'ellipse ; `penche` en degrés ; `tour` = durée d'un tour en secondes. */
  const CEINTURES = [
    { aplat: 0.16, penche: -4, tour: 13, etoiles: [0, 0.5], sens: 'normal' },
    { aplat: 0.21, penche: 1, tour: 18, etoiles: [0.3], sens: 'reverse' },
    { aplat: 0.18, penche: 3.5, tour: 15, etoiles: [0.15, 0.62], sens: 'normal' },
  ] as const
  type Ceinture = (typeof CEINTURES)[number]
  /** Angle de départ d'une étoile (0 à 180° : devant la barre). Seul visible quand les animations sont réduites. */
  const angle = (c: Ceinture, depart: number) => 360 * (c.sens === 'reverse' ? 1 - depart : depart)
  const visible = (a: number) => a < 180 === (cote === 'avant')
</script>

<div class="ceintures {cote}" aria-hidden="true" use:endormir={{ defilement: true }}>
  {#each CEINTURES as c, i}
    <div class="ceinture" style="--a: {c.aplat}; --p: {c.penche}deg; --tour: {c.tour}s; --sens: {c.sens}; --i: {i}">
      <span class="trait"></span>
      {#each c.etoiles as depart}
        <div class="orbite" style="--depart: {-depart * c.tour}s; --angle: {angle(c, depart)}deg; --visible: {visible(angle(c, depart)) ? 1 : 0}">
          <div class="tour"><div class="droit"><div class="redresse">
            <svg class="etoile" viewBox="0 0 24 24"><path d="M12 1.5c1.3 6.4 4.1 9.2 10.5 10.5C16.1 13.3 13.3 16.1 12 22.5 10.7 16.1 7.9 13.3 1.5 12 7.9 10.7 10.7 7.9 12 1.5z" /></svg>
          </div></div></div>
        </div>
      {/each}
    </div>
  {/each}
</div>

<style>
  .ceintures { position: absolute; inset: 0 -8px; pointer-events: none; }
  .ceinture { --aplat: calc(var(--a) * var(--serre, 1)); --penche: calc(var(--p) * var(--redresse, 1)); position: absolute; inset: 0; transform-origin: 50% 50%; }
  /* Barre plus large que sur un téléphone : ellipses resserrées, sinon elles sortiraient du haut de l'écran. */
  @media (min-width: 460px) { .ceintures { --serre: .66; --redresse: .5; } }
  .trait { position: absolute; left: 0; right: 0; top: 50%; aspect-ratio: calc(1 / var(--aplat)); border: 1.2px solid var(--ceinture); border-radius: 50%; transform: translateY(-50%) rotate(var(--penche)); }
  .avant .trait { clip-path: inset(50% -2px -2px -2px); opacity: .6; }
  .arriere .trait { clip-path: inset(-2px -2px 50% -2px); opacity: .4; }

  /* L'orbite est un cercle écrasé : l'étoile y tourne à vitesse régulière, puis on la redresse. */
  .orbite { position: absolute; left: 0; right: 0; top: 50%; aspect-ratio: 1; transform: translateY(-50%) rotate(var(--penche)) scaleY(var(--aplat)); }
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
