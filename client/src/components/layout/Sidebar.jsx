import React from 'react'
import { useAuth } from '../../contexts/AuthContext'

const Sidebar = ({ conversations, selectedConversation, onSelectConversation }) => {
  const { user } = useAuth()

  // Mock data for demonstration
  const mockConversations = [
    {
      _id: '1',
      user: {
        _id: '2',
        username: 'John Doe',
        avatar: '',
        isOnline: true
      },
      lastMessage: {
        content: 'Hey there! How are you?',
        createdAt: new Date()
      },
      unreadCount: 2
    },
    {
      _id: '2',
      user: {
        _id: '3',
        username: 'Jane Smith',
        avatar: '',
        isOnline: false
      },
      lastMessage: {
        content: 'Meeting at 3 PM tomorrow',
        createdAt: new Date(Date.now() - 3600000)
      },
      unreadCount: 0
    }
  ]

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Messages</h2>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {mockConversations.map((conversation) => (
          <div
            key={conversation._id}
            className={`p-4 border-b border-gray-100 cursor-pointer transition-colors hover:bg-gray-50 ${
              selectedConversation?._id === conversation._id ? 'bg-blue-50 border-blue-200' : ''
            }`}
            onClick={() => onSelectConversation(conversation)}
          >
            <div className="flex items-center space-x-3">
              {/* User Avatar */}
              <div className="relative">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {conversation.user.username.charAt(0).toUpperCase()}
                </div>
                {conversation.user.isOnline && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                )}
              </div>

              {/* Conversation Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-gray-900 truncate">
                    {conversation.user.username}
                  </h3>
                  <span className="text-xs text-gray-500">
                    {formatTime(conversation.lastMessage.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate mt-1">
                  {conversation.lastMessage.content}
                </p>
              </div>

              {/* Unread Badge */}
              {conversation.unreadCount > 0 && (
                <div className="flex-shrink-0">
                  <span className="bg-blue-600 text-white text-xs font-medium px-2 py-1 rounded-full">
                    {conversation.unreadCount}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Current User Info */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.username}
            </p>
            <p className="text-xs text-gray-500 truncate">
              Online
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar