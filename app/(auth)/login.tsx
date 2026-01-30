import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase/firebase";
import { useState } from "react";
import { router } from "expo-router";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Email aur password dono likho");
      return;
    }

    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert("Login failed", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: 20,
        backgroundColor: "#0B0B0E",
      }}
    >
      <Text
        style={{
          fontSize: 26,
          color: "#F5C16C",
          textAlign: "center",
          marginBottom: 30,
        }}
      >
        Login
      </Text>

      {/* EMAIL */}
      <TextInput
        placeholder="Email"
        placeholderTextColor="#777"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={{
          borderWidth: 1,
          borderColor: "#333",
          borderRadius: 8,
          padding: 12,
          color: "#fff",
          marginBottom: 14,
        }}
      />

      {/* PASSWORD */}
      <TextInput
        placeholder="Password"
        placeholderTextColor="#777"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{
          borderWidth: 1,
          borderColor: "#333",
          borderRadius: 8,
          padding: 12,
          color: "#fff",
          marginBottom: 24,
        }}
      />

      {/* LOGIN BUTTON */}
      <Pressable
        onPress={handleLogin}
        style={{
          backgroundColor: "#F5C16C",
          padding: 14,
          borderRadius: 8,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#0B0B0E", fontWeight: "bold" }}>
          {loading ? "Logging in..." : "Login"}
        </Text>
      </Pressable>

      {/* SIGNUP LINK */}
      <Pressable
        onPress={() => router.push("/(auth)/signup")}
        style={{ marginTop: 20 }}
      >
        <Text style={{ color: "#aaa", textAlign: "center" }}>
          Account nahi hai?{" "}
          <Text style={{ color: "#F5C16C" }}>Signup</Text>
        </Text>
      </Pressable>
    </View>
  );
}
