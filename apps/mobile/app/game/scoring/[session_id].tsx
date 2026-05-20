import CategorySelector from "@/components/categorySelector";
import PageWrapper from "@/components/pageWrapper";
import PlayerAvatar from "@/components/playerAvatar";
import PlayerSelector from "@/components/playerSelector";
import ScoreInputField from "@/components/scoreInputField";
import useLocalSession from "@/hooks/useLocalSession";
import Category from "@/types/category";
import Player from "@/types/player";
import Session from "@/types/session";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Keyboard, ScrollView, View } from "react-native";
import { Button, DataTable, Icon, IconButton, Text } from "react-native-paper";

export default function ScoringSession() {
  const { getSession, players, categories, refreshCount, refresh, isSessionReady } = useLocalSession();

  const router = useRouter();

  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  if (!isSessionReady) {
    return (
      <View>
        <ActivityIndicator />
      </View>
    );
  }

  const session: Session = getSession();
  const moveToFinalResults = () => {
    router.navigate({
      pathname: "/game/results/[session_id]",
      params: { session_id: session.id },
    });
  };

  const selectPlayer = (player: Player) => {
    Keyboard.dismiss();
    setSelectedPlayer(player);
  };

  const updatePlayers = async (players: Player[]) => {
    if (session === null) return;
    await session.updatePlayers(players.map((player) => player.id));
    await session.save();
    await refresh;
  };

  const updateCategories = async (categories: (Category | string)[]) => {
    if (session === null) return;

    const toAdd = categories.filter((value) => typeof value == "string");
    let cat_ids = categories.filter((value) => typeof value != "string").map((category) => category.id);

    for (const name of toAdd) {
      const category = new Category({ id: -1, name: name });
      await category.save();

      cat_ids.push(category.id);
    }
    await session.updateCategories(cat_ids);
    await session.save();
    refresh();
  };

  return (
    <PageWrapper>
      <ScrollView style={{ flex: 1 }}>
        {/* Players */}
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text variant="headlineSmall" style={{ flexGrow: 1 }}>
              Players
            </Text>
            <PlayerSelector initialPlayers={players} onDone={updatePlayers} mode="minimal">
              <IconButton icon={"pencil"} />
            </PlayerSelector>
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 20,
              justifyContent: "center",
            }}
          >
            {players.map((player) => (
              <View key={player.id} style={{ alignSelf: "flex-start" }}>
                {/* Dumb way to force refresh */}
                <Text style={{ display: "none" }}>{refreshCount}</Text>
                <PlayerAvatar player={player} onPress={selectPlayer} highlighted={selectedPlayer?.id == player.id} />
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    backgroundColor: "#fff",
                    borderRadius: 50,
                  }}
                >
                  {session.getPlayerReadiness(player).empty == 0 && <Icon source="check-circle" size={20} color="#3ea120" />}
                  {session.getPlayerReadiness(player).empty > 0 && <Icon source="progress-pencil" size={20} color="#d62c02" />}
                </View>
              </View>
            ))}
          </View>
          {players.length == 0 && <Text>No players yet.</Text>}
        </View>

        {/* Categories */}
        <View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text variant="headlineSmall" style={{ flexGrow: 1 }}>
              {selectedPlayer === null ? "Scoresheet" : `${selectedPlayer.Name}'s scoresheet`}
            </Text>
            <CategorySelector initialCategories={categories} onDone={updateCategories}>
              <IconButton icon={"pencil"} />
            </CategorySelector>
          </View>
          <DataTable>
            <DataTable.Header>
              <DataTable.Title style={{ flex: 3 }}>Field</DataTable.Title>
              <DataTable.Title style={{ flex: 1 }}>Score</DataTable.Title>
            </DataTable.Header>
            {categories.map((category) => (
              <DataTable.Row key={category.id}>
                <DataTable.Cell style={{ flex: 2 }}>{category.Name}</DataTable.Cell>
                <DataTable.Cell style={{ flex: 1, gap: 10 }}>
                  {selectedPlayer !== null && (
                    <>
                      <ScoreInputField
                        session={session}
                        player={selectedPlayer!}
                        category={category}
                        onChange={() => {
                          session.save().then(refresh);
                        }}
                      />
                      {session.getScore(selectedPlayer.id, category.id) !== null ? (
                        <Icon source="check-circle" size={24} color="#3ea120" />
                      ) : (
                        <Icon source="progress-pencil" size={24} color="#d66802" />
                      )}
                    </>
                  )}
                </DataTable.Cell>
              </DataTable.Row>
            ))}
          </DataTable>

          {categories.length == 0 && <Text>No categories found</Text>}
        </View>
      </ScrollView>
      <View
        style={{
          borderTopWidth: 1,
          borderColor: "#afafaf86",
          gap: 10,
          padding: 10,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <IconButton icon="arrow-left" />
        <View style={{ flex: 1 }} />
        <Button onPress={() => session.save()} mode="contained-tonal">
          Save
        </Button>
        <Button onPress={moveToFinalResults} mode="contained-tonal">
          Results
        </Button>
      </View>
    </PageWrapper>
  );
}
