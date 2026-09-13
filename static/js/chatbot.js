document.addEventListener(
    "DOMContentLoaded",
    () => {

        const chatbotToggle =
            document.getElementById(
                "chatbot-toggle"
            );

        const chatbotWindow =
            document.getElementById(
                "chatbot-window"
            );

        const chatbotClose =
            document.getElementById(
                "chatbot-close"
            );

        const chatbotInput =
            document.getElementById(
                "chatbot-input"
            );

        const chatbotSend =
            document.getElementById(
                "chatbot-send"
            );

        const chatbotMessages =
            document.getElementById(
                "chatbot-messages"
            );


        console.log(
            "Chatbot JavaScript loaded"
        );


        if (
            !chatbotToggle ||
            !chatbotWindow ||
            !chatbotInput ||
            !chatbotSend ||
            !chatbotMessages
        ) {

            console.error(
                "Chatbot elements not found"
            );

            return;

        }


        chatbotToggle.addEventListener(
            "click",
            () => {

                chatbotWindow.classList.toggle(
                    "show"
                );

            }
        );


        if (
            chatbotClose
        ) {

            chatbotClose.addEventListener(
                "click",
                () => {

                    chatbotWindow.classList.remove(
                        "show"
                    );

                }
            );

        }


        function addUserMessage(
            message
        ) {

            const messageDiv =
                document.createElement(
                    "div"
                );

            messageDiv.className =
                "user-message";

            const textDiv =
                document.createElement(
                    "div"
                );

            textDiv.className =
                "message-text";

            textDiv.textContent =
                message;

            messageDiv.appendChild(
                textDiv
            );

            chatbotMessages.appendChild(
                messageDiv
            );

        }


        function addBotMessage(
            message
        ) {

            const messageDiv =
                document.createElement(
                    "div"
                );

            messageDiv.className =
                "bot-message";


            const avatar =
                document.createElement(
                    "div"
                );

            avatar.className =
                "bot-avatar";

            avatar.textContent =
                "🤖";


            const textDiv =
                document.createElement(
                    "div"
                );

            textDiv.className =
                "message-text";

            textDiv.textContent =
                message;


            messageDiv.appendChild(
                avatar
            );

            messageDiv.appendChild(
                textDiv
            );

            chatbotMessages.appendChild(
                messageDiv
            );

        }


        function scrollMessages() {

            chatbotMessages.scrollTop =
                chatbotMessages.scrollHeight;

        }

async function sendMessage() {

    const message =
        chatbotInput.value.trim();


    if (message === "") {

        return;

    }


    // Show user message

    addUserMessage(
        message
    );


    chatbotInput.value =
        "";


    scrollMessages();


    // Disable button while AI is thinking

    chatbotSend.disabled =
        true;


    // Optional typing message

    addBotMessage(
        "Thinking... ♟️"
    );


    try {

        const response =
            await fetch(
                "/chat",
                {

                    method:
                    "POST",

                    headers:
                    {
                        "Content-Type":
                        "application/json"
                    },

                    body:
                    JSON.stringify(
                        {
                            message:
                            message
                        }
                    )

                }
            );


        const data =
            await response.json();


        // Remove typing message

        const messages =
            document.querySelectorAll(
                ".bot-message"
            );


        if (
            messages.length > 0
        ) {

            messages[
                messages.length - 1
            ].remove();

        }


        if (
            data.success
        ) {

            addBotMessage(
                data.response
            );

        }

        else {

            addBotMessage(
                data.message ||
                "Sorry, something went wrong."
            );

        }

    }

    catch (error) {

        console.error(
            "Chatbot API Error:",
            error
        );


        addBotMessage(
            "Unable to connect to the AI server."
        );

    }

    finally {

        chatbotSend.disabled =
            false;


        scrollMessages();

    }

}
chatbotSend.addEventListener(
    "click",
    () => {

        sendMessage();

    }
);


chatbotInput.addEventListener("keydown",(event) => {

        if (event.key === "Enter") {

            event.preventDefault();

            sendMessage();

        }

    }
);

    }
);