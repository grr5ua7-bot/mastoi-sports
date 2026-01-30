import { View, Text, FlatList, Pressable, Alert } from "react-native";
import { useEffect, useState } from "react";
import { auth } from "../../firebase/firebase";
import { db } from "../../firebase/firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc,
  Timestamp,
} from "firebase/firestore";
import { router } from "expo-router";

type Order = {
  id: string;
  players: any[];
  createdAt: Timestamp;
};

export default function OrdersScreen() {
  const user = auth.currentUser;
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // ✅ NO orderBy → NO index error
    const q = query(
      collection(db, "orders"),
      where("userId", "==", user.uid)
    );

    const unsub = onSnapshot(
      q,
      snap => {
        const list = snap.docs.map(d => ({
          id: d.id,
          ...(d.data() as any),
        }));
        setOrders(list);
        setLoading(false);
      },
      err => {
        console.log("Orders error:", err.message);
        setLoading(false);
      }
    );

    return unsub;
  }, []);

  // ✅ 24h check
  const canEdit = (createdAt: Timestamp) => {
    const now = Date.now();
    const created = createdAt.toMillis();
    return now - created < 24 * 60 * 60 * 1000;
  };

  const cancelOrder = (id: string) => {
    Alert.alert(
      "Cancel Order",
      "24 hours ke andar order cancel ho sakta hai. Confirm?",
      [
        { text: "No" },
        {
          text: "Yes",
          style: "destructive",
          onPress: async () => {
            await deleteDoc(doc(db, "orders", id));
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0B0B0E", padding: 16 }}>
      <Text
        style={{
          color: "#F5C16C",
          fontSize: 22,
          textAlign: "center",
          marginBottom: 16,
        }}
      >
        My Orders (Live)
      </Text>

      {loading && (
        <Text style={{ color: "#777", textAlign: "center" }}>
          Loading...
        </Text>
      )}

      <FlatList
        data={orders}
        keyExtractor={item => item.id}
        ListEmptyComponent={
          !loading ? (
            <Text style={{ color: "#777", textAlign: "center" }}>
              No orders yet
            </Text>
          ) : null
        }
        renderItem={({ item }) => {
          const editable = canEdit(item.createdAt);

          return (
            <View
              style={{
                borderWidth: 1,
                borderColor: "#333",
                padding: 12,
                borderRadius: 10,
                marginBottom: 12,
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>
                Order ID
              </Text>
              <Text style={{ color: "#aaa", fontSize: 12 }}>
                {item.id}
              </Text>

              <Text style={{ color: "#aaa", marginTop: 6 }}>
                Players: {item.players?.length ?? 0}
              </Text>

              {editable ? (
                <View
                  style={{
                    flexDirection: "row",
                    marginTop: 10,
                    gap: 10,
                  }}
                >
                  <Pressable
                    onPress={() =>
                      router.push(`/edit-order?id=${item.id}`)
                    }
                    style={{
                      backgroundColor: "#F5C16C",
                      paddingVertical: 8,
                      paddingHorizontal: 14,
                      borderRadius: 6,
                    }}
                  >
                    <Text style={{ color: "#0B0B0E" }}>Edit</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => cancelOrder(item.id)}
                    style={{
                      backgroundColor: "#C0392B",
                      paddingVertical: 8,
                      paddingHorizontal: 14,
                      borderRadius: 6,
                    }}
                  >
                    <Text style={{ color: "#fff" }}>Cancel</Text>
                  </Pressable>
                </View>
              ) : (
                <Text style={{ color: "#777", marginTop: 8 }}>
                  🔒 Locked (24h passed)
                </Text>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}
