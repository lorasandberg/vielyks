import Player from "@/types/player";
import Session from "@/types/session";
import { useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import { Button, Text } from "react-native-paper";
import ModalButton from "./modalButton";
import ScoreInputField from "./scoreInputField";

const styles = StyleSheet.create({
  button: {
    flex: 1,
    justifyContent: "space-between",
    gap: 20,
  },
});

export function PlayerScoreButton(props: {
  player: Player;
  session: Session;
  onDataChange: () => void;
}) {
  const { player, session, onDataChange } = props;

  const [modalVisible, setModalVisible] = useState<boolean>(true);

  const deletePlayer = () => {
    return Alert.alert(
      `Delete player ${player.Name}?`,
      "This cannot be reversed.",
      [
        {
          text: "Yes",
          onPress: () => {
            onDataChange(); // TODO
            setModalVisible(false);
          },
        },
        { text: "Cancel", style: "cancel" },
      ],
    );
  };

  const modal = (
    <View>
      <Text>{player.Name} score</Text>
      <FlatList
        numColumns={1}
        data={session.getCategories()}
        contentContainerStyle={{ gap: 15, marginVertical: 20 }}
        renderItem={(category) => (
          <ScoreInputField
            session={session}
            player={player}
            category={category.item}
            onChange={onDataChange}
            label={category.item.Name}
          />
        )}
      />
      <Button mode={"contained-tonal"} onPress={deletePlayer}>
        Remove {player.Name}
      </Button>
    </View>
  );

  return (
    <View
      style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 20 }}
    >
      <View style={{ flexGrow: 2 }}>
        <ModalButton
          modal={modal}
          modalVisible={modalVisible}
          mode="contained-tonal"
        >
          <Text>{player.Name}</Text>
        </ModalButton>
      </View>
      {/* <View style={{ display: "flex", flexDirection: "row", gap: 10 }}>
        {ScoreUtil.isPlayerScoreReady(data, player) ? (
          <Icon source="check-bold" size={20} color="rgb(0, 168, 0)" />
        ) : (
          <Icon source="close-thick" size={20} color="rgb(184, 0, 0)" />
        )}
        <Text style={{ textAlign: "right" }}>
          {ScoreUtil.getPlayerProgress(data, player)}
        </Text>
      </View> */}
    </View>
  );
}
