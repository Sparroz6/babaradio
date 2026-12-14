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

const COULEURS = {
  fond: "#000000",
  surface: "#141414",
  surfaceHaute: "#222222",
  texte: "#ffffff",
  secondaire: "#a0a0a0",
  gris: "#777777",
  accent: "#ff2d55",
};

export default function Profil() {
  const [likes, setLikes] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [pseudo, setPseudo] = useState("");
  const [edition, setEdition] = useState(false);

  async function charger() {
    const rawLikes = await AsyncStorage.getItem("like");
    if (rawLikes === null) {
      setLikes([]);
    } else {
      // on ignore les anciens likes enregistrés comme simples nombres
      setLikes(
        JSON.parse(rawLikes).filter((l) => typeof l === "object" && l !== null),
      );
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
        color={COULEURS.accent}
        style={{ flex: 1, backgroundColor: COULEURS.fond }}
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
            borderRadius: 999,
            borderWidth: 2,
            borderColor: COULEURS.accent,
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
              backgroundColor: COULEURS.accent,
              borderWidth: 3,
              borderColor: COULEURS.fond,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 18,
                fontWeight: "700",
                marginTop: -2,
              }}
            >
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
            placeholderTextColor={COULEURS.gris}
            selectionColor={COULEURS.accent}
            returnKeyType="done"
            style={{
              backgroundColor: COULEURS.surfaceHaute,
              color: COULEURS.texte,
              borderRadius: 999,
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
            <Text
              style={{
                color: COULEURS.texte,
                fontSize: 22,
                fontWeight: "700",
              }}
            >
              {pseudo === "" ? "Choisis un pseudo" : pseudo}
            </Text>
            <Text style={{ fontSize: 15, color: COULEURS.gris }}>✎</Text>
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
        <Text
          style={{
            color: COULEURS.texte,
            fontSize: 22,
            fontWeight: "700",
          }}
        >
          Mes likes
        </Text>
        <Text style={{ color: COULEURS.secondaire, fontSize: 14 }}>
          {likes.length} {likes.length > 1 ? "titres" : "titre"}
        </Text>
      </View>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: COULEURS.fond }}
      data={likes}
      keyExtractor={(item) => String(item.id)}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingBottom: 120,
        gap: 8,
      }}
      ListHeaderComponent={entete}
      ListEmptyComponent={
        <View
          style={{
            backgroundColor: COULEURS.surface,
            borderRadius: 16,
            padding: 24,
            alignItems: "center",
            gap: 6,
          }}
        >
          <Text style={{ fontSize: 28, color: COULEURS.accent }}>♡</Text>
          <Text style={{ color: COULEURS.texte, fontSize: 16 }}>
            Aucun like pour l'instant
          </Text>
          <Text
            style={{
              color: COULEURS.secondaire,
              fontSize: 14,
              textAlign: "center",
            }}
          >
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
            borderRadius: 12,
            backgroundColor: pressed ? COULEURS.surfaceHaute : COULEURS.surface,
          })}
        >
          <Image
            source={{ uri: item.cover }}
            style={{ width: 56, height: 56, borderRadius: 10 }}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{ color: COULEURS.texte, fontSize: 16 }}
              numberOfLines={1}
            >
              {typeof item.title === "string"
                ? item.title
                : (item.title?.name ?? "")}
            </Text>
            <Text
              style={{
                color: COULEURS.secondaire,
                fontSize: 14,
                marginTop: 2,
              }}
              numberOfLines={1}
            >
              {typeof item.artist === "string"
                ? item.artist
                : (item.artist?.name ?? "")}
            </Text>
          </View>
          <LikeButton aime={true} onPress={() => deliker(item.id)} />
        </Pressable>
      )}
    />
  );
}
