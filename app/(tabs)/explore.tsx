import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  const [contador, setContador] = useState(0);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Segunda tela:</Text>

      <Text style={styles.texto}>Contador: {contador}</Text>

      <Pressable style={styles.botao} onPress={() => setContador(contador + 1)}>
        <Text style={styles.textoBotao}>Clique aqui</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },

  titulo: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 20,
  },

  texto: {
    fontSize: 20,
    marginBottom: 20,
  },

  botao: {
    backgroundColor: "#2E8B57",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 10,
  },

  textoBotao: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
});
