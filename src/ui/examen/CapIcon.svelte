<script lang="ts">
  // Chapeau d'examen (contour blanc), seul ou avec l'éclair derrière : le masque garde un vide, l'éclair ne touche jamais le chapeau.
  let { size = 28, bolt = false }: { size?: number; bolt?: boolean } = $props()
  const uid = $props.id()
</script>

<svg width={size} height={size} viewBox="0 0 58 58" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if bolt}
    <g transform="translate(29 29) scale(.74) translate(-29 -29)">
      <mask id="ec-{uid}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="78" height="78">
        <rect x="-10" y="-10" width="78" height="78" fill="#fff" />
        <g transform="translate(29 31) scale(.62) translate(-29 -31)"><path d="M9 27L29 18L49 27L41 31.5V40C35 45.5 23 45.5 17 40V31.5Z M49 27V39" fill="#000" stroke="#000" stroke-width="9" /></g>
      </mask>
      <path d="M38 4L6 33H24L19 54L52 22H33Z" stroke-width="2.2" mask="url(#ec-{uid})" />
      <g transform="translate(29 31) scale(.62) translate(-29 -31)"><path d="M9 27L29 18L49 27L29 36Z M17 31.5V40C23 45.5 35 45.5 41 40V31.5 M49 27V39" stroke-width="3.6" /></g>
    </g>
  {:else}
    <path d="M7 24L29 14L51 24L29 34Z M16 29V40C23 47 35 47 42 40V29 M51 24V39" stroke-width="3.6" />
  {/if}
</svg>
