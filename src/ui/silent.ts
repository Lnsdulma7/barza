// Réglage « Sans écoute ni oral » (settings.silent, Storklang v3), lu en direct par les écrans qui choisissent un jeu.
import { liveQuery } from 'dexie'
import { db } from '../db/db'

export const silentLive = () => liveQuery(async () => (await db.settings.get('me'))?.silent === true)
