import { Pressable, StyleSheet, Text } from "react-native";

const ThemedButton = ({ onPress, title, style }: { onPress: () => void; title: string; style?: object }) => {
  return (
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
});