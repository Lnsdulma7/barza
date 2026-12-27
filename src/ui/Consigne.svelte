<script lang="ts">
  // Consigne d'exercice (v0.16.3, proposition B « Bulle de Barza » choisie par Léo le 2026-12-12) :
  // Barza pose la consigne dans sa bulle, en petit et gris clair ; la question reste seule, grande (classe .question).
  import type { Snippet } from 'svelte'
  import Cigogne from './Cigogne.svelte'
  import { frNb } from '../engine/histoires'
  import { lookLive } from './look'
  let { text, children }: { text?: string; children?: Snippet } = $props()
</script>

<div class="consigne">
  <span class="bird" aria-hidden="true"><Cigogne humeur="contente" taille={78} /></span>
  <span class="bulle" class:bulle-papier={$lookLive.bulle === 'papier'} class:bulle-brodee={$lookLive.bulle === 'brodee'} class:bulle-bois={$lookLive.bulle === 'bois'}>{#if children}{@render children()}{:else}{frNb(text ?? '')}{/if}</span>
</div>

<style>
  .consigne { display: flex; align-items: flex-end; gap: 8px; margin-top: 6px; }
  .bird { flex: none; display: block; line-height: 0; }
  .bulle { position: relative; background: var(--surface); border: 0; border-radius: 10px 12px 12px 3px; padding: 7px 12px; margin-bottom: 14px; font-family: var(--font-text); font-size: 14px; font-weight: 500; line-height: 1.35; color: var(--text-2); }
</style>
