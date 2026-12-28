// The BUILT-IN text of the legal documents (2026-12-28), in both languages.
//
// This is what a document's page shows until staff publish a version from
// the dashboard (/interne/documents-legaux), and what the editor is filled
// with the first time. Nobody is ever asked to accept a built-in text: the
// acceptance starts with the first PUBLISHED version.
//
// THE TWO TERMS, THE PRIVACY POLICY AND THE LEGAL NOTICE ARE PLACEHOLDERS.
// Their real text is counsel's to write; what is here says so plainly and
// commits OSI to nothing. The cookie page is real: it lists what the code
// sets.
//
// The body format is the one of src/lib/legal.ts (`parseLegalBody`).

import type { LegalDocumentKey } from "@/lib/legal";

export type LegalText = { title: string; body: string };

const PROVISIONAL_FR =
  "Ce document est une version provisoire. Son texte définitif est en cours de rédaction par le service juridique d’OSI. Lorsqu’il sera publié, il vous sera présenté et votre acceptation vous sera demandée.";
const PROVISIONAL_EN =
  "This document is a provisional version. Its final text is being written by OSI’s legal department. When it is published, it will be shown to you and your acceptance will be asked.";

export const DEFAULT_LEGAL_TEXT: Record<LegalDocumentKey, { fr: LegalText; en: LegalText }> = {
  terms_client: {
    fr: {
      title: "Contrat de service — client",
      body: `Les conditions qui encadrent l’utilisation d’OSI par une entreprise qui achète.

## Version provisoire

${PROVISIONAL_FR}

## Ce que le texte définitif couvrira

- Le mandat d’OSI et les services inclus et exclus.
- Les frais de service et les modalités de paiement.
- Les responsabilités de chaque partie et leurs limites.
- La confidentialité des renseignements échangés sur la plateforme.
- La durée du contrat, sa résiliation et le droit applicable.`,
    },
    en: {
      title: "Service contract — client",
      body: `The terms that govern the use of OSI by a business that buys.

## Provisional version

${PROVISIONAL_EN}

## What the final text will cover

- OSI’s mandate and the services included and excluded.
- Service fees and payment terms.
- Each party’s responsibilities and their limits.
- The confidentiality of information exchanged on the platform.
- The contract’s duration, its termination and the governing law.`,
    },
  },
  terms_supplier: {
    fr: {
      title: "Contrat de service — fournisseur",
      body: `Les conditions qui encadrent l’utilisation d’OSI par une entreprise qui répond à des demandes de soumission.

## Version provisoire

${PROVISIONAL_FR}

## Ce que le texte définitif couvrira

- Le rôle d’OSI entre le fournisseur et l’acheteur.
- Les engagements pris en déposant une offre.
- La confidentialité des demandes reçues et des offres déposées.
- Les responsabilités de chaque partie et leurs limites.
- La durée du contrat, sa résiliation et le droit applicable.`,
    },
    en: {
      title: "Service contract — supplier",
      body: `The terms that govern the use of OSI by a business that answers requests for quotes.

## Provisional version

${PROVISIONAL_EN}

## What the final text will cover

- OSI’s role between the supplier and the buyer.
- The commitments made by submitting an offer.
- The confidentiality of requests received and offers submitted.
- Each party’s responsibilities and their limits.
- The contract’s duration, its termination and the governing law.`,
    },
  },
  privacy: {
    fr: {
      title: "Politique de confidentialité",
      body: `Comment OSI recueille, utilise et protège les renseignements personnels des personnes qui utilisent la plateforme.

## Version provisoire

${PROVISIONAL_FR}

## Ce que le texte définitif couvrira

- Les renseignements recueillis et les raisons de leur collecte.
- Les fournisseurs de services qui les traitent et les pays où ils le font.
- Les durées de conservation.
- Vos droits d’accès, de rectification et de retrait, et la façon de les exercer.
- Le nom et les coordonnées de la personne responsable de la protection des renseignements personnels.

## Ce que vous pouvez déjà faire

- Supprimer votre compte : Paramètres, onglet Profil.
- Régler vos notifications : Paramètres, onglet Notifications.
- Consulter les témoins utilisés par le site : page « Témoins ».`,
    },
    en: {
      title: "Privacy policy",
      body: `How OSI collects, uses and protects the personal information of the people who use the platform.

## Provisional version

${PROVISIONAL_EN}

## What the final text will cover

- The information collected and why it is collected.
- The service providers that process it and the countries where they do.
- Retention periods.
- Your rights of access, correction and withdrawal, and how to exercise them.
- The name and contact details of the person responsible for the protection of personal information.

## What you can already do

- Delete your account: Settings, Profile tab.
- Set your notifications: Settings, Notifications tab.
- See the cookies the site uses: the “Cookies” page.`,
    },
  },
  cookies: {
    fr: {
      title: "Témoins (cookies)",
      body: `Ce site n’utilise que les témoins nécessaires à son fonctionnement. Il n’utilise aucun témoin de publicité ni de mesure d’audience.

## Les témoins que le site dépose

- **Session de connexion** — vous garde connecté d’une page à l’autre. Déposé seulement après une connexion. Durée : jusqu’à la déconnexion ou l’expiration de la session.
- **osi-lang** — retient la langue choisie, français ou anglais. Durée : 12 mois.
- **osi-design** — retient le thème choisi, clair ou sombre. Durée : 12 mois.
- **osi-cookie-notice** — retient que l’avis sur les témoins a été fermé, pour ne plus l’afficher. Durée : 12 mois.

## Pourquoi aucun choix ne vous est demandé

Ces témoins sont indispensables : sans eux, la connexion et vos préférences d’affichage ne fonctionneraient pas. Ils ne servent ni à vous suivre d’un site à l’autre ni à établir un profil.

Si le site utilise un jour des témoins de mesure d’audience ou de publicité, ils seront désactivés par défaut et votre accord vous sera demandé avant tout dépôt.

## Supprimer les témoins

Vous pouvez supprimer les témoins dans les réglages de votre navigateur. Supprimer le témoin de session vous déconnecte.`,
    },
    en: {
      title: "Cookies",
      body: `This site uses only the cookies it needs to work. It uses no advertising cookie and no audience measurement cookie.

## The cookies the site sets

- **Sign-in session** — keeps you signed in from one page to the next. Set only after you sign in. Duration: until you sign out or the session expires.
- **osi-lang** — remembers the language you chose, French or English. Duration: 12 months.
- **osi-design** — remembers the theme you chose, light or dark. Duration: 12 months.
- **osi-cookie-notice** — remembers that the cookie notice was closed, so it is not shown again. Duration: 12 months.

## Why you are not asked to choose

These cookies are essential: without them, signing in and your display preferences would not work. They are not used to follow you from site to site or to build a profile.

If the site ever uses audience measurement or advertising cookies, they will be off by default and your agreement will be asked before any is set.

## Deleting cookies

You can delete cookies in your browser’s settings. Deleting the session cookie signs you out.`,
    },
  },
  legal_notice: {
    fr: {
      title: "Mentions légales",
      body: `Qui exploite ce site et comment le joindre.

## Version provisoire

Cette page est en cours de rédaction. La raison sociale, le numéro d’entreprise, l’adresse et les coordonnées de contact de l’exploitant y seront publiés.`,
    },
    en: {
      title: "Legal notice",
      body: `Who operates this site and how to reach them.

## Provisional version

This page is being written. The operator’s legal name, business number, address and contact details will be published here.`,
    },
  },
};
