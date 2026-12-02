import { Stack } from "expo-router";

const RootLayout = () => {

  return (
    <Stack>
      <Stack.Screen name="parentLogin" options={{ title: "Parent Login" }} />
    </Stack>
  );
};

export default RootLayout;