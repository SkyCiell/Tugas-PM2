import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Text, TextInput } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Index() {
    const [name, setName] = useState("")
    const [age, setAge] = useState("")
    const [className, setClassName] = useState("")
    const [major, setMajor] = useState("")
    
    async function storeData() {
       const data = { name, age, className, major };
       await AsyncStorage.setItem('userData', JSON.stringify(data));
    }

    async function removeData() {
       await AsyncStorage.removeItem('userData');
       setName("");
       setAge("");
       setClassName("");
       setMajor("");
    }
    
    async function getData() {
        const value = await AsyncStorage.getItem('userData');
        if(value !== null) {
            const data = JSON.parse(value);
            setName(data.name || "");
            setAge(data.age || "");
            setClassName(data.className || "");
            setMajor(data.major || "");
        }
    }

    useEffect(() => {
        getData();
    }, []);

    return (
        <SafeAreaView>
            <Text>Nama: {name} </Text>
            <TextInput placeholder="Masukkan nama" value={name} onChangeText={setName}/>

            <Text>Umur: {age} </Text>
            <TextInput placeholder="Masukkan umur" value={age} onChangeText={setAge}/>

            <Text>Kelas: {className} </Text>
            <TextInput placeholder="Masukkan kelas" value={className} onChangeText={setClassName}/>

            <Text>Jurusan: {major} </Text>
            <TextInput placeholder="Masukkan jurusan" value={major} onChangeText={setMajor}/>

            <Button title="Simpan" onPress={storeData} />
            <Button title="Hapus" onPress={removeData} />
            <Button title="Ambil" onPress={getData} />

        </SafeAreaView>
    )
}