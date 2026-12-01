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

export default function Profil() {
  const [likes, setLikes] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [pseudo, setPseudo] = useState("");
  const [edition, setEdition] = useState(false);

  async function charger() {
    const texte = await AsyncStorage.getItem("likes");
    if (texte === null) {
      setLikes([]);
    } else {
      setLikes(JSON.parse(texte));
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

  function validerPseudo() {
    setEdition(false);
    AsyncStorage.setItem("pseudo", pseudo);
  }

  if (likes === null) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  return (
    <View style={{ flex: 1, paddingTop: 60 }}>
      <View style={{ alignItems: "center", gap: 12 }}>
        <Pressable onPress={choisirPhoto}>
          {photo ? (
            <Image
              source={{ uri: photo }}
              style={{ width: 120, height: 120, borderRadius: 60 }}
            />
          ) : (
            <View
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                backgroundColor: "#ddd",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text>Ajouter une photo</Text>
            </View>
          )}
        </Pressable>

        {edition ? (
          <TextInput
            value={pseudo}
            onChangeText={setPseudo}
            onSubmitEditing={validerPseudo}
            autoFocus
            placeholder="Ton pseudo"
            style={{
              borderWidth: 1,
              borderRadius: 10,
              padding: 10,
              minWidth: 200,
              textAlign: "center",
            }}
          />
        ) : (
          <Pressable
            onPress={() => setEdition(true)}
            style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
          >
            <Text style={{ fontSize: 22, fontWeight: "bold" }}>
              {pseudo === "" ? "Choisis un pseudo" : pseudo}
            </Text>
            <Text style={{ fontSize: 18 }}>✏️</Text>
          </Pressable>
        )}
      </View>

      <Text
        style={{
          fontSize: 24,
          fontWeight: "bold",
          paddingHorizontal: 16,
          marginTop: 40,
        }}
      >
        Mes likes ({likes.length})
      </Text>

      <FlatList
        data={likes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListEmptyComponent={<Text>Aucun like pour l'instant</Text>}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/album/${item.id}`)}
            style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
          >
            <Image
              source={{ uri: item.cover }}
              style={{ width: 60, height: 60, borderRadius: 8 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "bold" }} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={{ color: "#888" }}>{item.artist}</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}