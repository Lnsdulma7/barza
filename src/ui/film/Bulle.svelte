<script lang="ts">
  // Bulle de papier d'une scène en images. La scène la place et l'anime ; ici, seulement le papier, le texte et la pointe.
  // `titre` : première ligne, en gras.
  // `pointe` : position horizontale de la pointe (longueur CSS, depuis le bord gauche de la bulle).
  // `versHaut` : la bulle est sous celui qui parle, sa pointe est en haut.
  let { texte, titre = '', forte = false, pointe = '50%', versHaut = false }: { texte: string; titre?: string; forte?: boolean; pointe?: string; versHaut?: boolean } = $props()

  /** La bulle épouse ses lignes : sans cela, un texte sur deux lignes laisse du vide sur les côtés. */
  function ajuster(p: HTMLElement) {
    const portee = document.createRange()
    const lignes = [...p.querySelectorAll('b, span')].flatMap((bloc) => {
      portee.selectNodeContents(bloc)
      return [...portee.getClientRects()]
    })
    if (!lignes.length) return
    const echelle = p.getBoundingClientRect().width / p.offsetWidth || 1
    const largeur = (Math.max(...lignes.map((l) => l.right)) - Math.min(...lignes.map((l) => l.left))) / echelle
    const { paddingLeft, paddingRight } = getComputedStyle(p)
    p.style.width = `${Math.ceil(largeur + parseFloat(paddingLeft) + parseFloat(paddingRight)) + 4}px`
  }
</script>

<p class:forte {@attach ajuster}>
  {#if titre}<b>{titre}</b>{/if}
  <span>{texte}</span>
  <svg class:haut={versHaut} viewBox="0 0 26 14" aria-hidden="true" style:left={pointe}>
    <path d="M2 0L13 12L24 0" fill="#fffdf8" stroke="#e0d5c0" stroke-width="1.5" stroke-linejoin="round" />
    <path d="M1 -1H25V.6H1z" fill="#fffdf8" />
  </svg>
</p>

<style>
  p {
    position: relative; margin: 0; max-width: 100%; padding: 14px 18px; background: #fffdf8; color: #2a1d16; border: 1.5px solid #e0d5c0; border-radius: 18px;
    font-size: 18px; font-weight: 600; line-height: 1.4; text-align: center; text-wrap: balance; white-space: pre-line;
  }
  .forte { font-size: 21px; font-weight: 800; line-height: 1.25; }
  b { display: block; margin-bottom: 2px; font-size: 1.3em; font-weight: 800; line-height: 1.25; }
  svg { position: absolute; top: calc(100% - 1.5px); width: 26px; height: 14px; margin-left: -13px; overflow: visible; }
  svg.haut { top: auto; bottom: calc(100% - 1.5px); rotate: 180deg; }
  /* Petits écrans : le conteneur est la scène (container-type: size). */
  @container (max-height: 700px) {
    p { font-size: 16px; padding: 11px 16px; }
    .forte { font-size: 18px; }
  }
</style>
