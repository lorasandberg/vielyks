import { useEffect, useState } from "react";
import { View } from "react-native";
import { IconButton, Text } from "react-native-paper";

export default function Stepper({
  min,
  max,
  onChange,
}: {
  min: number;
  max: number;
  onChange: (count: number) => void;
}) {
  const [count, setCount] = useState(2); // TODO: fetch the number player used most recently.

  useEffect(() => {
    onChange(count);
  }, [count]);

  return (
    <View
      style={{
        flex: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
        marginVertical: 40,
      }}
    >
      <IconButton
        icon="minus"
        mode="contained-tonal"
        disabled={count <= min}
        onPress={() => setCount(count - 1)}
      />
      <Text
        variant="headlineMedium"
        style={{ minWidth: 40, textAlign: "center" }}
      >
        {count}
      </Text>
      <IconButton
        icon="plus"
        mode="contained-tonal"
        disabled={count >= max}
        onPress={() => setCount(count + 1)}
      />
    </View>
  );
}
