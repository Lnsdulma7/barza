// Langue de l'interface : lue dans les réglages avant le premier rendu, changée en rechargeant l'appli.
// Beaucoup d'écrans et de tables gardent les textes en mémoire : recharger est le seul moyen sûr
// que tout change d'un coup, sans état à synchroniser.
import { db, DEFAULT_SETTINGS } from '../db/db'
import { DEFAULT_UI_LANG, isLangCode, setUiLang, type LangCode } from '../engine/langs'
import { registerAllCatalogs } from './catalogs'

/** Langue d'interface choisie dans les réglages, ou la langue par défaut (français). */
async function readUiLang(): Promise<LangCode> {
  try {
    const s = await db.settings.get('me')
    return isLangCode(s?.uiLang) ? s.uiLang : DEFAULT_UI_LANG
  } catch {
    return DEFAULT_UI_LANG
  }
}

/** À appeler avant de monter l'appli. */
export async function loadUiLang(): Promise<void> {
  registerAllCatalogs()
  const lang = await readUiLang()
  setUiLang(lang)
  document.documentElement.lang = lang
}

/** Enregistre la langue d'interface puis recharge l'appli pour que tous les textes changent. */
export async function changeUiLang(lang: LangCode): Promise<void> {
  const cur = await db.settings.get('me')
  if (cur) await db.settings.update('me', { uiLang: lang })
  else await db.settings.put({ ...DEFAULT_SETTINGS, uiLang: lang })
  location.reload()
}
