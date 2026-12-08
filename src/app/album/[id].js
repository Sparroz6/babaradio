import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
import { Image as ImageFloue } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import LikeButton from "../../components/LikeButton";
import { couleurs, rayon } from "../../theme";

function formaterDuree(secondes) {
  const m = Math.floor(secondes / 60);
  const s = String(secondes % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function FicheAlbum() {
  const { id } = useLocalSearchParams();
  const [album, setAlbum] = useState(null);
  const [source, setSource] = useState(null);
  const [enCours, setEnCours] = useState(null);
  const [like, setLike] = useState([]);
  const player = useAudioPlayer(source);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true });
    async function charger() {
      try {
        const reponse = await fetch(`https://api.deezer.com/album/${id}`);
        const data = await reponse.json();
        setAlbum(data);
      } catch (e) {
        setAlbum({ error: true });
      }
    }
    charger();
  }, [id]);

  useEffect(() => {
    async function chargerLike() {
      const texte = await AsyncStorage.getItem("like");
      if (texte !== null) {
        // on ignore les anciens likes enregistrés comme simples nombres
        setLike(JSON.parse(texte).filter((l) => typeof l === "object"));
      }
    }
    chargerLike();
  }, []);

  // lance l'extrait dès que la source change
  useEffect(() => {
    if (source) {
      player.seekTo(0);
      player.play();
    }
  }, [source]);

  if (album === null) {
    return (
      <View style={styles.centre}>
        <ActivityIndicator size="large" color={couleurs.accent} />
      </View>
    );
  }

  if (album.error) {
    return (
      <View style={styles.centre}>
        <Text style={styles.message}>Album introuvable</Text>
      </View>
    );
  }

  const date = new Date(album.release_date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function jouer(titre) {
    if (enCours === titre.id) {
      player.pause();
      setEnCours(null);
    } else {
      setEnCours(titre.id);
      setSource(titre.preview);
    }
  }

  function aimer(titre) {
    const dejaAime = like.some((l) => l.id === titre.id);
    const nouveau = dejaAime
      ? like.filter((l) => l.id !== titre.id)
      : [
          ...like,
          {
            id: titre.id,
            title: titre.title,
            artist: album.artist.name,
            cover: album.cover_medium,
            albumId: album.id,
          },
        ];
    setLike(nouveau);
    AsyncStorage.setItem("like", JSON.stringify(nouveau));
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: "",
        }}
      />
      <FlatList
        style={styles.liste}
        data={album.tracks.data}
        keyExtractor={(item) => String(item.id)}
        extraData={[enCours, like]}
        contentContainerStyle={{ paddingBottom: 60 }}
        ListHeaderComponent={
          <View style={styles.entete}>
            <ImageFloue
              source={{ uri: album.cover_big }}
              blurRadius={40}
              contentFit="cover"
              style={styles.fondFlou}
            />
            <View style={styles.voile} />
            <View style={styles.ombre}>
              <Image source={{ uri: album.cover_big }} style={styles.cover} />
            </View>
            <Text style={styles.titre}>{album.title}</Text>
            <Text style={styles.artiste}>{album.artist.name}</Text>
            <Text style={styles.infos}>
              {date} · {album.nb_tracks} titres
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const actif = enCours === item.id;
          const aime = like.some((l) => l.id === item.id);
          return (
            <Pressable
              onPress={() => jouer(item)}
              style={({ pressed }) => [
                styles.ligne,
                actif && styles.ligneActive,
                pressed && { opacity: 0.6 },
              ]}
            >
              <Text style={[styles.numero, actif && styles.texteActif]}>
                {index + 1}
              </Text>
              <View style={styles.texteBloc}>
                <Text
                  style={[styles.nomTitre, actif && styles.texteActif]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Text style={styles.duree}>{formaterDuree(item.duration)}</Text>
              </View>
              <View style={[styles.bouton, actif && styles.boutonActif]}>
                <Text style={styles.boutonTexte}>{actif ? "⏸" : "▶"}</Text>
              </View>
              <LikeButton aime={aime} onPress={() => aimer(item)} />
            </Pressable>
          );
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  centre: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: couleurs.fond,
  },
  message: { color: couleurs.texte, fontSize: 18 },
  liste: { backgroundColor: couleurs.fond },

  entete: {
    alignItems: "center",
    paddingTop: 120,
    paddingHorizontal: 24,
    paddingBottom: 28,
    overflow: "hidden",
  },
  fondFlou: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.55,
    transform: [{ scale: 1.4 }],
  },
  voile: {
    ...StyleSheet.absoluteFillObject,
    experimental_backgroundImage: `linear-gradient(to bottom, rgba(11,11,15,0.2), ${couleurs.fond})`,
  },
  ombre: {
    borderRadius: rayon.carte,
    backgroundColor: couleurs.surface,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 16 },
    elevation: 16,
  },
  cover: { width: 250, height: 250, borderRadius: rayon.carte },
  titre: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: couleurs.texte,
    marginTop: 28,
    textAlign: "center",
  },
  artiste: {
    fontSize: 17,
    fontWeight: "600",
    color: couleurs.accent,
    marginTop: 6,
  },
  infos: { color: couleurs.gris, marginTop: 6, fontSize: 13 },

  ligne: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    gap: 12,
  },
  ligneActive: { backgroundColor: couleurs.surface },
  numero: {
    color: couleurs.gris,
    width: 22,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  texteBloc: { flex: 1 },
  nomTitre: { color: couleurs.texte, fontSize: 16, fontWeight: "500" },
  duree: {
    color: couleurs.gris,
    fontSize: 13,
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  texteActif: { color: couleurs.accent, fontWeight: "700" },

  bouton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: couleurs.surfaceHaute,
    alignItems: "center",
    justifyContent: "center",
  },
  boutonActif: { backgroundColor: couleurs.accent },
  boutonTexte: { color: "#fff", fontSize: 13 },
});
