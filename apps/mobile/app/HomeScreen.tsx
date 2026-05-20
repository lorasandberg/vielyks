import PageWrapper from "@/components/pageWrapper";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, View } from "react-native";
import { ActivityIndicator, Button, Text } from "react-native-paper";
import GameArchive from "../components/game-archive";

export default function HomeScreen() {
  const router = useRouter();

  const [dbReady, setDbReady] = useState<boolean>(false);

  useEffect(() => {
    try {
      //initializeDatabase();
      setDbReady(true);
    } catch (error) {
      console.log("Database failed to initalize", error);
    }
  }, []);

  if (!dbReady) {
    return (
      <PageWrapper>
        <Text>Waiting for DB to initialize</Text>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator animating={true} />
        </View>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <Button
        icon="plus"
        mode="contained"
        onPress={() => router.navigate("/game/choose-template")}
      >
        New game
      </Button>
      <GameArchive />
      <View style={{ padding: 20 }}>
        <Text
          style={{
            textAlign: "center",
            flexShrink: 1,
          }}
          variant="bodySmall"
          onPress={() => {
            Linking.openURL("https://github.com/lorasandberg");
          }}
        >
          Made by lorasandberg
        </Text>
      </View>
    </PageWrapper>
  );
}
