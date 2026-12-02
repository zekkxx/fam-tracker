import { Pressable, Text, View } from "react-native";

const ParentView = () => {
  return (
    <View>
      <View>
        <Text>Select Child</Text>
        <Pressable>V</Pressable>
      </View>
      <View>
        <Text>Select Allowance</Text>
        <Pressable>V</Pressable>
      </View>
      <View>
        <Pressable>-</Pressable>
        <Text>Current Allowance</Text>
        <Pressable>+</Pressable>
      </View>
      <View>
        <Text>Log</Text>
      </View>
    </View>
  );
};

export default ParentView;