"""
Test script for the chatbot
Run this to verify the chatbot is working correctly
"""

from chatbot import Chatbot

def test_chatbot():
    """Test the chatbot with various inputs"""
    print("=" * 60)
    print("Chatbot Testing Suite")
    print("=" * 60)
    
    # Initialize chatbot
    chatbot = Chatbot()
    
    # Test cases
    test_cases = [
        "Hello",
        "Hi there",
        "What products do you have?",
        "How much does it cost?",
        "What are your shipping options?",
        "Can I return items?",
        "I need help",
        "What are your business hours?",
        "Thank you",
        "Goodbye",
        "This is a random question that doesn't match anything"
    ]
    
    print(f"\nLoaded {len(chatbot.intents)} intent categories\n")
    print("-" * 60)
    
    for i, test_input in enumerate(test_cases, 1):
        print(f"\nTest {i}: {test_input}")
        result = chatbot.get_response(test_input)
        print(f"Intent: {result['intent']}")
        print(f"Confidence: {result['confidence']}")
        print(f"Response: {result['response']}")
        print("-" * 60)
    
    print("\n" + "=" * 60)
    print("Testing Complete!")
    print("=" * 60)

if __name__ == "__main__":
    test_chatbot()
