import { useRef } from "react";
import { Animated, Pressable } from "react-native";

export default function LikeButton({ aime, onPress }) {
  const echelle = useRef(new Animated.Value(1)).current;

  function appuyer() {
    onPress();
    Animated.sequence([
      Animated.timing(echelle, {
        toValue: 1.4,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(echelle, { toValue: 1, useNativeDriver: true }),
    ]).start();
  }

  return (
    <Pressable onPress={appuyer} hitSlop={10}>
      <Animated.Text
        style={{
          fontSize: 24,
          color: aime ? "#e5484d" : "#888",
          transform: [{ scale: echelle }],
        }}
      >
        {aime ? "♥" : "♡"}
      </Animated.Text>
    </Pressable>
  );
}
