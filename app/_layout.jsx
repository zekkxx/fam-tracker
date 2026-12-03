import { Stack } from "expo-router";
import { useState } from "react";

const RootLayout = () => {
	const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Home" }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="parentView" options={{ title: "Parent View" }} />
    </Stack>
  );
};

export default RootLayout;