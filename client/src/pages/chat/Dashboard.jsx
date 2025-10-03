import React, { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useSocket } from '../../contexts/SocketContext'
import Sidebar from '../../components/layout/Sidebar'
import ChatHeader from '../../components/chat/ChatHeader'
import MessageList from '../../components/chat/MessageList'
import MessageInput from '../../components/chat/MessageInput'

const Dashboard = () => {
  const { user, logout } = useAuth()
  const { socket, isConnected } = useSocket()
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [typingUsers, setTypingUsers] = useState([])

  // Handle incoming real-time messages
  useEffect(() => {
    if (!socket) return

    const handleNewMessage = (data) => {
      setMessages(prev => [...prev, data.message])
    }

    const handleUserTyping = (data) => {
      if (data.isTyping) {
        setTypingUsers(prev => [...prev.filter(u => u.userId !== data.senderId), {
          userId: data.senderId,
          username: data.senderName
        }])
      } else {
        setTypingUsers(prev => prev.filter(u => u.userId !== data.senderId))
      }
    }

    socket.on('new-message', handleNewMessage)
    socket.on('user-typing', handleUserTyping)

    return () => {
      socket.off('new-message', handleNewMessage)
      socket.off('user-typing', handleUserTyping)
    }
  }, [socket])

  const handleSendMessage = (content) => {
    if (!selectedConversation || !socket) return

    const messageData = {
      receiverId: selectedConversation.user._id,
      content,
      messageType: 'text'
    }

    // Optimistically add message to UI
    const optimisticMessage = {
      _id: Date.now().toString(),
      sender: {
        _id: user._id,
        username: user.username,
        avatar: user.avatar
      },
      content,
      createdAt: new Date(),
      read: false
    }

    setMessages(prev => [...prev, optimisticMessage])

    // Send via socket
    socket.emit('send-message', messageData)
  }

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation)
    setMessages([]) // Clear messages when switching conversations
    setTypingUsers([]) // Clear typing indicators
  }

  return (
    <div className="h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar
        conversations={[]}
        selectedConversation={selectedConversation}
        onSelectConversation={handleSelectConversation}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Connection Status Bar */}
        <div className={`px-4 py-2 text-sm font-medium ${
          isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span>
                {isConnected ? 'Connected to server' : 'Disconnected from server'}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">Welcome, {user?.username}</span>
              <button
                onClick={logout}
                className="bg-gray-200 hover:bg-gray-300 text-gray-900 font-medium py-1 px-3 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Chat Header */}
        <ChatHeader conversation={selectedConversation} />

        {/* Messages Area */}
        <div className="flex-1 flex flex-col">
          {selectedConversation ? (
            <>
              <MessageList 
                messages={messages} 
                typingUsers={typingUsers}
              />
              <MessageInput
                onSendMessage={handleSendMessage}
                receiverId={selectedConversation?.user?._id}
              />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Welcome to AdiChat
                </h3>
                <p className="text-gray-500 max-w-md">
                  Select a conversation from the sidebar to start chatting. 
                  Your messages will be delivered in real-time using WebSocket technology.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard