"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import {
  DUREE,
  dessinerCarte,
  dessinerCouverture,
  type Ressources,
} from "./dessin";

/**
 * Carte de voeux 2027, plein ecran.
 *
 * La page vit sous le layout racine : la carte se pose par-dessus la
 * barre de navigation et le pied de page, en position fixe, pour rester
 * une carte et pas une page du site. Le destinataire touche pour ouvrir ;
 * c'est ce geste qui autorise la musique sur mobile.
 *
 * Mouvement reduit : on affiche directement la carte finie, sans
 * animation ni musique.
 */
export function CarteVoeux() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const debutRef = useRef<number | null>(null);
  const [ouverte, setOuverte] = useState(false);
  const [finie, setFinie] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const racine = getComputedStyle(document.documentElement);
    const ressources: Ressources = {
      titre: racine.getPropertyValue("--font-archivo").trim() || "sans-serif",
      texte: racine.getPropertyValue("--font-literata").trim() || "serif",
      photo: null,
    };
    // Le canvas ne declenche pas le chargement des polices : on le demande.
    void document.fonts.load(`800 40px ${ressources.titre}`);
    void document.fonts.load(`500 40px ${ressources.titre}`);
    void document.fonts.load(`400 40px ${ressources.texte}`);

    const photo = new Image();
    photo.onload = () => {
      ressources.photo = photo;
    };
    photo.src = "/images/fondateur.png";

    const reduit = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const ajuster = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * ratio);
      canvas.height = Math.round(window.innerHeight * ratio);
    };
    ajuster();
    window.addEventListener("resize", ajuster);

    const defilement = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let image = 0;
    let signalee = false;
    const signalerFin = () => {
      if (signalee) return;
      signalee = true;
      setOuverte(true);
      setFinie(true);
    };
    const boucle = (maintenant: number) => {
      const { width, height } = canvas;
      if (reduit) {
        dessinerCarte(ctx, width, height, DUREE, ressources);
        signalerFin();
      } else if (debutRef.current === null) {
        signalee = false;
        dessinerCouverture(ctx, width, height, maintenant / 1000, ressources);
      } else {
        const t = (maintenant - debutRef.current) / 1000;
        dessinerCarte(ctx, width, height, Math.min(t, DUREE), ressources);
        if (t >= DUREE) signalerFin();
        else signalee = false;
      }
      image = requestAnimationFrame(boucle);
    };
    image = requestAnimationFrame(boucle);

    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("resize", ajuster);
      document.body.style.overflow = defilement;
    };
  }, []);

  const ouvrir = () => {
    debutRef.current = performance.now();
    setOuverte(true);
    setFinie(false);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      // Le navigateur peut refuser la lecture : la carte reste lisible sans son.
      audio.play().catch(() => undefined);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background">
      <canvas
        ref={canvasRef}
        aria-hidden
        className="block h-full w-full"
      />

      {!ouverte && (
        <button
          type="button"
          onClick={ouvrir}
          className="absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring"
        >
          <span className="sr-only">
            {"Ouvrir la carte de vœux, avec le son"}
          </span>
        </button>
      )}

      {finie && (
        <div className="absolute inset-x-0 bottom-0 flex gap-3 border-t border-border bg-background/95 p-3 sm:justify-end">
          <button
            type="button"
            onClick={ouvrir}
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg border border-border bg-background px-4 text-base font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:flex-none"
          >
            Revoir
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-foreground px-4 text-base font-medium text-background hover:bg-foreground/85 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:flex-none"
          >
            Voir le site
          </Link>
        </div>
      )}

      <audio ref={audioRef} src="/voeux-2027/musique.mp3" preload="auto" />
    </div>
  );
}
