"""
Flask API Server for Chatbot
Provides REST API endpoints for chatbot interactions
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from chatbot import chatbot_instance
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend integration

# Configuration
app.config['JSON_AS_ASCII'] = False
app.config['JSONIFY_PRETTYPRINT_REGULAR'] = True


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Chatbot API is running'
    }), 200


@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Main chat endpoint
    
    Expected JSON body:
    {
        "message": "user message here",
        "history": [          # optional, from frontend
            {"role": "user", "content": "..."},
            {"role": "assistant", "content": "..."}
        ]
    }
    
    Returns:
    {
        "response": "bot response",
        "intent": "detected_intent",
        "confidence": 0.85,
        "timestamp": "2025-12-16T11:22:33"
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'error': 'No JSON data provided'
            }), 400
        
        user_message = data.get('message', '').strip()
        history = data.get('history')  # may be None
        
        if not user_message:
            return jsonify({
                'error': 'Message field is required'
            }), 400
        
        # Get response from chatbot (history is currently optional / advisory)
        result = chatbot_instance.get_response(user_message, history=history)
        
        return jsonify(result), 200
    
    except Exception as e:
        return jsonify({
            'error': f'Internal server error: {str(e)}'
        }), 500


@app.route('/api/history', methods=['GET'])
def get_history():
    """Get conversation history"""
    try:
        history = chatbot_instance.get_conversation_history()
        return jsonify({
            'history': history,
            'count': len(history)
        }), 200
    except Exception as e:
        return jsonify({
            'error': f'Error retrieving history: {str(e)}'
        }), 500


@app.route('/api/history', methods=['DELETE'])
def clear_history():
    """Clear conversation history"""
    try:
        chatbot_instance.clear_history()
        return jsonify({
            'message': 'History cleared successfully'
        }), 200
    except Exception as e:
        return jsonify({
            'error': f'Error clearing history: {str(e)}'
        }), 500


@app.route('/api/intents', methods=['GET'])
def get_intents():
    """Get all available intents"""
    try:
        intents = [intent.get('tag') for intent in chatbot_instance.intents]
        return jsonify({
            'intents': intents,
            'count': len(intents)
        }), 200
    except Exception as e:
        return jsonify({
            'error': f'Error retrieving intents: {str(e)}'
        }), 500


if __name__ == '__main__':
    # Run the Flask app
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('DEBUG', 'False').lower() == 'true'
    
    print(f"Starting Chatbot API server on port {port}")
    print(f"Debug mode: {debug}")
    print(f"API endpoint: http://localhost:{port}/api/chat")
    
    app.run(host='0.0.0.0', port=port, debug=debug)
