import * as ScreenOrientation from "expo-screen-orientation";
import { ReactNode, useEffect, useState } from "react";
import { View } from "react-native";
import { Icon, Text } from "react-native-paper";

export default function RequestLandscape({ children }: { children: ReactNode }) {
  const [orientation, setOrientation] = useState<ScreenOrientation.Orientation | null>(null);
  const [locked, setLocked] = useState<boolean>(false);

  useEffect(() => {
    ScreenOrientation.getOrientationAsync().then((o) => setOrientation(o));

    ScreenOrientation.unlockAsync();

    const subscription = ScreenOrientation.addOrientationChangeListener((evt) => {
      console.log(evt.orientationInfo.orientation);
      setOrientation(evt.orientationInfo.orientation);

      if (evt.orientationInfo.orientation === ScreenOrientation.Orientation.LANDSCAPE_LEFT) {
        ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE_LEFT);

        setLocked(true);
      }
    });

    return () => {
      subscription.remove();
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
      setLocked(false);
    };
  }, []);

  if (!locked) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 60 }}>
        <Icon source={"phone-rotate-landscape"} size={128} color="#474747" />
        <Text>Please do turn your phone sideways.</Text>
      </View>
    );
  }

  return <>{children}</>;
}
