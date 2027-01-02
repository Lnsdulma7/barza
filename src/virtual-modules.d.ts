// Empreinte de chaque pack embarqué (id du pack -> empreinte), calculée au build (vite.config.ts, scripts/packs-manifest.ts).
declare module 'virtual:packs-manifest' {
  const manifeste: Record<string, string>
  export default manifeste
}
