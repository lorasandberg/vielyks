import Session from "@/types/session";
import { useState } from "react";
import { View } from "react-native";
import { HelperText, IconButton, Text, TextInput } from "react-native-paper";
import ModalButton from "./modalButton";

export function AddPlayerButton({ session }: { session: Session }) {
  const [value, setValue] = useState<string>("");

  const onValueChange = (value: string) => {
    setValue(value);
  };

  // Reset the modal when it's closed.
  const reset = () => {
    setValue("");
  };

  const hasErrors = () => {
    return value == "" || session.isPlayerNameTaken(value);
  };

  const onSubmit = () => {
    if (!hasErrors()) {
      // TODO session.addPlayer(....);
      return true;
    }
    return false;
  };

  const modal = (
    <View>
      <Text>Enter the player's name.</Text>
      <TextInput
        mode="outlined"
        label={"Player's name"}
        keyboardType="number-pad"
        onChangeText={onValueChange}
        error={hasErrors()}
        value={value}
      />
      <HelperText type="error" visible={hasErrors()}>
        {value == "" && "Name can't be empty."}
        {session.isPlayerNameTaken(value) &&
          "Another player already has this name."}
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
