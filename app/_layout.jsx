import { SQLiteProvider } from "expo-sqlite";
import { Stack } from "expo-router";

// import { useState } from "react";

async function initializeDatabase(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS children (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS allowances (
      id INTEGER PRIMARY KEY,
      child_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      amount REAL NOT NULL,
      FOREIGN KEY (child_id) REFERENCES children(id)
    );
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY,
      allowance_id INTEGER NOT NULL,
      adjustment REAL NOT NULL,
      reason TEXT NOT NULL,
      timestamp DATETIME NOT NULL,
      FOREIGN KEY (allowance_id) REFERENCES allowances(id)
    );
  `);
}

const RootLayout = () => {
	// const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <SQLiteProvider databaseName="fam_tracker.db" onInit={initializeDatabase}>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Home" }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="parentView" options={{ title: "Parent View" }} />
      </Stack>
    </SQLiteProvider>
  );
};

export default RootLayout;