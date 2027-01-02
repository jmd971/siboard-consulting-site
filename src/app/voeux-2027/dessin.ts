/**
 * Dessin de la carte de voeux 2027, image par image.
 *
 * Tout est fonction du temps `t` en secondes : la meme fonction sert a
 * l'animation dans la page et au rendu d'une image fixe (apercu de
 * partage, mouvement reduit). Aucune dependance, un seul canvas 2D.
 *
 * Couleurs reprises des tokens de globals.css. Le vermillon vif ne sert
 * qu'aux grands titres et au fil ; tout texte sous 24 px passe en
 * vermillon texte pour tenir le contraste.
 */

export const DUREE = 15;

export interface Ressources {
  /** Pile de polices des titres, lue sur --font-archivo. */
  titre: string;
  /** Pile de polices du texte courant, lue sur --font-literata. */
  texte: string;
  /** Portrait du fondateur, ou null tant qu'il n'est pas charge. */
  photo: CanvasImageSource | null;
}

const PAPIER = "#F9F6F2";
const ENCRE = "#19120E";
const VERMILLON = "#CC2C05";
const VERMILLON_TEXTE = "#A8260A";
const SOURDINE = "#5F5651";
const FILET = "#D8D3CF";

const ETAPES = ["DEMANDE", "RÉPONSE", "DEVIS", "COMMANDE", "DOSSIER", "FACTURE"];
const MESSAGE =
  "Merci pour votre confiance en 2026. En 2027, faisons de l’IA et de l’automatisation un vrai accélérateur pour votre entreprise.";
const SOUHAIT =
  "Que cette année vous apporte des clients, du temps et de beaux projets.";
const DESTINATAIRES = "À NOS CLIENTS ET PARTENAIRES";

type Ctx = CanvasRenderingContext2D;

interface Cadre {
  portrait: boolean;
  /** Unite de mise en page : 1 sur une base 1080 x 1920 ou 1920 x 1080. */
  u: number;
  bx: number;
  by: number;
  bw: number;
  bh: number;
}

const borne = (v: number) => Math.max(0, Math.min(1, v));
const lisse = (v: number) => {
  const c = borne(v);
  return c * c * (3 - 2 * c);
};
/** Progression adoucie de 0 a 1 entre les instants a et b. */
const entre = (t: number, a: number, b: number) => lisse((t - a) / (b - a));

function cadre(W: number, H: number): Cadre {
  const portrait = H > W;
  const u = portrait
    ? Math.min(W / 1080, H / 1920)
    : Math.min(W / 1920, H / 1080);
  const bw = (portrait ? 910 : 1680) * u;
  const bh = (portrait ? 1740 : 900) * u;
  return { portrait, u, bw, bh, bx: (W - bw) / 2, by: (H - bh) / 2 };
}

function trait(x: Ctx, x0: number, y0: number, x1: number, y1: number) {
  x.beginPath();
  x.moveTo(x0, y0);
  x.lineTo(x1, y1);
  x.stroke();
}

function largeurEspacee(x: Ctx, s: string, espace: number) {
  let w = -espace;
  for (const c of s) w += x.measureText(c).width + espace;
  return w;
}

/** Texte interlettre, caractere par caractere : letterSpacing du canvas
    n'est pas disponible sur tous les Safari encore en service. */
function texteEspace(
  x: Ctx,
  s: string,
  px: number,
  y: number,
  espace: number,
  aDroite = false,
) {
  let pos = aDroite ? px - largeurEspacee(x, s, espace) : px;
  x.textAlign = "left";
  for (const c of s) {
    x.fillText(c, pos, y);
    pos += x.measureText(c).width + espace;
  }
}

function couper(x: Ctx, s: string, max: number) {
  const lignes: string[] = [];
  let ligne = "";
  for (const mot of s.split(" ")) {
    const essai = ligne ? `${ligne} ${mot}` : mot;
    if (x.measureText(essai).width > max && ligne) {
      lignes.push(ligne);
      ligne = mot;
    } else {
      ligne = essai;
    }
  }
  lignes.push(ligne);
  return lignes;
}

/** Corps reduit si besoin pour que la ligne la plus large tienne dans
    `max`. Archivo 800 est large : sans ce garde-fou les titres debordent
    sur les ecrans etroits. */
function corpsAjuste(
  x: Ctx,
  lignes: string[],
  max: number,
  corps: number,
  police: string,
) {
  x.font = `800 ${corps}px ${police}`;
  const large = Math.max(...lignes.map((l) => x.measureText(l).width));
  return large > max ? (corps * max) / large : corps;
}

/* Logo : meme trace que SiboardLogomark (viewBox 100), meme wordmark. */
const ARC_LOGO = "M 82 50 A 32 32 0 1 1 68 18";

function largeurLogo(x: Ctx, s: number, r: Ressources) {
  x.font = `800 ${s * 0.53}px ${r.titre}`;
  return s * 1.31 + largeurEspacee(x, "SIBOARD", -s * 0.021);
}

function logo(x: Ctx, px: number, y: number, s: number, r: Ressources) {
  x.save();
  x.translate(px, y - s / 2);
  x.scale(s / 100, s / 100);
  x.lineCap = "round";
  x.lineWidth = 7;
  x.strokeStyle = ENCRE;
  x.stroke(new Path2D(ARC_LOGO));
  x.fillStyle = VERMILLON;
  x.beginPath();
  x.arc(68, 18, 8, 0, 7);
  x.fill();
  x.fillStyle = ENCRE;
  x.beginPath();
  x.arc(50, 50, 12, 0, 7);
  x.fill();
  x.restore();

  x.save();
  x.textBaseline = "alphabetic";
  x.fillStyle = ENCRE;
  x.font = `800 ${s * 0.53}px ${r.titre}`;
  texteEspace(x, "SIBOARD", px + s * 1.31, y + s * 0.1, -s * 0.021);
  x.fillStyle = SOURDINE;
  x.font = `400 ${s * 0.28}px ${r.titre}`;
  texteEspace(x, "consulting", px + s * 1.32, y + s * 0.43, s * 0.05);
  x.restore();
}

function papier(x: Ctx, W: number, H: number, g: Cadre) {
  x.fillStyle = PAPIER;
  x.fillRect(0, 0, W, H);
  x.strokeStyle = "rgba(25,18,14,.035)";
  x.lineWidth = 1;
  const pas = 36 * g.u;
  for (let y = (H / 2) % pas; y < H; y += pas) trait(x, 0, y, W, y);
}

function entete(x: Ctx, g: Cadre, t: number, r: Ressources) {
  const { u, bx, by, bw, bh, portrait } = g;
  const a = entre(t, 0.3, 1.2);
  x.save();
  x.globalAlpha = a;
  logo(x, bx, by + 46 * u, (portrait ? 76 : 70) * u, r);
  x.textBaseline = "middle";
  x.fillStyle = ENCRE;
  x.font = `500 ${(portrait ? 22 : 21) * u}px ${r.titre}`;
  texteEspace(x, "VŒUX 2027", bx + bw, by + 46 * u, 5 * u, true);
  x.strokeStyle = FILET;
  x.lineWidth = 2 * u;
  trait(x, bx, by + 112 * u, bx + bw * a, by + 112 * u);
  trait(x, bx, by + bh - 70 * u, bx + bw * a, by + bh - 70 * u);
  x.fillStyle = SOURDINE;
  x.font = `500 ${(portrait ? 24 : 22) * u}px ${r.titre}`;
  x.textAlign = "left";
  x.fillText("Pointe-à-Pitre · Paris", bx, by + bh - 30 * u);
  x.textAlign = "right";
  x.fillText("siboard-consulting.fr", bx + bw, by + bh - 30 * u);
  x.restore();
}

/** Premier temps : le parcours d'une demande, le motif de l'accueil. */
function parcours(x: Ctx, g: Cadre, t: number, r: Ressources) {
  const o = 1 - entre(t, 5.0, 5.7);
  if (o <= 0) return;
  const { u, bx, by, bw, portrait } = g;
  const n = ETAPES.length;
  const y0 = by + (portrait ? 330 : 250) * u;
  const nx = (i: number) => bx + 14 * u + ((bw - 28 * u) * i) / (n - 1);
  const avance = borne((t - 1.0) / 3.0);

  x.save();
  x.globalAlpha = o;
  x.translate(0, -(1 - o) * 40 * u);
  x.strokeStyle = FILET;
  x.lineWidth = 3 * u;
  trait(x, nx(0), y0, nx(n - 1), y0);
  if (avance > 0) {
    x.strokeStyle = VERMILLON;
    x.lineWidth = 5 * u;
    x.lineCap = "round";
    trait(x, nx(0), y0, nx(0) + (nx(n - 1) - nx(0)) * avance, y0);
  }
  x.textBaseline = "middle";
  for (let i = 0; i < n; i++) {
    const atteint = entre(avance, i / (n - 1) - 0.03, i / (n - 1) + 0.05);
    const a = nx(i);
    const plein = atteint > 0.5;
    const teinte = i === n - 1 ? VERMILLON : ENCRE;
    x.beginPath();
    x.arc(a, y0, (13 + 5 * atteint) * u, 0, 7);
    x.fillStyle = plein ? teinte : PAPIER;
    x.fill();
    x.lineWidth = 3 * u;
    x.strokeStyle = plein ? teinte : "#B9B1A7";
    x.stroke();
    x.fillStyle = plein ? ENCRE : SOURDINE;
    x.font = `500 ${(portrait ? 19 : 20) * u}px ${r.titre}`;
    const w = largeurEspacee(x, ETAPES[i], 2.5 * u);
    const gauche = Math.min(Math.max(a - w / 2, bx), bx + bw - w);
    texteEspace(x, ETAPES[i], gauche, y0 + 54 * u, 2.5 * u);
    x.fillStyle = SOURDINE;
    x.font = `500 ${(portrait ? 17 : 18) * u}px ${r.titre}`;
    x.textAlign = "center";
    x.fillText(`0${i + 1}`, a, y0 - 46 * u);
  }

  const lignes: Array<[string, string, number]> = portrait
    ? [
        ["En 2027,", ENCRE, 1.6],
        ["plus aucune", ENCRE, 2.3],
        ["demande", ENCRE, 2.3],
        ["sans réponse.", VERMILLON, 3.2],
      ]
    : [
        ["En 2027,", ENCRE, 1.6],
        ["plus aucune demande", ENCRE, 2.3],
        ["sans réponse.", VERMILLON, 3.2],
      ];
  const corps = corpsAjuste(
    x,
    lignes.map(([texte]) => texte),
    bw - 8 * u,
    (portrait ? 146 : 134) * u,
    r.titre,
  );
  let y = by + (portrait ? 680 : 490) * u;
  x.textAlign = "left";
  x.textBaseline = "alphabetic";
  x.font = `800 ${corps}px ${r.titre}`;
  for (const [texte, teinte, depart] of lignes) {
    const q = entre(t, depart, depart + 0.8);
    x.globalAlpha = o * q;
    x.fillStyle = teinte;
    x.fillText(texte, bx - 4 * u, y + (1 - q) * 34 * u);
    y += corps * 1.04;
  }
  x.restore();
}

/** Le millesime : le 6 de 2026 roule et laisse la place au 7. */
function millesime(
  x: Ctx,
  px: number,
  y: number,
  corps: number,
  t: number,
  r: Ressources,
) {
  x.font = `800 ${corps}px ${r.titre}`;
  x.textAlign = "left";
  x.textBaseline = "alphabetic";
  x.fillStyle = VERMILLON;
  x.fillText("202", px, y);
  const w = x.measureText("202").width;
  const chiffre = x.measureText("7").width * 1.2;
  const roule = entre(t, 7.2, 8.1);
  x.save();
  x.beginPath();
  x.rect(px + w - 4, y - corps * 0.755, chiffre + 8, corps * 0.785);
  x.clip();
  x.fillText("6", px + w, y - roule * corps);
  x.fillText("7", px + w, y + (1 - roule) * corps);
  x.restore();
}

function signature(x: Ctx, g: Cadre, px: number, y: number, r: Ressources) {
  const { u, portrait } = g;
  const R = (portrait ? 84 : 74) * u;
  const cx = px + R;
  const rad = Math.PI / 180;
  if (r.photo) {
    x.save();
    x.beginPath();
    x.arc(cx, y, R, 0, 7);
    x.clip();
    x.drawImage(r.photo, cx - R, y - R, 2 * R, 2 * R);
    x.restore();
  }
  x.beginPath();
  x.arc(cx, y, R + 5 * u, 0, 7);
  x.strokeStyle = ENCRE;
  x.lineWidth = 3 * u;
  x.stroke();
  x.fillStyle = VERMILLON;
  x.beginPath();
  x.arc(
    cx + (R + 5 * u) * Math.cos(-50 * rad),
    y + (R + 5 * u) * Math.sin(-50 * rad),
    11 * u,
    0,
    7,
  );
  x.fill();
  x.lineWidth = 4 * u;
  x.strokeStyle = PAPIER;
  x.stroke();

  const tx = px + 2 * R + 30 * u;
  x.textAlign = "left";
  x.textBaseline = "alphabetic";
  x.fillStyle = ENCRE;
  x.font = `800 ${(portrait ? 46 : 40) * u}px ${r.titre}`;
  x.fillText("Jean-Marc Dolmare", tx, y - 4 * u);
  x.fillStyle = SOURDINE;
  x.font = `500 ${(portrait ? 25 : 23) * u}px ${r.titre}`;
  x.fillText("Fondateur, Siboard Consulting", tx, y + (portrait ? 36 : 32) * u);
}

/** Second temps : les voeux, le message et la signature. */
function voeux(x: Ctx, g: Cadre, t: number, r: Ressources) {
  if (entre(t, 5.5, 6.3) <= 0) return;
  const { u, bx, by, bw, bh, portrait } = g;
  const apparait = (depart: number, dessiner: () => void) => {
    const q = entre(t, depart, depart + 0.9);
    if (q <= 0) return;
    x.save();
    x.globalAlpha = q;
    x.translate(0, (1 - q) * 30 * u);
    dessiner();
    x.restore();
  };
  const corpsMessage = (portrait ? 46 : 37) * u;
  const interMessage = corpsMessage * 1.52;
  const corpsSouhait = (portrait ? 46 : 39) * u;
  const interSouhait = corpsSouhait * 1.22;
  const gauche = () => {
    x.textAlign = "left";
    x.textBaseline = "alphabetic";
  };

  const y = by + (portrait ? 232 : 196) * u;
  const colonne = portrait ? bx : bx + bw * 0.555;
  const largeur = portrait ? bw : bw * 0.445;
  const hautMessage = portrait ? y + 670 * u : y + 80 * u;
  // Colonne des titres : toute la largeur en portrait, la partie gauche
  // du filet vertical en paysage.
  const largeurTitres = (portrait ? bw : bw * 0.555 - 90 * u) - 8 * u;
  const corpsTitre = corpsAjuste(
    x,
    ["Bonne année"],
    largeurTitres,
    (portrait ? 150 : 142) * u,
    r.titre,
  );
  const corpsAnnee = corpsAjuste(x, ["2027"], largeurTitres, 350 * u, r.titre);

  apparait(5.9, () => {
    x.fillStyle = VERMILLON_TEXTE;
    x.font = `500 ${(portrait ? 21 : 20) * u}px ${r.titre}`;
    x.textBaseline = "middle";
    texteEspace(x, DESTINATAIRES, bx, y, 3.5 * u);
  });
  apparait(6.2, () => {
    x.fillStyle = ENCRE;
    x.font = `800 ${corpsTitre}px ${r.titre}`;
    gauche();
    x.fillText("Bonne année", bx - 6 * u, y + (portrait ? 190 : 180) * u);
  });
  apparait(6.7, () =>
    millesime(x, bx - 10 * u, y + 500 * u, corpsAnnee, t, r),
  );

  x.font = `400 ${corpsMessage}px ${r.texte}`;
  const lignesMessage = couper(x, MESSAGE, largeur);
  apparait(8.3, () => {
    if (!portrait) {
      x.strokeStyle = FILET;
      x.lineWidth = 2 * u;
      trait(x, colonne - 50 * u, y + 40 * u, colonne - 50 * u, by + bh - 120 * u);
    }
    x.fillStyle = SOURDINE;
    x.font = `400 ${corpsMessage}px ${r.texte}`;
    gauche();
    lignesMessage.forEach((l, i) =>
      x.fillText(l, colonne, hautMessage + i * interMessage),
    );
  });

  const hautSouhait =
    hautMessage + lignesMessage.length * interMessage + (portrait ? 50 : 34) * u;
  x.font = `800 ${corpsSouhait}px ${r.titre}`;
  const lignesSouhait = couper(x, SOUHAIT, largeur);
  apparait(9.4, () => {
    x.fillStyle = ENCRE;
    x.font = `800 ${corpsSouhait}px ${r.titre}`;
    gauche();
    lignesSouhait.forEach((l, i) =>
      x.fillText(l, colonne, hautSouhait + i * interSouhait),
    );
  });
  apparait(10.2, () =>
    signature(x, g, colonne, by + bh - (portrait ? 210 : 190) * u, r),
  );
}

/** Dessine la carte a l'instant t, de 0 a DUREE secondes. */
export function dessinerCarte(
  x: Ctx,
  W: number,
  H: number,
  t: number,
  r: Ressources,
) {
  const g = cadre(W, H);
  papier(x, W, H, g);
  entete(x, g, t, r);
  parcours(x, g, t, r);
  voeux(x, g, t, r);
}

/** Ecran d'attente avant l'ouverture. `maintenant` en secondes. */
export function dessinerCouverture(
  x: Ctx,
  W: number,
  H: number,
  maintenant: number,
  r: Ressources,
) {
  const g = cadre(W, H);
  const { u, portrait } = g;
  const s = (portrait ? 120 : 110) * u;
  papier(x, W, H, g);
  logo(x, (W - largeurLogo(x, s, r)) / 2, H * 0.42, s, r);
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = ENCRE;
  x.font = `800 ${(portrait ? 58 : 52) * u}px ${r.titre}`;
  x.fillText("Vos vœux 2027", W / 2, H * 0.42 + 190 * u);
  x.globalAlpha = 0.6 + 0.4 * Math.sin(maintenant * 2.2);
  x.fillStyle = VERMILLON_TEXTE;
  x.font = `500 ${(portrait ? 30 : 26) * u}px ${r.titre}`;
  x.fillText("Touchez pour ouvrir, avec le son", W / 2, H * 0.42 + 270 * u);
  x.globalAlpha = 1;
}
