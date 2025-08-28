import React, { useEffect, useState } from 'react';
import { View, Text, Button, FlatList, TouchableOpacity, Share, StyleSheet, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [joke, setJoke] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    fetchCategories();
    loadStorage();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('https://api.chucknorris.io/jokes/categories');
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchJoke = async () => {
    try {
      const url = selectedCategory
        ? `https://api.chucknorris.io/jokes/random?category=${selectedCategory}`
        : 'https://api.chucknorris.io/jokes/random';
      const res = await fetch(url);
      const data = await res.json();
      setJoke(data.value);
      setHistory(prev => [data.value, ...prev].slice(0, 50));
      await AsyncStorage.setItem('history', JSON.stringify([data.value, ...history].slice(0, 50)));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleFavorite = async (item: string) => {
    let updated;
    if (favorites.includes(item)) {
      updated = favorites.filter(j => j !== item);
    } else {
      updated = [item, ...favorites];
    }
    setFavorites(updated);
    await AsyncStorage.setItem('favorites', JSON.stringify(updated));
  };

  const loadStorage = async () => {
    try {
      const storedHistory = await AsyncStorage.getItem('history');
      const storedFavorites = await AsyncStorage.getItem('favorites');
      if (storedHistory) setHistory(JSON.parse(storedHistory));
      if (storedFavorites) setFavorites(JSON.parse(storedFavorites));
    } catch (err) {
      console.error(err);
    }
  };

  const shareJoke = async (text: string) => {
    try {
      await Share.share({ message: text });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chuck Norris Jokes</Text>

      <Button title="Buscar piada" onPress={fetchJoke} />

      <FlatList
        data={categories}
        horizontal
        keyExtractor={item => item}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.category, selectedCategory === item && styles.selectedCategory]}
            onPress={() => setSelectedCategory(item)}>
            <Text style={styles.categoryText}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      <Text style={styles.joke}>{joke}</Text>
      {joke ? (
        <View style={styles.actions}>
          <Button title="Favoritar" onPress={() => toggleFavorite(joke)} />
          <Button title="Compartilhar" onPress={() => shareJoke(joke)} />
        </View>
      ) : null}

      <ScrollView style={styles.section}>
        <Text style={styles.sectionTitle}>Histórico</Text>
        {history.map((h, index) => (
          <TouchableOpacity key={index} onPress={() => setJoke(h)}>
            <Text style={styles.historyItem}>{h}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.section}>
        <Text style={styles.sectionTitle}>Favoritos</Text>
        {favorites.map((f, index) => (
          <View key={index} style={styles.favoriteItem}>
            <Text style={{ flex: 1 }}>{f}</Text>
            <Button title="Remover" onPress={() => toggleFavorite(f)} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  joke: { fontSize: 18, marginVertical: 20, textAlign: 'center' },
  category: { padding: 10, margin: 5, borderRadius: 20, backgroundColor: '#eee' },
  selectedCategory: { backgroundColor: '#ccc' },
  categoryText: { fontSize: 14 },
  actions: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 10 },
  section: { marginVertical: 10 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 5 },
  historyItem: { fontSize: 14, paddingVertical: 4 },
  favoriteItem: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 }
});
