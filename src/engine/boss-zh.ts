// Boss de grammaire du monde chinois : les 8 boss d'Apprendre de la quête (content/quete/quete.zh.json, chargé à la demande par db/world
// seulement quand le chinois est la langue apprise : pas d'import de contenu par langue, voir tests/performance-gardefous.test.ts),
// un par ville, rattachés aux leçons de chinois les plus proches de leur notion. Répliques et villes lues dans le contenu.
import { WORLD_QUETE, WORLD_VOYAGE } from '../db/world'
import { bossDuMonde, type LeconsBoss } from './boss-monde'
import { BOOT_TARGET_LANG } from './langs'

/** La première leçon de chaque boss donne son thème de grammaire : zhbase (yutu, taotie, zhulong), zhformes (jingwei, dapeng), zhliens (tiangou, xiezhi), zhregistres (baize). */
const LESSONS: LeconsBoss = {
  yutu: { slugs: ['ma-ne', 'shei-shenme'], label: '吗 · 呢 · 什么' },
  taotie: { slugs: ['liangci', 'shuzi'], label: '个 · 本 · 杯' },
  jingwei: { slugs: ['le-xinshijian', 'le-wancheng'], label: '了' },
  zhulong: { slugs: ['bu-mei', 'you'], label: '不 · 没' },
  dapeng: { slugs: ['bi-bijiao', 'geng-zui'], label: '比 · 更 · 最' },
  tiangou: { slugs: ['ba-zi', 'bei-beidong'], label: '把 · 被' },
  xiezhi: { slugs: ['suiran', 'yinwei-suoyi'], label: '因为…所以 · 虽然…但是' },
  baize: { slugs: ['chengyu-yongfa', 'zhengshi-koyu'], label: '成语 · 正式与口语' },
}

export const gramBossesZh = (quete: Parameters<typeof bossDuMonde>[1], voyage: Parameters<typeof bossDuMonde>[2]) => bossDuMonde('zh', quete, voyage, LESSONS)

/** Vide tant que le chinois n'est pas la langue apprise : le monde de cette langue n'est alors pas chargé. */
export const ZH_GRAM_BOSSES = BOOT_TARGET_LANG === 'zh' ? gramBossesZh(WORLD_QUETE, WORLD_VOYAGE) : []
