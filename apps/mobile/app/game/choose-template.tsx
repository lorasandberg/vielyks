import PageWrapper from "@/components/pageWrapper";
import PlayerSelector from "@/components/playerSelector";
import TemplateSelector from "@/components/templateSelector";
import { useSessionCarefully } from "@/hooks/useSession";
import Player from "@/types/player";
import Session from "@/types/session";
import Template from "@/types/template";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { Button, HelperText, Text } from "react-native-paper";

// const startNewTemplate: GameTemplate = {
//   name: "New template",
//   description: "Lorem ipsum",
//   categories: [],
// };

// const wingspanTemplate: GameTemplate = {
//   name: "Wingspan All Expansions",
//   description: "Lorem ipsum",
//   categories: [
//     { type: "category", name: "Bird Points" },
//     { type: "category", name: "Bonus Cards" },
//     { type: "category", name: "Round-end Goals" },
//     { type: "category", name: "Eggs" },
//     { type: "category", name: "Cached Food" },
//     { type: "category", name: "Tucked Cards" },
//     { type: "category", name: "Nectar Points" },
//     { type: "category", name: "Hummingbird Tracks" },
//   ],
// };

export default function ChooseTemplate() {
  const { startGame } = useSessionCarefully();
  const router = useRouter();

  const [players, setPlayers] = useState<Player[]>([]);
  const [template, setTemplate] = useState<Template | null>(null);

  const [errorMsg, setErrorMsg] = useState<string>("");

  const onStart = () => {
    if (players.length == 0) {
      setErrorMsg("Can't start a game with no players");
      return;
    }

    // Create a new session.

    const session = new Session({
      id: -1,
      name: "Game session",
      status: "WIP",
    });

    const proceed = async () => {
      await session.setTemplate(template);
      await session.addPlayers(players.map((player) => player.id));
      await session.save();

      router.navigate({
        pathname: "/game/scoring/[session_id]",
        params: { session_id: session.id },
      });
    };

    proceed();
  };

  return (
    <PageWrapper>
      <View style={{ gap: 20 }}>
        <Text variant="headlineMedium" style={{ textAlign: "center" }}>
          Players
        </Text>
        <PlayerSelector initialPlayers={players} onDone={setPlayers} />
      </View>
      <View>
        <Text variant="headlineMedium" style={{ textAlign: "center" }}>
          Game
        </Text>
        <TemplateSelector onDone={setTemplate} />
      </View>
      <View>
        <Button
          mode="contained-tonal"
          disabled={players.length == 0}
          onPress={onStart}
        >
          Start game
        </Button>
        <HelperText type="error">{errorMsg}</HelperText>
      </View>
    </PageWrapper>
  );
}
