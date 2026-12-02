import { Image, StyleSheet, Text, View } from "react-native";

import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import icon from '../assets/icon.png';

const Home = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.card}>Family Tracker!</Text>
      <Image source={icon} style={{ resizeMode: "contain", height: "10%" }} />
      <Link href="/parentLogin">Parent Login</Link>
      <StatusBar style="auto" />
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#eee",
    padding: 20,
    borderRadius: 10,
    boxShadow: "4px 4px rgba(0,0,0,0.1)"
  },
});