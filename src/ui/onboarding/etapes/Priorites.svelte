<script lang="ts">
  // Après le bilan du test (et depuis les Réglages) : ce que l'apprenant veut travailler en priorité. Plusieurs choix
  // possibles ; la session du jour s'oriente dessus (engine/priorites.ts). Rien de coché : session habituelle.
  import '../onboarding.css'
  import { t } from '../../../i18n'
  import { PRIORITES, type Priorite } from '../../../engine/priorites'
  import Bulle from './Bulle.svelte'

  let { valeur = $bindable(), lang, onsuite, onfermer }: { valeur: Priorite[]; /** Langue apprise : la conjugaison n'a de verbes qu'en roumain. */ lang: string; onsuite: () => void; onfermer?: () => void } = $props()

  /** Un fond de couleur et un dessin par sujet, comme à l'écran des raisons. */
  const PICTO: Record<Priorite, { fond: string; trace: string }> = {
    lecture: { fond: '#dbe7f7', trace: 'M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z' },
    ecoute: { fond: '#d6efe2', trace: 'M5 14v-2a7 7 0 0114 0v2M5 14h2.5v5H6a1 1 0 01-1-1zM19 14h-2.5v5H18a1 1 0 001-1z' },
    ecrit: { fond: '#f8efcf', trace: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3' },
    oral: { fond: '#e8def8', trace: 'M12 4a3 3 0 013 3v4a3 3 0 01-6 0V7a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v3' },
    gram: { fond: '#f7e1e8', trace: 'M4 8h7V4h2v4h7v12H4zM8 13h8M8 16h5' },
    conj: { fond: '#fde1d2', trace: 'M5 9a7 7 0 0112-3l2 2M19 4v4h-4M19 15a7 7 0 01-12 3l-2-2M5 20v-4h4' },
    vocab: { fond: '#fff0b8', trace: 'M7 4h11v13H7zM4 8v12h11M10 9h5M10 12h3' },
  }
  let tout = $derived(PRIORITES.every((p) => valeur.includes(p)))
</script>

<div class="ob">
  <div class="ob-top">
    {#if onfermer}<button class="ob-skip" onclick={onfermer}>{t('parcours.priorites.fermer')}</button>{/if}
  </div>
  <Bulle texte={t('parcours.priorites.titre')} />
  <p class="aide">{t('parcours.priorites.aide')}</p>
  <div class="rz" role="group" aria-label={t('parcours.priorites.titre')}>
    {#each PRIORITES as p}
      <label class="rz-ligne sq-row">
        <span class="picto" style:background={PICTO[p].fond} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#6a5444" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d={PICTO[p].trace} /></svg>
        </span>
        <span class="nom">{t(`parcours.priorites.liste.${p}`)}{#if p === 'oral'} <span class="ia">{t('accueil.ia')}</span><small>{t('parcours.priorites.plus')}</small>{:else if p === 'conj' && lang !== 'ro'}<small>{t('parcours.priorites.indisponible')}</small>{/if}</span>
        <input type="checkbox" class="sq" value={p} bind:group={valeur} />
      </label>
    {/each}
    <label class="rz-ligne sq-row tout">
      <span class="nom">{t('parcours.priorites.tout')}</span>
      <input type="checkbox" class="sq" checked={tout} onchange={(e) => (valeur = e.currentTarget.checked ? [...PRIORITES] : [])} />
    </label>
  </div>
  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" onclick={onsuite}>{t(onfermer ? 'parcours.priorites.enregistrer' : 'parcours.continuer')}</button></div>
</div>

<style>
  .aide { margin: 0 2px 10px; font-size: 14px; color: var(--text-2); }
  .rz { display: flex; flex-direction: column; gap: 7px; }
  .rz-ligne { display: flex; align-items: center; gap: 12px; min-height: 54px; padding: 6px 14px; background: var(--surface); border: 2px solid var(--line); border-radius: 16px; cursor: pointer; }
  .picto { width: 40px; height: 40px; flex: none; border-radius: 12px; display: grid; place-items: center; }
  .nom { flex: 1; font-size: 16px; font-weight: 700; line-height: 1.2; }
  /* La même pastille que sur l'accueil (« Parler avec Lilia »). */
  .ia { display: inline-block; vertical-align: 1px; margin-left: 4px; padding: 2px 7px; border-radius: 6px; font-size: 12px; font-weight: 800; background: color-mix(in srgb, #7c4dcc 18%, transparent); color: color-mix(in srgb, #7c4dcc 65%, var(--text)); }
  .nom small { display: block; font-size: 12px; font-weight: 600; color: var(--text-2); }
  .tout { margin-top: 8px; }
  /* Le bouton reste visible sur un petit téléphone. */
  .ob-cta { position: sticky; bottom: 0; background: var(--bg); padding-bottom: 8px; }
</style>
