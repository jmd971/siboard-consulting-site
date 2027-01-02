import type { Metadata } from "next";

import { CarteVoeux } from "./carte-voeux";

/* Carte de voeux 2027 envoyee par lien aux clients et partenaires.
   Hors index et hors sitemap : c'est un courrier, pas une page du site.
   L'image d'apercu du lien est le fichier opengraph-image.png voisin. */
export const metadata: Metadata = {
  title: "Meilleurs vœux 2027",
  description:
    "Jean-Marc Dolmare et Siboard Consulting vous souhaitent une très belle année 2027.",
  alternates: { canonical: "/voeux-2027" },
  robots: { index: false, follow: false },
  openGraph: {
    title: "Meilleurs vœux 2027, Siboard Consulting",
    description: "Une carte à ouvrir, avec le son.",
    url: "/voeux-2027",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Meilleurs vœux 2027, Siboard Consulting",
    description: "Une carte à ouvrir, avec le son.",
  },
};

export default function VoeuxPage() {
  return (
    <>
      {/* Le texte de la carte, pour les lecteurs d'ecran et les aperçus :
          le canvas ne porte aucun texte lisible par une machine. */}
      <div className="sr-only">
        <h1>{"Bonne année 2027"}</h1>
        <p>{"En 2027, plus aucune demande sans réponse."}</p>
        <p>
          {
            "Merci pour votre confiance en 2026. En 2027, faisons de l’IA et de l’automatisation un vrai accélérateur pour votre entreprise."
          }
        </p>
        <p>
          {
            "Que cette année vous apporte des clients, du temps et de beaux projets."
          }
        </p>
        <p>{"Jean-Marc Dolmare, fondateur de Siboard Consulting."}</p>
      </div>
      <CarteVoeux />
    </>
  );
}
