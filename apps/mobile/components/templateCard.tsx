import Template from "@/types/template";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

const style = StyleSheet.create({
  card: {
    height: 100,
    width: 100,
    elevation: 4,
    backgroundColor: "white",
    borderRadius: 15,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  selected: {
    borderColor: "rgba(113, 113, 207, 0.69)",
    borderWidth: 5,
  },
});

export default function TemplateCard({
  template,
  onPress,
  selected = false,
}: {
  template: Template;
  onPress: (template: Template) => void;
  selected: boolean;
}) {
  return (
    <Pressable onPress={() => onPress(template)}>
      <View style={selected ? [style.card, style.selected] : style.card}></View>
    </Pressable>
  );
}

export function NewTemplateCard({
  onPress,
  selected = false,
}: {
  onPress: () => void;
  selected?: boolean;
}) {
  return (
    <Pressable onPress={onPress}>
      <View style={selected ? [style.card, style.selected] : style.card}>
        <Text style={{ textAlign: "center" }}>New game template</Text>
      </View>
    </Pressable>
  );
}
