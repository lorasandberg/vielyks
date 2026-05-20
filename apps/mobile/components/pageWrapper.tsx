import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

const style = StyleSheet.create({
  wrapper: {
    padding: 20,
    gap: 20,
    flex: 1,
    flexGrow: 1,
  },
});

export default function PageWrapper({ children }: { children: ReactNode }) {
  return <View style={style.wrapper}>{children}</View>;
}
