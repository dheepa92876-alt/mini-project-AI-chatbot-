# Quick Start Guide

Get your chatbot up and running in 5 minutes!

## Step 1: Install Backend Dependencies

Open PowerShell in the `chatbot-project` directory and run:

```powershell
cd backend
pip install -r requirements.txt
```

Or use the provided script:
```powershell
.\start_backend.ps1
```

## Step 2: Start the Backend Server

```powershell
cd backend
python app.py
```

The server will start on `http://localhost:5000`

## Step 3: Start the Frontend (in a new terminal)

```powershell
cd frontend
python -m http.server 8000
```

Or use the provided script:
```powershell
.\start_frontend.ps1
```

## Step 4: Test the Chatbot

1. Open your browser and go to `http://localhost:8000`
2. Click the chat icon in the bottom-right corner
3. Start chatting!

## Testing the Backend

Run the test script to verify everything works:

```powershell
cd backend
python test_chatbot.py
```

## Example Queries to Try

- "Hello"
- "What products do you have?"
- "How much does shipping cost?"
- "What are your business hours?"
- "I need help"
- "Thank you"
- "Goodbye"

## Troubleshooting

### Port Already in Use

If port 5000 or 8000 is already in use, you can change them:

**Backend (app.py):**
```python
port = int(os.environ.get('PORT', 5001))  # Change to 5001
```

**Frontend:**
```powershell
python -m http.server 8001  # Use port 8001
```

### CORS Errors

Make sure `flask-cors` is installed:
```powershell
pip install flask-cors
```

### Module Not Found

Ensure you're in the correct directory and dependencies are installed:
```powershell
pip install -r backend/requirements.txt
```

## Next Steps

- Customize training data in `data/training_data.json`
- Modify styles in `frontend/styles.css`
- Integrate with your website using `frontend/integration.js`

For detailed documentation, see `README.md`
