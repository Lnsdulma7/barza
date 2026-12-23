// Scène d'intro du premier lancement : Barza se présente (intro/Intro.svelte).
export const intro = {
  bulle1: 'Salut, moi c’est Barza\u00a0!',
  bulle2: 'Je dois retrouver mon frère qui s’est égaré.',
  bulle3: 'Il se trouve dans un pays dont je ne maîtrise pas la langue. Je dois m’entraîner à la pratiquer.',
  bulle4: 'On s’entraîne ensemble\u00a0?',
  commencer: 'C’est parti',
} as const

export type IntroTraduite = Record<keyof typeof intro, string>
