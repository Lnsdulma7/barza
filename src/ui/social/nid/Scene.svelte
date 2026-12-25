<script lang="ts">
  // Le nid du défi : toi et ton ami, face à face.
  import { t } from '../../../i18n'
  import type { Foulard } from '../../../engine/social'
  import Oiseau from '../Oiseau.svelte'
  import type { Pose } from '../images'
  import { brindilles } from './brindilles'
  import Brins from './Brins.svelte'
  import Ciel from './Ciel.svelte'

  let { pose, moi, autre, nom }: { pose: Pose; moi: Foulard; autre: Foulard; nom: string } = $props()
  const fond = brindilles(7, 60, 54, 86, 40, 380, 30)
  const bord = brindilles(1931, 120, 72, 122, 46, 374, 34)
</script>

<div class="scene">
  <Ciel />
  <div class="nid duo">
    <svg class="paille" style:top="270px" viewBox="0 0 420 150" aria-hidden="true"><Brins liste={fond} /></svg>
    <div class="grande gauche"><Oiseau {pose} foulard={moi} /></div>
    <div class="grande droite"><Oiseau {pose} foulard={autre} decalage={3} /></div>
    <svg class="paille devant" style:top="308px" viewBox="0 0 420 150" aria-hidden="true">
      <path d="M22 34 C60 76 360 76 398 34 L372 104 C330 142 90 142 48 104z" fill="#7a4c2b" />
      <Brins liste={bord} />
    </svg>
    <span class="nom" style:left="115px" style:top="396px">{t('social.toi')}</span>
    <span class="nom" style:left="275px" style:top="396px">{nom}</span>
  </div>
</div>
