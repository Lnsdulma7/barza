// Catalogues des langues d'interface autres que le français (qui est la référence, voir ./fr).
import { registerCatalog } from './index'
import { en } from './en'

let done = false
export function registerAllCatalogs() {
  if (done) return
  done = true
  registerCatalog('en', en)
}
