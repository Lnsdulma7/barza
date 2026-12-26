<script lang="ts">
  // « Quel sujet ? » : recherche et liste qui se déplie. Seuls les sujets écrits sont cliquables.
  // Avec `ajout` (formule Plus), le sujet choisi s'ajoute à ceux de la préparation, qui ne sont plus proposés.
  import { t } from '../../i18n'
  import { tx, getTargetLang } from '../../engine/langs'
  import { MAX_SUBJECTS, type Subject } from '../../engine/examen'
  import { EN_SOON } from '../../content/examen'
  import { go } from '../router.svelte'
  import { draft } from './draft.svelte'

  let { subjects, ajout = false }: { subjects: Subject[]; ajout?: boolean } = $props()
  let proposes = $derived(ajout ? subjects.filter((s) => !draft.subjects.includes(s.id)) : subjects)

  let search = $state('')
  let open = $state<Record<string, boolean>>({})
  const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

  let families = $derived.by(() => {
    const by = new Map<string, { subjects: Subject[]; soon: string[] }>()
    const at = (f: string) => by.get(f) ?? by.set(f, { subjects: [], soon: [] }).get(f)!
    for (const s of proposes) at(s.family).subjects.push(s)
    if (getTargetLang() === 'en') for (const s of EN_SOON) at(tx(s.family)).soon.push(...s.titles)
    for (const k of ['vocabulaire', 'conjugaison'] as const) at(t(`examen.${k}`))
    const q = plain(search.trim())
    return [...by].flatMap(([name, f]) => {
      if (!q || plain(name).includes(q)) return [{ name, ...f }]
      const found = f.subjects.filter((s) => plain([s.title, s.example, ...s.notions.flatMap((n) => [n.title, n.example])].join(' ')).includes(q))
      const soon = f.soon.filter((s) => plain(s).includes(q))
      return found.length || soon.length ? [{ name, subjects: found, soon }] : []
    })
  })
  // Une seule famille : ouverte d'office ; en recherche, tout se déplie.
  const isOpen = (name: string, i: number) => !!search.trim() || (open[name] ?? i === 0)

  function pick(s: Subject) {
    if (ajout) draft.subjects = [...draft.subjects, s.id].slice(0, MAX_SUBJECTS)
    else if (draft.subjects[0] !== s.id) Object.assign(draft, { subjects: [s.id], level: 1 })
    go('accueil', 'examen/notions')
  }
</script>

<h1>{t(ajout ? 'examen.sujet.ajouter' : 'examen.sujet.titre')}</h1>
<input type="search" bind:value={search} placeholder={t('examen.sujet.chercher')} aria-label={t('examen.sujet.chercher')} />

{#if !subjects.length}<p class="muted">{t('examen.sujet.aucunContenu')}</p>{/if}

{#each families as f, i (f.name)}
  {#if f.subjects.length || f.soon.length}
    <div class="fam">
      <button class="opt head" aria-expanded={isOpen(f.name, i)} onclick={() => (open[f.name] = !isOpen(f.name, i))}>
        <span>{f.name}</span><span aria-hidden="true">{isOpen(f.name, i) ? '−' : '+'}</span>
      </button>
      {#if isOpen(f.name, i)}
        <div class="kids">
          {#each f.subjects as s (s.id)}
            <button class="opt" onclick={() => pick(s)}><b>{s.title}</b><small>{s.example}</small></button>
          {/each}
          {#each f.soon as s}<div class="soon"><span>{s}</span><small>{t('examen.bientot')}</small></div>{/each}
        </div>
      {/if}
    </div>
  {:else}
    <div class="soon"><span>{f.name}</span><small>{t('examen.bientot')}</small></div>
  {/if}
{:else}
  <p class="muted">{t('examen.sujet.vide')}</p>
  <button class="opt" onclick={() => (search = '')}>{t('examen.sujet.effacer')}</button>
{/each}

<style>
  input { min-height: 52px; box-sizing: border-box; width: 100%; padding: 0 18px; border-radius: 999px; border: 2px solid var(--line); background: var(--surface); color: var(--text); font: inherit; font-size: 16px; }
  .fam, .kids { display: flex; flex-direction: column; gap: 8px; }
  .kids { padding-left: 16px; }
  .head { flex-direction: row !important; justify-content: space-between !important; align-items: center; font-weight: 700 !important; }
  .soon { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 56px; padding: 0 16px; border-radius: 18px; border: 2px dashed var(--line); color: var(--text-2); }
</style>
