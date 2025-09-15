// frontend/screens/student/StudentProfileEdit.js
import React, { useEffect, useState } from "react";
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
import { auth, db } from "../../backend/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { Picker } from "@react-native-picker/picker";

export default function StudentProfileEdit({ navigation }) {
  const [student, setStudent] = useState(null);
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [birthDay, setBirthDay] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [parentName, setParentName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [grade, setGrade] = useState("");
  const [section, setSection] = useState("");

  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
  const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
  const years = Array.from({ length: 15 }, (_, i) => (2025 - i).toString());

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const docRef = doc(db, "students", auth.currentUser.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setStudent(data);
          setFullName(data.fullName || "");
          setAge(data.age || "");
          setGender(data.gender || "");
          setAddress(data.address || "");
          setGrade(data.grade || "");
          setSection(data.section || "");
          setParentName(data.parentName || "");
          setPhoneNumber(data.phoneNumber || "");

          if (data.birthday) {
            const [year, month, day] = data.birthday.split("-");
            setBirthYear(year);
            setBirthMonth(month);
            setBirthDay(day);
          }
        } else {
          Alert.alert("Error", "Student profile not found!");
        }
      } catch (error) {
        console.log(error);
        Alert.alert("Error", "Failed to fetch student profile");
      }
    };

    fetchStudent();
  }, []);

  const handleUpdate = async () => {
    if (!fullName || !age || !gender || !birthDay || !birthMonth || !birthYear || !parentName || !phoneNumber || !address || !grade || !section) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    try {
      const docRef = doc(db, "students", auth.currentUser.uid);
      await updateDoc(docRef, {
        fullName,
        age,
        gender,
        birthday: `${birthYear}-${birthMonth.padStart(2, "0")}-${birthDay.padStart(2, "0")}`,
        parentName,
        phoneNumber,
        address,
        grade,
        section,
      });

      Alert.alert("Success", "Profile updated successfully!");
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Failed to update profile");
    }
  };

  if (!student) return <Text style={{ flex: 1, textAlign: "center", marginTop: 50 }}>Loading...</Text>;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#FFFDE7" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Edit Profile</Text>

        <TextInput placeholder="Full Name" style={styles.input} value={fullName} onChangeText={setFullName} />
        <TextInput placeholder="Age" style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" />

        <View style={styles.pickerContainer}>
          <Picker selectedValue={gender} onValueChange={(itemValue) => setGender(itemValue)}>
            <Picker.Item label="Select Gender" value="" />
            <Picker.Item label="Male" value="Male" />
            <Picker.Item label="Female" value="Female" />
            <Picker.Item label="Other" value="Other" />
          </Picker>
        </View>

        <Text style={styles.label}>Birthday</Text>
        <View style={styles.birthdayRow}>
          <View style={styles.pickerContainerSmall}>
            <Picker selectedValue={birthDay} onValueChange={setBirthDay}>
              <Picker.Item label="Day" value="" />
              {days.map((d) => <Picker.Item key={d} label={d} value={d} />)}
            </Picker>
          </View>
          <View style={styles.pickerContainerSmall}>
            <Picker selectedValue={birthMonth} onValueChange={setBirthMonth}>
              <Picker.Item label="Month" value="" />
              {months.map((m) => <Picker.Item key={m} label={m} value={m} />)}
            </Picker>
          </View>
          <View style={styles.pickerContainerSmall}>
            <Picker selectedValue={birthYear} onValueChange={setBirthYear}>
              <Picker.Item label="Year" value="" />
              {years.map((y) => <Picker.Item key={y} label={y} value={y} />)}
            </Picker>
          </View>
        </View>

        <TextInput placeholder="Parent / Guardian Name" style={styles.input} value={parentName} onChangeText={setParentName} />
        <TextInput placeholder="Phone Number" style={styles.input} value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" />
        <TextInput placeholder="Grade" style={styles.input} value={grade} onChangeText={setGrade} />
        <TextInput placeholder="Section" style={styles.input} value={section} onChangeText={setSection} />
        <TextInput placeholder="Address" style={styles.input} value={address} onChangeText={setAddress} />

        <TouchableOpacity style={styles.button} onPress={handleUpdate}>
          <Text style={styles.buttonText}>Update Profile</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: "center" },
  title: { fontSize: 26, fontWeight: "bold", color: "#4CAF50", marginBottom: 20, textAlign: "center" },
  input: { borderWidth: 1, borderColor: "#CCC", borderRadius: 10, padding: 15, marginVertical: 8, width: "100%", backgroundColor: "#FFF" },
  pickerContainer: { borderWidth: 1, borderColor: "#CCC", borderRadius: 10, width: "100%", marginVertical: 8, backgroundColor: "#FFF" },
  pickerContainerSmall: { flex: 1, borderWidth: 1, borderColor: "#CCC", borderRadius: 10, marginHorizontal: 4, backgroundColor: "#FFF" },
  birthdayRow: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginVertical: 8 },
  label: { alignSelf: "flex-start", marginTop: 10, marginBottom: 5, fontWeight: "bold" },
  button: { backgroundColor: "#FFA726", padding: 15, borderRadius: 20, alignItems: "center", marginTop: 20, width: "100%" },
  buttonText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
});
