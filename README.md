# OpenAI-PDF-chatbot 🤖📄

A modern, terminal-style web application that allows users to interact with a PDF document via a conversational AI. Built with **Flask** and **OpenAI**, this bot serves as a specialized support agent with a retro "hacker" aesthetic.

## 🚀 Features
* **Terminal Interface:** A custom-built retro UI featuring letter-by-letter typing animations and a blinking cursor.
* **Knowledge-Based AI:** Powered by `gpt-3.5-turbo`, restricted to only answer questions based on the provided PDF content.
* **Lazy Loading:** The knowledge base is downloaded and parsed into memory only upon the first user interaction.
* **Automated Startup:** Features a scripted onboarding sequence where the bot "demonstrates" its capabilities.
* **Cloud & Local Ready:** Configured for deployment on Azure App Service or local Docker environments.

---

## 🛠️ Tech Stack

| Component | Technology |
| :--- | :--- |
| **Backend** | Python, Flask, Gunicorn |
| **AI Engine** | OpenAI API (GPT-3.5-Turbo) |
| **PDF Parsing** | PyPDF |
| **Frontend** | Vanilla JavaScript, CSS3, HTML5 |
| **Environment** | Dotenv, JSON Settings |

---

## 📂 Project Structure

```text
├── static/
│   ├── script.js          # Terminal logic and API calls
│   └── style.css          # Retro terminal styling
├── templates/
│   └── index.html         # Main web interface
├── chat_app.py            # Flask backend & OpenAI logic
├── FAQ.pdf                # The local knowledge base file
├── requirements.txt       # Python library dependencies
└── .env.example           # Template for environment variables
