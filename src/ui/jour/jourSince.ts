// Début de la session du jour en cours : lu par la pastille d'XP du Stepper (sans passer la date dans chaque écran).
let since = new Date()
export const startJour = (d = new Date()) => { since = d }
export const jourSince = () => since
