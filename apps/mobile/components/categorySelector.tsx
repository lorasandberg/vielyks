import Category from "@/types/category";
import { ReactNode, useState } from "react";
import { View } from "react-native";
import { HelperText, IconButton, Text, TextInput } from "react-native-paper";
import ModalPressable from "./modalPressable";

const placeholder_names = [
  "Treasure Points",
  "Card Victory Points",
  "Tucked Cards",
  "Base Card Values",
  "Territories Controlled",
  "Eggs",
  "Journey Points",
  "Prosperity Bonus",
];

type AddError =
  | "no_errors"
  | "empty"
  | "already_taken"
  | "already_added"
  | "too_long";

/**
 * UI for selecting categories of a session.
 * Gets a list of categories as an input, returns a list of categories OR new category names as output.
 * Does not edit session data.
 * Allows renaming?
 * Allows adding and removing categories.
 * Does NOT update the template.
 * Does NOT update database.
 */
export default function CategorySelector({
  initialCategories,
  children = <></>,
  onDone,
}: {
  initialCategories: Category[];
  children?: ReactNode;
  onDone: (categories: (Category | string)[]) => void;
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [catToAdd, setCatToAdd] = useState<string[]>([]);
  const [randomIndex, setRandomIndex] = useState<number>(
    Math.floor(Math.random() * 137),
  );

  const removeCategory = (category: Category) => {
    setCategories(
      categories.toSpliced(
        categories.findIndex((cat) => cat.id == category.id),
        1,
      ),
    );
  };

  const reset = () => {
    setCategories(initialCategories);
    setCatToAdd([]);
  };

  const sameNameError = () => {
    const names = [...categories.map((category) => category.Name), ...catToAdd];
    return names.length != new Set(names).size;
  };

  const getOutput = () => {
    const names = catToAdd.filter((name, index) => {
      if (name.length == 0) return false;
      if (categories.map((category) => category.Name).includes(name))
        return false;
      if (catToAdd.indexOf(name) != index) return false;
      return true;
    });

    return [...categories, ...names];
  };

  const modal = (
    <View style={{ gap: 10 }}>
      <Text variant="headlineSmall">Edit score categories</Text>

      {categories.map((category) => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text variant="bodyLarge" style={{ flexGrow: 1, paddingLeft: 15 }}>
            {category.Name}
          </Text>
          <IconButton icon="delete" onPress={() => removeCategory(category)} />
        </View>
      ))}
      {catToAdd.map((name, index) => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TextInput
            label={"Name"}
            placeholder={`e.g. ${placeholder_names[(randomIndex + index) % placeholder_names.length]}`}
            value={name}
            onChangeText={(text) => {
              setCatToAdd(catToAdd.with(index, text));
            }}
            style={{ flexGrow: 1 }}
          />
          <IconButton
            icon="delete"
            onPress={() => setCatToAdd(catToAdd.toSpliced(index, 1))}
          />
        </View>
      ))}
      <View style={{ justifyContent: "center", alignItems: "center" }}>
        <IconButton
          icon="plus"
          onPress={() => setCatToAdd([...catToAdd, ""])}
        />
      </View>
      {sameNameError() && (
        <HelperText type="error">Fields can't have the same name.</HelperText>
      )}
      {catToAdd.findIndex((name) => name.length == 0) >= 0 && (
        <HelperText type="error">Name can't be empty.</HelperText>
      )}
    </View>
  );

  return (
    <ModalPressable
      modal={modal}
      onClose={() => onDone(getOutput())}
      closeLabel="Done"
      onReset={reset}
    >
      {children}
    </ModalPressable>
  );
}
