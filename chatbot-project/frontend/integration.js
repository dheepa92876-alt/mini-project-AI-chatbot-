/**
 * Chatbot Integration Script
 * Easy integration for any website
 * 
 * Usage:
 * 1. Include this script in your HTML:
 *    <script src="integration.js"></script>
 * 
 * 2. Initialize with custom settings (optional):
 *    <script>
 *      window.CHATBOT_CONFIG = {
 *        apiUrl: 'http://your-api-url/api',
 *        position: 'bottom-right', // or 'bottom-left'
 *        theme: 'default' // or 'dark'
 *      };
 *    </script>
 */

(function() {
    'use strict';

    // Configuration
    const config = window.CHATBOT_CONFIG || {
        apiUrl: 'http://localhost:5000/api',
        position: 'bottom-right',
        theme: 'default'
    };

    // Load chatbot styles
    function loadStyles() {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'styles.css';
        document.head.appendChild(link);
    }

    // Load chatbot HTML
    function loadChatbotHTML() {
        const chatbotHTML = `
            <div id="chatbot-container" class="chatbot-container">
                <div id="chatbot-toggle" class="chatbot-toggle">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <span class="notification-badge" id="notification-badge" style="display: none;">1</span>
                </div>
                
                <div id="chatbot-window" class="chatbot-window">
                    <div class="chatbot-header">
                        <div class="header-content">
                            <div class="avatar">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
                                </svg>
                            </div>
                            <div class="header-text">
                                <h3>AI Assistant</h3>
                                <p class="status" id="status">Online · Smart chat</p>
                            </div>
                        </div>
                        <div class="header-actions">
                            <button id="new-chat-btn" class="new-chat-btn" type="button">
                                New chat
                            </button>
                            <button id="minimize-btn" class="minimize-btn" aria-label="Minimize chat">
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M5 10h10"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                    
                    <div id="chatbot-messages" class="chatbot-messages">
                        <div class="message bot-message">
                            <div class="message-content">
                                <p>Hello! I'm your AI assistant. How can I help you today?</p>
                            </div>
                            <span class="message-time">Just now</span>
                        </div>
                    </div>
                    
                    <div class="chatbot-input-container">
                        <div class="typing-indicator" id="typing-indicator" style="display: none;">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                        <textarea
                            id="chatbot-input"
                            class="chatbot-input"
                            placeholder="Ask anything about products, orders or support…"
                            autocomplete="off"
                            rows="1"
                        ></textarea>
                        <button id="send-btn" class="send-btn" aria-label="Send message">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                            </svg>
                        </button>
                        <span class="input-hint">Press Enter to send · Shift+Enter for a new line</span>
                    </div>
                </div>
            </div>
        `;

        const container = document.createElement('div');
        container.innerHTML = chatbotHTML;
        document.body.appendChild(container);

        // Apply position
        const chatbotContainer = document.getElementById('chatbot-container');
        if (config.position === 'bottom-left') {
            chatbotContainer.style.right = 'auto';
            chatbotContainer.style.left = '20px';
        }
    }

    // Initialize chatbot
    function init() {
        // Set API URL for chatbot.js
        window.CHATBOT_API_URL = config.apiUrl;

        // Load chatbot HTML
        loadChatbotHTML();

        // Load chatbot JavaScript
        const script = document.createElement('script');
        script.src = 'chatbot.js';
        script.onload = function() {
            console.log('Chatbot loaded successfully');
        };
        document.body.appendChild(script);
    }

    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
