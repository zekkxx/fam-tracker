import { Text, View } from "react-native";

import ThemedButton from "../../components/ThemedButton";

const ParentLogin = () => {

  const handleSubmit = () => {
    console.log("Login button pressed");
  };
  
  return (
    <View>
      <Text>Parent Login</Text>
      <ThemedButton onPress={handleSubmit} title="Login" />
    </View>
  );
};

export default ParentLogin;
