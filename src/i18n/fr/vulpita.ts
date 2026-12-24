// Vulpita accueille avant le test de niveau (onboarding/scenes/VulpitaAccueil.svelte).
export const vulpita = {
  bulle1: 'Salut, je suis Vulpita, une amie de Barza\u00a0!',
  bulle2: 'Et si on voyait où tu en étais\u00a0?',
} as const

export type VulpitaTraduite = Record<keyof typeof vulpita, string>
