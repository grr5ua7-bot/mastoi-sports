import { Tabs, router } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function TabsLayout() {
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace("./(auth)/login");
  };

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#0B0B0E" },
        headerTitleStyle: { color: "#F5C16C" },
        tabBarStyle: { backgroundColor: "#0B0B0E" },
        tabBarActiveTintColor: "#F5C16C",
        tabBarInactiveTintColor: "#777",
        headerRight: () => (
          <Pressable onPress={handleLogout}>
            <MaterialIcons
              name="logout"
              size={22}
              color="#F5C16C"
              style={{ marginRight: 16 }}
            />
          </Pressable>
        ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="checkout" options={{ title: "Checkout" }} />
      <Tabs.Screen name="orders" options={{ title: "Orders" }} />
    </Tabs>
  );
}
