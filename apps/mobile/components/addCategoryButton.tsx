import Session from "@/types/session";
import { useState } from "react";
import { View } from "react-native";
import { HelperText, IconButton, Text, TextInput } from "react-native-paper";
import ModalButton from "./modalButton";

export function AddCategoryButton({
  session,
  onDataChange,
}: {
  session: Session;
  onDataChange: () => void;
}) {
  const [value, setValue] = useState<string>("");

  const onValueChange = (value: string) => {
    setValue(value);
  };

  // Reset the modal when it's closed.
  const reset = () => {
    setValue("");
  };

  const hasErrors = () => {
    return value == "" || session.isCategoryNameTaken(value);
  };

  const onSubmit = () => {
    if (!hasErrors()) {
      onDataChange(); // TODO
      return true;
    }
    return false;
  };

  const modal = (
    <View>
      <Text>Enter the name of the score category.</Text>
      <TextInput
        mode="outlined"
        label={"Name"}
        onChangeText={onValueChange}
        error={hasErrors()}
        value={value}
      />
      <HelperText type="error" visible={hasErrors()}>
        {value == "" && "Name can't be empty."}
        {session.isCategoryNameTaken(value) &&
          "Another category already has this name."}
      </HelperText>
    </View>
  );

  return (
    <ModalButton
      modal={modal}
      buttonMode="submitAndClose"
      submitLabel="Add"
      closeLabel="Cancel"
      onDismiss={reset}
      submitDisabled={hasErrors()}
      onSubmit={onSubmit}
      onClose={reset}
    >
      <IconButton icon="plus" size={20} mode="contained" />
    </ModalButton>
  );
}
