import {
  Pressable as NativePressable,
  Platform,
  StyleSheet,
  useColorScheme,
} from "react-native";
import type { ComponentProps } from "react";

type Props = ComponentProps<typeof NativePressable>;

export function RipplePressable({ style, ...props }: Props) {
  const colorScheme = useColorScheme();
  const rippleColor =
    colorScheme === "dark"
      ? "rgba(255, 255, 255, 0.28)"
      : "rgba(0, 0, 0, 0.14)";

  return (
    <NativePressable
      {...props}
      android_ripple={
        Platform.OS === "android"
          ? {
              color: rippleColor,
              borderless: false,
              foreground: true,
            }
          : undefined
      }
      style={(state) => [
        styles.base,
        typeof style === "function" ? style(state) : style,
        Platform.OS !== "android" && state.pressed ? styles.pressed : undefined,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: "hidden",
    borderRadius: 99,
  },
  pressed: {
    opacity: 0.72,
  },
});
