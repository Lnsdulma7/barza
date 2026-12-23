<script lang="ts">
  // Écran 4 : Barza accuse réception des raisons (phrase tirée au sort, jamais de situation supposée).
  import { t, type MessageKey } from '../../../i18n'
  import { msg } from '../../../i18n/lazy'
  import { encouragement, type RaisonChoix } from '../../../engine/parcours'
  import Cigogne from '../../Cigogne.svelte'
  import Haut from './Haut.svelte'

  let { etape, total, raisons, onretour, onsuite }: { etape: number; total: number; raisons: RaisonChoix[]; onretour: () => void; onsuite: () => void } = $props()

  const enc = encouragement(raisons)
  const court = (r: RaisonChoix) => msg(`parcours.raisons.court.${r}`)
  const inf = (r: RaisonChoix) => msg(`parcours.enc.inf.${r}`)
  const titre = $derived(
    enc.kind === 'une' ? t('parcours.enc.titreUne', { raison: court(enc.raison) })
    : enc.kind === 'paire' ? t('parcours.enc.titreDeux', { a: court(enc.a), b: court(enc.b).toLowerCase() })
    : enc.kind === 'modele' ? t('parcours.enc.titreDeux', { a: court(enc.a), b: court(enc.b).toLowerCase() })
    : t('parcours.enc.titreBeaucoup'),
  )
  const texte = $derived(
    enc.kind === 'une' ? msg(`parcours.enc.une.${enc.raison}.${enc.variante}`)
    : enc.kind === 'paire' ? msg(`parcours.enc.paire.${enc.paire}`)
    : enc.kind === 'modele' ? t('parcours.enc.modele' as MessageKey, { a: inf(enc.a), b: inf(enc.b) })
    : t('parcours.enc.beaucoup' as MessageKey, { a: inf(enc.a), b: inf(enc.b) }),
  )
</script>

<div class="ob">
  <Haut {etape} {total} {onretour} />
  <div class="ec">
    <Cigogne humeur="contente" taille={160} />
    <h1>{titre}</h1>
    <p class="muted">{texte}</p>
  </div>
  <div class="ob-cta"><button class="btn block" onclick={onsuite}>{t('parcours.continuer')}</button></div>
</div>

<style>
  .ec { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 12px; padding: 0 8px; }
  h1 { margin: 0; font-size: 22px; font-weight: 800; line-height: 1.25; }
  p { margin: 0; font-size: 15px; line-height: 1.5; }
</style>
