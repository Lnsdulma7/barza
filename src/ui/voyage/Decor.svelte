<script lang="ts">
  // Décor illustré d'une ville (v0.17) : ciel, collines et un monument reconnaissable, en aplats comme la cigogne.
  let { ville, gris = false }: { ville: string; gris?: boolean } = $props()
  const SKY: Record<string, [string, string]> = {
    chisinau: ['#F08A6C', '#F6C08A'], orhei: ['#E9B872', '#F4DDA8'], soroca: ['#6FA7B8', '#BFDCD8'], balti: ['#8FA9D8', '#D9E4F4'],
    cahul: ['#7CC0C9', '#D4EEE8'], saharna: ['#7FB27A', '#D8EBC6'], cricova: ['#5A3A5E', '#B07C8A'], ungheni: ['#E88E6A', '#F7D08A'],
  }
  let sky = $derived(SKY[ville] ?? SKY.chisinau)
</script>

<svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class:gris>
  <defs><linearGradient id="sk-{ville}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={sky[0]} /><stop offset="1" stop-color={sky[1]} /></linearGradient></defs>
  <rect width="360" height="190" fill="url(#sk-{ville})" />
  {#if ville === 'chisinau'}
    <circle cx="290" cy="52" r="22" fill="#FBE3B0" opacity=".9" />
    <path d="M0 150Q90 128 180 146T360 138V190H0Z" fill="#9C4A3A" />
    <rect x="150" y="70" width="84" height="80" fill="#F3E6D2" /><rect x="146" y="62" width="92" height="12" fill="#E2CFB4" /><rect x="142" y="56" width="100" height="7" fill="#F3E6D2" />
    <path d="M174 150V108a18 18 0 0 1 36 0V150Z" fill="#9C4A3A" />
    {#each [156, 166, 218, 228] as x}<rect {x} y="76" width="4" height="74" fill="#D9C4A6" />{/each}
    <rect x="60" y="70" width="34" height="80" fill="#F3E6D2" /><rect x="66" y="50" width="22" height="22" fill="#F3E6D2" /><path d="M64 52Q77 26 90 52Z" fill="#7FB27A" />
    <rect x="76" y="20" width="2" height="12" fill="#E9B872" /><rect x="72" y="24" width="10" height="2" fill="#E9B872" /><rect x="72" y="84" width="10" height="16" rx="5" fill="#9C4A3A" />
    {#each [[20, 18], [122, 14], [270, 20], [318, 16]] as [x, r]}<circle cx={x} cy={142 - r} r={r} fill="#5E7F4E" /><rect x={x - 2} y="138" width="4" height="12" fill="#4A2F23" />{/each}
  {:else if ville === 'orhei'}
    <path d="M0 100L60 84L120 96L190 70L260 88L360 76V190H0Z" fill="#D8BE8E" /><path d="M0 120L80 110L150 124L230 104L360 118V190H0Z" fill="#C4A574" />
    {#each [[70, 130], [96, 138], [250, 126], [284, 134]] as [x, y]}<rect {x} {y} width="10" height="13" rx="5" fill="#6B4A2E" />{/each}
    <path d="M0 168Q100 150 180 170T360 160V190H0Z" fill="#5E9BB3" /><path d="M0 178Q120 166 200 180T360 176" stroke="#A9D2DE" stroke-width="2" fill="none" />
    <rect x="196" y="48" width="36" height="24" fill="#F3E6D2" /><path d="M192 50L214 34L236 50Z" fill="#9C4A3A" /><rect x="206" y="26" width="16" height="14" fill="#F3E6D2" /><path d="M204 28Q214 12 224 28Z" fill="#7FB27A" />
    <rect x="213" y="4" width="2" height="12" fill="#E9B872" /><rect x="209" y="8" width="10" height="2" fill="#E9B872" /><rect x="210" y="58" width="8" height="14" rx="4" fill="#9C4A3A" />
  {:else if ville === 'soroca'}
    <path d="M0 132Q120 116 220 130T360 124V190H0Z" fill="#6E8F5A" /><path d="M0 160Q90 150 190 164T360 156V190H0Z" fill="#3F7C93" />
    <ellipse cx="190" cy="132" rx="80" ry="12" fill="#5A4636" /><rect x="122" y="76" width="136" height="56" fill="#C9B79C" />
    {#each [112, 168, 224, 260] as x}<rect x={x - 4} y="62" width="30" height="72" fill="#D9C8AC" /><path d="M{x - 8} 64L{x + 11} 38L{x + 30} 64Z" fill="#9C4A3A" />{/each}
    <path d="M178 132V108a12 12 0 0 1 24 0V132Z" fill="#4A2F23" />
  {:else if ville === 'balti'}
    <path d="M0 140Q100 126 200 138T360 130V190H0Z" fill="#7C9A6A" />
    {#each [[40, 90, 40, 60], [96, 70, 46, 80], [160, 96, 36, 54], [214, 60, 50, 90], [276, 84, 42, 66]] as [x, y, w, h]}<rect {x} {y} width={w} height={h} fill="#C9C2D6" /><rect x={x + 6} y={y + 8} width="8" height="10" fill="#F6EEE4" /><rect x={x + w - 16} y={y + 8} width="8" height="10" fill="#F6EEE4" />{/each}
    <path d="M0 160H360V190H0Z" fill="#5E6E7C" />
  {:else if ville === 'cahul'}
    <path d="M0 126Q120 112 240 124T360 118V190H0Z" fill="#8FB57A" /><path d="M0 150Q110 138 220 152T360 146V190H0Z" fill="#4E9DB8" />
    {#each [60, 140, 250, 310] as x}<rect {x} y="116" width="3" height="30" fill="#6B8A4E" /><rect x={x + 6} y="122" width="3" height="24" fill="#6B8A4E" />{/each}
    <path d="M220 60q10 -10 20 0q10 -10 20 0" stroke="#F6EEE4" stroke-width="3" fill="none" /><path d="M120 84q8 -8 16 0q8 -8 16 0" stroke="#F6EEE4" stroke-width="3" fill="none" />
  {:else if ville === 'saharna'}
    <path d="M0 80L70 40L130 90L190 30L260 100L360 50V190H0Z" fill="#5E8E58" /><path d="M0 120L90 90L180 126L270 96L360 120V190H0Z" fill="#497A47" />
    <path d="M200 40V140" stroke="#E6F4F8" stroke-width="10" stroke-linecap="round" /><path d="M222 66V150" stroke="#CFE8F0" stroke-width="7" stroke-linecap="round" />
    <path d="M150 150Q200 140 260 152V190H150Z" fill="#6FB5CC" />
    <rect x="60" y="92" width="30" height="24" fill="#F3E6D2" /><path d="M56 94L75 76L94 94Z" fill="#9C4A3A" />
  {:else if ville === 'cricova'}
    <path d="M0 120Q120 104 240 118T360 112V190H0Z" fill="#6A3F52" />
    {#each [60, 150, 240, 320] as x}<path d="M{x - 30} 190V110a30 30 0 0 1 60 0V190Z" fill="#2D1B26" /><path d="M{x - 20} 190V116a20 20 0 0 1 40 0V190Z" fill="#8A5A3A" />{/each}
    {#each [50, 140, 230, 310] as x}<circle cx={x} cy="150" r="6" fill="#7A3A6A" /><circle cx={x + 8} cy="156" r="6" fill="#8A4A7A" />{/each}
    <circle cx="300" cy="40" r="18" fill="#F0D9A8" opacity=".85" />
  {:else if ville === 'ungheni'}
    <path d="M0 136Q100 120 200 134T360 128V190H0Z" fill="#7A8F52" /><path d="M0 164H360V190H0Z" fill="#4E8FB0" />
    <rect x="40" y="146" width="280" height="8" fill="#6B4A2E" />{#each [70, 130, 190, 250, 300] as x}<rect {x} y="154" width="6" height="18" fill="#4A2F23" />{/each}
  {/if}
</svg>

<style>
  svg { display: block; width: 100%; height: 100%; }
  svg.gris { filter: grayscale(.85) brightness(.6); }
</style>
