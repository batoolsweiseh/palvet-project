# How to Run the AI Assistant

This project includes a local AI Assistant specialized for veterinary advice, powered by Ollama and a RAG (Retrieval-Augmented Generation) pipeline.

## Prerequisites

1.  **Python 3.10+**: Ensure Python is installed.
2.  **Ollama**: Download and install Ollama from [ollama.com](https://ollama.com).
3.  **Model**: You must pull the `tinyllama` model (or change the code to use another model).
    ```bash
    ollama pull tinyllama
    ```

## Quick Start

1.  Run the **Auto-Setup & Run Script**:
    Double-click `run_ai_server.bat` in the project root folder.
    
    *This script will:*
    *   Install Python dependencies.
    *   Check for the dataset.
    *   Start the API server on `http://localhost:8000`.

2.  Start the **Frontend**:
    In a separate terminal, run:
    ```bash
    npm run dev
    ```

3.  Navigate to the **AI Assistant** page in the app (usually in the sidebar or menu).

## Troubleshooting

-   **"Chatbot model not initialized"**: This means the server started but failed to load the model. Check the console output of `run_ai_server.bat` for errors.
-   **Connection Refused**: Ensure `run_ai_server.bat` is running and the window is open.
-   **Ollama Error**: Make sure Ollama is running in the background (check your system tray) and that you have pulled the `tinyllama` model.

## Features

-   **RAG (Retrieval-Augmented Generation)**: Uses a custom veterinary dataset (`vet-chatbot/vet_chatbot_dataset.json`).
-   **Emergency Detection**: Automatically detects emergency keywords.
-   **Source Citation**: Shows which documents were used to answer the question.
-   **Arabic Support**: Instructions are tuned to answer in Arabic.
