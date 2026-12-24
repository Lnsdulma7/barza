<script lang="ts">
  // Clairière de Vulpita en papier plié (choix de Léo le 2026-12-23) : calques WebP rendus depuis la maquette 3D, boucle CSS de 12 s.
  // En tête de la page du Jeu du jour, sur les pages « regagner un cœur » et en fond de la vendange de la session. Suit l'heure (aube, jour, soir, nuit).
  // `ferme` : jeu du jour fait, Vulpita dort au terrier (vigne vendangée, étal bâché).
  import { momentAt, type Moment } from '../../engine/moment'
  import { endormir } from '../fx/endormir'
  import './clairiere/clairiere.css'

  let { ferme = false, moment, ratio = 1.3 }: { ferme?: boolean; moment?: Moment; ratio?: number } = $props()

  // Seuls les calques de la scène affichée sont téléchargés par le navigateur.
  const IMAGES = import.meta.glob<string>('./clairiere/*/*.webp', { query: '?url&no-inline', import: 'default', eager: true })
  const FRAGMENTS = import.meta.glob<string>('./clairiere/*.html', { query: '?raw', import: 'default' })
  /** Couleur du ciel pendant le chargement. */
  const CIEL: Record<Moment, string> = { aube: '#b9a9d0', jour: '#a9c9de', soir: '#7f6da3', nuit: '#0f1430' }

  const maintenant = momentAt()
  let m = $derived(moment ?? maintenant)
  let html = $state('')
  $effect(() => {
    let actif = true
    void FRAGMENTS[`./clairiere/${m}${ferme ? '-ferme' : ''}.html`]?.().then((brut) => {
      if (actif) html = brut.replace(/src="([\w-]+\/\w+\.webp)"/g, (_, f: string) => `src="${IMAGES[`./clairiere/${f}`]}" decoding="async"`)
    })
    return () => { actif = false }
  })
</script>

<div class="vscene" style="aspect-ratio: {ratio}; background: {CIEL[m]}" aria-hidden="true" use:endormir={{ defilement: true }}>{@html html}</div>

<style>
  .vscene { position: relative; container-type: size; width: 100%; line-height: 0; overflow: hidden; border-radius: 18px; }
  /* Le dessin (1,3 / 1) couvre toujours le cadre : centré, posé sur le bas, le ciel est coupé en premier. */
  .vscene :global(.vj) { position: absolute; bottom: 0; left: 50%; width: max(100cqw, 130cqh); transform: translateX(-50%); }
</style>
