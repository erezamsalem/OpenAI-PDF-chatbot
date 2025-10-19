from dotenv import load_dotenv
import requests
import pypdf
import io
import os
import openai
from flask import Flask, request, jsonify, render_template

# --- Load environment variables and initialize Flask App ---
load_dotenv()
app = Flask(__name__)

# --- Initialize dataset as None for lazy loading ---
dataset = None
PDF_URL = "https://chatbot-pdfs-ereza-20251017.s3.amazonaws.com/FAQ.pdf"

# --- Function to Fetch and Read the PDF ---
def get_pdf_text(pdf_url):
    """Downloads a PDF from a URL and extracts its text."""
    try:
        print("--- LAZY LOADING KNOWLEDGE BASE ---")
        print(f"Downloading from {pdf_url}...")
        response = requests.get(pdf_url, timeout=60)
        response.raise_for_status()  # Raise an exception for bad status codes
        pdf_in_memory = io.BytesIO(response.content)
        pdf_reader = pypdf.PdfReader(pdf_in_memory)
        text = "".join(page.extract_text() for page in pdf_reader.pages)
        print("✅ Knowledge base successfully loaded into memory.")
        return text
    except Exception as e:
        print(f"❌ FATAL ERROR: Could not load knowledge base: {e}")
        return None

# --- Initialize the OpenAI Client ---
# It's important to handle the case where the API key might be missing.
client = None
try:
    # The OpenAI client automatically looks for the OPENAI_API_KEY environment variable.
    client = openai.OpenAI()
except openai.APIKeyNotFoundError:
    print("❌ API key not found. Make sure OPENAI_API_KEY is set in your environment variables.")

# --- Routes ---
@app.route('/')
def home():
    """Serves the main chat page."""
    return render_template('index.html')

@app.route('/ask', methods=['POST'])
def ask():
    """Handles the user's question and returns the AI's answer."""
    global dataset
    # Lazy load the dataset on the first request.
    if dataset is None:
        dataset = get_pdf_text(PDF_URL)

    if not dataset:
        return jsonify({"error": "Knowledge base could not be loaded."}), 500
    if not client:
        return jsonify({"error": "OpenAI client is not configured. Check API key."}), 500

    user_messages = request.json.get('messages', [])

    # Construct the messages for the OpenAI API call
    messages_for_api = [
        {
            "role": "system",
            "content": """I want you to act as a support agent. Your name is "My Super Assistant". You will provide me with answers from the given info. If the answer is not included, say exactly "Ooops! I don't know that." and stop after that. Refuse to answer any question not about the info. Never break character."""
        },
        { "role": "assistant", "content": dataset }
    ]
    messages_for_api.extend(user_messages)

    try:
        chat_response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages_for_api,
            temperature=0.0,
            max_tokens=300,
        )
        ai_answer = chat_response.choices[0].message.content
        return jsonify({'answer': ai_answer})
    except Exception as e:
        print(f"An API error occurred: {e}")
        return jsonify({"error": "An error occurred while communicating with the AI."}), 500

# --- THIS IS THE BLOCK YOU NEED TO UPDATE ---
if __name__ == '__main__':
    # Azure App Service provides the port number in an environment variable PORT.
    # Default to 8000 for local testing if the variable isn't set.
    port = int(os.environ.get('PORT', 8000))
    
    # For production, debug must be False.
    # host='0.0.0.0' allows the server to be accessible from outside the container.
    app.run(debug=False, host='0.0.0.0', port=port)

