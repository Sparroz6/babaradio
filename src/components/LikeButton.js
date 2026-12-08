import { useRef } from "react";
import { Animated, Pressable } from "react-native";
import { couleurs } from "../theme";

export default function LikeButton({ aime, onPress }) {
  const echelle = useRef(new Animated.Value(1)).current;

  function appuyer() {
    onPress();
    Animated.sequence([
      Animated.timing(echelle, {
        toValue: 1.35,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(echelle, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  }

  return (
    <Pressable
      onPress={appuyer}
      hitSlop={12}
      style={{ width: 36, height: 36, alignItems: "center", justifyContent: "center" }}
    >
      <Animated.Text
        style={{
          fontSize: 22,
          color: aime ? couleurs.accent : couleurs.gris,
          transform: [{ scale: echelle }],
        }}
      >
        {aime ? "♥" : "♡"}
      </Animated.Text>
    </Pressable>
  );
}
