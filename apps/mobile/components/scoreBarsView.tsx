import Category from "@/types/category";
import Player from "@/types/player";
import Session from "@/types/session";
import { ForwardedRef, forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { ColorValue, DimensionValue, View, ViewProps } from "react-native";
import { Button, Text } from "react-native-paper";
import Animated, { Easing, SharedValue, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

type SectionValue = { pid: number; category: number; value: number | null };

const getSectionValues = (session: Session): SectionValue[][] => {
  return session
    .getPlayers()
    .map((player) => session.getScoresByPlayer(player.id).map((entry) => ({ pid: player.id, category: entry.category, value: entry.value })));
};

export default function ScoreBarsView({ session }: { session: Session }) {
  const maxValue: number = useMemo<number>(() => Math.max(...session.getPlayerTotals().map((entry) => entry.total)), [session]);
  const container = useRef(null);
  const heights: SectionValue[][] = useMemo(() => getSectionValues(session), [session]);

  const currentAnimatedCategory = useSharedValue<number>(0);
  const currentAnimatedScore = useSharedValue<number>(0);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);

  const abortController = useRef<AbortController | null>(null);
  const categories = useMemo<{ [cid: number]: Category }>(
    () =>
      session.getCategories().reduce(
        (dict, category) => {
          dict[category.id] = category;
          return dict;
        },
        {} as { [cid: number]: Category },
      ),
    [session],
  );

  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

  const run = async () => {
    abortController.current?.abort();

    const loader = new AbortController();
    abortController.current = loader;

    try {
      let cat = 0;
      while (cat < session.categoryCount) {
        if (loader.signal.aborted) return;
        // Category
        currentAnimatedCategory.value = cat;
        currentAnimatedScore.value = 0;

        setCurrentCategory(getCategory(heights[0][cat].category));

        const categoryScores: number[] = session.getPlayers().map((p, i) => (heights[i][cat].value === null ? 0 : heights[i][cat].value!));
        const catHigh = Math.max(...categoryScores);
        const duration = (2000 + (catHigh / maxValue) * 20000) / 2;

        currentAnimatedScore.value = withTiming(catHigh, { duration: duration, easing: Easing.inOut(Easing.ease) });
        await new Promise((resolve) => setTimeout(resolve, duration + 300));
        cat++;
      }
      setCurrentCategory(null);
      console.log("Done");
    } finally {
      if (abortController.current === loader) abortController.current = null;
    }
  };

  const onSectionPressed = () => {
    console.log("Section pressed");
  };

  const getCategory = (cid: number) => categories[cid];

  useEffect(() => {
    run();
  }, []);

  return (
    <View>
      <Button onPress={() => run()}>Start</Button>
      <Text variant="titleMedium" style={{ textAlign: "center" }}>
        {currentCategory?.Name}
      </Text>
      <View
        ref={container}
        style={{
          width: "100%",
          height: "90%",
          borderBottomWidth: 2,
          borderBottomColor: "#444",
          flexDirection: "row",
          alignItems: "flex-end",
          gap: 20,
          justifyContent: "space-evenly",
          backgroundColor: "#fff",
          borderRadius: 10,
        }}
      >
        {session.getPlayers().map((player, i: number) => (
          <ScoreBar
            key={player.id}
            values={heights}
            playerIndex={i}
            player={player}
            max={maxValue}
            currentAnimatedCategory={currentAnimatedCategory}
            currentAnimatedScore={currentAnimatedScore}
            onSectionPressed={onSectionPressed}
            getCategory={getCategory}
          />
        ))}
      </View>
    </View>
  );
}

interface ScoreBarProps extends ViewProps {
  playerIndex: number;
  values: SectionValue[][];
  player: Player;
  max: number;
  currentAnimatedCategory: SharedValue<number>;
  currentAnimatedScore: SharedValue<number>;
  onSectionPressed: () => void;
  getCategory: (cid: number) => Category;
}

const ScoreBar = forwardRef(function ScoreBar(
  { values, playerIndex, player, max, currentAnimatedCategory, currentAnimatedScore, onSectionPressed, getCategory }: ScoreBarProps,
  ref: ForwardedRef<View>,
) {
  const sectionValues = values[playerIndex];
  const cats = sectionValues.length;

  return (
    <View style={{ width: 60 }}>
      {sectionValues.map((score, i: number) => (
        <ScoreBarSection
          key={i}
          values={values}
          playerIndex={playerIndex}
          categoryIndex={cats - i - 1}
          color={`hsla(${(i * 70) % 360},80%,50%,1)`}
          max={max}
          currentAnimatedCategory={currentAnimatedCategory}
          currentAnimatedScore={currentAnimatedScore}
          onSectionPressed={onSectionPressed}
          getCategory={getCategory}
        />
      ))}
    </View>
  );
});

interface ScoreBarSectionProps extends ViewProps {
  color: ColorValue;
  playerIndex: number;
  categoryIndex: number;
  values: SectionValue[][];
  max: number;
  currentAnimatedCategory: SharedValue<number>;
  currentAnimatedScore: SharedValue<number>;
  onSectionPressed: () => void;
  getCategory: (cid: number) => Category;
}

const ScoreBarSection = forwardRef(function ScoreBarSection(
  {
    color,
    playerIndex,
    categoryIndex,
    values,
    max,
    currentAnimatedCategory,
    currentAnimatedScore,
    onSectionPressed,
    getCategory,
  }: ScoreBarSectionProps,
  ref: ForwardedRef<View>,
) {
  const section = values[playerIndex][categoryIndex];
  const value = section.value;
  const category: Category = useMemo<Category>(() => getCategory(section.category), []);

  const style = useAnimatedStyle(() => {
    if (value === null) return {};

    let progress = 1;

    if (value !== null) {
      if (categoryIndex === currentAnimatedCategory.value)
        progress = Math.min(1, currentAnimatedScore.value / value); // Currently animated
      else if (categoryIndex > currentAnimatedCategory.value) progress = 0; // Not yet animated
    }

    return {
      flexGrow: 0,
      width: "100%",
      marginBottom: -1,
      //   height: `${Math.floor((animatedValue / max) * 100)}%` as DimensionValue,
      backgroundColor: color,
      justifyContent: "center",
      alignItems: "center",
      height: `${Math.floor((value / max) * 100)}%` as DimensionValue,
      transform: [{ scaleY: progress }],
      transformOrigin: "bottom",
    };
  });
  if (value === null) return <></>;

  return <Animated.View style={style}>{false && <Text style={{ textAlign: "center" }}>{category.Name}</Text>}</Animated.View>;
});
