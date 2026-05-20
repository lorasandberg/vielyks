import { View } from "react-native";
import { DataTable } from "react-native-paper";

export default function ScoreTable(props: {
  players: string[];
  categories: string[];
}) {
  const { players, categories } = props;

  return (
    <View>
      <DataTable>
        <DataTable.Header>
          <DataTable.Title>Categories</DataTable.Title>
          {players.map((player) => (
            <DataTable.Title>{player}</DataTable.Title>
          ))}
        </DataTable.Header>
        {categories.map((category) => (
          <DataTable.Row>
            <DataTable.Title>{category}</DataTable.Title>
            {players.map((player) => (
              <DataTable.Cell>10</DataTable.Cell>
            ))}
          </DataTable.Row>
        ))}
      </DataTable>
    </View>
  );
}
