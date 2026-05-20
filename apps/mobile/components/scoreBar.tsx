// import Player from "@/types/player";
// import Session from "@/types/session";
// import { View } from "react-native";
// import Animated from "react-native-reanimated";

// const getColor = (i: number) => {
//   const c = "hsla(315,50%,100%,1)";
//   return `hsla(${(i * 360) % 360},80%,50%,1)`;
// };

// export default function ScoreBar({ player, session }: { player: Player; session: Session }) {
//   //useEffect(() => ScoreUtil.logScore(data), []);

//   return (
//     <View style={{ width: 60 }}>
//       {session.getScoresByPlayer(player.id).map((score, i: number) => (
//         <Animated.View
//           key={i}
//           style={{
//             display: (score ?? 0 > 0) ? "flex" : "none",
//             flexGrow: 0,
//             width: "100%",
//             marginBottom: -1,
//             height: getSectionHeight(player.id, score.category),
//             backgroundColor: getColor(i / session.categoryCount),
//           }}
//         ></Animated.View>
//       ))}

//       {/* <Tooltip title="HELlo">
//             <Text>{session.getCategory(i).Name}</Text>
//           </Tooltip> */}
//     </View>
//   );
// }
