import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useAuth } from "../../context/AuthContext";

type Player = {
  id: string;
  name: string;
  number: string;
  size: string;
  type: "Half" | "Full";
  extraSize?: string;
};

export default function HomeScreen() {
  const router = useRouter();
  const { logout } = useAuth();

  const [teamName, setTeamName] = useState("");
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [size, setSize] = useState("M");
  const [type, setType] = useState<"Half" | "Full">("Full");
  const [extraSize, setExtraSize] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);

  // 🔁 Reset ONLY when coming back from checkout
  useFocusEffect(
    useCallback(() => {
      return () => {};
    }, [])
  );

  const addPlayer = () => {
    if (!name.trim() || !number.trim()) return;

    const newPlayer: Player = {
      id: Date.now().toString(),
      name: name.trim(),
      number: number.trim(),
      size,
      type,
      extraSize: extraSize.trim() || undefined,
    };

    setPlayers((prev) => [...prev, newPlayer]);

    // reset fields
    setName("");
    setNumber("");
    setExtraSize("");
  };

  const goToCheckout = () => {
    router.push({
      pathname: "/checkout",
      params: {
        players: JSON.stringify(players),
        teamName,
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
        <Text style={styles.title}>MASTOI SPORTS</Text>

        <TextInput
          placeholder="Team Name (optional)"
          value={teamName}
          onChangeText={setTeamName}
          style={styles.input}
          placeholderTextColor="#aaa"
        />

        <TextInput
          placeholder="Player Name"
          value={name}
          onChangeText={setName}
          style={styles.input}
          placeholderTextColor="#aaa"
        />

        <TextInput
          placeholder="Jersey No"
          value={number}
          onChangeText={setNumber}
          style={styles.input}
          keyboardType="numeric"
          placeholderTextColor="#aaa"
        />

        <TextInput
          placeholder="Extra Size (optional)"
          value={extraSize}
          onChangeText={setExtraSize}
          style={styles.input}
          placeholderTextColor="#aaa"
        />

        <View style={styles.row}>
          {["S", "M", "L", "XL"].map((s) => (
            <Pressable
              key={s}
              onPress={() => setSize(s)}
              style={[styles.chip, size === s && styles.chipActive]}
            >
              <Text style={styles.chipText}>{s}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.row}>
          {["Half", "Full"].map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(t as "Half" | "Full")}
              style={[styles.chip, type === t && styles.chipActive]}
            >
              <Text style={styles.chipText}>{t}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.addBtn} onPress={addPlayer}>
          <Text style={styles.addText}>ADD PLAYER</Text>
        </Pressable>

        {/* ✅ PLAYER LIST (FIXED) */}
        <FlatList
          data={players}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item, index }) => (
            <View style={styles.playerCard}>
              <Text style={styles.playerIndex}>#{index + 1}</Text>
              <Text style={styles.playerName}>{item.name}</Text>
              <Text style={styles.playerMeta}>
                Jersey: {item.number} | {item.size} | {item.type}
                {item.extraSize ? ` | Extra: ${item.extraSize}` : ""}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={{ color: "#64748b", textAlign: "center" }}>
              No players added yet
            </Text>
          }
        />

        {players.length > 0 && (
          <Pressable style={styles.checkoutBtn} onPress={goToCheckout}>
            <Text style={styles.checkoutText}>GO TO CHECKOUT</Text>
          </Pressable>
        )}

        <Pressable style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>LOGOUT</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f172a", padding: 16 },
  title: {
    color: "#38bdf8",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#1e293b",
    color: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  row: { flexDirection: "row", flexWrap: "wrap", marginBottom: 10 },
  chip: {
    borderWidth: 1,
    borderColor: "#334155",
    padding: 10,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 6,
  },
  chipActive: { backgroundColor: "#38bdf8" },
  chipText: { color: "#fff" },
  addBtn: {
    backgroundColor: "#22c55e",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginVertical: 10,
  },
  addText: { color: "#000", fontWeight: "bold" },
  playerCard: {
    backgroundColor: "#1e293b",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  playerIndex: { color: "#38bdf8", fontWeight: "bold" },
  playerName: { color: "#fff", fontSize: 16 },
  playerMeta: { color: "#94a3b8" },
  checkoutBtn: {
    backgroundColor: "#facc15",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },
  checkoutText: { fontWeight: "bold", color: "#000" },
  logoutBtn: { marginTop: 10, padding: 12, alignItems: "center" },
  logoutText: { color: "#ef4444", fontWeight: "bold" },
});
