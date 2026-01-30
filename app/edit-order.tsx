import { View, Text, TextInput, Pressable, FlatList, Alert } from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { db } from "../firebase/firebase";
import {
  doc,
  getDoc,
  updateDoc,
  Timestamp,
} from "firebase/firestore";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export default function EditOrder() {
  const { id } = useLocalSearchParams();
  const [players, setPlayers] = useState<any[]>([]);
  const [newPlayer, setNewPlayer] = useState("");

  useEffect(() => {
    const load = async () => {
      const snap = await getDoc(doc(db, "orders", String(id)));
      if (!snap.exists()) return;

      const data = snap.data();
      const now = Date.now();
      if (now - data.createdAt.toMillis() > 24 * 60 * 60 * 1000) {
        Alert.alert("Locked", "Edit time expired");
        router.back();
        return;
      }

      setPlayers(data.players);
    };

    load();
  }, []);

  const save = async () => {
    await updateDoc(doc(db, "orders", String(id)), {
      players,
      updatedAt: Timestamp.now(),
    });

    const html = `
      <html>
        <body>
          <h2>Updated Order</h2>
          <ul>
            ${players.map(p => `<li>${p.name}</li>`).join("")}
          </ul>
        </body>
      </html>
    `;

    const file = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(file.uri);

    Alert.alert("Updated", "Order updated & new PDF generated");
    router.back();
  };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#0B0B0E" }}>
      <Text style={{ color: "#F5C16C", fontSize: 20, marginBottom: 12 }}>
        Edit Order
      </Text>

      <FlatList
        data={players}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item, index }) => (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <Text style={{ color: "#fff" }}>{item.name}</Text>
            <Pressable
              onPress={() =>
                setPlayers(players.filter((_, i) => i !== index))
              }
            >
              <Text style={{ color: "#C0392B" }}>Remove</Text>
            </Pressable>
          </View>
        )}
      />

      <TextInput
        placeholder="New player name"
        placeholderTextColor="#777"
        value={newPlayer}
        onChangeText={setNewPlayer}
        style={{
          borderWidth: 1,
          borderColor: "#333",
          padding: 10,
          color: "#fff",
          borderRadius: 6,
          marginTop: 10,
        }}
      />

      <Pressable
        onPress={() => {
          if (!newPlayer) return;
          setPlayers([...players, { name: newPlayer }]);
          setNewPlayer("");
        }}
        style={{
          backgroundColor: "#444",
          padding: 10,
          borderRadius: 6,
          marginTop: 10,
        }}
      >
        <Text style={{ color: "#fff" }}>Add Player</Text>
      </Pressable>

      <Pressable
        onPress={save}
        style={{
          backgroundColor: "#F5C16C",
          padding: 14,
          borderRadius: 8,
          marginTop: 20,
        }}
      >
        <Text style={{ color: "#0B0B0E", textAlign: "center" }}>
          Save & Generate New PDF
        </Text>
      </Pressable>
    </View>
  );
}
