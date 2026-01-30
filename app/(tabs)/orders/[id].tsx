import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../firebase/firebase";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

type Player = {
  name: string;
  number: string;
  size: string;
  type: "Half" | "Full";
  extraSize?: string;
};

export default function EditOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [teamName, setTeamName] = useState("");
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // 🔹 Load order
  useEffect(() => {
    if (!id) return;

    const loadOrder = async () => {
      try {
        const snap = await getDoc(doc(db, "orders", id));
        if (!snap.exists()) {
          Alert.alert("Error", "Order nahi mila");
          router.back();
          return;
        }

        const data = snap.data();
        setTeamName(data.teamName || "");
        setPlayers(data.players || []);
      } catch (e: any) {
        Alert.alert("Error", e.message);
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id]);

  // 🧾 PDF generate
  const generatePDF = async () => {
    const html = `
      <html>
        <body style="font-family: Arial; padding: 24px;">
          <h1 style="text-align:center;">Order Updated</h1>

          <p><b>Team:</b> ${teamName || "N/A"}</p>
          <p><b>Date:</b> ${new Date().toLocaleString()}</p>

          <h3>Players</h3>
          <ul>
            ${players
              .map(
                (p) => `
              <li>
                ${p.name} — Jersey: ${p.number}, ${p.size}, ${p.type}
                ${p.extraSize ? `(Extra: ${p.extraSize})` : ""}
              </li>`
              )
              .join("")}
          </ul>

          <p style="margin-top:40px;">
            ✔ New PDF generated after edit
          </p>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  };

  const updatePlayer = (
    index: number,
    key: keyof Player,
    value: string
  ) => {
    const updated = [...players];
    // @ts-ignore
    updated[index][key] = value;
    setPlayers(updated);
  };

  const removePlayer = (index: number) => {
    setPlayers(players.filter((_, i) => i !== index));
  };

  // 💾 Save edit + PDF
  const saveEdit = async () => {
    if (players.length === 0) {
      Alert.alert("Error", "Kam az kam 1 player zaroori hai");
      return;
    }

    try {
      setSaving(true);

      await updateDoc(doc(db, "orders", id!), {
        teamName,
        players,
        editedAt: serverTimestamp(),
      });

      await generatePDF();

      Alert.alert("Success", "Order update ho gaya + new PDF");
      router.back();
    } catch (e: any) {
      Alert.alert("Edit failed", e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#0B0B0E",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff" }}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#0B0B0E", padding: 16 }}>
      <Text
        style={{
          color: "#F5C16C",
          fontSize: 22,
          textAlign: "center",
          marginBottom: 20,
        }}
      >
        Edit Order
      </Text>

      {/* TEAM NAME */}
      <TextInput
        placeholder="Team Name"
        placeholderTextColor="#777"
        value={teamName}
        onChangeText={setTeamName}
        style={{
          borderWidth: 1,
          borderColor: "#333",
          borderRadius: 8,
          padding: 12,
          color: "#fff",
          marginBottom: 20,
        }}
      />

      {/* PLAYERS */}
      {players.map((p, i) => (
        <View
          key={i}
          style={{
            borderWidth: 1,
            borderColor: "#222",
            borderRadius: 10,
            padding: 12,
            marginBottom: 12,
          }}
        >
          <TextInput
            value={p.name}
            onChangeText={(v) => updatePlayer(i, "name", v)}
            placeholder="Player Name"
            placeholderTextColor="#777"
            style={{ color: "#fff", marginBottom: 6 }}
          />

          <TextInput
            value={p.number}
            onChangeText={(v) => updatePlayer(i, "number", v)}
            placeholder="Jersey No"
            placeholderTextColor="#777"
            keyboardType="numeric"
            style={{ color: "#fff", marginBottom: 6 }}
          />

          <TextInput
            value={p.size}
            onChangeText={(v) => updatePlayer(i, "size", v)}
            placeholder="Size"
            placeholderTextColor="#777"
            style={{ color: "#fff", marginBottom: 6 }}
          />

          <TextInput
            value={p.type}
            onChangeText={(v) =>
              updatePlayer(i, "type", v as "Half" | "Full")
            }
            placeholder="Half / Full"
            placeholderTextColor="#777"
            style={{ color: "#fff", marginBottom: 6 }}
          />

          <TextInput
            value={p.extraSize || ""}
            onChangeText={(v) => updatePlayer(i, "extraSize", v)}
            placeholder="Extra Size (optional)"
            placeholderTextColor="#777"
            style={{ color: "#fff" }}
          />

          <Pressable onPress={() => removePlayer(i)}>
            <Text style={{ color: "red", marginTop: 8 }}>Remove Player</Text>
          </Pressable>
        </View>
      ))}

      {/* SAVE */}
      <Pressable
        onPress={saveEdit}
        style={{
          backgroundColor: "#F5C16C",
          padding: 14,
          borderRadius: 8,
          marginTop: 20,
        }}
      >
        <Text
          style={{
            textAlign: "center",
            color: "#0B0B0E",
            fontWeight: "bold",
          }}
        >
          {saving ? "Saving..." : "Save & Generate PDF"}
        </Text>
      </Pressable>
    </ScrollView>
  );
}
