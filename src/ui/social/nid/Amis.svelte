<script lang="ts">
  // Onglet Amis : « Le nid » (choix de Léo).
  import { t } from '../../../i18n'
  import { AMIS, type AmiId } from '../../../engine/social-exemples'
  import Avatar from '../Avatar.svelte'
  import BoutonAjouter from '../BoutonAjouter.svelte'
  import Entete from '../Entete.svelte'
  import Onglets from '../Onglets.svelte'
  import CarteAmi from './CarteAmi.svelte'
  import FicheAmi from './FicheAmi.svelte'
  import Nid from './Nid.svelte'
  import { nomDeLangue, nouvelle } from './textes'

  let choisi = $state<AmiId>('ana')
  let fiche = $state(false)

  const SEMAINE = [
    { ami: AMIS.mihai, texte: t('socialNid.histoire', { nom: AMIS.mihai.nom }), mot: AMIS.mihai.bravos[0] },
    { ami: AMIS.ines, texte: nouvelle(AMIS.ines), mot: AMIS.ines.bravos[1] },
  ]
  let envoyes = $state<string[]>([])
</script>

<Entete titre={t('social.titre')}>
  {#snippet action()}<BoutonAjouter />{/snippet}
</Entete>
<Onglets actif="amis" />
<Nid amis={['mihai', 'ines', 'ana', 'tomas']} {choisi} bulle={AMIS[choisi].bulle} onchoisir={(a) => (choisi = a)} />
<div class="corps sous-nid">
  <CarteAmi ami={choisi} onfiche={() => (fiche = true)} />
  <h2 class="titre">{t('socialNid.semaine')}</h2>
  <div class="carte">
    {#each SEMAINE as { ami, texte, mot } (ami.id)}
      <div class="li">
        <Avatar foulard={ami.foulard} />
        <span class="g"><b>{texte}</b><small>{nomDeLangue(ami.langue)}</small></span>
        <button class="mot" lang={ami.langue} class:on={envoyes.includes(ami.id)} aria-pressed={envoyes.includes(ami.id)} onclick={() => (envoyes = envoyes.includes(ami.id) ? envoyes.filter((x) => x !== ami.id) : [...envoyes, ami.id])}>{mot}</button>
      </div>
    {/each}
  </div>
  <a class="btn secondary block inviter" href="#/social/inviter">{t('socialNid.inviter')}</a>
  <p class="note">{t('social.apercuTexte')}</p>
</div>
{#if fiche}<FicheAmi ami={choisi} onfermer={() => (fiche = false)} />{/if}
