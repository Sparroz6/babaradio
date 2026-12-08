// Thème "Studio nuit" : sombre, les pochettes donnent la couleur.
export const couleurs = {
  fond: "#0B0B0F", // quasi-noir
  surface: "#17171D", // cartes, lignes
  surfaceHaute: "#22222A", // boutons, champs
  filet: "rgba(255,255,255,0.08)",
  texte: "#F5F5F7",
  gris: "#8E8E93",
  accent: "#FF2D55", // rose-rouge (like, actions)
};

// Espacements (échelle de 4)
export const espace = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };

// Rayons : un rôle chacun
export const rayon = { pochette: 14, carte: 22, pilule: 999 };

// Textes
export const texte = {
  grandTitre: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.8,
    color: couleurs.texte,
  },
  titre: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.4,
    color: couleurs.texte,
  },
  corps: { fontSize: 15, fontWeight: "600", color: couleurs.texte },
  secondaire: { fontSize: 13, color: couleurs.gris },
};
