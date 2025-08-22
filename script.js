class WhatsAppChatApp {
    constructor() {
        this.currentUser = null;
        this.currentChat = 'bot';
        this.emailJsOtp = null;
        this.otpExpiry = null;
        
        // Default chat data
        this.chats = {
            bot: {
                name: 'AI Assistant',
                avatar: '🤖',
                status: 'Online',
                messages: [
                    {
                        id: 1,
                        sender: 'bot',
                        text: 'Hello! I\'m your AI assistant. How can I help you today?',
                        timestamp: new Date()
                    }
                ]
            },
            friend: {
                name: 'John Doe',
                avatar: '👨‍💼',
                status: 'Online',
                messages: [
                    {
                        id: 1,
                        sender: 'friend',
                        text: 'Hey there! How\'s it going?',
                        timestamp: new Date(Date.now() - 2 * 60 * 1000) // 2 minutes ago
                    },
                    {
                        id: 2,
                        sender: 'friend',
                        text: 'I was thinking we should catch up soon!',
                        timestamp: new Date(Date.now() - 1 * 60 * 1000) // 1 minute ago
                    }
                ]
            }
        };
        
        this.botResponses = [
            "That's interesting! Tell me more about that.",
            "I understand what you're saying. How can I help you with that?",
            "Thanks for sharing that with me. What would you like to know?",
            "I see! That's a great question. Let me think about that.",
            "Absolutely! I'm here to help you with whatever you need.",
            "That makes sense. Is there anything specific you'd like assistance with?",
            "I appreciate you reaching out. How can I make your day better?",
            "Great point! I'd love to help you explore that further.",
            "I'm glad you asked! That's something I can definitely help with.",
            "Interesting perspective! What other thoughts do you have on this?",
            "I hear you! Let's work through this together.",
            "That's a wonderful question. I'm here to support you.",
            "I understand your concern. How can we address this?",
            "Thanks for bringing that up. I'm ready to assist you.",
            "That sounds important to you. Tell me more about your goals."
        ];
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.loadCurrentChat();
    }
    
    bindEvents() {
        // Auth events
        document.getElementById('generateOtpBtn').addEventListener('click', () => this.generateOTP());
        document.getElementById('verifyOtpBtn').addEventListener('click', () => this.verifyOTP());
        document.getElementById('backToLoginBtn').addEventListener('click', () => this.backToLogin());
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
        
        // Chat events
        document.getElementById('sendButton').addEventListener('click', () => this.sendMessage());
        document.getElementById('messageInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
        
        // Chat list events
        document.querySelectorAll('.chat-item').forEach(item => {
            item.addEventListener('click', () => {
                const chatId = item.getAttribute('data-chat');
                this.switchChat(chatId);
            });
        });
        
        // Window controls (just for show)
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                // Just visual feedback
                btn.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    btn.style.transform = 'scale(1)';
                }, 100);
            });
        });
    }
    
    async generateOTP() {
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        
        if (!username || !email) {
            alert('Please enter both username and email');
            return;
        }
        
        if (!this.isValidEmail(email)) {
            alert('Please enter a valid email address');
            return;
        }
        
        // Generate 6-digit OTP
        this.emailJsOtp = Math.floor(100000 + Math.random() * 900000).toString();
        this.otpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes from now
        
        // Store user data temporarily
        this.currentUser = { username, email };

        const templateParams = {
            email: email,                  // matches {{email}}
    passcode: this.emailJsOtp,     // matches {{passcode}}
    time: new Date().toLocaleTimeString(),  // or expiry time
        };

        try {
            await emailjs.send("service_gw6j3vn", "template_mfqhl5q", templateParams);
            alert('OTP sent to your email!');
            // Show OTP form
            document.getElementById('loginForm').classList.add('hidden');
            document.getElementById('otpForm').classList.remove('hidden');
            
            // Auto-expire OTP after 10 minutes
            setTimeout(() => {
                if (this.emailJsOtp) {
                    this.emailJsOtp = null;
                    this.otpExpiry = null;
                    alert('OTP has expired. Please generate a new one.');
                    this.backToLogin();
                }
            }, 10 * 60 * 1000);

        } catch (error) {
            console.error('Failed to send OTP:', error);
            alert('Failed to send OTP. Please try again later.');
            this.emailJsOtp = null;
            this.otpExpiry = null;
        }
    }
    
    verifyOTP() {
        const enteredOTP = document.getElementById('otpInput').value.trim();
        
        if (!enteredOTP) {
            alert('Please enter the OTP');
            return;
        }
        
        if (!this.emailJsOtp) {
            alert('No OTP generated. Please generate OTP first.');
            return;
        }
        
        if (Date.now() > this.otpExpiry) {
            alert('OTP has expired. Please generate a new one.');
            this.backToLogin();
            return;
        }
        
        if (enteredOTP === this.emailJsOtp) {
            // OTP verified successfully
            this.emailJsOtp = null;
            this.otpExpiry = null;
            this.showChatDashboard();
        } else {
            alert('Invalid OTP. Please try again.');
            document.getElementById('otpInput').value = '';
        }
    }
    
    backToLogin() {
        document.getElementById('otpForm').classList.add('hidden');
        document.getElementById('loginForm').classList.remove('hidden');
        document.getElementById('otpInput').value = '';
        this.emailJsOtp = null;
        this.otpExpiry = null;
    }
    
    showChatDashboard() {
        document.getElementById('authScreen').classList.add('hidden');
        document.getElementById('chatDashboard').classList.remove('hidden');
        document.getElementById('userDisplayName').textContent = this.currentUser.username;
        document.getElementById('messageInput').focus();
    }
    
    logout() {
        this.currentUser = null;
        this.currentChat = 'bot';
        document.getElementById('chatDashboard').classList.add('hidden');
        document.getElementById('authScreen').classList.remove('hidden');
        document.getElementById('username').value = '';
        document.getElementById('email').value = '';
        document.getElementById('otpInput').value = '';
        this.backToLogin();
    }
    
    switchChat(chatId) {
        this.currentChat = chatId;
        
        // Update active chat item
        document.querySelectorAll('.chat-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-chat="${chatId}"]`).classList.add('active');
        
        // Update chat header
        const chat = this.chats[chatId];
        document.getElementById('contactName').textContent = chat.name;
        document.getElementById('contactAvatar').textContent = chat.avatar;
        
        // Load chat messages
        this.loadCurrentChat();
    }
    
    loadCurrentChat() {
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = '';
        
        const chat = this.chats[this.currentChat];
        if (!chat) return;
        
        chat.messages.forEach(message => {
            this.displayMessage(message);
        });
        
        this.scrollToBottom();
    }
    
    sendMessage() {
        const messageInput = document.getElementById('messageInput');
        const text = messageInput.value.trim();
        
        if (!text) return;
        
        // Create user message
        const userMessage = {
            id: Date.now(),
            sender: 'user',
            text: text,
            timestamp: new Date()
        };
        
        // Add to current chat
        this.chats[this.currentChat].messages.push(userMessage);
        this.displayMessage(userMessage);
        
        // Clear input
        messageInput.value = '';
        
        // Update last message in chat list
        this.updateChatListLastMessage(this.currentChat, text);
        
        // Generate response based on chat type
        if (this.currentChat === 'bot') {
            this.generateBotResponse();
        } else {
            // For friend chat, simulate a response occasionally
            if (Math.random() < 0.3) { // 30% chance of response
                setTimeout(() => this.generateFriendResponse(), 2000 + Math.random() * 3000);
            }
        }
        
        this.scrollToBottom();
    }
    
    generateBotResponse() {
        this.showTypingIndicator();
        
        setTimeout(() => {
            this.hideTypingIndicator();
            
            const randomResponse = this.botResponses[Math.floor(Math.random() * this.botResponses.length)];
            const botMessage = {
                id: Date.now(),
                sender: 'bot',
                text: randomResponse,
                timestamp: new Date()
            };
            
            this.chats.bot.messages.push(botMessage);
            this.displayMessage(botMessage);
            this.updateChatListLastMessage('bot', randomResponse);
            this.scrollToBottom();
        }, 1000 + Math.random() * 2000); // 1-3 seconds delay
    }
    
    generateFriendResponse() {
        const friendResponses = [
            "Haha, that's funny!",
            "I totally agree with you.",
            "Really? Tell me more!",
            "That's awesome!",
            "I see what you mean.",
            "Thanks for sharing that!",
            "Interesting point of view.",
            "I'll think about that.",
            "You're absolutely right!",
            "That made my day!"
        ];
        
        this.showTypingIndicator();
        
        setTimeout(() => {
            this.hideTypingIndicator();
            
            const randomResponse = friendResponses[Math.floor(Math.random() * friendResponses.length)];
            const friendMessage = {
                id: Date.now(),
                sender: 'friend',
                text: randomResponse,
                timestamp: new Date()
            };
            
            this.chats.friend.messages.push(friendMessage);
            this.displayMessage(friendMessage);
            this.updateChatListLastMessage('friend', randomResponse);
            this.scrollToBottom();
        }, 1000 + Math.random() * 2000);
    }
    
    displayMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.sender}-message`;
        
        const avatar = this.getMessageAvatar(message.sender);
        const time = this.formatTime(message.timestamp);
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                <div class="message-bubble">${this.escapeHtml(message.text)}</div>
                <div class="message-time">${time}</div>
            </div>
        `;
        
        chatMessages.appendChild(messageDiv);
    }
    
    getMessageAvatar(sender) {
        if (sender === 'user') return '👤';
        if (sender === 'bot') return '🤖';
        if (sender === 'friend') return '👨‍💼';
        return '👤';
    }
    
    showTypingIndicator() {
        const chatMessages = document.getElementById('chatMessages');
        const typingDiv = document.createElement('div');
        typingDiv.className = `message ${this.currentChat}-message`;
        typingDiv.id = 'typing-indicator';
        
        const avatar = this.getMessageAvatar(this.currentChat);
        
        typingDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                <div class="typing-indicator">
                    <div class="typing-dots">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }
    
    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }
    
    updateChatListLastMessage(chatId, message) {
        const chatItem = document.querySelector(`[data-chat="${chatId}"]`);
        if (chatItem) {
            const lastMessageElement = chatItem.querySelector('.chat-last-message');
            const timeElement = chatItem.querySelector('.chat-time');
            
            lastMessageElement.textContent = message.length > 30 ? message.substring(0, 30) + '...' : message;
            timeElement.textContent = 'Now';
        }
    }
    
    formatTime(timestamp) {
        const now = new Date();
        const messageTime = new Date(timestamp);
        const diffMinutes = Math.floor((now - messageTime) / (1000 * 60));
        
        if (diffMinutes < 1) return 'Now';
        if (diffMinutes < 60) return `${diffMinutes}m ago`;
        
        const hours = messageTime.getHours();
        const minutes = messageTime.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const displayMinutes = minutes.toString().padStart(2, '0');
        
        return `${displayHours}:${displayMinutes} ${ampm}`;
    }
    
    scrollToBottom() {
        setTimeout(() => {
            const chatMessages = document.getElementById('chatMessages');
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 100);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new WhatsAppChatApp();
});


