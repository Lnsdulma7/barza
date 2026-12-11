<script lang="ts">
  // H6 · Cœurs et objets (maquette H6-sac du lot 11). Les objets bonus se gagnent contre les boss et dans les
  // coffres à partir de la v0.14 : en v0.13, la liste les montre à ×0 pour savoir ce qui arrive.
  import SubHead from '../progress/SubHead.svelte'
  import CoeursLigne from './CoeursLigne.svelte'
  import { heartsLive, hhmm, objetIcon } from './store'

  const OBJETS = [
    { id: 'potion', nom: 'Potion violette', effet: '+3 cœurs, si tu en as encore au moins 1.', quand: 'Butin de boss' },
    { id: 'plume', nom: 'Plume de résurrection', effet: '+5 cœurs à 0, à la place de la récupération.', quand: 'Butin de boss' },
    { id: 'bouclier', nom: 'Bouclier', effet: 'Aucun cœur perdu pendant tout un exercice.', quand: 'Se lève au début d’un exercice' },
    { id: 'lanterne', nom: 'Lanterne', effet: 'Un indice sans perdre de cœur. Note de fin plafonnée à A.', quand: 'Pendant une question' },
    { id: 'fer', nom: 'Fer à cheval', effet: 'Annule ta prochaine erreur.', quand: 'Butin de boss ou de coffre' },
  ]
  let h = $derived($heartsLive)
</script>

<section class="sac">
  <SubHead over="Profil" title="Cœurs et objets" />
  {#if h}
    <div class="card top">
      <CoeursLigne count={h.count} size={22} />
      <span class="muted s13">{h.count > 5 ? `${h.count} cœurs, bonus compris` : `${h.count} sur 5`}{h.nextAt ? ` · +1 à ${hhmm(h.nextAt)}` : ''}{h.count <= 0 ? ` · ${h.tries} essai${h.tries > 1 ? 's' : ''} de récupération aujourd’hui` : ''}</span>
    </div>
  {/if}
  {#each OBJETS as o (o.id)}
    <div class="card obj off">
      <span class="ico"><img src={objetIcon(o.id)} alt="" width="30" height="30" /></span>
      <span class="txt"><b>{o.nom} <span class="ocre">×0</span></b><span class="s13">{o.effet}</span><span class="muted s12">{o.quand}</span></span>
    </div>
  {/each}
  <p class="muted s13 note">Les objets se gagnent contre les boss et dans les coffres, dès la prochaine version. Au-delà de 5 cœurs : jeu du jour (+1) et objets, jusqu’à 10. Les révisions ne coûtent jamais de cœur.</p>
</section>

<style>
  .sac { display: flex; flex-direction: column; gap: 10px; }
  .top { display: flex; align-items: center; gap: 14px; padding: 12px 14px; }
  .obj { display: flex; gap: 12px; align-items: center; padding: 12px 14px; }
  .obj.off .txt { opacity: .7; }
  .ico { width: 48px; height: 48px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .txt { display: flex; flex-direction: column; gap: 2px; }
  .txt b { font-size: 15px; }
  .ocre { color: var(--ocre); }
  .s13 { font-size: 13px; line-height: 1.4; }
  .s12 { font-size: 12px; }
  .note { margin: 4px 0 0; }
</style>
