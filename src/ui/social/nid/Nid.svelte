<script lang="ts">
  // Le nid : les amis y sont assis, chacun avec son foulard. Toucher une cigogne choisit l'ami.
  import { t } from '../../../i18n'
  import type { AmiId } from '../../../engine/social-exemples'
  import { AMIS } from '../../../engine/social-exemples'
  import Oiseau from '../Oiseau.svelte'
  import { etat } from '../etat.svelte'
  import { brindilles } from './brindilles'
  import Brins from './Brins.svelte'
  import Ciel from './Ciel.svelte'

  interface Props {
    amis?: AmiId[]
    choisi?: AmiId
    bulle?: string
    /** Places libres à toucher pour inviter. */
    libres?: boolean
    noms?: boolean
    onchoisir?: (ami: AmiId) => void
  }
  let { amis = [], choisi, bulle, libres = false, noms = true, onchoisir }: Props = $props()

  type Membre = AmiId | 'moi'
  /** Position et taille de chaque cigogne, puis de son nom, dans une scène de 390 × 452. */
  const PLACES: Record<Membre, { x: number; y: number; l: number; z: number; nx: number; ny: number; pas: number }> = {
    mihai: { x: 84, y: 204, l: 112, z: 1, nx: 134, ny: 400, pas: 6 },
    ines: { x: 206, y: 204, l: 112, z: 1, nx: 264, ny: 400, pas: 9 },
    ana: { x: 8, y: 222, l: 118, z: 2, nx: 64, ny: 388, pas: 3 },
    tomas: { x: 272, y: 222, l: 116, z: 2, nx: 330, ny: 388, pas: 4 },
    moi: { x: 134, y: 210, l: 138, z: 3, nx: 200, ny: 404, pas: 0 },
  }
  /** Où se pose la bulle quand on choisit une cigogne. */
  const BULLES: Record<AmiId, [number, number]> = { ana: [96, 134], mihai: [140, 128], ines: [262, 128], tomas: [306, 134] }

  let membres = $derived<Membre[]>([...amis, 'moi'])
  const nomDe = (m: Membre) => (m === 'moi' ? t('social.toi') : AMIS[m].nom)
  const fond = brindilles(7, 60, 54, 86, 40, 380, 30)
  const bord = brindilles(1931, 120, 72, 122, 46, 374, 34)
  let place = $derived(choisi ? BULLES[choisi] : [148, 134])
</script>

<div class="scene">
  <Ciel />
  <div class="nid">
    {#if bulle}<div class="bulle" style:left="{place[0]}px" style:top="{place[1]}px">{bulle}</div>{/if}
    <svg class="paille" style:top="270px" viewBox="0 0 420 150" aria-hidden="true"><Brins liste={fond} /></svg>
    {#each membres as m (m)}
      {@const p = PLACES[m]}
      {@const foulard = m === 'moi' ? etat.foulard : AMIS[m].foulard}
      <button class="cigogne" class:on={m === choisi} aria-pressed={m === 'moi' ? undefined : m === choisi} disabled={m === 'moi'} aria-label={nomDe(m)} style:left="{p.x}px" style:top="{p.y}px" style:width="{p.l}px" style:z-index={p.z} onclick={() => m !== 'moi' && onchoisir?.(m)}>
        <Oiseau pose="assis" {foulard} decalage={p.pas} />
      </button>
    {/each}
    {#if libres}
      {#each [[40, 262], [284, 262]] as [x, y] (x)}
        <a class="libre" href="#/social/inviter" aria-label={t('socialNid.inviter')} style:left="{x}px" style:top="{y}px">+</a>
      {/each}
    {/if}
    <svg class="paille devant" style:top="308px" viewBox="0 0 420 150" aria-hidden="true">
      <path d="M22 34 C60 76 360 76 398 34 L372 104 C330 142 90 142 48 104z" fill="#7a4c2b" />
      <Brins liste={bord} />
    </svg>
    {#if noms}
      {#each membres as m (m)}
        <span class="nom" class:on={m === choisi} style:left="{PLACES[m].nx}px" style:top="{PLACES[m].ny}px">{nomDe(m)}</span>
      {/each}
    {/if}
  </div>
</div>
