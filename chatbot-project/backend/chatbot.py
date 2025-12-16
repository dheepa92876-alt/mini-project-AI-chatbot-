"""
AI-Powered Chatbot Backend
Retrieval-based chatbot with pattern matching and response generation
"""

import json
import re
import random
from typing import List, Dict, Tuple, Optional
from datetime import datetime
import os

from openai import OpenAI


class Chatbot:
    def __init__(self, training_data_path: str = None):
        """
        Initialize the chatbot with training data
        
        Args:
            training_data_path: Path to JSON file containing training data
        """
        self.training_data_path = training_data_path or os.path.join(
            os.path.dirname(__file__), '..', 'data', 'training_data.json'
        )
        self.intents = []
        self.conversation_history = []
        # Simple in-memory demo data to enable richer, more “assistant-like” replies
        self.demo_products = self._load_demo_products()
        self.demo_orders = self._load_demo_orders()
        self.load_training_data()
        # Optional: GPT-level model client (used when API key is configured)
        self.llm_client: Optional[OpenAI] = None
        self.llm_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        api_key = os.getenv("OPENAI_API_KEY")
        if api_key:
            # The OpenAI client reads OPENAI_API_KEY from the environment
            self.llm_client = OpenAI()

    def _load_demo_products(self) -> List[Dict]:
        """
        Demo product catalog used for smarter, structured replies.
        In a real app this would come from your database or an API.
        """
        return [
            {
                "id": "P-1001",
                "name": "Wireless Noise-Cancelling Headphones",
                "category": "electronics",
                "price": 129.99,
                "badge": "Best seller",
                "shipping": "Free shipping over $50"
            },
            {
                "id": "P-1002",
                "name": "Ergonomic Office Chair",
                "category": "home office",
                "price": 189.0,
                "badge": "Popular pick",
                "shipping": "Ships in 2–3 business days"
            },
            {
                "id": "P-1003",
                "name": "Mechanical Keyboard (Backlit)",
                "category": "electronics",
                "price": 79.99,
                "badge": "New",
                "shipping": "Standard shipping available"
            },
            {
                "id": "P-1004",
                "name": "Smartphone Stand",
                "category": "accessories",
                "price": 19.99,
                "badge": "Budget friendly",
                "shipping": "Eligible for free shipping"
            }
        ]

    def _load_demo_orders(self) -> Dict[str, Dict]:
        """
        Demo order data so the bot can confirm shipment / status.
        Keys are example order numbers the user can try.
        """
        return {
            "12345": {
                "order_number": "12345",
                "status": "Shipped",
                "placed_at": "2025-12-10T14:30:00",
                "updated_at": "2025-12-12T09:10:00",
                "items": [
                    {"name": "Wireless Noise-Cancelling Headphones", "qty": 1},
                    {"name": "Smartphone Stand", "qty": 1}
                ],
                "shipment": {
                    "carrier": "UPS",
                    "tracking": "1Z9999999999999999",
                    "eta": "2025-12-16"
                }
            },
            "98765": {
                "order_number": "98765",
                "status": "Processing",
                "placed_at": "2025-12-15T11:05:00",
                "updated_at": "2025-12-15T11:05:00",
                "items": [
                    {"name": "Ergonomic Office Chair", "qty": 1}
                ],
                "shipment": {
                    "carrier": None,
                    "tracking": None,
                    "eta": "2025-12-20"
                }
            }
        }
    
    def load_training_data(self):
        """Load training data from JSON file"""
        try:
            with open(self.training_data_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                self.intents = data.get('intents', [])
            print(f"Loaded {len(self.intents)} intent categories")
        except FileNotFoundError:
            print(f"Training data file not found at {self.training_data_path}")
            self.intents = []
        except json.JSONDecodeError:
            print("Error parsing training data JSON")
            self.intents = []
    
    def preprocess_text(self, text: str) -> str:
        """
        Preprocess user input text
        
        Args:
            text: Raw user input
            
        Returns:
            Preprocessed text
        """
        # Convert to lowercase
        text = text.lower()
        # Remove special characters except spaces
        text = re.sub(r'[^a-z0-9\s]', '', text)
        # Remove extra whitespace
        text = ' '.join(text.split())
        return text
    
    def calculate_similarity(self, user_input: str, pattern: str) -> float:
        """
        Calculate similarity score between user input and pattern
        
        Args:
            user_input: Preprocessed user input
            pattern: Pattern from training data
            
        Returns:
            Similarity score (0.0 to 1.0)
        """
        user_words = set(user_input.split())
        pattern_words = set(pattern.lower().split())
        
        if not pattern_words:
            return 0.0
        
        # Calculate Jaccard similarity
        intersection = len(user_words & pattern_words)
        union = len(user_words | pattern_words)
        
        if union == 0:
            return 0.0
        
        similarity = intersection / union
        
        # Boost score if pattern is a substring or exact match
        if pattern.lower() in user_input:
            similarity += 0.3
        
        return min(similarity, 1.0)
    
    def find_best_match(self, user_input: str) -> Tuple[str, float]:
        """
        Find the best matching intent for user input
        
        Args:
            user_input: User's message
            
        Returns:
            Tuple of (intent_tag, confidence_score)
        """
        preprocessed_input = self.preprocess_text(user_input)
        best_match = None
        best_score = 0.0
        
        for intent in self.intents:
            tag = intent.get('tag', '')
            patterns = intent.get('patterns', [])
            
            for pattern in patterns:
                score = self.calculate_similarity(preprocessed_input, pattern)
                if score > best_score:
                    best_score = score
                    best_match = tag
        
        # If no good match found, use default
        if best_score <= 0.3:
            best_match = 'default'
            best_score = 0.3
        
        return best_match, best_score
    
    def get_response(self, user_input: str, history: Optional[List[Dict]] = None) -> Dict:
        """
        Generate response for user input
        
        Args:
            user_input: User's message
            
        Returns:
            Dictionary with response and metadata
        """
        if not user_input.strip():
            return {
                'response': "I'm here to help! What would you like to know?",
                'intent': 'empty',
                'confidence': 0.0,
                'timestamp': datetime.now().isoformat()
            }

        # If an LLM is configured, use it for ChatGPT-level understanding
        if self.llm_client:
            try:
                messages = self._build_llm_messages(history or [], user_input)
                completion = self.llm_client.chat.completions.create(
                    model=self.llm_model,
                    messages=messages,
                )
                content = completion.choices[0].message.content or ""
                # Store to simple history log
                self.conversation_history.append({
                    'user': user_input,
                    'bot': content,
                    'intent': 'llm',
                    'confidence': 1.0,
                    'timestamp': datetime.now().isoformat()
                })
                return {
                    'response': content,
                    'intent': 'llm',
                    'confidence': 1.0,
                    'timestamp': datetime.now().isoformat()
                }
            except Exception as e:
                # Fall back to classic intent-based engine on any LLM error
                print(f"LLM error, falling back to classic engine: {e}")

        # Classic intent-based engine (no LLM, or LLM failed)
        intent_tag, confidence = self.find_best_match(user_input)

        # Default plain-text response from intents
        response = self.get_intent_response(intent_tag)

        # Optionally enrich response with structured data for certain intents
        payload: Dict = {
            'response': response,
            'intent': intent_tag,
            'confidence': round(confidence, 2),
            'timestamp': datetime.now().isoformat()
        }

        if intent_tag == 'products':
            enriched = self._build_products_payload(user_input)
            payload.update(enriched)
        elif intent_tag == 'order_status':
            enriched = self._build_order_status_payload(user_input)
            payload.update(enriched)

        # Store conversation history (text-level)
        self.conversation_history.append({
            'user': user_input,
            'bot': payload.get('response'),
            'intent': intent_tag,
            'confidence': confidence,
            'timestamp': datetime.now().isoformat()
        })

        return payload

    def _build_llm_messages(self, history: List[Dict], user_input: str) -> List[Dict]:
        """
        Turn the simple frontend history format into OpenAI chat messages,
        and add a system prompt so the assistant behaves like a smart store guide.
        """
        messages: List[Dict] = [
            {
                "role": "system",
                "content": (
                    "You are an advanced AI assistant similar to ChatGPT, embedded inside an e‑commerce website.\n\n"
                    "Primary objectives:\n"
                    "- Understand any question the user asks, even if it is long, complex, or not perfectly written.\n"
                    "- Give clear, step‑by‑step, helpful answers in simple language.\n"
                    "- When the question is about products, orders, shipping, returns or support, behave as a smart store assistant:\n"
                    "  • Ask clarifying questions if the request is vague.\n"
                    "  • Suggest products with short reasons (benefits) and keep prices or categories clear.\n"
                    "  • Help with order status only using the order information the user provides.\n"
                    "- When the question is more general (like ChatGPT), still answer fully, but keep responses concise and well‑structured.\n\n"
                    "Style rules:\n"
                    "- Be friendly, professional, and confident.\n"
                    "- Prefer short paragraphs and bullet points where it improves readability.\n"
                    "- Avoid very long essays unless the user explicitly asks for deep detail.\n"
                ),
            }
        ]

        for m in history:
            role = m.get("role")
            content = (m.get("content") or "").strip()
            if not content:
                continue
            if role not in ("user", "assistant"):
                continue
            messages.append({"role": role, "content": content})

        messages.append({"role": "user", "content": user_input})
        return messages

    def _build_products_payload(self, user_input: str) -> Dict:
        """
        Create a structured product list based on simple keyword matching.
        This makes it possible for the UI to render attractive product cards.
        """
        preprocessed = self.preprocess_text(user_input)
        # Very simple category detection
        category_keywords = {
            "electronics": ["electronics", "headphones", "keyboard", "tech", "gadget"],
            "home office": ["office", "desk", "chair", "workspace"],
            "accessories": ["stand", "accessory", "accessories"]
        }

        matched_category = None
        for cat, keywords in category_keywords.items():
            if any(k in preprocessed for k in keywords):
                matched_category = cat
                break

        if matched_category:
            products = [p for p in self.demo_products if p["category"] == matched_category]
        else:
            # If no clear category, just show a small curated set
            products = self.demo_products[:3]

        return {
            "products": products,
            "products_context": {
                "matched_category": matched_category
            }
        }

    def _build_order_status_payload(self, user_input: str) -> Dict:
        """
        Try to extract an order number from the user message and look it up
        in demo order data, so the UI can show shipment confirmation/status.
        """
        # Look for something like "#12345" or "order 12345"
        match = re.search(r'(?:order\\s*#?\\s*|#)([A-Za-z0-9_-]+)', user_input, re.IGNORECASE)
        order_number = None
        if match:
            order_number = match.group(1)

        if order_number and order_number in self.demo_orders:
            return {
                "order": self.demo_orders[order_number],
                "order_found": True
            }

        return {
            "order": None,
            "order_found": False
        }
    
    def get_intent_response(self, intent_tag: str) -> str:
        """
        Get a random response for the given intent tag
        
        Args:
            intent_tag: Tag of the intent
            
        Returns:
            Response string
        """
        for intent in self.intents:
            if intent.get('tag') == intent_tag:
                responses = intent.get('responses', [])
                if responses:
                    return random.choice(responses)
        
        # Fallback to default
        return "I'm not sure how to respond to that. Could you rephrase?"
    
    def get_conversation_history(self) -> List[Dict]:
        """Get conversation history"""
        return self.conversation_history
    
    def clear_history(self):
        """Clear conversation history"""
        self.conversation_history = []
    
    def add_custom_intent(self, tag: str, patterns: List[str], responses: List[str]):
        """
        Add a custom intent to the chatbot
        
        Args:
            tag: Intent tag name
            patterns: List of pattern strings
            responses: List of response strings
        """
        self.intents.append({
            'tag': tag,
            'patterns': patterns,
            'responses': responses
        })
    
    def save_training_data(self):
        """Save current intents to training data file"""
        try:
            data = {'intents': self.intents}
            with open(self.training_data_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2, ensure_ascii=False)
            print("Training data saved successfully")
        except Exception as e:
            print(f"Error saving training data: {e}")


# Initialize global chatbot instance
chatbot_instance = Chatbot()
