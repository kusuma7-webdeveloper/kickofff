import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { TextInput, Button, Card, Title, Snackbar } from 'react-native-paper';
import apiClient from '../../config/apiClient';
import { parseAxiosError } from '../../config/errorUtils';
import { useAuth } from '../../contexts/AuthContext';

const CreatePostScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ visible: false, message: '' });

  const auth = useAuth();
  const validate = () => title.trim().length >= 3 && description.trim().length >= 5;

  const handleSubmit = async () => {
    if (!validate()) {
      setSnack({ visible: true, message: 'Please enter valid title and description.' });
      return;
    }
    setLoading(true);
    try {
      console.debug('CreatePost: sending', { title, description });
      const res = await apiClient.post('/posts/create', { title, description });
      console.debug('CreatePost: response', { status: res.status, data: res.data });
      const data = res.data;
      if (res.status >= 200 && res.status < 300) {
        setSnack({ visible: true, message: '✅ Post created successfully!' });
        setTimeout(() => navigation.navigate('Posts', { refreshKey: Date.now() }), 800);
      } else {
        setSnack({ visible: true, message: data?.message || `❌ Failed to create post (${res.status})` });
      }
    } catch (err) {
      console.error('Post error:', err);
      const parsed = parseAxiosError(err);
      if (parsed.status === 401) {
        setSnack({ visible: true, message: '🔒 Not authenticated. Please log in.' });
      } else if (parsed.isNetwork) {
        setSnack({ visible: true, message: '⚠️ Network error. Check your connection.' });
      } else {
        setSnack({ visible: true, message: parsed.message || 'Server error' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <View style={styles.container}>
        <Card style={styles.card}>
          <Card.Content>
            <Title>Create Post</Title>
            <TextInput label="Title" value={title} onChangeText={setTitle} mode="outlined" style={styles.input} />
            <TextInput
              label="Description"
              value={description}
              onChangeText={setDescription}
              mode="outlined"
              multiline
              style={styles.input}
            />
            <Button mode="contained" onPress={handleSubmit} loading={loading} disabled={!validate() || loading}>
              Submit
            </Button>
          </Card.Content>
        </Card>
        <Snackbar visible={snack.visible} onDismiss={() => setSnack({ visible: false, message: '' })} duration={2500}>
          {snack.message}
        </Snackbar>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F9FAFB' },
  card: { backgroundColor: '#EDEDED', padding: 8, borderRadius: 12 },
  input: { marginBottom: 12 },
});

export default CreatePostScreen;
