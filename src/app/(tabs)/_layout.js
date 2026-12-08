import { NativeTabs } from "expo-router/native-tabs";
import { couleurs } from "../../theme";

// Barre d'onglets native d'iOS (Liquid Glass sur iOS 26)
export default function TabsLayout() {
  return (
    <NativeTabs tintColor={couleurs.accent}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon
          sf={{ default: "music.note.house", selected: "music.note.house.fill" }}
          md="home"
        />
        <NativeTabs.Trigger.Label>Accueil</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profil">
        <NativeTabs.Trigger.Icon
          sf={{ default: "person.crop.circle", selected: "person.crop.circle.fill" }}
          md="person"
        />
        <NativeTabs.Trigger.Label>Profil</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
