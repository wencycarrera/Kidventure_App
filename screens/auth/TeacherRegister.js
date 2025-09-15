// frontend/screens/teacher/TeacherRegister.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import { auth, db } from "../../backend/firebaseConfig";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { setDoc, doc } from "firebase/firestore";

export default function TeacherRegister({ navigation }) {
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [birthDay, setBirthDay] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Dropdown values
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
  const years = Array.from({ length: 40 }, (_, i) => (1985 + i).toString());

  const handleRegister = async () => {
    if (!fullName || !age || !gender || !birthDay || !birthMonth || !birthYear || !email || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    if (!isValidEmail(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const teacherId = "TCHR" + Math.floor(1000 + Math.random() * 9000);

      await setDoc(doc(db, "teachers", user.uid), {
        teacherId,
        fullName,
        age,
        gender,
        birthday: `${String(birthYear)}-${String(birthMonth).padStart(2, "0")}-${String(birthDay).padStart(2, "0")}`,
        email,
        role: "teacher",
        createdAt: new Date(),
      });

      await sendEmailVerification(user);

      Alert.alert(
        "Success",
        "Registration successful! A verification email has been sent. Please verify your email before logging in."
      );
      navigation.navigate("TeacherLogin");
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <Text style={styles.title}>Teacher Registration</Text>

          <TextInput
            placeholder="Full Name"
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
          />
          <TextInput
            placeholder="Age"
            style={styles.input}
            value={age}
            onChangeText={setAge}
            keyboardType="numeric"
          />

          {/* Gender */}
          <View style={styles.pickerContainer}>
            <Picker selectedValue={gender} onValueChange={(itemValue) => setGender(itemValue)} style={styles.picker}>
              <Picker.Item label="Select Gender" value="" />
              <Picker.Item label="Male" value="Male" />
              <Picker.Item label="Female" value="Female" />
              <Picker.Item label="Other" value="Other" />
            </Picker>
          </View>

          {/* Birthday Pickers */}
          <Text style={{ alignSelf: "flex-start", marginTop: 10, marginBottom: 5 }}>Birthday</Text>
          <View style={styles.birthdayRow}>
            <View style={styles.pickerContainerSmall}>
              <Picker selectedValue={birthDay} onValueChange={(itemValue) => setBirthDay(itemValue)} style={styles.picker}>
                <Picker.Item label="Day" value="" />
                {days.map((d) => <Picker.Item key={d} label={d} value={d} />)}
              </Picker>
            </View>

            <View style={styles.pickerContainerSmall}>
              <Picker selectedValue={birthMonth} onValueChange={(itemValue) => setBirthMonth(itemValue)} style={styles.picker}>
                <Picker.Item label="Month" value="" />
                {months.map((m) => <Picker.Item key={m} label={m} value={m} />)}
              </Picker>
            </View>

            <View style={styles.pickerContainerSmall}>
              <Picker selectedValue={birthYear} onValueChange={(itemValue) => setBirthYear(itemValue)} style={styles.picker}>
                <Picker.Item label="Year" value="" />
                {years.map((y) => <Picker.Item key={y} label={y} value={y} />)}
              </Picker>
            </View>
          </View>

          <TextInput
            placeholder="Email Address"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <View style={styles.passwordContainer}>
            <TextInput
              placeholder="Password"
              style={styles.inputPassword}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? "eye" : "eye-off"} size={24} color="#555" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Register</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("TeacherLogin")} style={styles.loginLink}>
            <Text style={styles.loginText}>Already have an account? Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFFDE7",
  },
  container: {
    width: "100%",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FF7043",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#FFCA28",
    borderRadius: 10,
    padding: 15,
    marginVertical: 8,
    backgroundColor: "#FFFDE7",
    width: "100%",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#FFCA28",
    borderRadius: 10,
    width: "100%",
    marginVertical: 8,
    backgroundColor: "#FFFDE7",
  },
  pickerContainerSmall: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#FFCA28",
    borderRadius: 10,
    marginHorizontal: 4,
    backgroundColor: "#FFFDE7",
  },
  birthdayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginVertical: 8,
  },
  picker: { width: "100%", height: 50 },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    borderWidth: 1,
    borderColor: "#FFCA28",
    borderRadius: 15,
    paddingHorizontal: 10,
    backgroundColor: "#FFFDE7",
    marginVertical: 8,
  },
  inputPassword: { flex: 1, paddingVertical: 15, paddingHorizontal: 0 },
  button: {
    backgroundColor: "#FF7043",
    padding: 15,
    borderRadius: 20,
    alignItems: "center",
    marginTop: 20,
    width: "100%",
  },
  buttonText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  loginLink: { marginTop: 20 },
  loginText: { color: "#FF7043", fontWeight: "bold", textDecorationLine: "underline" },
});
