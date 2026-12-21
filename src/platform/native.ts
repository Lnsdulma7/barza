// App Android (v6) et iPhone (v7) emballées avec Capacitor : ce qui change par rapport au navigateur.
import { Capacitor } from '@capacitor/core'

/** Vrai dans l'app Android ou iPhone (paquet Capacitor), faux dans le navigateur et la PWA. */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}

/**
 * Remet un fichier à l'utilisateur. Navigateur : téléchargement classique.
 * App Android ou iPhone : la WebView ne sait pas télécharger un blob ; on écrit le fichier dans le cache de l'app
 * puis on ouvre la fenêtre de partage du système (Android : Drive, e-mail… ; iPhone : « Enregistrer dans Fichiers », AirDrop…).
 */
export async function saveFile(name: string, mime: string, text: string): Promise<void> {
  if (!isNativeApp()) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: mime }))
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    return
  }
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
  const { uri } = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 })
  try {
    await Share.share({ files: [uri], dialogTitle: name })
  } finally {
    // La copie dans le cache de l'app contient toute la progression : on ne la garde pas.
    await Filesystem.deleteFile({ path: name, directory: Directory.Cache }).catch(() => undefined)
  }
}
