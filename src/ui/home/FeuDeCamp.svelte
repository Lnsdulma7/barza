<script lang="ts">
  // Accueil : scènes de Barza en rotation (v0.66, demande de Léo du 2026-12-21) : feu, Barza assis contre le noyer (calques WebP
  // rendus depuis la maquette 3D + astre SVG, boucle CSS de 12 s, une par saison et par moment), champ de lavandes l'été, chasse des cigognes au crépuscule et école des cigognes au printemps,
  // étang gelé, étang sous la pluie, étang d’automne et plage (même technique, refaits avec le Barza du feu).
  // bulle de dialogue sobre dessous, puis jauge d'XP « fine et lumineuse » (corail, ocre doré à l'objectif).
  import { t } from '../../i18n'
  import { onMount } from 'svelte'
  import { momentAt, type Moment } from '../../engine/moment'
  import type { MessageKey } from '../../i18n'
  import { getTargetLang } from '../../engine/langs'
  import { SAISON_BULLE, saisonAt, saisonKey, type Saison } from '../../engine/saison'
  import { fichierScene, type SceneId } from '../../engine/scene-rotation'
  import { cri } from '../sfx'
  import { lookLive } from '../look'
  import { endormir } from '../fx/endormir'
  import { lenteRetenue, mesurerFluidite, surveillerToucherLents } from '../fx/fluidite'
  import { packsReady } from '../../db/startup'
  import { ABSENCE_MS, sceneCourante } from './sceneChoice'
  import './feu3q/feu3q.css'
  import './feu3q/eau.css'

  import { streakMinXp } from '../../engine/xp'
  let { today, goal, reached, bubble, streakText, festive = false }: { today: number; goal: number; reached: boolean; bubble: string[]; streakText: string; festive?: boolean } = $props()

  // Rotation des scènes (demande de Léo du 2026-12-21) : une nouvelle scène à chaque ouverture de l'app, parmi celles
  // valables pour la saison et le moment de la journée (table dans engine/scene-rotation.ts). Une seule scène est chargée.
  /** Aperçu en développement : ?s=printemps|ete|automne|hiver, ?m=aube|jour|soir|nuit, ?scene=feu|etang-gele|etang-pluie|plage|etang-automne|lavandes|chasse|ecole */
  function apercu(cle: string): string | null {
    return import.meta.env.DEV ? new URLSearchParams(location.search).get(cle) : null
  }
  function saisonCourante(): Saison {
    const v = apercu('s')
    return v === 'printemps' || v === 'ete' || v === 'automne' || v === 'hiver' ? v : saisonAt()
  }
  function momentCourant(): Moment {
    const v = apercu('m')
    return v === 'aube' || v === 'jour' || v === 'soir' || v === 'nuit' ? v : momentAt()
  }
  function choisir(nouvelle = false): { id: SceneId; s: Saison; m: Moment } {
    const s = saisonCourante()
    const m = momentCourant()
    const demande = apercu('scene')
    const force = demande && demande in ZONE ? (demande as SceneId) : null
    return { id: force ?? sceneCourante(s, m, nouvelle), s, m }
  }

  const LABEL_SAISON: Record<Saison, MessageKey> = {
    printemps: 'feuDeCamp.saisonPrintemps',
    ete: 'feuDeCamp.saisonEte',
    automne: 'feuDeCamp.saisonAutomne',
    hiver: 'feuDeCamp.saisonHiver',
  }
  const LABEL_MOMENT: Record<Moment, MessageKey> = { aube: 'feuDeCamp.momentAube', jour: 'feuDeCamp.momentJour', soir: 'feuDeCamp.momentSoir', nuit: 'feuDeCamp.momentNuit' }
  const LABEL: Record<SceneId, MessageKey> = {
    feu: 'feuDeCamp.sceneFeu',
    'etang-gele': 'feuDeCamp.sceneEtangGele',
    'etang-pluie': 'feuDeCamp.sceneEtangPluie',
    plage: 'feuDeCamp.scenePlage',
    'etang-automne': 'feuDeCamp.sceneEtangAutomne',
    lavandes: 'feuDeCamp.sceneLavandes',
    chasse: 'feuDeCamp.sceneChasse',
    ecole: 'feuDeCamp.sceneEcole',
  }
  /** Zone tactile de Barza (en % de la scène) : gauche, haut, largeur, hauteur. */
  const ZONE: Record<SceneId, [number, number, number, number]> = {
    feu: [19, 40, 32, 52],
    'etang-gele': [16, 3, 20, 39],
    'etang-pluie': [16, 3, 20, 39],
    plage: [16, 3, 20, 39],
    'etang-automne': [16, 3, 20, 39],
    lavandes: [40, 41, 18, 31],
    chasse: [39, 48, 16, 34],
    ecole: [1, 42, 25, 53],
  }

  let choix = $state(choisir())
  let dessin = $state('')
  let seq = 0

  // Adresses des calques (seuls ceux de la scène affichée sont téléchargés par le navigateur).
  const IMAGES = import.meta.glob('./feu3q/*/*.webp', { query: '?url&no-inline', import: 'default', eager: true }) as Record<string, string>
  const FRAGMENTS = import.meta.glob('./feu3q/*.html', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>

  // Chargée à part pour ne pas alourdir le démarrage ; l'ancienne scène reste affichée jusqu'à l'arrivée de la nouvelle.
  async function charger(c: { id: SceneId; s: Saison; m: Moment }) {
    const n = ++seq
    const f = fichierScene(c.id, c.s, c.m)
    const brut = await FRAGMENTS[`./feu3q/${f}.html`]?.()
    const h = brut
      ?.replace(/src="([\w-]+\/[\w]+\.webp)"/g, (_, x: string) => `src="${IMAGES[`./feu3q/${x}`] ?? ''}" decoding="async"`)
      .replace(/url\(([\w-]+\/[\w]+\.webp)\)/g, (_, x: string) => `url(${IMAGES[`./feu3q/${x}`] ?? ''})`)
    if (n !== seq) return
    if (h) dessin = h
    else if (c.id !== 'feu') choix = { ...c, id: 'feu' } // fichier introuvable : repli sur le feu, pour que la zone tactile et le texte restent justes
  }
  $effect(() => { void charger(choix) })

  // Téléphone qui peine : la scène reste en pose calme (mêmes règles que « réduire les animations », sans toucher au réglage de la personne).
  const CLE_LENTE = 'barza.sceneLente'
  let calme = $state(lenteRetenue(CLE_LENTE))
  $effect(() => {
    if (!calme) return
    document.documentElement.classList.add('scene-calme')
    return () => document.documentElement.classList.remove('scene-calme')
  })

  onMount(() => {
    // Mesure une fois les mots prêts : l'installation des packs après une mise à jour ne doit pas faire passer un téléphone pour lent.
    let arreterMesure: (() => void) | undefined
    let demonte = false
    let arreterToucher: (() => void) | undefined
    if (!calme) void packsReady.then(() => {
      if (demonte) return
      arreterMesure = mesurerFluidite(CLE_LENTE, () => (calme = true))
      arreterToucher = surveillerToucherLents(CLE_LENTE, () => (calme = true))
    })
    // Le moment de la journée change (aube, jour, soir, nuit) : on ne remplace la scène que si elle n'est plus valable.
    const tick = setInterval(() => {
      const c = choisir()
      if (c.id !== choix.id || fichierScene(c.id, c.s, c.m) !== fichierScene(choix.id, choix.s, choix.m)) choix = c
    }, 60_000)
    // Retour au premier plan après une longue absence = nouvelle ouverture : scène suivante.
    let cache = 0
    const vis = () => {
      if (document.visibilityState === 'hidden') cache = Date.now()
      else if (cache && Date.now() - cache >= ABSENCE_MS) { choix = choisir(true); cache = 0 }
    }
    document.addEventListener('visibilitychange', vis)
    return () => { demonte = true; arreterMesure?.(); arreterToucher?.(); clearInterval(tick); document.removeEventListener('visibilitychange', vis) }
  })

  // Nouvelle saison : Barza l'annonce à la première ouverture de la saison (une fête du jour passe avant).
  const SAISON_VUE = 'barza.saisonVue'
  let saisonNeuve = $state(false)
  $effect(() => {
    if (festive) return
    try {
      const k = saisonKey()
      const vue = localStorage.getItem(SAISON_VUE)
      if (vue !== k) {
        // Première installation : on retient la saison sans l'annoncer.
        if (vue !== null) saisonNeuve = true
        localStorage.setItem(SAISON_VUE, k)
      }
    } catch { /* stockage indisponible : pas d'annonce */ }
  })

  // Accessoires du Vestiaire : pas encore dessinés pour cette Barza en trois-quarts (calques images, pas de repère <!--ACC-TETE--> et <!--ACC-CORPS-->).
  let html = $derived(dessin)

  // Toucher Barza : elle saute, claque du bec (cri) et répond dans la bulle quelques secondes.
  // Langue apprise : roumain ou anglais ; la traduction suit la langue de l'interface.
  // Allemand : les répliques sont du texte appris (pas de l'interface), donc elles vivent ici et non dans le catalogue.
  const DE_REACTIONS: Record<string, string> = {
    gadili: 'Das kitzelt!', au: 'Aua!', fraza: 'Noch ein Satz?', feu: 'Am Feuer ist es so schön!', etangGele: 'Das Eis ist dick!',
    etangPluie: 'Wie schön der Regen ist!', plage: 'Wie warm der Sand ist!', etangAutomne: 'So viele Blätter!',
    lavandes: 'Der Lavendel riecht so gut!', chasse: 'Was für ein schöner Sonnenuntergang!', ecole: 'Schau, ein Schmetterling!',
  }
  // Italien : même principe.
  const IT_REACTIONS: Record<string, string> = {
    gadili: 'Che solletico!', au: 'Ahi!', fraza: "Un'altra frase?", feu: 'Che bello stare vicino al fuoco!', etangGele: 'Il ghiaccio è spesso!',
    etangPluie: "Com'è bella la pioggia!", plage: "Com'è calda la sabbia!", etangAutomne: 'Quante foglie!',
    lavandes: 'Che buon profumo di lavanda!', chasse: 'Che bel tramonto!', ecole: 'Guarda, una farfalla!',
  }
  // Russe : même principe.
  const RU_REACTIONS: Record<string, string> = {
    gadili: 'Щекотно!', au: 'Ой!', fraza: 'Ещё одну фразу?', feu: 'Как хорошо у костра!', etangGele: 'Какой толстый лёд!',
    etangPluie: 'Как красиво идёт дождь!', plage: 'Какой тёплый песок!', etangAutomne: 'Сколько листьев!',
    lavandes: 'Как вкусно пахнет лаванда!', chasse: 'Какой красивый закат!', ecole: 'Смотри, бабочка!',
  }
  // Polonais : même principe.
  const PL_REACTIONS: Record<string, string> = {
    gadili: 'To łaskocze!', au: 'Au!', fraza: 'Jeszcze jedno zdanie?', feu: 'Jak miło przy ognisku!', etangGele: 'Jaki gruby lód!',
    etangPluie: 'Jak pięknie pada deszcz!', plage: 'Jaki ciepły piasek!', etangAutomne: 'Ile liści!',
    lavandes: 'Jak pięknie pachnie lawenda!', chasse: 'Jaki piękny zachód słońca!', ecole: 'Patrz, motyl!',
  }
  // Ukrainien : même principe.
  const UK_REACTIONS: Record<string, string> = {
    gadili: 'Лоскотно!', au: 'Ай!', fraza: 'Ще одне речення?', feu: 'Як гарно біля вогнища!', etangGele: 'Який товстий лід!',
    etangPluie: 'Як гарно йде дощ!', plage: 'Який теплий пісок!', etangAutomne: 'Скільки листя!',
    lavandes: 'Як гарно пахне лаванда!', chasse: 'Який гарний захід сонця!', ecole: 'Дивись, метелик!',
  }
  // Swahili : même principe.
  const SW_REACTIONS: Record<string, string> = {
    gadili: 'Inanichekesha!', au: 'Auu!', fraza: 'Sentensi nyingine?', feu: 'Moto mzuri sana!', etangGele: 'Barafu nene sana!',
    etangPluie: 'Mvua inanyesha vizuri sana!', plage: 'Mchanga una joto!', etangAutomne: 'Majani mengi!',
    lavandes: 'Lavenda inanukia vizuri!', chasse: 'Machweo mazuri sana!', ecole: 'Tazama, kipepeo!',
  }
  // Grec : même principe.
  const EL_REACTIONS: Record<string, string> = {
    gadili: 'Γαργαλιέμαι!', au: 'Αχ!', fraza: 'Άλλη μία φράση;', feu: 'Τι ωραία που είναι δίπλα στη φωτιά!', etangGele: 'Τι χοντρός πάγος!',
    etangPluie: 'Τι ωραία που βρέχει!', plage: 'Τι ζεστή άμμος!', etangAutomne: 'Πόσα φύλλα!',
    lavandes: 'Τι ωραία μυρίζει η λεβάντα!', chasse: 'Τι όμορφο ηλιοβασίλεμα!', ecole: 'Κοίτα, μια πεταλούδα!',
  }
  // Japonais : même principe (en kana, avec espaces : ces bulles n'affichent pas de furigana).
  const JA_REACTIONS: Record<string, string> = {
    gadili: 'くすぐったい！', au: 'いたっ！', fraza: 'もう ひとつ、どう？', feu: 'たきびは あったかいね！', etangGele: 'こおりが あついね！',
    etangPluie: 'いい あめだね！', plage: 'すなが あったかいね！', etangAutomne: 'おちばが いっぱい！',
    lavandes: 'ラベンダーの いい におい！', chasse: 'きれいな ゆうやけ！', ecole: 'みて、ちょうちょ！',
  }
  // Chinois : même principe (en caractères, sans pinyin).
  const ZH_REACTIONS: Record<string, string> = {
    gadili: '好痒！', au: '哎哟！', fraza: '再来一句？', feu: '篝火真暖和！', etangGele: '冰好厚啊！',
    etangPluie: '这雨下得真好！', plage: '沙子好暖和！', etangAutomne: '好多落叶！',
    lavandes: '薰衣草真香！', chasse: '晚霞真美！', ecole: '快看，一只蝴蝶！',
  }
  // Coréen : mêmes bulles, en hangeul.
  const KO_REACTIONS: Record<string, string> = {
    gadili: '간지러워요!', au: '아야!', fraza: '하나 더 어때요?', feu: '모닥불이 따뜻해요!', etangGele: '얼음이 두꺼워요!',
    etangPluie: '비가 참 좋아요!', plage: '모래가 따뜻해요!', etangAutomne: '낙엽이 정말 많아요!',
    lavandes: '라벤더 향이 좋아요!', chasse: '노을이 정말 예뻐요!', ecole: '봐요, 나비예요!',
  }
  const paire = (cle: string): string[] => [getTargetLang() === 'ko' && KO_REACTIONS[cle] ? KO_REACTIONS[cle] : getTargetLang() === 'zh' && ZH_REACTIONS[cle] ? ZH_REACTIONS[cle] : getTargetLang() === 'ja' && JA_REACTIONS[cle] ? JA_REACTIONS[cle] : getTargetLang() === 'el' && EL_REACTIONS[cle] ? EL_REACTIONS[cle] : getTargetLang() === 'sw' && SW_REACTIONS[cle] ? SW_REACTIONS[cle] : getTargetLang() === 'uk' && UK_REACTIONS[cle] ? UK_REACTIONS[cle] : getTargetLang() === 'pl' && PL_REACTIONS[cle] ? PL_REACTIONS[cle] : getTargetLang() === 'ru' && RU_REACTIONS[cle] ? RU_REACTIONS[cle] : getTargetLang() === 'it' && IT_REACTIONS[cle] ? IT_REACTIONS[cle] : getTargetLang() === 'de' && DE_REACTIONS[cle] ? DE_REACTIONS[cle] : t(`feuReactions.${cle}.${getTargetLang() === 'en' ? 'en' : getTargetLang() === 'es' ? 'es' : 'ro'}` as MessageKey), t(`feuReactions.${cle}.fr` as MessageKey)]
  const PROPRE: Record<SceneId, string> = {
    feu: 'feu',
    'etang-gele': 'etangGele',
    'etang-pluie': 'etangPluie',
    plage: 'plage',
    'etang-automne': 'etangAutomne',
    lavandes: 'lavandes',
    chasse: 'chasse',
    ecole: 'ecole',
  }
  let REACTIONS = $derived([paire('gadili'), paire('au'), paire('fraza'), paire(PROPRE[choix.id])])
  let poke = $state(false)
  let reaction = $state<string[] | null>(null)
  let last = -1
  let timer: ReturnType<typeof setTimeout> | undefined
  let pokeTimer: ReturnType<typeof setTimeout> | undefined
  function touch() {
    cri()
    poke = false
    requestAnimationFrame(() => (poke = true))
    clearTimeout(pokeTimer)
    pokeTimer = setTimeout(() => (poke = false), 600)
    let i = Math.floor(Math.random() * REACTIONS.length)
    if (i === last) i = (i + 1) % REACTIONS.length
    last = i
    reaction = REACTIONS[i]
    clearTimeout(timer)
    timer = setTimeout(() => (reaction = null), 4000)
  }
  let said = $derived(reaction ?? (saisonNeuve && !festive ? SAISON_BULLE[saisonAt()] : bubble))

  let pct = $derived(Math.max(0, Math.min(100, goal > 0 ? (today / goal) * 100 : 0)))
  let pinPct = $derived(goal > 0 ? Math.min(100, (streakMinXp(goal) / goal) * 100) : 50)
  let serieOk = $derived(goal > 0 && today >= streakMinXp(goal))
  let done = $derived(reached || (goal > 0 && today >= goal))
</script>

<div class="scenes" role="group" aria-label={t('feuDeCamp.aria', { scene: t(LABEL[choix.id]), moment: t(LABEL_MOMENT[choix.m]), saison: t(LABEL_SAISON[choix.s]) })}>
  <div class="scn" class:poke use:endormir={{ defilement: true, toucher: true }}>
    <div class="art" aria-hidden="true">{@html html}</div>
    <button class="hit" style="left:{ZONE[choix.id][0]}%;top:{ZONE[choix.id][1]}%;width:{ZONE[choix.id][2]}%;height:{ZONE[choix.id][3]}%" aria-label={t('feuDeCamp.touche')} onclick={touch}></button>
  </div>
  <div class="rpg" class:bulle-papier={$lookLive.bulle === 'papier'} class:bulle-brodee={$lookLive.bulle === 'brodee'} class:bulle-bois={$lookLive.bulle === 'bois'}>
    <p aria-live="polite"><b lang={festive ? 'ro' : getTargetLang()}>{said[0]}</b>{said[1] ? ` ${said[1]}` : ''}</p>
  </div>
  <div class="xpbox" class:done style="--p:{pct}%">
    <div class="top">
      <div class="num"><b>{Math.round(today)}</b><span>{t('feuDeCamp.surXp', { goal })}</span></div>
      {#if done}<span class="chip">{t('feuDeCamp.objectifAtteint')}</span>{/if}
    </div>
    <div class="trk" role="progressbar" aria-valuemin="0" aria-valuemax={goal} aria-valuenow={Math.round(today)} aria-label={t('feuDeCamp.xpDuJour')}><div class="gf"></div>
      <span class="pin" class:ok={serieOk} class:gold={done} style="left:{pinPct}%" role="img" aria-label={streakText}>
        <svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 2 3 1-2 1-5 1-8z" /><path class="core" d="M10 13c1 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" /></svg>
      </span>
    </div>
  </div>
</div>

<style>
  /* Le bas laisse la place à la flamme de la jauge (26 px de haut sur une piste de 8 px) : sinon l'accueil la coupe. */
  .scenes { display: flex; flex-direction: column; padding: 2px 0 12px; }
  /* Réserve la hauteur pendant le chargement de la scène (pas de saut de page). */
  /* Scène épurée (v0.56) : plus de cadre ni de fond, elle est posée sur le fond de l'accueil. Format 1,3 / 1 réservé pendant le chargement. */
  .scn { position: relative; line-height: 0; overflow: hidden; aspect-ratio: 260 / 182; border-radius: var(--radius); }
  /* Zone tactile de Barza : voir ZONE (une par scène). */
  .art { width: 100%; height: 100%; }
  .hit { position: absolute; background: none; border: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .hit:focus-visible { outline: 2px solid var(--ocre); outline-offset: -2px; border-radius: 10px; }
  /* Saut de Barza quand on la touche. */
  .poke :global(.q-pk), .poke :global(.bz), .poke :global(.lvd-pk), .poke :global(.chs-pk), .poke :global(.ecl-pk) { animation: feu-poke .5s ease-out 1 !important; }
  :global(:root:is(.reduce-motion,.scene-calme)) .poke :global(.q-pk), :global(:root:is(.reduce-motion,.scene-calme)) .poke :global(.bz), :global(:root:is(.reduce-motion,.scene-calme)) .poke :global(.lvd-pk), :global(:root:is(.reduce-motion,.scene-calme)) .poke :global(.chs-pk), :global(:root:is(.reduce-motion,.scene-calme)) .poke :global(.ecl-pk) { animation: none !important; }
  /* Lavandes : réglage « réduire les animations » de l'app (le fragment gère déjà celui du système). */
  :global(:root:is(.reduce-motion,.scene-calme) .lvd *) { animation: none !important; }
  :global(:root:is(.reduce-motion,.scene-calme) .lvd .lvd-hi), :global(:root:is(.reduce-motion,.scene-calme) .lvd .lvd-he), :global(:root:is(.reduce-motion,.scene-calme) .lvd .lvd-w1), :global(:root:is(.reduce-motion,.scene-calme) .lvd .lvd-wv), :global(:root:is(.reduce-motion,.scene-calme) .lvd i) { opacity: 0; }
  /* Chasse : même chose (sans animation, chaque planche montre sa première pose ; poisson, gerbe, ronds et gouttes sont invisibles). */
  :global(:root:is(.reduce-motion,.scene-calme) .chs *) { animation: none !important; }
  :global(:root:is(.reduce-motion,.scene-calme) .chs .chs-v1) { opacity: 0; }
  @media (prefers-reduced-motion: reduce) { .poke :global(.q-pk), .poke :global(.bz), .poke :global(.lvd-pk), .poke :global(.chs-pk), .poke :global(.ecl-pk) { animation: none !important; } }
  @keyframes feu-poke { 0% { transform: translateY(0); } 25% { transform: translateY(-4%); } 50% { transform: translateY(0); } 70% { transform: translateY(-1.5%); } 100% { transform: translateY(0); } }
  /* Phrase de Barza : une simple ligne sous la scène (audit UX, option A). Les bulles de la boutique gardent une forme de bulle. */
  .rpg { margin: 10px 2px 0; color: var(--text-2); font: 400 15px/1.45 var(--font-text); }
  .rpg:is(.bulle-papier, .bulle-brodee, .bulle-bois) { padding: 9px 13px; border-radius: 10px; background: var(--surface); }
  /* Une seule ligne, toujours : pas de retour à la ligne ; ce qui dépasse est coupé (filet de sécurité, les phrases restent courtes). */
  .rpg p { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .rpg b { font-weight: 800; color: var(--text); }
  .xpbox { margin: 24px 2px 0; }
  .top { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 6px; min-height: 24px; }
  .num b { font: 700 20px/1 var(--font-title); letter-spacing: -.02em; color: var(--text); }
  .num span { font: 600 12px var(--font-text); color: var(--text-2); margin-left: 6px; }
  .chip { font: 800 12px var(--font-text); color: var(--ocre); background: color-mix(in srgb, var(--ocre) 20%, var(--bg)); border: 1px solid color-mix(in srgb, var(--ocre) 55%, transparent); border-radius: 999px; padding: 4px 10px; }
  .trk { position: relative; height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--text) 9%, transparent); }
  .gf { position: absolute; left: 0; top: 0; bottom: 0; width: var(--p); border-radius: 999px; overflow: hidden; background: linear-gradient(90deg, #c4402f, #ef6a5c 65%, #ff9d7e); box-shadow: 0 0 16px #ef6a5c77; transition: width .9s cubic-bezier(.2, .8, .2, 1); }
  .gf::before { content: ''; position: absolute; left: 6px; right: 6px; top: 1px; height: 2px; border-radius: 2px; background: #ffffff55; }
  .gf::after { content: ''; position: absolute; top: 0; bottom: 0; width: 40px; left: -50px; background: linear-gradient(100deg, transparent, #ffffff55, transparent); animation: gsheen 3.2s ease-in-out infinite 1s; }
  .done .gf { background: linear-gradient(90deg, #c98d3a, #e9b872 60%, #ffdd9a); box-shadow: 0 0 18px #e9b87299; }
  /* Curseur de la série (moitié de l'objectif) : gris avant, rouge-orangé quand la série est validée, doré uni à l'objectif atteint. Sans texte. */
  .pin { position: absolute; top: 50%; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--text) 6%, var(--bg)); border: 2px solid color-mix(in srgb, var(--text) 34%, transparent); box-sizing: border-box; transition: border-color .4s, background .4s; }
  .pin svg { width: 12px; height: 14px; fill: color-mix(in srgb, var(--text) 24%, transparent); transition: fill .4s; }
  .pin .core { fill: color-mix(in srgb, var(--text) 12%, transparent); }
  .pin.ok { border-color: #ef6a5c; background: color-mix(in srgb, #ef6a5c 16%, var(--bg)); }
  .pin.ok svg { fill: #e8584a; }
  .pin.ok .core { fill: #ff9d7e; }
  .pin.gold { border-color: #d9a03f; background: color-mix(in srgb, #d9a03f 20%, var(--bg)); }
  .pin.gold svg, .pin.gold .core { fill: #d9a03f; }
  @keyframes gsheen { 0%, 40% { left: -50px; } 80%, 100% { left: 110%; } }
  :global(:root:is(.reduce-motion,.scene-calme)) .gf::after { display: none; }
  @media (prefers-reduced-motion: reduce) { .gf { transition: none; } .gf::after { animation: none; display: none; } }
</style>
