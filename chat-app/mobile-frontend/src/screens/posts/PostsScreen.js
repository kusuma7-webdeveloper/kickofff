import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Title, Paragraph, FAB, useTheme } from 'react-native-paper';
import { apiFetch } from '../../config/api';
import { useFocusEffect } from '@react-navigation/native';
import { Animated, Easing } from 'react-native';

// PostsScreen uses the global Skeleton component for loading placeholders

const PostsScreen = ({ navigation, route }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const theme = useTheme();

  const fetchPosts = async () => {
    try {
      if (!refreshing) setLoading(true);
      const res = await apiFetch('/posts');
      const data = await res.json();
      if (res.ok) setPosts(data.posts || []);
      else setPosts([]);
    } catch (err) {
      console.error('Fetch posts error', err);
      setPosts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (route.params?.refreshKey) fetchPosts();
    }, [route.params?.refreshKey])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const renderItem = ({ item }) => (
    <Card style={styles.card}>
      <Card.Title title={item.username || 'User'} />
      <Card.Content>
        <Title>{item.title}</Title>
        <Paragraph>{item.description}</Paragraph>
      </Card.Content>
    </Card>
  );

  // Animated pulsing placeholder for loading state
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const placeholderOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={{ padding: 12 }}>
          {[0, 1, 2].map((i) => (
            <Animated.View key={i} style={[styles.card, { opacity: placeholderOpacity, backgroundColor: '#FAFAFB' }]}>
              <Title style={styles.placeholderTitle}>Loading title</Title>
              <Paragraph style={styles.placeholderText}>Please wait while we load posts...</Paragraph>
            </Animated.View>
          ))}
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(i) => i._id || Math.random().toString()}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />}
          contentContainerStyle={{ padding: 12 }}
        />
      )}
      <FAB icon="plus" style={styles.fab} onPress={() => navigation.navigate('CreatePost')} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  card: { marginBottom: 12, backgroundColor: '#FFFFFF', borderRadius: 12, elevation: 2, padding: 12 },
  fab: { position: 'absolute', right: 16, bottom: 16 },
  placeholderTitle: { color: '#CBD5E1', marginBottom: 6 },
  placeholderText: { color: '#E2E8F0' },
});

export default PostsScreen;
