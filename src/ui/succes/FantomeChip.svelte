<script lang="ts">
  // F1 · Le fantôme pendant l'exercice (lot 16, VALIDÉ) : il rejoue ton record de ce type, question par question.
  // Rien ne s'affiche tant qu'il n'y a pas de record (8 questions ou plus). Ton neutre quand il mène.
  import { t } from '../../i18n'
  import { loadGhost, mineSince, type Ghost } from '../../db/fantome-data'
  import type { SessionKind } from '../../db/lei-data'
  import { duel, DUEL_TEXT, ghostAt } from '../../engine/fantome'
  import Fantome from './Fantome.svelte'

  let { kind, since, tick }: { kind: SessionKind; since: Date; tick: number } = $props()
  let ghost = $state<Ghost | undefined>()
  let mine = $state<number[]>([])
  $effect(() => {
    const s = since
    void loadGhost(kind, s.getTime()).then((g) => (ghost = g))
  })
  $effect(() => {
    void tick
    const s = since
    if (ghost) void mineSince(s).then((m) => (mine = m))
  })
  let n = $derived(mine.length)
  let me = $derived(mine.at(-1) ?? 0)
  let gh = $derived(ghost ? ghostAt(ghost.theirs, n) : 0)
</script>

{#if ghost}
  <span class="chip" role="status" aria-label={t('fantomeChip.aria', { me, gh, etat: DUEL_TEXT[duel(me, gh)] })}>
    <Fantome taille={16} />
    {#if n}{t('fantomeChip.duel', { me, gh, etat: DUEL_TEXT[duel(me, gh)] })}{:else}{t('fantomeChip.record', { score: ghost.score })}{/if}
  </span>
{/if}

<style>
  .chip { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: #c9d6e0; background: #232a30; border: 0; border-radius: 999px; padding: 3px 10px; white-space: nowrap; }
</style>
