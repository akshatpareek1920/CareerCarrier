// Chatbot functionality - FIXED with error handling

const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const clearChatBtn = document.getElementById('clear-chat');
const suggestionBtns = document.querySelectorAll('.suggestion-btn');
const quickSuggestions = document.getElementById('quick-suggestions');

// Handle send message
if (sendBtn) {
    sendBtn.addEventListener('click', sendMessage);
}

if (userInput) {
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Auto-resize textarea
    userInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
    });
}

// Handle suggestions
suggestionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const message = btn.dataset.message;
        if (userInput) {
            userInput.value = message;
            sendMessage();
            // Hide suggestions after first use
            if (quickSuggestions) {
                quickSuggestions.style.display = 'none';
            }
        }
    });
});

// Clear chat
if (clearChatBtn) {
    clearChatBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear the chat history?')) {
            const firstMessage = chatMessages.querySelector('.message');
            chatMessages.innerHTML = '';
            if (firstMessage) {
                chatMessages.appendChild(firstMessage.cloneNode(true));
            }
            // Show suggestions again
            if (quickSuggestions) {
                quickSuggestions.style.display = 'flex';
            }
        }
    });
}

async function sendMessage() {
    if (!userInput || !chatMessages || !sendBtn) {
        console.error('Required elements not found');
        return;
    }

    const message = userInput.value.trim();
    if (!message) return;

    // Add user message
    addMessage(message, 'user');
    userInput.value = '';
    userInput.style.height = 'auto';

    // Show typing indicator
    const typingId = addTypingIndicator();

    // Disable send button
    sendBtn.disabled = true;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ message: message })
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        // Remove typing indicator
        removeTypingIndicator(typingId);

        // Add bot response
        if (data.response) {
            addMessage(data.response, 'bot');
        } else {
            addMessage('Sorry, I received an empty response. Please try again.', 'bot');
        }

    } catch (error) {
        console.error('Chat error:', error);
        removeTypingIndicator(typingId);

        let errorMessage = 'Sorry, I encountered an error. ';
        if (error.message.includes('Failed to fetch')) {
            errorMessage += 'Please check your internet connection.';
        } else if (error.message.includes('500')) {
            errorMessage += 'The AI service is temporarily unavailable. Please ensure your Groq API key is configured correctly.';
        } else {
            errorMessage += 'Please try again. Error: ' + error.message;
        }

        addMessage(errorMessage, 'bot');
    }

    // Enable send button
    sendBtn.disabled = false;
    userInput.focus();
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = sender === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';

    const content = document.createElement('div');
    content.className = 'message-content';
    content.innerHTML = formatMessage(text);

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message';
    typingDiv.id = 'typing-indicator';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = '<i class="fas fa-robot"></i>';

    const content = document.createElement('div');
    content.className = 'message-content';
    content.innerHTML = '<div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>';

    typingDiv.appendChild(avatar);
    typingDiv.appendChild(content);

    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return 'typing-indicator';
}

function removeTypingIndicator(id) {
    const indicator = document.getElementById(id);
    if (indicator) {
        indicator.remove();
    }
}

function formatMessage(text) {
    // Convert markdown-style formatting to HTML
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
    text = text.replace(/\n/g, '<br>');

    // Convert bullet points
    text = text.replace(/^- (.+)$/gm, '• $1');

    return text;
}

console.log('✓ Chatbot script loaded');
