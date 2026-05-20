import { LineChartHandle, ResultLineChart } from "@/components/lineChart";
import PageWrapper from "@/components/pageWrapper";
import RequestLandscape from "@/components/requestLandscape";
import useLocalSession from "@/hooks/useLocalSession";
import Category from "@/types/category";
import Player from "@/types/player";
import Session from "@/types/session";
import { currentPlayerScore, getPlayerRank } from "@/util/worklets/scoreWorklets";
import { useMemo, useRef } from "react";
import { Dimensions, TextInput, View } from "react-native";
import { ActivityIndicator, Button, Icon, Text } from "react-native-paper";
import Animated, {
  createAnimatedComponent,
  Easing,
  SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

export type PlayerScoreValues = { [pid: number]: number };

export type ScoreRecord = { [pid: number]: { [cid: number]: { segment: number; total: number } } };

export default function ResultsScreen() {
  const { getSession, isSessionReady, players, categories } = useLocalSession();
  const lineChart = useRef<LineChartHandle | null>(null);
  const playerScores = useSharedValue<PlayerScoreValues | null>(null);

  const progress = useSharedValue<number>(0);
  const animatedCid = useSharedValue<number>(-1);

  // Calculate scores for all players and segments.
  const scores = useMemo<ScoreRecord>(() => {
    if (!isSessionReady) return {};
    const session = getSession();
    let out: ScoreRecord = {};

    out = players.reduce((prev, player) => {
      prev[player.id] = categories.reduce(
        (cats, category) => {
          const score = session.getScore(player.id, category.id) ?? 0;
          const total = Object.values(cats).reduce((sum, entry) => sum + entry.segment, 0);
          cats[category.id] = { segment: score, total: total };
          return cats;
        },
        {} as { [cid: number]: { segment: number; total: number } },
      );

      return prev;
    }, {} as ScoreRecord);
    console.log(out);
    return out;
  }, [players, categories, isSessionReady, getSession]);

  if (!isSessionReady) return <ActivityIndicator size={24} />;
  const session = getSession();

  return (
    <PageWrapper>
      <RequestLandscape>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ paddingVertical: 20 }}>
            <Button
              onPress={() => {
                lineChart.current?.startAnimation();
              }}
            >
              <Text>Run</Text>
            </Button>
            <View style={{ flexGrow: 1 }} />
            <View style={{ alignSelf: "flex-end" }}>
              <LeaderBoard
                session={session}
                players={players}
                scores={scores}
                progress={progress}
                categories={categories}
                animatedCid={animatedCid}
              />
            </View>
          </View>
          <ResultLineChart session={session} ref={lineChart} progress={progress} animatedCid={animatedCid} />
        </View>
      </RequestLandscape>
    </PageWrapper>
  );
}

function LeaderBoard({
  session,
  players,
  scores,
  progress,
  animatedCid,
}: {
  session: Session;
  players: Player[];
  scores: ScoreRecord;
  categories: Category[];
  progress: SharedValue<number>;
  animatedCid: SharedValue<number>;
}) {
  const { width: SCREEN_WIDTH } = Dimensions.get("window");

  return (
    <View style={{ position: "relative", width: SCREEN_WIDTH * 0.2 }}>
      {players.map((player, i) => (
        <PlayerRow key={player.id} player={player} session={session} scores={scores} progress={progress} animatedCid={animatedCid} />
      ))}
    </View>
  );
}

function PlayerRow({
  session,
  player,
  scores,
  progress,
  animatedCid,
}: {
  session: Session;
  player: Player;
  scores: ScoreRecord;
  progress: SharedValue<number>;
  animatedCid: SharedValue<number>;
}) {
  const pid: number = useMemo(() => player.id, [player]);
  const playerCount: number = useMemo(() => session.playerCount, [session]);
  const animatedStyle = useAnimatedStyle(() => {
    const ROW_HEIGHT = 25;
    const rank = getPlayerRank(scores, pid, progress, animatedCid);
    return {
      position: "absolute",
      width: "100%",
      right: 0,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      bottom: 0,
      transform: [{ translateY: withTiming(-ROW_HEIGHT * (playerCount - rank - 1), { duration: 200, easing: Easing.inOut(Easing.cubic) }) }],
    };
  });

  return (
    <Animated.View key={player.id} style={animatedStyle}>
      <Icon source={"account"} size={24} color={player.Color} />
      <Text style={{ maxWidth: 100 }}>{player.Name}</Text>
      <View style={{ flexGrow: 1 }} />
      <PlayerScore player={player} scores={scores} progress={progress} animatedCid={animatedCid} />
    </Animated.View>
  );
}

const AnimatedTextInput = createAnimatedComponent(TextInput);
function PlayerScore({
  scores,
  player,
  progress,
  animatedCid,
}: {
  scores: ScoreRecord;
  progress: SharedValue<number>;
  animatedCid: SharedValue<number>;
  player: Player;
}) {
  const pid: number = useMemo(() => player.id, [player]);
  const animatedProps = useAnimatedProps(() => {
    return {
      text: `${currentPlayerScore(scores, pid, progress, animatedCid)}`,
    } as any;
  });

  return <AnimatedTextInput style={{ width: 40, textAlign: "right" }} editable={false} value="0" animatedProps={animatedProps} />;
}
