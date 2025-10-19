document.addEventListener('DOMContentLoaded', () => {
    const history = document.getElementById('history');
    const userInput = document.getElementById('userInput');
    const terminal = document.querySelector('.terminal');
    const inputLine = document.querySelector('.input-line');

    let conversationHistory = [];

    // Helper function to add a delay
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Helper function to add a static line to the history
    function addHistoryLine(htmlContent) {
        history.insertAdjacentHTML('beforeend', htmlContent);
        terminal.scrollTop = terminal.scrollHeight;
    }

    // This function handles the letter-by-letter typing animation
    async function typeBotResponse(fullMessage) {
        const botLine = document.createElement('div');
        const promptSpan = `<span class="prompt bot-prompt">&gt; My Super Assistant:</span>`;
        const textSpan = document.createElement('span');
        botLine.innerHTML = promptSpan;
        botLine.appendChild(textSpan);
        history.appendChild(botLine);

        // Add the blinking cursor class
        textSpan.classList.add('typing-effect');
        terminal.scrollTop = terminal.scrollHeight;

        try {
            // Loop through each character and type it out with a delay
            for (const char of fullMessage) {
                textSpan.textContent += char;
                terminal.scrollTop = terminal.scrollHeight; // Keep scrolling to the bottom
                await sleep(30); // Adjust typing speed here
            }
        } finally {
            // This 'finally' block GUARANTEES the blinking class is removed, fixing the bug.
            textSpan.classList.remove('typing-effect');
        }
    }

    // This is the main function for getting a response from the backend
    async function getBotResponse() {
        try {
            const response = await fetch('/ask', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ messages: conversationHistory })
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.statusText}`);
            }

            const data = await response.json();
            const botMessage = data.answer;

            conversationHistory.push({ "role": "assistant", "content": botMessage });

            // Call the typing function to display the response
            await typeBotResponse(botMessage);

        } catch (error) {
            console.error('Failed to get bot response:', error);
            // Also type out the error message
            await typeBotResponse("Error connecting to the backend.");
        }
    }

    // This function runs the automated startup sequence
    async function runStartupSequence() {
        inputLine.style.display = 'none';
        // Your custom welcome message is here
        addHistoryLine('<p class="success">✅ Erez Amsalem web developer</p>');
        await sleep(1500);

        const startupQuestions = [
            "How do submit my application?",
            "Can I review my application before submission?",
            "After I submit my application, will I receive a confirmation?"
        ];

        for (const question of startupQuestions) {
            addHistoryLine(`<div><span class="prompt">&gt; You:</span><span>${question}</span></div>`);
            conversationHistory.push({ "role": "user", "content": question });
            await sleep(1000);
            await getBotResponse();
            await sleep(2000);
        }

        addHistoryLine('<p class="success">You can now ask your own questions.</p>');
        inputLine.style.display = 'flex';
        userInput.focus();
    }

    // Event listener for when the user types and presses Enter
    userInput.addEventListener('keydown', async (e) => {
        if (e.key === 'Enter') {
            const userMessage = userInput.value;
            if (userMessage.trim() === "") return;

            addHistoryLine(`<div><span class="prompt">&gt; You:</span><span>${userMessage}</span></div>`);
            conversationHistory.push({ "role": "user", "content": userMessage });
            userInput.value = '';

            inputLine.style.display = 'none';
            await getBotResponse();
            inputLine.style.display = 'flex';
            userInput.focus();
        }
    });

    // Start the automated sequence when the page loads
    runStartupSequence();
});

