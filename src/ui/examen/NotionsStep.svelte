<script lang="ts">
  // Ce que le sujet contient (tout est inclus). Le 2e et le 3e sujet sont dans la formule Plus.
  import { t } from '../../i18n'
  import type { Subject } from '../../engine/examen'
  import { MAX_SUBJECTS, nextLevelIndex } from '../../engine/examen'
  import { examensPlusOuverts } from '../../engine/offre'
  import { go } from '../router.svelte'
  import { draft } from './draft.svelte'
  import Plus from '../Plus.svelte'

  let { subjects, disponibles }: { subjects: Subject[]; /** Nombre de sujets écrits dans cette langue : on n'en propose pas plus. */ disponibles: number } = $props()
  let soon = $state(false)

  function add() {
    if (examensPlusOuverts()) go('accueil', 'examen/ajout')
    else soon = true
  }
  const next = () => {
    const i = nextLevelIndex(subjects, 0)
    go('accueil', i >= 0 ? `examen/niveau/${i}` : 'examen/date')
  }
</script>

<h1>{subjects.length > 1 ? t('examen.notions.titre') : subjects[0].title}</h1>
<p class="muted">{subjects.length > 1 ? t('examen.notions.inclusTous', { n: subjects.length }) : t('examen.notions.inclus')}</p>
{#each subjects as s (s.id)}
  {#if subjects.length > 1}
    <div class="suj">
      <h2>{s.title}</h2>
      <button class="oter" aria-label={t('examen.notions.retirer', { sujet: s.title })} onclick={() => (draft.subjects = draft.subjects.filter((id) => id !== s.id))}>×</button>
    </div>
  {/if}
  <ul>
    {#each s.notions as n}
      <li><span class="case" aria-hidden="true">✓</span><span><b>{n.title}</b>{#if n.example}<small>{n.example}</small>{/if}</span></li>
    {/each}
  </ul>
{/each}
<span class="muted count">{t('examen.notions.sujets', { n: draft.subjects.length })}</span>
{#each Array.from({ length: Math.min(MAX_SUBJECTS, disponibles) - 1 }, (_, i) => i + 2) as rang}
  {#if rang > subjects.length}
    <button class="opt plus" disabled={rang > subjects.length + 1} onclick={add}>
      <b>{t('examen.notions.ajouter', { rang })}</b>
      <small>{rang === 2 ? t('examen.notions.ajouterSous') : t('examen.notions.jusqua')}</small>
      <span class="etq"><Plus taille="12px" /></span>
    </button>
  {/if}
{/each}
{#if soon}<p class="muted" role="status">{t('examen.notions.plusSeulement')}</p>{/if}
<div class="grow"></div>
<button class="exam-cta" onclick={next}>{t('examen.continuer')}</button>

<style>
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  li { display: flex; gap: 12px; align-items: center; min-height: 56px; padding: 8px 16px; border-radius: 18px; background: color-mix(in srgb, var(--exam) 12%, var(--surface)); }
  .suj { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .suj h2 { margin: 0; font-size: 17px; }
  .oter { width: 44px; height: 44px; flex: none; margin-right: -8px; border: 0; background: none; color: var(--text-2); font: inherit; font-size: 24px; cursor: pointer; }
  .case { width: 24px; height: 24px; flex: none; border-radius: 7px; display: grid; place-items: center; background: var(--exam); color: var(--exam-on); font-weight: 800; font-size: 14px; }
  li b { display: block; }
  li small { font-size: 13px; color: var(--text-2); }
  .count { font-size: 14px; margin-top: 8px; }
  .plus { position: relative; padding-right: 76px !important; }
  .plus:disabled { opacity: .55; cursor: default; }
  .etq { position: absolute; right: 16px; top: 50%; transform: translateY(-50%); }
  .grow { flex: 1; }
</style>
