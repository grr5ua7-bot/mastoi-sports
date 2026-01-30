import {
  View,
  Text,
  Pressable,
  Alert,
  FlatList,
} from "react-native";
import { useEffect, useState } from "react";
import { useLocalSearchParams, router } from "expo-router";
import { auth } from "../../firebase/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase/firebase";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

type Player = {
  id: string;
  name: string;
  number: string;
  size: string;
  type: "Half" | "Full";
  extraSize?: string;
};

export default function CheckoutScreen() {
  const user = auth.currentUser;
  const params = useLocalSearchParams();

  const [players, setPlayers] = useState<Player[]>([]);
  const [teamName, setTeamName] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ LOAD DATA FROM HOME
  useEffect(() => {
    if (params.players) {
      setPlayers(JSON.parse(params.players as string));
    }
    if (params.teamName) {
      setTeamName(params.teamName as string);
    }
  }, []);

  if (!user) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#0B0B0E",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff" }}>Login required</Text>
      </View>
    );
  }

  // 🧾 PROFESSIONAL INVOICE PDF
  const generatePDF = async (orderId: string) => {
    const date = new Date().toLocaleString();

    const html = `
    <html>
      <head>
        <style>
          body { font-family: Arial; padding: 24px; color: #333; }
          h1 { text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ccc; padding: 8px; }
          th { background: #f5c16c; }
          .footer { margin-top: 30px; text-align: center; font-size: 12px; }
        </style>
      </head>
      <body>
        <h1>Mastoi Sports</h1>
        <p><b>Invoice ID:</b> ${orderId}</p>
        <p><b>Date:</b> ${date}</p>
        <p><b>Team Name:</b> ${teamName || "-"}</p>

        <table>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>Jersey</th>
            <th>Size</th>
            <th>Type</th>
            <th>Extra</th>
          </tr>
          ${players
            .map(
              (p, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${p.name}</td>
              <td>${p.number}</td>
              <td>${p.size}</td>
              <td>${p.type}</td>
              <td>${p.extraSize || "-"}</td>
            </tr>`
            )
            .join("")}
        </table>

        <div class="footer">
          <p>Thank you for your order</p>
          <p>Mastoi Sports App</p>
        </div>
      </body>
    </html>
    `;

    const file = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(file.uri);
  };

  // ✅ CHECKOUT
  const handleCheckout = async () => {
    if (players.length === 0) {
      Alert.alert("Error", "No players found");
      return;
    }

    try {
      setLoading(true);

      const docRef = await addDoc(collection(db, "orders"), {
        userId: user.uid,
        teamName,
        players,
        createdAt: serverTimestamp(),
        status: "active",
      });

      await generatePDF(docRef.id);

      Alert.alert("Success", "Order placed + PDF generated");
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert("Checkout failed", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0B0B0E", padding: 16 }}>
      <Text
        style={{
          color: "#F5C16C",
          fontSize: 22,
          textAlign: "center",
          marginBottom: 10,
        }}
      >
        Checkout
      </Text>

      <Text style={{ color: "#aaa", marginBottom: 10 }}>
        Team: {teamName || "-"}
      </Text>

      <FlatList
        data={players}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View
            style={{
              borderBottomWidth: 1,
              borderColor: "#333",
              paddingVertical: 8,
            }}
          >
            <Text style={{ color: "#fff" }}>
              {index + 1}. {item.name} — #{item.number}
            </Text>
            <Text style={{ color: "#777", fontSize: 12 }}>
              {item.size} | {item.type}
              {item.extraSize ? ` | Extra: ${item.extraSize}` : ""}
            </Text>
          </View>
        )}
      />

      <Pressable
        onPress={handleCheckout}
        disabled={loading}
        style={{
          backgroundColor: "#F5C16C",
          padding: 14,
          borderRadius: 8,
          alignItems: "center",
          marginTop: 20,
        }}
      >
        <Text style={{ color: "#0B0B0E", fontWeight: "bold" }}>
          {loading ? "Processing..." : "Confirm & Generate Invoice"}
        </Text>
      </Pressable>
    </View>
  );
}
