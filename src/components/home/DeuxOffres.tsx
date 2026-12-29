import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { EnTete, Monte } from "@/components/home/Mouvement";

const OFFRES = [
  {
    badge: "Pour les TPE et PME qui perdent des leads ou du temps",
    title: "L’État des lieux, puis les systèmes",
    description:
      "On commence toujours par regarder comment vous travaillez vraiment, de la première demande d’un client jusqu’à la facture encaissée. On chiffre ce que vous perdez avec vos chiffres à vous. Ensuite seulement, on installe ce que le constat a désigné.",
    points: [
      "Le diagnostic écrit, chiffré en euros et en heures, à partir de vos données",
      "Cinq systèmes prescrits selon ce qu’on trouve, jamais choisis dans un catalogue",
      "Le logiciel sur mesure quand aucun outil du marché ne convient",
    ],
    cta: { href: "/etat-des-lieux", label: "Commencer par l’état des lieux" },
  },
] as const;

export function DeuxOffres() {
  return (
    <section className="container-page py-16 sm:py-20">
      <EnTete>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground">
          02 — La méthode
        </p>
        <p className="text-[11px] text-muted-foreground">Un seul interlocuteur</p>
      </EnTete>

      <Monte className="mt-12 max-w-2xl">
        <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
          On regarde, on installe, on suit.
        </h2>
        <p className="prose-report mt-5 text-pretty text-muted-foreground">
          Nous suivons le parcours réel de votre activité et chiffrons ce qui se perd. Nous
          installons ensuite ce que le constat a désigné, puis nous le suivons avec vous. La même
          personne signe le constat et construit la réponse.
        </p>
      </Monte>

      <div className="mt-14 grid gap-x-12 gap-y-14 max-w-2xl">
        {OFFRES.map((offre, i) => (
          <article
            key={offre.title}
            className="border-t-2 border-rule-strong pt-8"
          >
            <Monte delai={i * 0.15}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              {offre.badge}
            </p>
            <h3 className="mt-4 text-balance text-2xl font-extrabold tracking-tight sm:text-3xl">
              {offre.title}
            </h3>
            <p className="prose-report mt-5 text-pretty text-muted-foreground">
              {offre.description}
            </p>

            <ul className="mt-8">
              {offre.points.map((point) => (
                <li
                  key={point}
                  className="border-t border-rule py-3.5 text-pretty text-[15px] leading-snug text-foreground/90 last:border-b"
                >
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                href={offre.cta.href}
                className="group inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-foreground underline-offset-4 transition-colors hover:text-accent-strong hover:underline"
              >
                {offre.cta.label}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            </Monte>
          </article>
        ))}
      </div>
    </section>
  );
}
