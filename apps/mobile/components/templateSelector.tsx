import useTemplates from "@/hooks/useTemplates";
import Template from "@/types/template";
import { useState } from "react";
import { View } from "react-native";
import TemplateCard, { NewTemplateCard } from "./templateCard";

export default function TemplateSelector({
  onDone,
}: {
  onDone: (template: Template | null) => void;
}) {
  const { templates } = useTemplates();
  const [selected, setSelected] = useState<Template | null>(null);
  return (
    <View
      style={{
        gap: 15,
        flexDirection: "row",
        flexWrap: "wrap",
        marginVertical: 20,
        justifyContent: "center",
      }}
    >
      <NewTemplateCard
        onPress={() => onDone(null)}
        selected={selected === null}
      />
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          onPress={onDone}
          selected={selected !== null && selected.id == template.id}
        />
      ))}
    </View>
  );
}
