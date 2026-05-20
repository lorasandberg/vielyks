import Category from "@/types/category";
import Session from "@/types/session";
import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { ColorValue, View } from "react-native";
import { ActivityIndicator, Text } from "react-native-paper";
import Animated, { Easing, interpolate, SharedValue, useAnimatedProps, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
const AnimatedPath = Animated.createAnimatedComponent(Path);

interface ResultLineChartProps {
  session: Session;
  progress: SharedValue<number>;
  animatedCid: SharedValue<number>;
}

export interface LineChartHandle {
  startAnimation: () => void;
}

export const ResultLineChart = forwardRef<LineChartHandle, ResultLineChartProps>(function ResultLineChart({ session, progress, animatedCid }, ref) {
  const players = session.getPlayers();
  const categories = session.getCategories();
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const abortController = useRef<AbortController | null>(null);

  useImperativeHandle(ref, () => ({
    startAnimation() {
      runAnimation();
    },
  }));

  const { lineData, maxTotal, minTotal } = useMemo(() => {
    let globalMax = 0;
    let globalMin = 0;

    const data = players.map((player) => {
      let runningTotal = 0;
      const points = session.getScoresByPlayer(player.id).map((entry, index) => {
        runningTotal += entry.value ?? 0;
        globalMax = Math.max(runningTotal, globalMax);
        globalMin = Math.min(runningTotal, globalMin);
        return { x: (index + 1) * 10, y: runningTotal };
      });
      return { points, color: player.Color };
    });

    return { lineData: data, maxTotal: globalMax, minTotal: globalMin };
  }, [session]);

  if (session === null) return <ActivityIndicator />;

  const runAnimation = async () => {
    abortController.current?.abort();

    const loader = new AbortController();
    abortController.current = loader;

    try {
      progress.value = 0;
      const count = lineData[0].points.length;

      for (let i = 0; i < count; i++) {
        if (loader.signal.aborted) return;

        const duration = 2000;
        const category = categories[i];
        setCurrentCategory(category);
        animatedCid.value = category.id;
        progress.value = withTiming(i + 1, { duration: duration, easing: Easing.inOut(Easing.sin) });

        await new Promise((resolve) => setTimeout(resolve, duration + 300));
      }
    } finally {
      if (abortController.current === loader) abortController.current = null;
    }
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <View style={{ position: "relative", backgroundColor: "#fff", borderRadius: 10, padding: 20 }}>
        <Svg
          width={"100%"}
          height={"100%"}
          preserveAspectRatio="none"
          viewBox={`0 ${-(maxTotal * 1.1)} ${session.categoryCount * 10 + 10} ${maxTotal * 1.1 - minTotal * 1.1}`}
        >
          {lineData.map((line, i) => (
            <PlayerLine key={i} points={line.points} color={line.color} progress={progress} min={minTotal} max={maxTotal} />
          ))}
        </Svg>
        <Text variant="titleLarge" style={{ position: "absolute", left: 15, top: 15 }}>
          {currentCategory?.Name}
        </Text>
      </View>
    </View>
  );
});

function PlayerLine({
  points,
  color,
  max,
  progress,
  min,
}: {
  points: { x: number; y: number }[];
  color: ColorValue;
  progress: SharedValue<number>;
  min: number;
  max: number;
}) {
  const animatedProps = useAnimatedProps(() => {
    const currentSegment = Math.floor(progress.value);
    const segmentProgress = progress.value % 1;
    let d = `M ${0 + 5} ${0}`;

    for (let i = 0; i < currentSegment; i++) {
      if (points[i]) {
        d += ` L ${points[i].x + 5} ${-points[i].y}`;
      }
    }

    if (currentSegment < points.length) {
      let start;
      if (currentSegment === 0) start = { x: 0, y: 0 };
      else start = points[currentSegment - 1];

      const end = points[currentSegment];

      const nextX = interpolate(segmentProgress, [0, 1], [start.x, end.x]);
      const nextY = interpolate(segmentProgress, [0, 1], [-start.y, -end.y]);

      d += ` L ${nextX + 5} ${nextY}`;
    }

    return { d };
  });

  return <AnimatedPath stroke={color} strokeWidth={4} fill={"none"} animatedProps={animatedProps} vectorEffect={"non-scaling-stroke"} />;
}
