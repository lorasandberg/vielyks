import { drizzle } from "drizzle-orm/expo-sqlite";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { Stack } from "expo-router";
import { SQLiteProvider, useSQLiteContext } from "expo-sqlite";
import { ReactNode, Suspense } from "react";
import { View } from "react-native";
import { ActivityIndicator, PaperProvider, Text } from "react-native-paper";
import { DB_NAME } from "../../../packages/db/database";
import migrations from "../drizzle/migrations";

export default function RootLayout() {
  return (
    <PaperProvider>
      <Suspense fallback={<Text>Loading database...</Text>}>
        <SQLiteProvider databaseName={DB_NAME} useSuspense>
          <DrizzleGate>
            <Stack screenOptions={{ headerShown: false }} />
          </DrizzleGate>
        </SQLiteProvider>
      </Suspense>
    </PaperProvider>
  );
}

function DrizzleGate({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const drizzledb = drizzle(db);

  const { success, error } = useMigrations(drizzledb, migrations);

  if (error)
    return (
      <View
        style={{
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
          padding: 50,
        }}
      >
        <Text>Database error: {error.message}</Text>
        <ActivityIndicator size={64} />
      </View>
    );
  if (!success) return;
  <View
    style={{
      justifyContent: "center",
      alignItems: "center",
      height: "100%",
      padding: 50,
    }}
  >
    <Text>Migrating database...</Text>
    <ActivityIndicator />
  </View>;

  return <>{children}</>;
}
