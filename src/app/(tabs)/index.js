import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { couleurs, rayon, texte } from "../../theme";

const verre = isLiquidGlassAvailable();

// Chaque genre a son thème de couleurs
const GENRES = [
  {
    id: 464,
    nom: "Metal",
    liste: true, // affiche MA_LISTE au lieu du classement Deezer
    couleurs: {
      fond: "#0B0B0F",
      carte: "#17171D",
      accent: "#FF2D55", // rose-rouge
      texte: "#F5F5F7",
      secondaire: "#8E8E93",
      texteBouton: "#ffffff",
    },
  },
  {
    id: 173,
    nom: "Jeux Vidéo/Films",
    couleurs: {
      fond: "#0B0B0F",
      carte: "#17171D",
      accent: "#30D158", // vert
      texte: "#F5F5F7",
      secondaire: "#8E8E93",
      texteBouton: "#000000",
    },
  },
  {
    id: 152,
    nom: "Rock",
    couleurs: {
      fond: "#0B0B0F",
      carte: "#17171D",
      accent: "#0A84FF", // bleu
      texte: "#F5F5F7",
      secondaire: "#8E8E93",
      texteBouton: "#ffffff",
    },
  },
];

// Ajoute ici d'autres albums
const MA_LISTE = [
  { titre: "The Sanguinary Impetus", artiste: "Defeated Sanity" },
  { titre: "reign supreme", artiste: "dying fetus" },
  { titre: "Gore Metal", artiste: "Exhumed" },
  { titre: "Code red", artiste: "sodom" },
  { titre: "Re-Animated Dead Flesh", artiste: "Mortician" },
  { titre: "Chainsaw Dismemberment", artiste: "Mortician" },
  { titre: "sublime dementia", artiste: "loudblast" },
  { titre: "Axis Mundi", artiste: "Imminence" },
  { titre: "Back from the dead", artiste: "obituary" },
  { titre: "Altar Of Madness", artiste: "Morbid angel" },
  { titre: "black metal", artiste: "venom" },
  { titre: "Toxicity", artiste: "System of a Down" },
  { titre: "Mezmerize", artiste: "System of a Down" },
  { titre: "Blessed are the sick", artiste: "Morbid angel" },
  { titre: "Butchered at birth", artiste: "Cannibal corpse" },
  { titre: "Tapping the vein", artiste: "Sodom" },
  { titre: "Eaten back to life", artiste: "Cannibal corpse" },
  { titre: "conceived in sewage", artiste: "devourment" },
  { titre: "molesting the decapitated", artiste: "devourment" },
  { titre: "nightmare", artiste: "avenged sevenfold" },
  { titre: "hail to the king", artiste: "avenged sevenfold" },
  { titre: "Overtures Of Blasphemy", artiste: "deicide" },
  { titre: "Chaos AD", artiste: "sepultura" },
  { titre: "hypnotize", artiste: "system of a down" },
  { titre: "Epidemic of Violence", artiste: "demolition hammer" },
  { titre: "from zero", artiste: "linkin park" },
  { titre: "minutes to midnight", artiste: "linkin park" },
  { titre: "Scream bloody gore", artiste: "death" },
  { titre: "Spiritual Healing", artiste: "death" },
  { titre: "Like An Ever Flowing Stream", artiste: "dismember" },
  { titre: "Death Shall Rise", artiste: "Cancer" },
  { titre: "Surgical Steel", artiste: "carcass" },
  { titre: "Symphonies of sickness", artiste: "carcass" },
  { titre: "swarm", artiste: "torture killer" },
  { titre: "Meteora" },
  { titre: "frozen in time", artiste: "obituary" },
  { titre: "slowly we rot", artiste: "obituary" },
  { titre: "Xecutioner's Return", artiste: "obituary" },
  { titre: "Nightmares Made Flesh", artiste: "BloodBath" },
  { titre: "paranoid", artiste: "black sabbath" },
  { titre: "Sempiternal", artiste: "bring me the horizon" },
  { titre: "rage against the machine", artiste: "rage against the machine" },
  { titre: "human waste", artiste: "Suffocation" },
  { titre: "Pierced from Within", artiste: "suffocation" },
  { titre: "nevermind", artiste: "nirvana" },
  { titre: "evil empire", artiste: "rage against the machine" },
  { titre: "Hybrid Theory", artiste: "linkin park" },
  { titre: "Maximum Violence", artiste: "Six Feet Under" },
  { titre: "Haunted", artiste: "Six Feet Under" },
  { titre: "Hacked up for Barbeque", artiste: "Mortician" },
  { titre: "Ride the Lightning", artiste: "Metallica" },
  { titre: "Count your blessings", artiste: "bring me the horizon" },
  { titre: "Master of Puppets", artiste: "Metallica" },
  { titre: "Dr. Feelgood", artiste: "Mötley Crüe" },
  { titre: "she lay gutted", artiste: "disgorge" },
  { titre: "cranial impalement", artiste: "disgorge" },
  { titre: "Shout at the devil", artiste: "Mötley Crüe" },
  { titre: "slippery when wet", artiste: "bon jovi" },
  { titre: "holy diver", artiste: "dio" },
  { titre: "seventh star", artiste: "black sabbath" },
];

const PAGE = 25;

// Cherche chaque album de MA_LISTE sur Deezer (premier résultat)
async function chargerListe() {
  const resultats = await Promise.all(
    MA_LISTE.map(async (a) => {
      const q = a.artiste
        ? `album:"${a.titre}" artist:"${a.artiste}"`
        : `album:"${a.titre}"`;
      try {
        const r = await fetch(
          `https://api.deezer.com/search/album?q=${encodeURIComponent(q)}&limit=1`,
        );
        const d = await r.json();
        return d.data?.[0] ?? null;
      } catch (e) {
        return null;
      }
    }),
  );
  return resultats.filter(Boolean); // enlève les albums introuvables
}

export default function Albums() {
  const [genre, setGenre] = useState(GENRES[0].id);
  const [albums, setAlbums] = useState(null);
  const [enCours, setEnCours] = useState(false);
  const [fini, setFini] = useState(false);

  // Thème du genre sélectionné
  const c = GENRES.find((x) => x.id === genre).couleurs;

  async function chargerPage(index) {
    setEnCours(true);
    const g = GENRES.find((x) => x.id === genre);

    // Cas "liste perso" : pas de pagination
    if (g.liste) {
      const albumsListe = await chargerListe();
      setAlbums(albumsListe);
      setFini(true);
      setEnCours(false);
      return;
    }

    try {
      const reponse = await fetch(
        `https://api.deezer.com/chart/${genre}/albums?limit=${PAGE}&index=${index}`,
      );
      const data = await reponse.json();
      const nouveaux = data.data ?? [];
      if (nouveaux.length < PAGE) setFini(true);
      // on évite les doublons grâce à l'id
      setAlbums((anciens) => {
        const base = index === 0 ? [] : (anciens ?? []);
        const ids = new Set(base.map((a) => a.id));
        return [...base, ...nouveaux.filter((a) => !ids.has(a.id))];
      });
    } catch (e) {
      setFini(true);
      setAlbums((anciens) => anciens ?? []);
    }
    setEnCours(false);
  }

  // Quand on change de genre : on repart de zéro
  useEffect(() => {
    setAlbums(null);
    setFini(false);
    chargerPage(0);
  }, [genre]);

  // En-tête : grand titre + genres en verre
  const entete = (
    <View style={{ paddingBottom: 20 }}>
      <Text style={[texte.grandTitre, { paddingTop: 8 }]}>Babaradio</Text>
      <Text style={[texte.secondaire, { marginTop: 2, fontSize: 15 }]}>
        Les albums qui tapent, par genre
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginTop: 20, marginHorizontal: -20 }}
        contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
      >
        {GENRES.map((g) => {
          const actif = genre === g.id;
          return (
            <Pressable key={g.id} onPress={() => setGenre(g.id)}>
              <GlassView
                isInteractive
                glassEffectStyle="regular"
                tintColor={actif ? g.couleurs.accent : undefined}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 18,
                  borderRadius: rayon.pilule,
                  overflow: "hidden",
                  backgroundColor: verre
                    ? "transparent"
                    : actif
                      ? g.couleurs.accent
                      : couleurs.surfaceHaute,
                }}
              >
                <Text
                  style={{
                    color: actif ? g.couleurs.texteBouton : couleurs.texte,
                    fontWeight: "700",
                    fontSize: 15,
                  }}
                >
                  {g.nom}
                </Text>
              </GlassView>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.fond }}>
      <FlatList
        data={albums ?? []}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        contentInsetAdjustmentBehavior="automatic"
        columnWrapperStyle={{ gap: 16 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        ListHeaderComponent={entete}
        ListEmptyComponent={
          albums === null ? (
            <ActivityIndicator
              size="large"
              color={c.accent}
              style={{ marginTop: 40 }}
            />
          ) : null
        }
        onEndReached={() => {
          if (!enCours && !fini && albums) chargerPage(albums.length);
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          enCours && albums !== null ? (
            <ActivityIndicator color={c.accent} style={{ margin: 16 }} />
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/album/${item.id}`)}
            style={({ pressed }) => ({
              flex: 1,
              maxWidth: "48%",
              marginBottom: 24,
              transform: [{ scale: pressed ? 0.96 : 1 }],
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Image
              source={{ uri: item.cover_big }}
              style={{
                width: "100%",
                aspectRatio: 1,
                borderRadius: rayon.pochette,
                backgroundColor: c.carte,
                borderWidth: 0.5,
                borderColor: couleurs.filet,
              }}
            />
            <Text
              style={[texte.corps, { marginTop: 10 }]}
              numberOfLines={1}
            >
              {item.title}
            </Text>
            <Text style={[texte.secondaire, { marginTop: 2 }]} numberOfLines={1}>
              {item.artist.name}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}
