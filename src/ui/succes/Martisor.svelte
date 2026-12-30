<script lang="ts">
  // V2 · Le mărțișor du 1er mars (lot 16, VALIDÉ) : une fois par an, à la première ouverture de mars.
  // Il se porte tout le mois ; en avril, Barza le range seul (voir Cigogne.svelte).
  import { t } from '../../i18n'
  import { msg } from '../../i18n/lazy'
  import { getTargetLang } from '../../engine/langs'
  import { onMount } from 'svelte'
  import { db } from '../../db/db'
  import { wear } from '../../db/boutique-data'
  import { isMartie } from '../../engine/succes'
  import Cigogne from '../Cigogne.svelte'
  import { feedback } from '../sfx'

  let show = $state(false)
  const key = `martisor:${new Date().getFullYear()}`
  onMount(async () => {
    if (!isMartie(new Date()) || (await db.achievements.get(key))) return
    show = true
    feedback('objectif')
  })
  async function done(porter: boolean) {
    await db.achievements.put({ id: key, at: new Date() })
    if (porter) await wear('accessoire', 'martisor')
    show = false
  }
</script>

{#if show}
  <div class="over" role="dialog" aria-modal="true" aria-label={msg('martisor.aria')}>
    <div class="in">
      <span class="label">{msg('martisor.kicker')}</span>
      <Cigogne humeur="fiere" taille={170} accessoire="martisor" />
      <h1>{msg('martisor.titre')}</h1>
      {#if getTargetLang() === 'ro'}<span lang="ro" class="ro">{t('martisor.voeux')}</span>{/if}
      <p class="muted">{t('martisor.texte')}</p>
    </div>
    <div class="acts">
      <button class="btn block big" onclick={() => done(true)}>{t('martisor.porter')}</button>
      <button class="btn secondary block" onclick={() => done(false)}>{t('martisor.plusTard')}</button>
    </div>
  </div>
{/if}

<style>
  .over { position: fixed; inset: 0; z-index: 60; background: var(--bg); display: flex; flex-direction: column; padding: calc(24px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom)); }
  .in { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; text-align: center; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  h1 { margin: 0; font-size: 28px; }
  .ro { font-size: 16px; }
  p { margin: 0; font-size: 14px; max-width: 34ch; }
  .acts { display: flex; flex-direction: column; gap: 10px; }
</style>
