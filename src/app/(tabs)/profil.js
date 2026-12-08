import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import LikeButton from "../../components/LikeButton";
import { couleurs, rayon, texte } from "../../theme";

export default function Profil() {
  const [likes, setLikes] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [pseudo, setPseudo] = useState("");
  const [edition, setEdition] = useState(false);

  async function charger() {
    const texte = await AsyncStorage.getItem("like");
    if (texte === null) {
      setLikes([]);
    } else {
      // on ignore les anciens likes enregistrés comme simples nombres
      setLikes(JSON.parse(texte).filter((l) => typeof l === "object"));
    }

    const photoSauvee = await AsyncStorage.getItem("photo");
    if (photoSauvee !== null) {
      setPhoto(photoSauvee);
    }

    const pseudoSauve = await AsyncStorage.getItem("pseudo");
    if (pseudoSauve !== null) {
      setPseudo(pseudoSauve);
    }
  }

  useFocusEffect(
    useCallback(() => {
      charger();
    }, []),
  );

  async function choisirPhoto() {
    const resultat = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!resultat.canceled) {
      const uri = resultat.assets[0].uri;
      setPhoto(uri);
      AsyncStorage.setItem("photo", uri);
    }
  }

  function deliker(id) {
    const nouveau = likes.filter((l) => l.id !== id);
    setLikes(nouveau);
    AsyncStorage.setItem("like", JSON.stringify(nouveau));
  }

  function validerPseudo() {
    setEdition(false);
    AsyncStorage.setItem("pseudo", pseudo);
  }

  if (likes === null) {
    return (
      <ActivityIndicator
        size="large"
        color={couleurs.accent}
        style={{ flex: 1, backgroundColor: couleurs.fond }}
      />
    );
  }

  const entete = (
    <View>
      <View style={{ alignItems: "center", paddingTop: 24, gap: 16 }}>
        <Pressable
          onPress={choisirPhoto}
          style={({ pressed }) => ({
            padding: 4,
            borderRadius: rayon.pilule,
            borderWidth: 2,
            borderColor: couleurs.accent,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          })}
        >
          <Image
            source={
              photo
                ? { uri: photo }
                : require("../../../assets/images/avatar-defaut.png")
            }
            style={{ width: 120, height: 120, borderRadius: 60 }}
          />
          <View
            style={{
              position: "absolute",
              right: 2,
              bottom: 2,
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: couleurs.accent,
              borderWidth: 3,
              borderColor: couleurs.fond,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700", marginTop: -2 }}>
              +
            </Text>
          </View>
        </Pressable>

        {edition ? (
          <TextInput
            value={pseudo}
            onChangeText={setPseudo}
            onSubmitEditing={validerPseudo}
            onBlur={validerPseudo}
            autoFocus
            placeholder="Ton pseudo"
            placeholderTextColor={couleurs.gris}
            selectionColor={couleurs.accent}
            returnKeyType="done"
            style={{
              backgroundColor: couleurs.surfaceHaute,
              color: couleurs.texte,
              borderRadius: rayon.pilule,
              paddingVertical: 12,
              paddingHorizontal: 20,
              minWidth: 220,
              fontSize: 17,
              fontWeight: "600",
              textAlign: "center",
            }}
          />
        ) : (
          <Pressable
            onPress={() => setEdition(true)}
            hitSlop={10}
            style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
          >
            <Text style={texte.titre}>
              {pseudo === "" ? "Choisis un pseudo" : pseudo}
            </Text>
            <Text style={{ fontSize: 15, color: couleurs.gris }}>✎</Text>
          </Pressable>
        )}
      </View>

      <View
        style={{
          flexDirection: "row",
          alignItems: "baseline",
          justifyContent: "space-between",
          marginTop: 40,
          marginBottom: 12,
        }}
      >
        <Text style={texte.titre}>Mes likes</Text>
        <Text style={texte.secondaire}>
          {likes.length} {likes.length > 1 ? "titres" : "titre"}
        </Text>
      </View>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: couleurs.fond }}
      data={likes}
      keyExtractor={(item) => String(item.id)}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, gap: 8 }}
      ListHeaderComponent={entete}
      ListEmptyComponent={
        <View
          style={{
            backgroundColor: couleurs.surface,
            borderRadius: rayon.carte,
            padding: 24,
            alignItems: "center",
            gap: 6,
          }}
        >
          <Text style={{ fontSize: 28, color: couleurs.accent }}>♡</Text>
          <Text style={texte.corps}>Aucun like pour l'instant</Text>
          <Text style={[texte.secondaire, { textAlign: "center" }]}>
            Ouvre un album et touche le cœur d'un titre.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={() => router.push(`/album/${item.albumId}`)}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            padding: 8,
            paddingRight: 12,
            borderRadius: rayon.carte - 4,
            backgroundColor: pressed ? couleurs.surfaceHaute : couleurs.surface,
          })}
        >
          <Image
            source={{ uri: item.cover }}
            style={{ width: 56, height: 56, borderRadius: 10 }}
          />
          <View style={{ flex: 1 }}>
            <Text style={texte.corps} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={[texte.secondaire, { marginTop: 2 }]} numberOfLines={1}>
              {item.artist}
            </Text>
          </View>
          <LikeButton aime={true} onPress={() => deliker(item.id)} />
        </Pressable>
      )}
    />
  );
}