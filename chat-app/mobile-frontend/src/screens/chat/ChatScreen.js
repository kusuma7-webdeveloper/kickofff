import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  TextInput,
  IconButton,
  Text,
  Surface,
  Avatar,
} from 'react-native-paper';
import { Animated, Easing } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { useTheme } from '../../contexts/ThemeContext';
import MessageBubble from '../../components/MessageBubble';
import TypingIndicator from '../../components/TypingIndicator';
import axios from 'axios';
import { API_BASE_URL } from '../../config/api';

const ChatScreen = ({ route, navigation }) => {
  const { user: selectedUser } = route.params;
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const { user } = useAuth();
  const { sendMessage, messages: socketMessages, typingUsers, sendTyping, onlineUsers } = useSocket();
  const { theme } = useTheme();

  useEffect(() => {
    if (selectedUser) {
      fetchMessages();
      // Set header title with online status
      navigation.setOptions({
        headerTitle: () => (
          <View style={styles.headerTitle}>
            <Avatar.Text
              size={32}
              label={selectedUser.username.charAt(0).toUpperCase()}
              style={[styles.headerAvatar, { backgroundColor: theme.colors.primary }]}
            />
            <View style={styles.headerInfo}>
              <Text style={[styles.headerName, { color: theme.colors.onSurface }]}>
                {selectedUser.username}
              </Text>
              <Text style={[styles.headerStatus, { color: theme.colors.onSurfaceVariant }]}>
                {onlineUsers.has(selectedUser._id) ? 'Online' : 'Offline'}
              </Text>
            </View>
          </View>
        ),
      });
    }
  }, [selectedUser, onlineUsers]);

  useEffect(() => {
    // Filter messages for current conversation
    const filteredMessages = socketMessages.filter(msg => 
      (msg.sender._id === user._id && msg.receiver._id === selectedUser._id) ||
      (msg.sender._id === selectedUser._id && msg.receiver._id === user._id)
    );
    setMessages(prev => {
      const combined = [...prev, ...filteredMessages];
      // Remove duplicates based on _id
      const unique = combined.filter((msg, index, self) => 
        index === self.findIndex(m => m._id === msg._id)
      );
      return unique.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    });
  }, [socketMessages, selectedUser, user]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/messages/conversation/${selectedUser._id}`);
      setMessages(response.data.messages || []);
      
      // Mark messages as read
      await axios.put(`${API_BASE_URL}/messages/mark-read/${selectedUser._id}`);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (newMessage.trim() && selectedUser) {
      sendMessage(selectedUser._id, newMessage.trim());
      setNewMessage('');
      
      // Stop typing indicator
      if (isTyping) {
        sendTyping(selectedUser._id, false);
        setIsTyping(false);
      }
    }
  };

  const handleTyping = (text) => {
    setNewMessage(text);
    
    if (!isTyping && text.length > 0) {
      setIsTyping(true);
      sendTyping(selectedUser._id, true);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendTyping(selectedUser._id, false);
    }, 1000);
  };

  const renderMessage = ({ item, index }) => {
    const isOwn = item.sender._id === user._id;
    const showAvatar = index === 0 || messages[index - 1].sender._id !== item.sender._id;
    
    return (
      <MessageBubble
        message={item}
        isOwn={isOwn}
        showAvatar={showAvatar}
        theme={theme}
      />
    );
  };

  const renderTypingIndicator = () => {
    if (typingUsers.get(selectedUser._id)) {
      return (
        <TypingIndicator
          user={selectedUser}
          theme={theme}
        />
      );
    }
    return null;
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Avatar.Text
        size={80}
        label={selectedUser.username.charAt(0).toUpperCase()}
        style={[styles.emptyAvatar, { backgroundColor: theme.colors.primary }]}
      />
      <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
        Start a conversation with {selectedUser.username}
      </Text>
    </View>
  );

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

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}> 
        {[0,1,2].map(i => (
          <Animated.View key={i} style={[styles.emptyState, { opacity: placeholderOpacity, width: '92%' }]} />
        ))}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item._id}
        contentContainerStyle={[
          styles.messagesList,
          messages.length === 0 && styles.emptyContainer
        ]}
        ListEmptyComponent={renderEmptyState}
        ListFooterComponent={renderTypingIndicator}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      <Surface style={[styles.inputContainer, { backgroundColor: theme.colors.surface }]}>
        <TextInput
          value={newMessage}
          onChangeText={handleTyping}
          placeholder="Type a message..."
          mode="outlined"
          multiline
          maxLength={1000}
          style={styles.textInput}
          contentStyle={styles.textInputContent}
          right={
            <TextInput.Icon
              icon="send"
              onPress={handleSendMessage}
              disabled={!newMessage.trim()}
              iconColor={newMessage.trim() ? theme.colors.primary : theme.colors.onSurfaceVariant}
            />
          }
        />
      </Surface>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerStatus: {
    fontSize: 12,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyAvatar: {
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  inputContainer: {
    padding: 16,
    elevation: 8,
  },
  textInput: {
    maxHeight: 100,
  },
  textInputContent: {
    paddingRight: 50,
  },
});

export default ChatScreen;
