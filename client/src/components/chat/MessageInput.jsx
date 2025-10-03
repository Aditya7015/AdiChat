import React, { useState } from 'react'
import { useSocket } from '../../contexts/SocketContext'

const MessageInput = ({ onSendMessage, receiverId }) => {
  const [message, setMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const { socket } = useSocket()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (message.trim() && receiverId) {
      onSendMessage(message.trim())
      setMessage('')
      
      // Stop typing indicator
      if (socket && isTyping) {
        socket.emit('typing-stop', { receiverId })
        setIsTyping(false)
      }
    }
  }

  const handleInputChange = (e) => {
    const value = e.target.value
    setMessage(value)

    // Handle typing indicators
    if (socket && receiverId) {
      if (value.trim() && !isTyping) {
        socket.emit('typing-start', { receiverId })
        setIsTyping(true)
      } else if (!value.trim() && isTyping) {
        socket.emit('typing-stop', { receiverId })
        setIsTyping(false)
      }
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="bg-white border-t border-gray-200 p-4">
      <form onSubmit={handleSubmit} className="flex space-x-4">
        <div className="flex-1">
          <input
            type="text"
            value={message}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="w-full px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            disabled={!receiverId}
          />
        </div>
        <button
          type="submit"
          disabled={!message.trim() || !receiverId}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white p-3 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </form>
    </div>
  )
}

export default MessageInput