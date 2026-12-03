import { Pressable, StyleSheet, Text } from "react-native";

const ThemedButton = ({ onPress, title, disabled, style }: { onPress: () => void; title: string; disabled?: boolean; style?: object }) => {
  return (
    disabled === true ?
      <Pressable
        style={[styles.btn, style, styles.disabled]}
      >
        <Text style={{ color: "white" }}>{title}</Text>
      </Pressable>
    :
      <Pressable
        style={({ pressed }) => [styles.btn, pressed && styles.pressed, style]}
        onPress={onPress}
      >
        <Text style={{ color: "white" }}>{title}</Text>
      </Pressable>
  );
};

export default ThemedButton;

const styles = StyleSheet.create({
  btn: {
    padding: 10,
    backgroundColor: "blue",
    borderRadius: 5,
  },
  pressed: {
    opacity: 0.5,
  },
  disabled: {
    backgroundColor: "gray",
  },
});