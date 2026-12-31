// Langue de l'interface : lue dans les réglages avant le premier rendu, changée en rechargeant l'appli.
// Beaucoup d'écrans et de tables gardent les textes en mémoire : recharger est le seul moyen sûr
// que tout change d'un coup, sans état à synchroniser.
import { db, DEFAULT_SETTINGS } from '../db/db'
import { BOOT_TARGET_LANG, BOOT_UI_LANG, DEFAULT_TARGET_LANG, DEFAULT_UI_LANG, detectUiLang, isLangCode, setTargetLang, setUiLang, type LangCode } from '../engine/langs'
import { loadCatalog, registerAllCatalogs } from './catalogs'
import { PREPARATION_KEY } from '../db/packs-sync'

/** Langue d'interface choisie dans les réglages, ou la langue par défaut (français). */
async function readUiLang(): Promise<LangCode> {
  try {
    const s = await db.settings.get('me')
    if (isLangCode(s?.uiLang)) return s.uiLang
    // Première installation (parcours de premier lancement pas encore fait) : langue du téléphone.
    // Qui a déjà son appli garde le français : rien ne change sous ses yeux.
    const prof = await db.profile.get('me')
    if (prof?.onboarding || (await db.reviewLog.count()) > 0 || typeof navigator === 'undefined') return DEFAULT_UI_LANG
    // On l'enregistre : sans cela, le choix repartirait au français dès le lancement suivant.
    const detected = detectUiLang(navigator.languages ?? [navigator.language])
    if (s) await db.settings.update('me', { uiLang: detected })
    else await db.settings.put({ ...DEFAULT_SETTINGS, uiLang: detected })
    return detected
  } catch {
    return DEFAULT_UI_LANG
  }
}

/** Langue apprise choisie dans les réglages, ou le roumain tant qu'aucune autre n'est choisie. */
async function readTargetLang(): Promise<LangCode> {
  try {
    const s = await db.settings.get('me')
    return isLangCode(s?.targetLang) ? s.targetLang : DEFAULT_TARGET_LANG
  } catch {
    return DEFAULT_TARGET_LANG
  }
}

const WORLD_RELOAD = 'storklang.worldReload'
const UI_RELOAD = 'storklang.uiReload'

/** Lit la langue apprise dans les réglages et la rend active (aussi appelé avant la synchronisation des packs). */
export async function loadTargetLang(): Promise<void> {
  const lang = await readTargetLang()
  setTargetLang(lang)
  // Voyage et quête sont choisis à l'import des modules, d'après la copie locale de la langue : si elle était en
  // retard (première ouverture après la mise à jour), on recharge une seule fois, la copie est alors à jour.
  try {
    if (lang === BOOT_TARGET_LANG) sessionStorage.removeItem(WORLD_RELOAD)
    else if (!sessionStorage.getItem(WORLD_RELOAD)) {
      sessionStorage.setItem(WORLD_RELOAD, '1')
      location.reload()
      return
    }
  } catch {
    /* pas de stockage de session (tests) : pas de rechargement */
  }
}

/** À appeler avant de monter l'appli (et avant la lecture des packs) : langues d'interface et apprise. */
export async function loadUiLang(): Promise<void> {
  registerAllCatalogs()
  const lang = await readUiLang()
  setUiLang(lang)
  // Les contenus traduits à l'import suivent la copie locale : en retard (première ouverture après la mise à jour), on recharge une fois.
  try {
    if (lang === BOOT_UI_LANG) sessionStorage.removeItem(UI_RELOAD)
    else if (!sessionStorage.getItem(UI_RELOAD)) {
      sessionStorage.setItem(UI_RELOAD, '1')
      location.reload()
      return
    }
  } catch {
    /* pas de stockage de session (tests) : pas de rechargement */
  }
  // Catalogue de la langue choisie, après le test de rechargement (inutile de le télécharger deux fois). S'il manque
  // (hors ligne, version changée), les textes retombent sur l'anglais puis le français : l'appli démarre quand même.
  try {
    await loadCatalog(lang)
  } catch (e) {
    console.warn('Catalogue de la langue indisponible, repli sur l’anglais', e)
  }
  await loadTargetLang()
  document.documentElement.lang = lang
}

/** Enregistre la langue d'interface puis recharge l'appli pour que tous les textes changent. */
export async function changeUiLang(lang: LangCode): Promise<void> {
  const cur = await db.settings.get('me')
  if (cur) await db.settings.update('me', { uiLang: lang })
  else await db.settings.put({ ...DEFAULT_SETTINGS, uiLang: lang })
  try { localStorage.setItem(PREPARATION_KEY, '1') } catch { /* pas de stockage : pas de page de préparation */ }
  location.reload()
}

/**
 * Enregistre la langue apprise puis recharge l'appli : la synchronisation de démarrage crée alors les cartes de
 * cette langue (celles de l'autre restent intactes, avec leur progression).
 */
export async function changeTargetLang(lang: LangCode): Promise<void> {
  const cur = await db.settings.get('me')
  if (cur) await db.settings.update('me', { targetLang: lang })
  else await db.settings.put({ ...DEFAULT_SETTINGS, targetLang: lang })
  setTargetLang(lang) // met à jour la copie locale : le monde (voyage, quête) du prochain démarrage est le bon
  location.reload()
}
