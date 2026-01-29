import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, View, TouchableOpacity } from "react-native";
import {
  Appbar,
  Button,
  Dialog,
  IconButton,
  Portal,
  Surface,
  Text,
  TextInput,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

type Student = {
  id: string;
  name: string;
  className: string;
  major: string;
};

const COLORS = {
  bg: "#12161C",
  card: "#1C222B",
  input: "#242B36",
  text: "#E6EAF0",
  subText: "#9AA4B2",
  chip: "#2A3140",
  selected: "#3D8BFF",
};

const CLASSES = ["X", "XI", "XII"];
const MAJORS: Record<string, string> = {
  RPL: "Rekayasa Perangkat Lunak",
  TJKT: "Teknik Jaringan Komputer dan Telekomunikasi",
  Animasi: "Animasi",
  TE: "Teknik Elektronika",
  DKV: "Desain Komunikasi Visual",
  BRF: "Broadcasting",
};

export default function StudentPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [className, setClassName] = useState("");
  const [major, setMajor] = useState("");

  const [visible, setVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editClassName, setEditClassName] = useState("");
  const [editMajor, setEditMajor] = useState("");

  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    try {
      const data = await AsyncStorage.getItem("students");
      if (data) setStudents(JSON.parse(data));
    } catch (err) {
      console.error("Error loading students:", err);
    } finally {
      setLoading(false);
    }
  }

  async function persist(data: Student[]) {
    setStudents(data);
    try {
      await AsyncStorage.setItem("students", JSON.stringify(data));
    } catch (err) {
      console.error("Error saving students:", err);
    }
  }

  async function addStudent() {
    if (!name || !className || !major) return;

    const newStudent: Student = {
      id: Date.now().toString(),
      name,
      className,
      major,
    };

    await persist([...students, newStudent]);
    setName("");
    setClassName("");
    setMajor("");
  }

  async function deleteStudent(id: string) {
    await persist(students.filter((s) => s.id !== id));
  }

  async function saveEdit() {
    if (!editId) return;

    const updated = students.map((s) =>
      s.id === editId
        ? { ...s, name: editName, className: editClassName, major: editMajor }
        : s
    );

    await persist(updated);
    setVisible(false);
  }

  const renderBoxSelection = (
    options: string[],
    selected: string,
    onSelect: (val: string) => void
  ) => (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8, gap: 8 }}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt}
          onPress={() => onSelect(opt)}
          style={{
            paddingVertical: 10,
            paddingHorizontal: 16,
            borderRadius: 12,
            backgroundColor: selected === opt ? COLORS.selected : COLORS.input,
          }}
        >
          <Text style={{ color: COLORS.text }}>{opt}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderMajorSelection = (
    options: Record<string, string>,
    selected: string,
    onSelect: (val: string) => void
  ) => (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8, gap: 8 }}>
      {Object.entries(options).map(([key, label]) => (
        <TouchableOpacity
          key={key}
          onPress={() => onSelect(key)}
          style={{
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderRadius: 12,
            backgroundColor: selected === key ? COLORS.selected : COLORS.input,
            minWidth: 100,
          }}
        >
          <Text style={{ color: COLORS.text, fontSize: 12 }}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: COLORS.text }}>Loading...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      {/* HEADER */}
      <Appbar.Header style={{ backgroundColor: COLORS.card }}>
        <Appbar.Content title="Siswa" titleStyle={{ color: COLORS.text }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* ADD STUDENT CARD */}
        <Surface
          style={{
            backgroundColor: COLORS.card,
            padding: 16,
            borderRadius: 20,
            marginBottom: 20,
          }}
        >
          <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: "600" }}>
            Tambah Siswa
          </Text>

          <TextInput
            placeholder="Nama siswa"
            placeholderTextColor={COLORS.subText}
            value={name}
            onChangeText={setName}
            textColor={COLORS.text}
            style={{ backgroundColor: COLORS.input, marginTop: 12 }}
          />

          {renderBoxSelection(CLASSES, className, setClassName)}
          {renderMajorSelection(MAJORS, major, setMajor)}

          <Button
            mode="contained"
            onPress={addStudent}
            style={{ marginTop: 16, borderRadius: 12 }}
          >
            Simpan
          </Button>
        </Surface>

        {/* STUDENT LIST */}
        {students.map((s) => (
          <Surface
            key={s.id}
            style={{
              backgroundColor: COLORS.card,
              padding: 16,
              borderRadius: 20,
              marginBottom: 12,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: COLORS.text, fontWeight: "700" }}>{s.name}</Text>
                <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
                  <Text
                    style={{
                      backgroundColor: COLORS.chip,
                      color: COLORS.subText,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  >
                    {s.className}
                  </Text>
                  <Text
                    style={{
                      backgroundColor: COLORS.chip,
                      color: COLORS.subText,
                      paddingHorizontal: 10,
                      paddingVertical: 4,
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  >
                    {MAJORS[s.major]}
                  </Text>
                </View>
              </View>

              <IconButton
                icon="pencil-outline"
                iconColor={COLORS.subText}
                onPress={() => {
                  setEditId(s.id);
                  setEditName(s.name);
                  setEditClassName(s.className);
                  setEditMajor(s.major);
                  setVisible(true);
                }}
              />
              <IconButton
                icon="trash-can-outline"
                iconColor="#FF6B6B"
                onPress={() => deleteStudent(s.id)}
              />
            </View>
          </Surface>
        ))}
      </ScrollView>

      {/* EDIT DIALOG */}
      <Portal>
        <Dialog
          visible={visible}
          onDismiss={() => setVisible(false)}
          style={{ backgroundColor: COLORS.card }}
        >
          <Dialog.Title style={{ color: COLORS.text }}>Edit Siswa</Dialog.Title>
          <Dialog.Content>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              textColor={COLORS.text}
              style={{ backgroundColor: COLORS.input }}
            />
            {renderBoxSelection(CLASSES, editClassName, setEditClassName)}
            {renderMajorSelection(MAJORS, editMajor, setEditMajor)}
          </Dialog.Content>
          <Dialog.Actions style={{ justifyContent: "flex-end", gap: 8 }}>
            <Button
              mode="outlined"
              onPress={() => setVisible(false)}
              style={{ borderRadius: 12 }}
              textColor={COLORS.text}
            >
              Batal
            </Button>
            <Button
              mode="contained"
              onPress={saveEdit}
              style={{ borderRadius: 12 }}
            >
              Simpan
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}
