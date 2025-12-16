# AI-Powered Chatbot

A commercial-grade AI chatbot system with retrieval-based pattern matching, designed for seamless website integration and instant responses.

## Features

- 🤖 **AI-Powered**: Retrieval-based chatbot with intelligent pattern matching
- ⚡ **Instant Responses**: Fast response times with optimized algorithms
- 🎯 **Commercial Ready**: Pre-trained with common commercial use cases
- 🎨 **Modern UI**: Beautiful, responsive chat interface
- 🔌 **Easy Integration**: Simple integration with any website
- 📊 **Conversation History**: Track and manage conversation logs
- 🎛️ **Customizable**: Easy to extend with custom intents and responses

## Project Structure

```
chatbot-project/
├── backend/
│   ├── app.py              # Flask API server
│   ├── chatbot.py          # Core chatbot logic
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html          # Demo website
│   ├── styles.css          # Chatbot styles
│   ├── chatbot.js          # Chatbot frontend logic
│   └── integration.js      # Website integration script
├── data/
│   └── training_data.json  # Training patterns and responses
└── README.md               # This file
```

## Installation

### Prerequisites

- Python 3.7 or higher
- pip (Python package manager)
- Modern web browser

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Run the Flask server:
```bash
python app.py
```

The API will be available at `http://localhost:5000`

### Frontend Setup

1. Serve the frontend files using a web server. You can use Python's built-in server:
```bash
cd frontend
python -m http.server 8000
```

2. Open your browser and navigate to `http://localhost:8000`

## Usage

### Testing the Chatbot

1. Start the backend server (see Backend Setup)
2. Open the frontend in your browser
3. Click the chat icon in the bottom-right corner
4. Start chatting!

### Integrating with Your Website

#### Method 1: Simple Integration

1. Copy the following files to your website:
   - `frontend/styles.css`
   - `frontend/chatbot.js`
   - `frontend/integration.js`

2. Add this to your HTML before the closing `</body>` tag:
```html
<script>
  window.CHATBOT_CONFIG = {
    apiUrl: 'http://your-api-url/api',
    position: 'bottom-right'
  };
</script>
<script src="integration.js"></script>
```

#### Method 2: Manual Integration

1. Include the CSS:
```html
<link rel="stylesheet" href="styles.css">
```

2. Include the chatbot HTML structure (see `index.html`)

3. Include the JavaScript:
```html
<script>
  window.CHATBOT_API_URL = 'http://your-api-url/api';
</script>
<script src="chatbot.js"></script>
```

## API Endpoints

### POST /api/chat
Send a message to the chatbot.

**Request:**
```json
{
  "message": "Hello, how are you?"
}
```

**Response:**
```json
{
  "response": "Hello! How can I assist you today?",
  "intent": "greeting",
  "confidence": 0.85,
  "timestamp": "2025-12-16T11:22:33"
}
```

### GET /api/history
Get conversation history.

**Response:**
```json
{
  "history": [...],
  "count": 10
}
```

### DELETE /api/history
Clear conversation history.

### GET /api/intents
Get all available intents.

### GET /api/health
Health check endpoint.

## Customization

### Adding Custom Intents

Edit `data/training_data.json` to add new intents:

```json
{
  "tag": "custom_intent",
  "patterns": [
    "pattern 1",
    "pattern 2"
  ],
  "responses": [
    "Response 1",
    "Response 2"
  ]
}
```

Or use the Python API:

```python
from chatbot import chatbot_instance

chatbot_instance.add_custom_intent(
    tag="custom_intent",
    patterns=["pattern 1", "pattern 2"],
    responses=["Response 1", "Response 2"]
)
```

### Modifying Styles

Edit `frontend/styles.css` to customize the chatbot appearance. Key classes:
- `.chatbot-container` - Main container
- `.chatbot-window` - Chat window
- `.chatbot-toggle` - Toggle button
- `.message` - Individual messages

### Changing API URL

Update the `apiUrl` in your configuration or set `window.CHATBOT_API_URL` before loading the script.

## Training Data

The chatbot comes pre-trained with intents for:
- Greetings
- Goodbyes
- Thanks
- Products
- Pricing
- Shipping
- Returns
- Support
- Business hours
- Order status
- Account creation
- Payment methods

## Performance Optimization

- **Caching**: Responses are cached for similar queries
- **Preprocessing**: Text preprocessing reduces computation
- **Efficient Matching**: Jaccard similarity for fast pattern matching
- **Async API Calls**: Non-blocking API requests

## Testing

### Manual Testing

Test the chatbot with various inputs:
- Greetings: "hi", "hello", "hey"
- Product queries: "what products do you have"
- Support: "I need help"
- Pricing: "how much does it cost"

### API Testing

Use curl or Postman to test the API:

```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello"}'
```

## Deployment

### Backend Deployment

1. Set environment variables:
```bash
export PORT=5000
export DEBUG=False
```

2. Use a production WSGI server like Gunicorn:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend Deployment

1. Upload frontend files to your web server
2. Update API URL in configuration
3. Ensure CORS is properly configured on backend

## Troubleshooting

### Chatbot not responding
- Check if backend server is running
- Verify API URL in configuration
- Check browser console for errors

### CORS errors
- Ensure `flask-cors` is installed
- Verify CORS is enabled in `app.py`

### Styling issues
- Ensure `styles.css` is loaded
- Check for CSS conflicts with your website

## License

This project is provided as-is for commercial use.

## Support

For issues or questions, please check the API health endpoint or review the console logs.
