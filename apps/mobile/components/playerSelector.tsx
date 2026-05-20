import { dbPlayers } from "@/db/schema";
import usePlayers from "@/hooks/usePlayers";
import Player from "@/types/player";
import { ReactNode, useEffect, useState } from "react";
import { View } from "react-native";
import { HelperText, Text, TextInput } from "react-native-paper";
import { db } from "../../../packages/db/database";
import ModalButton from "./modalButton";
import ModalPressable from "./modalPressable";
import PlayerAvatar, { AddPlayerAvatar } from "./playerAvatar";

type AddError = "no_errors" | "empty" | "already_taken" | "already_added" | "too_long";

/**
 * UI for selecting players for a session.
 * returns number[] of selected player ids.
 * Allows adding new players by inputting a name and getting an id
 */
export default function PlayerSelector({
  initialPlayers,
  children = <></>,
  onDone,
  mode = "visual",
}: {
  initialPlayers: Player[];
  children?: ReactNode;
  onDone: (players: Player[]) => void;
  mode?: "visual" | "minimal";
}) {
  const { players, refresh } = usePlayers();
  const [selected, setSelected] = useState<Player[]>(initialPlayers);

  const [searchWord, setSearchWord] = useState<string>("");
  const [addErrorMsg, setAddErrorMsg] = useState<string>("");

  const newPlayer = (name: string) => {
    const e: AddError = errors();

    if (e == "empty") {
      setAddErrorMsg("Player name cannot be empty");
      return;
    }
    if (e == "already_taken") {
      setAddErrorMsg(`Player name '${searchWord}' already in use.`);
      return;
    }
    if (e == "too_long") {
      setAddErrorMsg(`Player name '${searchWord}' is too long, please keep it less than 20 characters. (Currently ${searchWord.length})`);
      return;
    }

    const add = async (name: string) => {
      const result = await db.insert(dbPlayers).values({ name: name });

      // Refresh players table
      const refreshedPlayers = await refresh();

      const added = refreshedPlayers.find((player) => player.id == result.lastInsertRowId);

      if (typeof added != "undefined") selectPlayer(added);
    };

    add(searchWord);
  };

  const errors = (): AddError => {
    if (searchWord.length == 0) return "empty";
    if (searchWord.length > 20) return "too_long";
    if (players.findIndex((player) => player.Name == searchWord) >= 0) return "already_taken";
    return "no_errors";
  };

  const hasErrors = (): boolean => {
    return errors() != "no_errors";
  };

  const selectPlayer = (player: Player) => {
    if (selected.findIndex((p) => p.id == player.id) >= 0) {
      // Player has been already added.
      return;
    }

    setSearchWord("");
    setSelected([...selected, player]);
  };

  const deselectPlayer = (player: Player) => {
    const i = selected.findIndex((p) => p.id == player.id);
    if (i >= 0) setSelected(selected.toSpliced(i, 1));
  };

  const filterSelected = (player: Player): boolean => {
    return selected.findIndex((p) => p.id == player.id) == -1;
  };

  useEffect(() => {
    setAddErrorMsg("");
  }, [searchWord]);

  const modal = (
    <View style={{ gap: 20 }}>
      <View>
        <TextInput value={searchWord} onChangeText={setSearchWord} placeholder="Player name" maxLength={20} />
        <HelperText type={hasErrors() && addErrorMsg.length > 0 ? "error" : "info"} visible={true}>
          {hasErrors() && addErrorMsg.length > 0 ? addErrorMsg : "Search for players or write name for a new player."}
        </HelperText>
      </View>
      <View style={{ gap: 20 }}>
        <View
          style={{
            flexDirection: "row",
            gap: 10,
            justifyContent: "center",
            flexWrap: "wrap",
            height: 350,
          }}
        >
          <AddPlayerAvatar onPress={() => newPlayer(searchWord)} label={searchWord.length != 0 ? `Add "${searchWord}"` : "Add new player"} />
          {players.filter(filterSelected).map((player: Player) => (
            <PlayerAvatar key={player.id} player={player} onPress={selectPlayer} />
          ))}
        </View>
      </View>
      <View
        style={{
          gap: 20,
          alignItems: "center",
          marginTop: 30,
        }}
      >
        <Text variant="labelLarge">Selected players</Text>
        <View
          style={{
            flexDirection: "row",
            gap: 10,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          {selected.length == 0 && <Text>No players added yet.</Text>}
          {selected.map((player) => (
            <PlayerAvatar key={player.id} player={player} onPress={deselectPlayer} />
          ))}
        </View>
      </View>
    </View>
  );

  if (mode == "minimal") {
    return (
      <ModalPressable modal={modal} onClose={() => onDone(selected)}>
        {children}
      </ModalPressable>
    );
  }

  return (
    <View style={{ gap: 20 }}>
      <View
        style={{
          flexDirection: "row",
          gap: 10,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {selected.length == 0 && <Text>No players added yet.</Text>}
        {selected.map((player) => (
          <PlayerAvatar key={player.id} player={player} />
        ))}
      </View>

      <ModalButton modal={modal} mode={"contained-tonal"} closeLabel="Done" onClose={() => onDone(selected)}>
        {selected.length == 0 ? "Add players" : "Edit players"}
      </ModalButton>
    </View>
  );
}
