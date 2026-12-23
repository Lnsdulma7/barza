<script lang="ts">
  // « Le retour » (VALIDÉ par Léo le 2026-12-23, liste A : mots seuls) : sur fond blanc, Barza est assis de dos, nous entend,
  // se retourne ravi, dit deux bulles, puis montre cinq mots qu'on connaît et le bouton (src/ui/retour/RetourScene.svelte).
  // Jamais le nombre de jours manqués. Les mots sont ceux de la session douce, sans leur traduction.
  import { t } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import type { MotFacile } from '../../db/arrivee-data'
  import RetourScene from '../retour/RetourScene.svelte'

  let { faciles, titleId, onaction, onlater, onpret, onpanne }: {
    faciles: MotFacile[]; titleId: string
    onaction: () => void; onlater: () => void
    /** La scène démarre (images prêtes) : la page compte alors comme vue. */
    onpret: () => void
    /** Images illisibles : la page est sautée, et comptera comme non vue. */
    onpanne: () => void
  } = $props()

  // La page ne change pas de mots pendant qu'elle joue.
  // svelte-ignore state_referenced_locally
  const mots = faciles.map((m) => ({ texte: m.texte }))
</script>

<RetourScene
  bulles={[t('retourPage.bulle1'), t('retourPage.bulle2')]}
  {mots}
  langue={getTargetLang()}
  bouton={t(mots.length ? 'retourPage.commencer' : 'retourPage.revisions')}
  plusTard={t('retourPage.plusTard')}
  {titleId}
  {onaction}
  {onlater}
  {onpret}
  {onpanne}
/>
