<script lang="ts">
  // Pendant une visite de « Ta route » : le film qui attend passe tout seul, un seul par visite, et la ville ouverte est fêtée avec lui.
  // Images indisponibles (hors connexion) : la page S5 fête la ville comme avant, et le film attend la prochaine visite.
  import { acknowledgeReward, ALLIES, marquerFilmVu, STAGES, type JourneyContext } from '../../db/journey-data'
  import { syncChests } from '../../db/objets-data'
  import { t } from '../../i18n'
  import Recompense from '../voyage/Recompense.svelte'
  import FilmVille from './FilmVille.svelte'

  let { ctx, onfini }: { ctx: JourneyContext; onfini: () => void } = $props()

  // Figés à l'arrivée : la suite de l'histoire attend la visite suivante.
  // svelte-ignore state_referenced_locally
  const film = ctx.film
  // svelte-ignore state_referenced_locally
  const etape = ctx.pendingEtape
  const stage = STAGES.find((s) => s.id === film?.etape)

  // Un film plus ancien peut passer en premier : ce que la ville débloque est annoncé quand même, il ne le sera plus ensuite.
  const gains = etape
    ? [...(etape.stage.accessory ? [t('filmsVille.sac')] : []), ...etape.stage.allies.map((a) => t('filmsVille.rejoint', { nom: ALLIES.get(a)?.name ?? '' }))]
    : []

  let sansImages = $state(false)
  let occupe = false

  async function terminer() {
    if (occupe || !film) return
    occupe = true
    try {
      if (etape) {
        await acknowledgeReward(etape)
        // Le coffre de la ville, pour que la page le montre tout de suite à ouvrir.
        await syncChests()
      }
      await marquerFilmVu(film)
    } finally {
      onfini()
    }
  }
  function echouer() {
    sansImages = true
    if (!ctx.pendingEtape) onfini()
  }
  $effect(() => { if (sansImages && !ctx.pendingEtape) onfini() })
</script>

{#if film && stage && !sansImages}
  <FilmVille numero={film.numero} ville={stage.name} {gains} onfin={terminer} onechec={echouer} />
{:else if ctx.pendingEtape}
  <Recompense reward={ctx.pendingEtape} {ctx} />
{/if}
