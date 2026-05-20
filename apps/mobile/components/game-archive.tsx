import useSessions from "@/hooks/useSessions";
import Session from "@/types/session";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { IconButton, Text } from "react-native-paper";
import { SessionListItem } from "./sessionList";

export default function GameArchive() {
  const sessions = useSessions();
  const [finishedSessions, setFinishedSessions] = useState<Session[]>([]);
  const [wipSessions, setWipSessions] = useState<Session[]>([]);
  const router = useRouter();

  useEffect(() => {
    setFinishedSessions(sessions.filter((session) => session.Status == "Finished"));
    setWipSessions(sessions.filter((session) => session.Status == "WIP"));
  }, [sessions]);

  useEffect(() => {}, [sessions]);

  const continueGame = (session: Session) => {
    router.navigate({
      pathname: "/game/scoring/[session_id]",
      params: { session_id: session.id },
    });
  };

  const wipGames = (
    <>
      <View style={{ gap: 20 }}>
        {wipSessions.map((session) => (
          <SessionListItem
            key={session.id}
            session={session}
            buttons={[<IconButton key={1} mode="contained-tonal" icon={"play-circle-outline"} onPress={() => continueGame(session)} />]}
          />
        ))}
      </View>

      <Text>Past games</Text>
    </>
  );

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        ListHeaderComponent={wipGames}
        data={finishedSessions}
        contentContainerStyle={{
          gap: 20,
          marginTop: 20,
          paddingBottom: 200,
          flexGrow: 1,
        }}
        renderItem={(i) => <SessionListItem session={i.item} />}
      />
    </View>
  );
}
