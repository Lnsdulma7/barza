<script lang="ts">
  // C1 · Coffre fermé (scintille, son doux en boucle) et C2 · coffre ouvert (lot 15, VALIDÉ le 2026-12-11).
  // Sons choisis par Léo le 2026-12-11 : 'coffre-boucle' « Miroitement » tant qu'il est fermé, 'coffre' « Trésor » à l'ouverture, avec vibration.
  import { onDestroy } from 'svelte'
  import { openChest } from '../../db/objets-data'
  import { BY_ID } from '../../engine/boutique'
  import { OBJETS, type ChestContent } from '../../engine/objets'
  import { objetIcon } from '../coeurs/store'
  import Icone from '../boutique/Icone.svelte'
  import Leu from '../lei/Leu.svelte'
  import { go } from '../router.svelte'
  import { feedback } from '../sfx'
  import { inventoryLive } from './session.svelte'

  let { chestKey }: { chestKey: string } = $props()
  let inv = $derived($inventoryLive)
  let ref = $derived(inv.coffres.find((c) => c.key === chestKey))
  let content = $state<ChestContent | undefined>()
  let opening = $state(false)
  let label = $state('Coffre')

  // Scintillement sonore tant que le coffre est fermé (respecte l'interrupteur des sons via feedback).
  let loop: ReturnType<typeof setInterval> | undefined
  $effect(() => {
    if (ref && !content && !opening && !loop) {
      feedback('coffre-boucle')
      loop = setInterval(() => feedback('coffre-boucle'), 1800)
    }
  })
  const stop = () => { clearInterval(loop); loop = undefined }
  onDestroy(stop)

  async function open() {
    if (opening || !ref) return
    opening = true
    label = ref.label
    stop()
    feedback('coffre')
    content = await openChest(chestKey)
  }
  const acc = (id: string) => BY_ID.get(id)
</script>

{#if content}
  <!-- C2 · ouvert -->
  <section class="coffre">
    <div class="head">
      <div class="box"><img class="spark s1" src={objetIcon('etincelle')} alt="" width="20" height="20" /><img class="spark s2" src={objetIcon('etincelle')} alt="" width="24" height="24" /><img class="px pop" src={objetIcon('coffre-ouvert')} alt="Le coffre, ouvert" width="120" height="120" /></div>
      <span class="kicker">{label}</span>
      <h1>Dans le coffre</h1>
    </div>
    <div class="list">
      <div class="it hi"><span class="ic"><img class="px" src={objetIcon(content.objet)} alt="" width="28" height="28" /></span><span class="t"><b>{OBJETS[content.objet].nom}</b><span class="muted s13">{OBJETS[content.objet].effet} Rangé dans le sac.</span></span></div>
      {#if content.lei}
        <div class="it"><span class="ic"><Leu size={26} /></span><span class="t"><b>+{content.lei} lei</b><span class="muted s13">Pour la boutique</span></span></div>
      {/if}
      {#if content.accessoire && acc(content.accessoire)}
        <div class="it"><span class="ic"><Icone objet={acc(content.accessoire)!} size={28} /></span><span class="t"><b>Accessoire : {acc(content.accessoire)!.nom}</b><span class="muted s13">Rare (1 chance sur 4). À porter dans le vestiaire.</span></span></div>
      {/if}
      {#if content.gel}
        <div class="it"><span class="ic"><Icone objet={{ icone: 'gel' }} size={28} /></span><span class="t"><b>Gel de série</b><span class="muted s13">Rangé en réserve : il protège ta série un jour manqué.</span></span></div>
      {/if}
    </div>
    <p class="muted s12 center">Sources de coffres : 1re victoire contre un boss, chaque étape du voyage, tous les 7 jours de série.</p>
    <div class="grow"></div>
    <button class="btn block big" onclick={() => go('profil', 'coeurs')}>Super !</button>
  </section>
{:else if ref}
  <!-- C1 · fermé -->
  <section class="coffre">
    <div class="close"><button class="icon" aria-label="Fermer" onclick={() => history.back()}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="head">
      <span class="kicker">{ref.label}</span>
      <h1>Un coffre pour toi</h1>
      <span class="muted s14">{ref.origin}</span>
    </div>
    <button class="stage" onclick={open} aria-label="Ouvrir le coffre">
      <span class="glow"></span>
      <img class="spark a" src={objetIcon('etincelle')} alt="" width="28" height="28" />
      <img class="spark b" src={objetIcon('etincelle')} alt="" width="22" height="22" />
      <img class="spark c" src={objetIcon('etincelle')} alt="" width="18" height="18" />
      <img class="spark d" src={objetIcon('etincelle')} alt="" width="30" height="30" />
      <img class="px chest" class:shake={opening} src={objetIcon('coffre')} alt="Le coffre, fermé, qui scintille" width="176" height="176" />
    </button>
    <p class="muted s13 center">Dedans : 1 objet bonus, parfois des lei, un accessoire ou un gel.</p>
    <button class="btn block big" onclick={open} disabled={opening}>Toucher pour ouvrir</button>
    <button class="later" onclick={() => go('profil', 'coeurs')}>Le garder pour plus tard</button>
  </section>
{:else}
  <section class="coffre">
    <div class="head"><h1>Coffre déjà ouvert</h1><span class="muted s14">Ce qu’il contenait est rangé dans ton sac.</span></div>
    <div class="grow"></div>
    <button class="btn block big" onclick={() => go('profil', 'coeurs')}>Voir le sac</button>
  </section>
{/if}

<style>
  .coffre { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .close { display: flex; justify-content: flex-end; }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; }
  .head { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding-top: 8px; }
  h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .kicker { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--ocre); }
  .stage { position: relative; flex: 1; min-height: 280px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; padding: 0; }
  .glow { position: absolute; width: 260px; height: 260px; border-radius: 50%; background: radial-gradient(circle, rgba(233,184,114,.28), rgba(233,184,114,0) 70%); }
  .chest { position: relative; image-rendering: pixelated; }
  .chest.shake { animation: shake .35s ease-in-out 2; }
  .spark { position: absolute; image-rendering: pixelated; animation: twinkle 1.8s ease-in-out infinite; }
  .spark.a { left: 14%; top: 14%; }
  .spark.b { right: 12%; top: 24%; animation-delay: .45s; }
  .spark.c { left: 22%; bottom: 14%; animation-delay: .9s; }
  .spark.d { right: 18%; bottom: 18%; animation-delay: 1.3s; }
  .box { position: relative; }
  .box .spark.s1 { left: -30px; top: 0; }
  .box .spark.s2 { right: -24px; top: 10px; animation-delay: .6s; }
  .pop { animation: pop .4s ease-out; }
  @keyframes twinkle { 0%, 100% { opacity: .25; transform: scale(.7); } 50% { opacity: 1; transform: scale(1); } }
  @keyframes shake { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-4deg); } 75% { transform: rotate(4deg); } }
  @keyframes pop { from { transform: scale(.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  :global(.reduce-motion) .spark, :global(.reduce-motion) .chest.shake, :global(.reduce-motion) .pop { animation: none; }
  .list { display: flex; flex-direction: column; gap: 8px; }
  .it { display: flex; gap: 12px; align-items: center; padding: 10px 12px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius-s); }
  .it.hi { background: #2a2416; border-color: var(--ocre); }
  .ic { width: 44px; height: 44px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .t { display: flex; flex-direction: column; gap: 2px; }
  .px { image-rendering: pixelated; }
  .grow { flex: 1; }
  .center { text-align: center; margin: 0; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  .later { min-height: 48px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .muted { color: var(--text-2); } .s14 { font-size: 14px; } .s13 { font-size: 13px; } .s12 { font-size: 12px; }
</style>
