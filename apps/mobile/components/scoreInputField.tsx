import Category from "@/types/category";
import Player from "@/types/player";
import Session from "@/types/session";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { TextInput } from "react-native-paper";

export default function ScoreInputField({
  session,
  player,
  category,
  onChange,
  label = "",
  onBlur,
}: {
  session: Session;
  player: Player;
  category: Category;
  onChange: () => void;
  label?: string;
  onBlur?: (value: number | null) => void;
}) {
  const [value, setValue] = useState<string>(() => {
    const score = session.getScore(player.id, category.id);
    return score === null ? "" : score.toString();
  });

  useEffect(() => {
    const score = session.getScore(player.id, category.id);
    setValue(score !== null ? score.toString() : "");
  }, [player, category, session]);

  const hasErrors = () => {
    return isNaN(Number(value));
  };

  const onValueChange = (newValue: string) => {
    setValue(newValue);
  };

  const updateSession = () => {
    if (!hasErrors()) {
      const v = value == "" ? null : Number(value);
      session.setScore(player.id, category.id, v);
      onChange();
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <TextInput
        style={{ textAlign: "center" }}
        dense={true}
        mode="flat"
        label={label}
        keyboardType="number-pad"
        onChangeText={onValueChange}
        error={hasErrors()}
        value={value}
        onBlur={updateSession}
      />
    </View>
  );
}
