/**
 * Chatbot Frontend JavaScript
 * Handles UI interactions and API communication
 */

class ChatbotUI {
    constructor(apiUrl = 'http://localhost:5000/api') {
        this.apiUrl = apiUrl;
        this.isOpen = false;
        this.isTyping = false;
        this.conversation = [];
        this.maxHistory = 16; // keep last 16 exchanges for better context
        this.init();
    }

    init() {
        // DOM Elements
        this.toggleBtn = document.getElementById('chatbot-toggle');
        this.chatWindow = document.getElementById('chatbot-window');
        this.messagesContainer = document.getElementById('chatbot-messages');
        this.inputField = document.getElementById('chatbot-input');
        this.sendBtn = document.getElementById('send-btn');
        this.minimizeBtn = document.getElementById('minimize-btn');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.statusElement = document.getElementById('status');
        this.notificationBadge = document.getElementById('notification-badge');
        this.suggestionButtons = document.querySelectorAll('.chat-suggestion');
        this.newChatBtn = document.getElementById('new-chat-btn');
        this.inputHint = document.querySelector('.input-hint');

        // Event Listeners
        this.toggleBtn.addEventListener('click', () => this.toggleChat());
        this.minimizeBtn.addEventListener('click', () => this.toggleChat());
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.inputField.addEventListener('keydown', (e) => {
            // Enter to send, Shift+Enter for new line
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Auto-resize textarea as user types
        this.inputField.addEventListener('input', () => this.autoResizeInput());

        // Quick suggestion buttons
        if (this.suggestionButtons && this.suggestionButtons.length) {
            this.suggestionButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    const question = btn.getAttribute('data-question');
                    if (question) {
                        this.handleSuggestionClick(question);
                    }
                });
            });
        }

        // New chat / reset conversation
        if (this.newChatBtn) {
            this.newChatBtn.addEventListener('click', () => this.resetConversation());
        }

        // Seed conversation history with initial assistant greeting if present
        const initialBotMessage = this.messagesContainer?.querySelector('.bot-message .message-content p');
        if (initialBotMessage && initialBotMessage.textContent) {
            this.pushToConversation('assistant', initialBotMessage.textContent.trim());
        }

        // Initialize input size
        this.autoResizeInput();

        // Check API health on load
        this.checkHealth();
    }

    async checkHealth() {
        try {
            const response = await fetch(`${this.apiUrl}/health`);
            if (response.ok) {
                this.updateStatus('Online', true);
            } else {
                this.updateStatus('Offline', false);
            }
        } catch (error) {
            console.error('Health check failed:', error);
            this.updateStatus('Offline', false);
        }
    }

    updateStatus(text, isOnline) {
        if (this.statusElement) {
            this.statusElement.textContent = text;
            this.statusElement.style.color = isOnline ? '#4ade80' : '#f87171';
        }
    }

    toggleChat() {
        this.isOpen = !this.isOpen;
        
        if (this.isOpen) {
            this.chatWindow.classList.add('active');
            this.inputField.focus();
            this.hideNotification();
        } else {
            this.chatWindow.classList.remove('active');
        }
    }

    showNotification() {
        if (this.notificationBadge && !this.isOpen) {
            this.notificationBadge.style.display = 'flex';
        }
    }

    hideNotification() {
        if (this.notificationBadge) {
            this.notificationBadge.style.display = 'none';
        }
    }

    showTyping() {
        this.isTyping = true;
        if (this.typingIndicator) {
            this.typingIndicator.style.display = 'flex';
        }
        this.inputField.disabled = true;
        this.sendBtn.disabled = true;
    }

    hideTyping() {
        this.isTyping = false;
        if (this.typingIndicator) {
            this.typingIndicator.style.display = 'none';
        }
        this.inputField.disabled = false;
        this.sendBtn.disabled = false;
    }

    autoResizeInput() {
        if (!this.inputField) return;
        const el = this.inputField;
        el.style.height = 'auto';
        const maxHeight = 96; // cap height so it doesn't cover the chat
        const newHeight = Math.min(el.scrollHeight, maxHeight);
        el.style.height = `${newHeight}px`;
        el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
    }

    addMessage(text, isUser = false, isRich = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const p = document.createElement('p');
        if (isRich && !isUser) {
            p.innerHTML = this.formatMarkdownLike(text);
        } else {
            p.textContent = text;
        }
        contentDiv.appendChild(p);
        
        const timeSpan = document.createElement('span');
        timeSpan.className = 'message-time';
        timeSpan.textContent = this.getCurrentTime();
        
        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(timeSpan);
        
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();

        // Track structured conversation history for smarter backends
        this.pushToConversation(isUser ? 'user' : 'assistant', text);
    }

    formatMarkdownLike(text) {
        if (!text) return '';
        // Basic escaping of angle brackets
        let html = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        // Bold **text**
        html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        // Italic *text*
        html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
        // Inline code `code`
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
        // Line breaks
        html = html.replace(/\n/g, '<br>');
        return html;
    }

    pushToConversation(role, content) {
        this.conversation.push({ role, content });
        // Keep only the most recent N messages to avoid unbounded growth
        if (this.conversation.length > this.maxHistory) {
            this.conversation = this.conversation.slice(-this.maxHistory);
        }
    }

    getConversationHistory() {
        // Return a shallow copy so callers can't mutate internal state
        return this.conversation.slice();
    }

    resetConversation() {
        // Clear UI messages except keep an opening greeting
        if (this.messagesContainer) {
            this.messagesContainer.innerHTML = '';

            const greeting = 'New chat started. How can I help you now?';
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message bot-message';

            const contentDiv = document.createElement('div');
            contentDiv.className = 'message-content';

            const p = document.createElement('p');
            p.textContent = greeting;
            contentDiv.appendChild(p);

            const timeSpan = document.createElement('span');
            timeSpan.className = 'message-time';
            timeSpan.textContent = this.getCurrentTime();

            messageDiv.appendChild(contentDiv);
            messageDiv.appendChild(timeSpan);

            this.messagesContainer.appendChild(messageDiv);
        }

        // Reset structured history
        this.conversation = [
            {
                role: 'assistant',
                content: 'New chat started. How can I help you now?'
            }
        ];

        this.scrollToBottom();
    }

    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    async handleSuggestionClick(question) {
        // Show the clicked suggestion as user message and send it
        this.inputField.value = question;
        await this.sendMessage();
    }

    async sendMessage() {
        const message = this.inputField.value.trim();
        
        if (!message || this.isTyping) {
            return;
        }

        // Add user message to UI
        this.addMessage(message, true);
        this.inputField.value = '';
        
        // Show typing indicator
        this.showTyping();
        
        // If chat is closed, open it
        if (!this.isOpen) {
            this.toggleChat();
        }

        try {
            // Send message and recent conversation history to API
            const response = await fetch(`${this.apiUrl}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: message,
                    history: this.getConversationHistory()
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            // Simulate typing delay for better UX
            await this.delay(500);

            // Render richer, intent-aware response
            this.renderResponse(data);
            
        } catch (error) {
            console.error('Error sending message:', error);
            this.addMessage('Sorry, I\'m having trouble connecting. Please try again later.');
            this.updateStatus('Offline', false);
        } finally {
            this.hideTyping();
            this.inputField.focus();
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    renderResponse(data) {
        const text = data.response || 'Sorry, I encountered an error.';
        // Use rich rendering for assistant so markdown-style output looks good
        this.addMessage(text, false, true);

        // If backend provided a structured product list, show beautiful product cards
        if (Array.isArray(data.products) && data.products.length) {
            this.addProductsMessage(data.products, data.products_context);
        }

        // If backend provided order/shipment info, show an order status card
        if (data.order || data.order_found !== undefined) {
            this.addOrderStatusMessage(data.order, data.order_found);
        }
    }

    addProductsMessage(products, context = {}) {
        const wrapper = document.createElement('div');
        wrapper.className = 'message bot-message products-message';

        const content = document.createElement('div');
        content.className = 'message-content products-content';

        const heading = document.createElement('div');
        heading.className = 'products-heading';
        heading.textContent = context?.matched_category
            ? `Here are some ${context.matched_category} picks you might like:`
            : 'Here are a few products you might like:';
        content.appendChild(heading);

        const list = document.createElement('div');
        list.className = 'products-list';

        products.forEach((p) => {
            const card = document.createElement('div');
            card.className = 'product-card';

            const name = document.createElement('div');
            name.className = 'product-name';
            name.textContent = p.name;

            const meta = document.createElement('div');
            meta.className = 'product-meta';
            meta.textContent = p.category;

            const footer = document.createElement('div');
            footer.className = 'product-footer';

            const price = document.createElement('span');
            price.className = 'product-price';
            price.textContent = p.price != null ? `$${p.price.toFixed(2)}` : '';

            const badge = document.createElement('span');
            badge.className = 'product-badge';
            badge.textContent = p.badge || 'Recommended';

            footer.appendChild(price);
            footer.appendChild(badge);

            const shipping = document.createElement('div');
            shipping.className = 'product-shipping';
            shipping.textContent = p.shipping || '';

            card.appendChild(name);
            card.appendChild(meta);
            card.appendChild(footer);
            card.appendChild(shipping);

            list.appendChild(card);
        });

        content.appendChild(list);
        wrapper.appendChild(content);
        this.messagesContainer.appendChild(wrapper);
        this.scrollToBottom();
    }

    addOrderStatusMessage(order, found) {
        const wrapper = document.createElement('div');
        wrapper.className = 'message bot-message order-message';

        const content = document.createElement('div');
        content.className = 'message-content order-content';

        const heading = document.createElement('div');
        heading.className = 'order-heading';
        heading.textContent = 'Order status';
        content.appendChild(heading);

        if (!found || !order) {
            const info = document.createElement('div');
            info.className = 'order-info';
            info.textContent = 'I could not find that order. Please double‑check the order number (e.g. #12345 or #98765).';
            content.appendChild(info);
        } else {
            const subtitle = document.createElement('div');
            subtitle.className = 'order-subtitle';
            subtitle.textContent = `Order #${order.order_number} · ${order.status}`;
            content.appendChild(subtitle);

            const items = document.createElement('ul');
            items.className = 'order-items';
            (order.items || []).forEach((item) => {
                const li = document.createElement('li');
                li.textContent = `${item.qty} × ${item.name}`;
                items.appendChild(li);
            });
            content.appendChild(items);

            const shipment = order.shipment || {};
            const shipmentBox = document.createElement('div');
            shipmentBox.className = 'order-shipment';

            const eta = document.createElement('div');
            eta.className = 'order-eta';
            eta.textContent = shipment.eta ? `Estimated delivery: ${shipment.eta}` : 'Estimated delivery information not available.';

            const carrier = document.createElement('div');
            carrier.className = 'order-carrier';
            if (shipment.carrier && shipment.tracking) {
                carrier.textContent = `Carrier: ${shipment.carrier} · Tracking: ${shipment.tracking}`;
            } else {
                carrier.textContent = 'Shipment is being prepared. Tracking will appear once the package is handed to the carrier.';
            }

            shipmentBox.appendChild(eta);
            shipmentBox.appendChild(carrier);
            content.appendChild(shipmentBox);
        }

        wrapper.appendChild(content);
        this.messagesContainer.appendChild(wrapper);
        this.scrollToBottom();
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // You can customize the API URL here
    const apiUrl = window.CHATBOT_API_URL || 'http://localhost:5000/api';
    window.chatbot = new ChatbotUI(apiUrl);
    
    // Show notification badge after a delay (demo purposes)
    setTimeout(() => {
        if (!window.chatbot.isOpen) {
            window.chatbot.showNotification();
        }
    }, 3000);
});
