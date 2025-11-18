import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Surface, Avatar } from 'react-native-paper';
import { formatDistanceToNow } from 'date-fns';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const MessageBubble = ({ message, isOwn, showAvatar, theme }) => {
  const formatTime = (timestamp) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (error) {
      return '';
    }
  };

  const getStatusIcon = () => {
    if (!isOwn) return null;
    
    switch (message.status) {
      case 'sent':
        return <MaterialCommunityIcons name="check" size={12} color={theme.colors.onSurfaceVariant} />;
      case 'delivered':
        return <MaterialCommunityIcons name="check-all" size={12} color={theme.colors.onSurfaceVariant} />;
      case 'read':
        return <MaterialCommunityIcons name="check-all" size={12} color={theme.colors.primary} />;
      default:
        return <MaterialCommunityIcons name="clock-outline" size={12} color={theme.colors.onSurfaceVariant} />;
    }
  };

  return (
    <View style={[
      styles.container,
      isOwn ? styles.ownMessage : styles.otherMessage
    ]}>
      {!isOwn && showAvatar && (
        <Avatar.Text
          size={32}
          label={message.sender.username.charAt(0).toUpperCase()}
          style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
        />
      )}
      
      {!isOwn && !showAvatar && <View style={styles.avatarSpacer} />}
      
      <View style={[
        styles.bubbleContainer,
        isOwn ? styles.ownBubbleContainer : styles.otherBubbleContainer
      ]}>
        <Surface style={[
          styles.bubble,
          {
            backgroundColor: isOwn ? theme.colors.primary : theme.colors.surface,
            elevation: 2,
          }
        ]}>
          <Text style={[
            styles.messageText,
            { color: isOwn ? theme.colors.onPrimary : theme.colors.onSurface }
          ]}>
            {message.content}
          </Text>
          
          <View style={styles.messageFooter}>
            <Text style={[
              styles.timeText,
              { color: isOwn ? theme.colors.onPrimary : theme.colors.onSurfaceVariant }
            ]}>
              {formatTime(message.createdAt)}
            </Text>
            {getStatusIcon()}
          </View>
        </Surface>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: 2,
    paddingHorizontal: 8,
  },
  ownMessage: {
    justifyContent: 'flex-end',
  },
  otherMessage: {
    justifyContent: 'flex-start',
  },
  avatar: {
    marginRight: 8,
    alignSelf: 'flex-end',
  },
  avatarSpacer: {
    width: 40,
  },
  bubbleContainer: {
    maxWidth: '75%',
    minWidth: '20%',
  },
  ownBubbleContainer: {
    alignItems: 'flex-end',
  },
  otherBubbleContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginVertical: 1,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  timeText: {
    fontSize: 11,
    marginRight: 4,
  },
});

export default MessageBubble;
