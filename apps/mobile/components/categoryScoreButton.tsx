import Category from "@/types/category";
import Session from "@/types/session";
import { useState } from "react";
import { Alert, View } from "react-native";
import { Text } from "react-native-paper";
import ModalButton from "./modalButton";
import PlayerAvatar from "./playerAvatar";
import ScoreInputField from "./scoreInputField";

export function CategoryScoreButton(props: {
  category: Category;
  session: Session;
}) {
  const { category, session } = props;

  const [modalVisible, setModalVisible] = useState<boolean>(true);

  const deleteCategory = () => {
    return Alert.alert(
      `Delete category ${category}?`,
      "This cannot be reversed.",
      [
        {
          text: "Yes",
          onPress: () => {
            // onDataChange(); // TODO
            setModalVisible(false);
          },
        },
        { text: "Cancel", style: "cancel" },
      ],
    );
  };

  let players = session.getPlayers();
  players = [...players];

  const modal = (
    <View style={{ gap: 10 }}>
      <Text variant="headlineSmall" style={{ textAlign: "center" }}>
        {category.Name} score
      </Text>
      {players.map((player) => (
        <View
          key={player.id}
          style={{ flexDirection: "row", gap: 20, alignItems: "center" }}
        >
          <View style={{ width: 80 }}>
            <PlayerAvatar player={player} hideText={true} />
          </View>
          <ScoreInputField
            session={session}
            player={player}
            category={category}
            onChange={() => {}}
            label={player.Name}
          />
        </View>
      ))}
      {/* <Button mode={"contained-tonal"} onPress={deleteCategory}>
        Remove {category.Name}
      </Button> */}
    </View>
  );

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 20 }}>
      <View style={{ flexGrow: 2 }}>
        <ModalButton
          modal={modal}
          modalVisible={modalVisible}
          mode="contained-tonal"
          closeLabel="Done"
        >
          <Text>{category.Name}</Text>
        </ModalButton>
      </View>
      {/* <View style={{ display: "flex", flexDirection: "row", gap: 10 }}>
        {ScoreUtil.isCategoryScoreReady(data, category) ? (
          <Icon source="check-bold" size={20} color="rgb(0, 168, 0)" />
        ) : (
          <Icon source="close-thick" size={20} color="rgb(184, 0, 0)" />
        )}
        <Text style={{ textAlign: "right" }}>
          {ScoreUtil.getCategoryProgress(data, category)}
        </Text>
      </View> */}
    </View>
  );
}
