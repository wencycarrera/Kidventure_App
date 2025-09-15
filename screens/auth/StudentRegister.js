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
import { createUserProfile } from "../../backend/userService";

export default function StudentRegister({ navigation }) {
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [birthDay, setBirthDay] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [grade, setGrade] = useState("");
  const [section, setSection] = useState("");
  const [parentName, setParentName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
  const years = ["2018", "2017"]; // Only allow years matching age 6–7 in 2025

  const handleRegister = async () => {
    if (!fullName || !age || !gender || !birthDay || !birthMonth || !birthYear || !grade || !section || !parentName || !phoneNumber || !address || !email || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    // Age validation: must be 6 or 7
    const numericAge = parseInt(age);
    if (isNaN(numericAge) || numericAge < 6 || numericAge > 7) {
      Alert.alert("Error", "Age must be 6 or 7 years old");
      return;
    }

    // Phone number validation: exactly 11 digits
    if (!/^\d{11}$/.test(phoneNumber)) {
      Alert.alert("Error", "Phone number must be exactly 11 digits");
      return;
    }

    // Email validation
    if (!isValidEmail(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Save in "students" collection
      await setDoc(doc(db, "students", user.uid), {
        fullName,
        age: numericAge,
        gender,
        birthday: `${birthYear}-${birthMonth.padStart(2, "0")}-${birthDay.padStart(2, "0")}`,
        grade,
        section,
        parentName,
        phoneNumber,
        address,
        email,
        enrollmentDate: new Date().toISOString().split("T")[0],
      });

      // Save general profile in "users" collection
      await createUserProfile(user.uid, "student", fullName);

      // Send verification email
      await sendEmailVerification(user);

      Alert.alert(
        "Success",
        "Registration successful! A verification email has been sent. Please verify your email before logging in."
      );

      navigation.navigate("StudentLogin");
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <Text style={styles.title}>Student Registration</Text>

          <TextInput
            placeholder="Full Name"
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
          />

          {/* Age input with restriction */}
          <TextInput
            placeholder="Age (6-7)"
            style={styles.input}
            value={age}
            onChangeText={(text) => {
              const numeric = text.replace(/[^0-9]/g, "");
              if (numeric === "" || parseInt(numeric) < 6) {
                setAge("6");
              } else if (parseInt(numeric) > 7) {
                setAge("7");
              } else {
                setAge(numeric);
              }
            }}
            keyboardType="numeric"
          />

          <View style={styles.pickerContainer}>
            <Picker selectedValue={gender} onValueChange={(v) => setGender(v)} style={styles.picker}>
              <Picker.Item label="Select Gender" value="" />
              <Picker.Item label="Male" value="Male" />
              <Picker.Item label="Female" value="Female" />
              <Picker.Item label="Other" value="Other" />
            </Picker>
          </View>

          <Text style={styles.label}>Birthday</Text>
          <View style={styles.birthdayRow}>
            <View style={styles.pickerContainerSmall}>
              <Picker selectedValue={birthDay} onValueChange={setBirthDay} style={styles.picker}>
                <Picker.Item label="Day" value="" />
                {days.map((d) => <Picker.Item key={d} label={d} value={d} />)}
              </Picker>
            </View>
            <View style={styles.pickerContainerSmall}>
              <Picker selectedValue={birthMonth} onValueChange={setBirthMonth} style={styles.picker}>
                <Picker.Item label="Month" value="" />
                {months.map((m) => <Picker.Item key={m} label={m} value={m} />)}
              </Picker>
            </View>
            <View style={styles.pickerContainerSmall}>
              <Picker selectedValue={birthYear} onValueChange={setBirthYear} style={styles.picker}>
                <Picker.Item label="Year" value="" />
                {years.map((y) => <Picker.Item key={y} label={y} value={y} />)}
              </Picker>
            </View>
          </View>

          <TextInput placeholder="Grade Level" style={styles.input} value={grade} onChangeText={setGrade} />
          <TextInput placeholder="Section" style={styles.input} value={section} onChangeText={setSection} />
          <TextInput placeholder="Parent / Guardian Name" style={styles.input} value={parentName} onChangeText={setParentName} />

          {/* Phone number input with restriction */}
          <TextInput
            placeholder="Phone Number (11 digits)"
            style={styles.input}
            value={phoneNumber}
            onChangeText={(text) => {
              const numeric = text.replace(/[^0-9]/g, "");
              if (numeric.length <= 11) {
                setPhoneNumber(numeric);
              }
            }}
            keyboardType="phone-pad"
          />

          <TextInput placeholder="Address" style={styles.input} value={address} onChangeText={setAddress} />
          <TextInput placeholder="Email" style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" />

          <View style={styles.passwordContainer}>
            <TextInput placeholder="Password" style={styles.inputPassword} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons name={showPassword ? "eye" : "eye-off"} size={24} color="#888" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Register</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("StudentLogin")} style={styles.loginLink}>
            <Text style={styles.loginText}>Already have an account? Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: "#FFFDE7" },
  container: { width: "100%", alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", color: "#FF7043", textAlign: "center", marginBottom: 20 },
  input: { borderWidth: 1, borderColor: "#CCC", borderRadius: 10, padding: 15, marginVertical: 8, backgroundColor: "#FFF", width: "100%" },
  pickerContainer: { borderWidth: 1, borderColor: "#CCC", borderRadius: 10, width: "100%", marginVertical: 8, backgroundColor: "#FFF" },
  pickerContainerSmall: { flex: 1, borderWidth: 1, borderColor: "#CCC", borderRadius: 10, marginHorizontal: 4, backgroundColor: "#FFF" },
  picker: { width: "100%", height: 50 },
  birthdayRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginVertical: 8 },
  passwordContainer: { flexDirection: "row", alignItems: "center", width: "100%", borderWidth: 1, borderColor: "#CCC", borderRadius: 15, paddingHorizontal: 10, backgroundColor: "#FFF", marginVertical: 8 },
  inputPassword: { flex: 1, paddingVertical: 15, paddingHorizontal: 0 },
  button: { backgroundColor: "#FFA726", padding: 15, borderRadius: 20, alignItems: "center", marginTop: 20, width: "100%" },
  buttonText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  loginLink: { marginTop: 20 },
  loginText: { color: "#FF7043", fontWeight: "bold", textDecorationLine: "underline" },
  label: { alignSelf: "flex-start", marginTop: 10, marginBottom: 5, fontWeight: "bold" },
});
