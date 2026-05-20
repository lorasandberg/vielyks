import Session from "@/types/session";
import { ReactNode } from "react";
import { Card, Text } from "react-native-paper";

// export function SessionList({ sessions }: { sessions: Session[] }) {
//   return (
//     <View>
//       <FlatList
//         data={sessions}
//         contentContainerStyle={{ gap: 20, marginTop: 20 }}
//         renderItem={(i) => <SessionListItem session={i.item} />}
//       />
//     </View>
//   );
// }

export function SessionListItem({
  session,
  buttons = [],
}: {
  session: Session;
  buttons?: ReactNode[];
}) {
  return (
    <Card>
      <Card.Title title="Game session" />

      <Card.Content>
        <Text>Hello lorem ipsum lorem ipsum</Text>
      </Card.Content>

      {buttons.length > 0 && (
        <Card.Actions>{buttons.map((button) => button)}</Card.Actions>
      )}
    </Card>
  );
}
