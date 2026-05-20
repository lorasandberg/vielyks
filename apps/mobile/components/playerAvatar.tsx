import Player from "@/types/player";
import { ColorValue, Pressable, View } from "react-native";
import { Avatar, Text } from "react-native-paper";

export default function PlayerAvatar({
  player,
  disabled = false,
  onPress = null,
  hideText = false,
  highlighted = false,
}: {
  player: Player;
  disabled?: boolean;
  onPress?: ((player: Player) => void) | null;
  hideText?: boolean;
  highlighted?: boolean;
}) {
  const _onPress = (player: Player) => {
    if (onPress !== null) onPress(player);
  };

  const color: ColorValue = highlighted
    ? "rgba(220, 150, 241, 0.77)"
    : "rgba(255, 255, 255, 0)";

  return (
    <Pressable onPress={() => _onPress(player)}>
      <View style={{ justifyContent: "center", alignItems: "center", gap: 5 }}>
        <View
          style={{
            padding: 2,
            borderRadius: 50,
            borderWidth: 4,
            borderColor: color,
          }}
        >
          <Avatar.Text size={48} label={player.id.toString()} />
        </View>
        {!hideText && (
          <Text style={{ maxWidth: 64, fontSize: 13, textAlign: "center" }}>
            {player.Name}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

// Empty "Add Player" variation of the PlayerAvatar
export function AddPlayerAvatar({
  onPress,
  disabled = false,
  label = "Add new player",
}: {
  onPress: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled}>
      <View style={{ justifyContent: "center", alignItems: "center", gap: 5 }}>
        <Avatar.Icon size={48} icon={"plus"} />
        <Text style={{ maxWidth: 64, fontSize: 13, textAlign: "center" }}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
