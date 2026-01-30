import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../firebase/firebase";
import { useState } from "react";
import { router } from "expo-router";

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert("Error", "Sab fields fill karo");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password kam az kam 6 characters ka ho");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Password match nahi kar raha");
      return;
    }

    try {
      setLoading(true);
      await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      Alert.alert("Success", "Account create ho gaya");
      router.replace("/(tabs)");
    } catch (e: any) {
      Alert.alert("Signup failed", e.message);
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
        Signup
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
          marginBottom: 14,
        }}
      />

      {/* CONFIRM PASSWORD */}
      <TextInput
        placeholder="Confirm Password"
        placeholderTextColor="#777"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        style={{
          borderWidth: 1,
          borderColor: "#333",
          borderRadius: 8,
          padding: 12,
          color: "#fff",
          marginBottom: 24,
        }}
      />

      {/* SIGNUP BUTTON */}
      <Pressable
        onPress={handleSignup}
        style={{
          backgroundColor: "#F5C16C",
          padding: 14,
          borderRadius: 8,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#0B0B0E", fontWeight: "bold" }}>
          {loading ? "Creating account..." : "Signup"}
        </Text>
      </Pressable>

      {/* LOGIN LINK */}
      <Pressable
        onPress={() => router.replace("./(auth)/login")}
        style={{ marginTop: 20 }}
      >
        <Text style={{ color: "#aaa", textAlign: "center" }}>
          Pehle se account hai?{" "}
          <Text style={{ color: "#F5C16C" }}>Login</Text>
        </Text>
      </Pressable>
    </View>
  );
}
