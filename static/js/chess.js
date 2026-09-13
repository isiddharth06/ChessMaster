const chessboard =
    document.getElementById(
        "chessboard"
    );

const turnText =
    document.getElementById(
        "turn-text"
    );

const resetButton =
    document.getElementById(
        "reset-button"
    );

const saveButton =
    document.getElementById(
        "save-button"
    );

const undoButton =
    document.getElementById(
        "undo-button"
    );

const whiteTimer =
    document.getElementById(
        "white-timer"
    );

const blackTimer =
    document.getElementById(
        "black-timer"
    );

const moveHistory =
    document.getElementById(
        "move-history"
    );

const whiteCaptured =
    document.getElementById(
        "white-captured"
    );

const blackCaptured =
    document.getElementById(
        "black-captured"
    );



const chess = new Chess();

// =================================
// AI MODE SETTINGS
// =================================

const difficulty =
    document.body.dataset.difficulty || "local";

const aiMode =
    [
        "easy",
        "medium",
        "hard"
    ].includes(
        difficulty
    );


console.log(
    "Difficulty:",
    difficulty
);


console.log(
    "AI Mode:",
    aiMode
);



let selectedSquare = null;

let aiThinking =false;

let pendingPromotion = null;

let promotionChoice = "q";

let whiteTime = 600;

let blackTime = 600;

let timer = null;

let gameStarted = false;


const pieceSymbols = {

    wK: "♔",
    wQ: "♕",
    wR: "♖",
    wB: "♗",
    wN: "♘",
    wP: "♙",

    bK: "♚",
    bQ: "♛",
    bR: "♜",
    bB: "♝",
    bN: "♞",
    bP: "♟"

};


function createBoard() {

    chessboard.innerHTML = "";


    const board =
        chess.board();


    for (
        let row = 0;
        row < 8;
        row++
    ) {

        for (
            let column = 0;
            column < 8;
            column++
        ) {

            const square =
                document.createElement(
                    "div"
                );


            square.classList.add(
                "square"
            );


            if (
                (row + column)
                % 2 === 0
            ) {

                square.classList.add(
                    "light-square"
                );

            } else {

                square.classList.add(
                    "dark-square"
                );

            }


            const file =
                String.fromCharCode(
                    97 + column
                );


            const rank =
                8 - row;


            const squareName =
                file + rank;


            square.dataset.square =
                squareName;


            const piece =
                board[row][column];


            if (
                piece !== null
            ) {

                const code =
                    piece.color +
                    piece.type.toUpperCase();


                square.textContent =
                    pieceSymbols[code];

            }


            square.addEventListener(
                "click",
                function () {

                    handleClick(
                        squareName
                    );

                }
            );


            chessboard.appendChild(
                square
            );

        }

    }


    updateStatus();

    updateHistory();

}

  function handleClick(
    squareName
) {
    if (
        aiMode
        &&
        (
            chess.turn() === "b"
            ||
            aiThinking
        )
    ) {

        return;

    }


    if (
        chess.game_over()
    ) {

        return;

    }


    

   //Your existing code continues here
   
    const piece =
        chess.get(
            squareName
        );


    if (
        selectedSquare === null
    ) {

        if (
            piece !== null &&
            piece.color ===
            chess.turn()
        ) {

            selectedSquare =
                squareName;


            showLegalMoves();

        }


        return;

    }


    if (
        selectedSquare ===
        squareName
    ) {

        selectedSquare = null;

        createBoard();

        return;

    }


    const selectedPiece =
    chess.get(
        selectedSquare
    );
    
    const isPromotionMove =
    
        selectedPiece

        &&

        selectedPiece.type === "p"

        &&

        (

           squareName[1] === "8"

           ||

           squareName[1] === "1"

        );


    if (
        isPromotionMove
    ) {
        
        openPromotionModal(
            
            selectedSquare,
            
            squareName

        );


        return;

}


const move =
    chess.move({

        from:
            selectedSquare,

        to:
            squareName

    });
        


    if (
        move === null
    ) {

        if (
            piece !== null &&
            piece.color ===
            chess.turn()
        ) {

            selectedSquare =
                squareName;

            showLegalMoves();

        }


        return;

    }


    if (
        move.captured
    ) {

        addCapturedPiece(
            move
        );

    }


    selectedSquare = null;
    
    gameStarted = true;

    startTimer();

    createBoard();

    updateStatus();

    updateHistory();

    updateGameStatus();
    
    if (
        aiMode
        &&
        chess.turn() === "b"
    ) {
        
        makeAiMove();
    }
}




function showLegalMoves() {

    createBoard();


    const moves =
        chess.moves({

            square:
                selectedSquare,

            verbose:
                true

        });


    const squares =
        document.querySelectorAll(
            ".square"
        );


    for (
        const move
        of moves
    ) {

        for (
            const square
            of squares
        ) {

            if (
                square.dataset.square
                === move.to
            ) {

                square.classList.add(
                    "legal-move"
                );

            }

        }

    }


    for (
        const square
        of squares
    ) {

        if (
            square.dataset.square
            === selectedSquare
        ) {

            square.classList.add(
                "selected"
            );

        }

    }

}


function updateStatus() {

    if (
        chess.in_checkmate()
    ) {

        const winner =
            chess.turn() === "w"
                ? "Black"
                : "White";


        turnText.textContent =
            "🏆 Checkmate! "
            +
            winner
            +
            " wins.";


        stopTimer();


        showGameOverModal(

            "Checkmate!",

            winner
            +
            " wins the game!",

            "🏆"

        );


        return;

    }


    if (
        chess.in_stalemate()
    ) {

        turnText.textContent =
            "🤝 Draw by stalemate.";


        stopTimer();


        showGameOverModal(

            "Game Drawn",

            "The game ended in a stalemate.",

            "🤝"

        );
         
         saveGameResult(
            "draw"
        );


        return;

    }


    if (
        chess.insufficient_material()
    ) {

        turnText.textContent =
            "🤝 Draw by insufficient material.";


        stopTimer();


        showGameOverModal(

            "Game Drawn",

            "Draw by insufficient material.",

            "🤝"

        );
        saveGameResult(
            "draw"
        );


        return;

    }


    if (
        chess.in_threefold_repetition()
    ) {

        turnText.textContent =
            "🤝 Draw by threefold repetition.";


        stopTimer();


        showGameOverModal(

            "Game Drawn",

            "Draw by threefold repetition.",

            "🤝"

        );
        saveGameResult(
            "draw"
        );


        return;

    }


    if (
        chess.in_draw()
    ) {

        turnText.textContent =
            "🤝 Game drawn.";


        stopTimer();


        showGameOverModal(

            "Game Drawn",

            "The game ended in a draw.",

            "🤝"

        );
        saveGameResult(
            "draw"
        );


        return;

    }


    const player =
        chess.turn() === "w"
            ? "White"
            : "Black";


    if (
        chess.in_check()
    ) {

        turnText.textContent =
            "⚠️ "
            +
            player
            +
            " is in check!";

    } else {

        turnText.textContent =
            player
            +
            "'s Turn";

    }

}


function updateHistory() {

    const history =
        chess.history();


    if (
        history.length === 0
    ) {

        moveHistory.textContent =
            "No moves yet";

        return;

    }


    moveHistory.innerHTML =
        "";


    for (
        let index = 0;
        index < history.length;
        index += 2
    ) {

        const moveNumber =
            index / 2 + 1;


        const whiteMove =
            history[index] ||
            "";


        const blackMove =
            history[index + 1] ||
            "";


        const row =
            document.createElement(
                "div"
            );


        row.classList.add(
            "move-row"
        );


        row.textContent =
            moveNumber +
            ". " +
            whiteMove +
            "   " +
            blackMove;


        moveHistory.appendChild(
            row
        );

    }

}


function addCapturedPiece(
    move
) {

    const capturedCode =
        (
            move.color === "w"
            ? "b"
            : "w"
        ) +
        move.captured.toUpperCase();


    const symbol =
        pieceSymbols[
            capturedCode
        ];


    if (
        move.color === "w"
    ) {

        whiteCaptured.textContent +=
            symbol;

    } else {

        blackCaptured.textContent +=
            symbol;

    }

}


function startTimer() {

    if (
        timer !== null
    ) {

        return;

    }


    timer =
        setInterval(
            updateTimer,
            1000
        );

}


function stopTimer() {

    clearInterval(
        timer
    );

    timer = null;

}


function updateTimer() {

    if (
        !gameStarted ||
        chess.game_over()
    ) {

        return;

    }


    if (
        chess.turn() === "w"
    ) {

        whiteTime--;

    } else {

        blackTime--;

    }


    updateTimerDisplay();


    if (
        whiteTime <= 0
    ) {

        turnText.textContent =
            "Time over! Black wins.";

        stopTimer();

    }


    if (
        blackTime <= 0
    ) {

        turnText.textContent =
            "Time over! White wins.";

        stopTimer();

    }

}


function updateTimerDisplay() {

    whiteTimer.textContent =
        formatTime(
            whiteTime
        );


    blackTimer.textContent =
        formatTime(
            blackTime
        );

}


function formatTime(
    seconds
) {

    const minutes =
        Math.floor(
            seconds / 60
        );


    const remaining =
        seconds % 60;


    return (
        String(minutes)
        .padStart(
            2,
            "0"
        )
        +
        ":"
        +
        String(remaining)
        .padStart(
            2,
            "0"
        )
    );

}


function undoMove() {

    const move =
        chess.undo();


    if (
        move === null
    ) {

        return;

    }


    selectedSquare = null;

    rebuildCapturedPieces();

    createBoard();

    updateGameStatus();
    

}


function rebuildCapturedPieces() {

    whiteCaptured.textContent =
        "";

    blackCaptured.textContent =
        "";


    const history =
        chess.history({
            verbose: true
        });


    for (
        const move
        of history
    ) {

        if (
            move.captured
        ) {

            addCapturedPiece(
                move
            );

        }

    }

}


function resetGame() {

    chess.reset();

    selectedSquare = null;

    whiteTime = 600;

    blackTime = 600;

    gameStarted = false;


    stopTimer();


    whiteCaptured.textContent =
        "";

    blackCaptured.textContent =
        "";


    updateTimerDisplay();

    createBoard();

    updateGameStatus();

}

async function saveGame() {

    const history =
        chess.history();


    let result =
        "Game in progress";


    if (
        chess.in_checkmate()
    ) {

        result =
            chess.turn() === "w"
            ? "Black won"
            : "White won";

    } else if (
        chess.in_stalemate()
    ) {

        result =
            "Draw by stalemate";

    } else if (
        chess.in_draw()
    ) {

        result =
            "Draw";

    }


    try {

        const response =
            await fetch(
                "/save-game",
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            result:
                                result,

                            moves:
                                history

                        })

                }
            );


        const data =
            await response.json();


        if (
            data.success
        ) {

            alert(
                "Game saved successfully!"
            );

        } else {

            alert(
                data.message
            );

        }

    } catch (
        error
    ) {

        console.error(
            error
        );


        alert(
            "Could not save the game."
        );

    }

}

saveButton.addEventListener(
    "click",
    saveGame
);


resetButton.addEventListener(
    "click",
    resetGame
);


undoButton.addEventListener(
    "click",
    undoMove
);


updateTimerDisplay();

createBoard();

updateGameStatus();

// =================================
// STRONGER CHESS AI
// =================================


const pieceValues = {

    p: 100,

    n: 320,

    b: 330,

    r: 500,

    q: 900,

    k: 20000

};


// Evaluate the current board.
// Positive score = good for Black.
// Negative score = good for White.

function evaluateBoard() {

    const board =
        chess.board();


    let score = 0;


    for (
        let row = 0;
        row < 8;
        row++
    ) {

        for (
            let column = 0;
            column < 8;
            column++
        ) {

            const piece =
                board[row][column];


            if (
                piece === null
            ) {

                continue;

            }


            let pieceScore =
                pieceValues[
                    piece.type
                ];


            // Bonus for controlling
            // the center squares.

            const isCenter =

                (
                    row === 3
                    ||
                    row === 4
                )

                &&

                (
                    column === 3
                    ||
                    column === 4
                );


            if (
                isCenter
            ) {

                pieceScore += 20;

            }


            // Small development bonus
            // for knights and bishops.

            if (
                piece.type === "n"
                ||
                piece.type === "b"
            ) {

                if (
                    piece.color === "b"
                    &&
                    row < 6
                ) {

                    pieceScore += 12;

                }


                if (
                    piece.color === "w"
                    &&
                    row > 1
                ) {

                    pieceScore += 12;

                }

            }


            if (
                piece.color === "b"
            ) {

                score +=
                    pieceScore;

            }

            else {

                score -=
                    pieceScore;

            }

        }

    }


    return score;

}


// Minimax searches possible
// future moves.

function minimax(
    depth,
    alpha,
    beta,
    maximizingPlayer
) {

    if (
        depth === 0
        ||
        chess.game_over()
    ) {

        return evaluateBoard();

    }


    const moves =
        chess.moves({
            verbose: true
        });


    if (
        maximizingPlayer
    ) {

        let bestScore =
            -Infinity;


        for (
            const move
            of moves
        ) {

            chess.move(
                move
            );


            const score =
                minimax(

                    depth - 1,

                    alpha,

                    beta,

                    false

                );


            chess.undo();


            bestScore =
                Math.max(

                    bestScore,

                    score

                );


            alpha =
                Math.max(

                    alpha,

                    bestScore

                );


            if (
                beta <= alpha
            ) {

                break;

            }

        }


        return bestScore;

    }


    else {

        let bestScore =
            Infinity;


        for (
            const move
            of moves
        ) {

            chess.move(
                move
            );


            const score =
                minimax(

                    depth - 1,

                    alpha,

                    beta,

                    true

                );


            chess.undo();


            bestScore =
                Math.min(

                    bestScore,

                    score

                );


            beta =
                Math.min(

                    beta,

                    bestScore

                );


            if (
                beta <= alpha
            ) {

                break;

            }

        }


        return bestScore;

    }

}


// Select the best move
// using minimax.

function getBestMove(
    searchDepth
) {

    const moves = chess.moves({
        verbose: true
    });


    let bestMove =
        null;


    let bestScore =
        -Infinity;


    for (
        const move
        of moves
    ) {

        chess.move(
            move
        );


        let score;


        if (
            chess.in_checkmate()
        ) {

            score =
                100000;

        }

        else {

            score =
                minimax(

                    searchDepth - 1,

                    -Infinity,

                    Infinity,

                    false

                );

        }


        chess.undo();


        // Prefer a better move.

        if (
            score > bestScore
        ) {

            bestScore =
                score;

            bestMove =
                move;

        }

    }


    return bestMove;

}


// Main AI function

function makeAiMove() {

    if (
        !aiMode
        ||
        chess.game_over()
        ||
        chess.turn() !== "b"
    ) {

        return;

    }


    aiThinking = true;


    updateStatus();


    let thinkingTime =
        700;


    if (
        difficulty === "medium"
    ) {

        thinkingTime =
            900;

    }


    else if (
        difficulty === "hard"
    ) {

        thinkingTime =
            1200;

    }


    setTimeout(

        function () {

            const moves =
                chess.moves({
                    verbose: true
                });


            if (
                moves.length === 0
            ) {

                aiThinking =
                    false;


                updateStatus();


                return;

            }


            let selectedMove;


            // =====================
            // EASY
            // Mostly random moves
            // =====================

            if (
                difficulty === "easy"
            ) {

                selectedMove =

                    moves[

                        Math.floor(

                            Math.random()
                            *
                            moves.length

                        )

                    ];

            }


            // =====================
            // MEDIUM
            // One-move tactical AI
            // =====================

            else if (
                difficulty === "medium"
            ) {

                selectedMove =
                    getBestMove(
                        1
                    );


                // Add some randomness
                // so Medium is beatable.

                if (
                    Math.random()
                    < 0.25
                ) {

                    selectedMove =

                        moves[

                            Math.floor(

                                Math.random()
                                *
                                moves.length

                            )

                        ];

                }

            }


            // =====================
            // HARD
            // Two-ply minimax
            // =====================

            else {

                selectedMove =
                    getBestMove(
                        1
                    );

            }


            if (
                selectedMove
            ) {

                chess.move(
                    selectedMove
                );

            }


            aiThinking =
                false;


            createBoard();


            updateStatus();


            updateHistory();


            updateGameStatus();


            checkGameOver();


        },

        thinkingTime

    );

}

// =================================
// MEDIUM AI
// =================================

function getMediumMove(
    moves
) {

    let bestScore =
        -Infinity;


    let bestMoves =
        [];


    for (
        const move
        of moves
    ) {

        let score = 0;


        if (
            move.captured
        ) {

            score +=
                pieceValues[
                    move.captured
                ];

        }


        if (
            move.promotion
        ) {

            score +=
                pieceValues[
                    move.promotion
                ];

        }


        if (
            score > bestScore
        ) {

            bestScore =
                score;


            bestMoves =
                [
                    move
                ];

        }


        else if (
            score === bestScore
        ) {

            bestMoves.push(
                move
            );

        }

    }


    return bestMoves[

        Math.floor(

            Math.random()
            *
            bestMoves.length

        )

    ];

}


// =================================
// HARD AI
// =================================

function getHardMove(
    moves
) {

    let bestScore =
        -Infinity;


    let bestMoves =
        [];


    for (
        const move
        of moves
    ) {

        chess.move({

            from:
                move.from,

            to:
                move.to,

            promotion:
                move.promotion

        });


        const score =
            evaluateBoard();


        chess.undo();


        if (
            score > bestScore
        ) {

            bestScore =
                score;


            bestMoves =
                [
                    move
                ];

        }


        else if (
            score === bestScore
        ) {

            bestMoves.push(
                move
            );

        }

    }


    return bestMoves[

        Math.floor(

            Math.random()
            *
            bestMoves.length

        )

    ];

}


// =================================
// BOARD EVALUATION
// Positive = good for Black
// =================================

function evaluateBoard() {

    const board =
        chess.board();


    let score = 0;


    for (
        const row
        of board
    ) {

        for (
            const piece
            of row
        ) {

            if (
                piece === null
            ) {

                continue;

            }


            const value =
                pieceValues[
                    piece.type
                ];


            if (
                piece.color === "b"
            ) {

                score += value;

            }


            else {

                score -= value;

            }

        }

    }


    // Black has checkmate

    if (
        chess.in_checkmate()
    ) {

        if (
            chess.turn() === "w"
        ) {

            score +=
                100000;

        }

        else {

            score -=
                100000;

        }

    }


    return score;

}

function updateGameStatus() {

    const statusElement =
        document.getElementById(
            "game-status"
        );


    if (
        !statusElement
    ) {

        return;

    }

    const squares =
    document.querySelectorAll(
        ".square"
    );


    for (
        const square
        of squares
    ) {
        
        square.classList.remove(
            "king-in-check"
        );
    }


    statusElement.classList.remove(
        "check"
    );


    statusElement.classList.remove(
        "finished"
    );


    if (
        chess.in_checkmate()
    ) {

        const winner =
            chess.turn() === "w"
                ? "Black"
                : "White";


        statusElement.textContent =
            "🏆 Checkmate! "
            +
            winner
            +
            " wins.";


        statusElement.classList.add(
            "finished"
        );

        showGameOverModal(
            
            "Checkmate!",
            
            winner
            +
            " wins the game!",
            "🏆"
        );


        return;

    }


    if (
        chess.in_stalemate()
    ) {

        statusElement.textContent =
            "🤝 Draw by stalemate.";


        statusElement.classList.add(
            "finished"
        );

        showGameOverModal(
            
            "Game Drawn",
            
            "The game ended in a stalemate.",
            
            "🤝"
        );
        saveGameResult(
            "draw"
        );


        return;

    }


    if (
        chess.insufficient_material()
    ) {

        statusElement.textContent =
            "🤝 Draw: insufficient material.";


        statusElement.classList.add(
            "finished"
        );

        showGameOverModal(
            
            "Game Drawn",
            
            "Draw by insufficient material.",
            
            "🤝"
        
        );
        saveGameResult(
            "draw"
        );


        return;

    }


    if (
        chess.in_threefold_repetition()
    ) {

        statusElement.textContent =
            "🤝 Draw by threefold repetition.";


        statusElement.classList.add(
            "finished"
        );

        showGameOverModal(
            
            "Game Drawn",
            
            "Draw by threefold repetition.",
            
            "🤝"
        );
        saveGameResult(
            "draw"
        );


        return;

    }


    if (
        chess.in_draw()
    ) {

        statusElement.textContent =
            "🤝 Draw.";


        statusElement.classList.add(
            "finished"
        );

        showGameOverModal(
            
            "Game Drawn",
            
            "The game ended in a draw.",
            
            "🤝"
        );
        saveGameResult(
            "draw"
        );


        return;

    }


    if (
        chess.in_check()
    ) {
        highlightKingInCheck();

        const checkedPlayer =
            chess.turn() === "w"
                ? "White"
                : "Black";


        statusElement.textContent =
            "⚠️ "
            +
            checkedPlayer
            +
            " is in check!";


        statusElement.classList.add(
            "check"
        );


        return;

    }


    const currentPlayer =
        chess.turn() === "w"
            ? "White"
            : "Black";


    statusElement.textContent =
        currentPlayer
        +
        "'s turn";

}

function highlightKingInCheck() {

    const squares =
        document.querySelectorAll(
            ".square"
        );


    for (
        const square
        of squares
    ) {

        square.classList.remove(
            "king-in-check"
        );

    }


    if (
        !chess.in_check()
    ) {

        return;

    }


    const checkedColor =
        chess.turn();


    for (
        const square
        of squares
    ) {

        const squareName =
            square.dataset.square;


        const piece =
            chess.get(
                squareName
            );


        if (
            piece
            &&
            piece.type === "k"
            &&
            piece.color ===
            checkedColor
        ) {

            square.classList.add(
                "king-in-check"
            );

            return;

        }

    }

}

function openPromotionModal(
    fromSquare,
    toSquare
) {

    const modal =
        document.getElementById(
            "promotion-modal"
        );


    if (
        !modal
    ) {

        return;

    }


    pendingPromotion = {

        from: fromSquare,

        to: toSquare

    };


    modal.classList.add(
        "show"
    );

}


function closePromotionModal() {

    const modal =
        document.getElementById(
            "promotion-modal"
        );


    if (
        modal
    ) {

        modal.classList.remove(
            "show"
        );

    }


    pendingPromotion = null;

}
function completePromotion(
    pieceType
) {

    if (
        !pendingPromotion
    ) {

        return;

    }


    const move = chess.move({

        from:
            pendingPromotion.from,

        to:
            pendingPromotion.to,

        promotion:
            pieceType

    });


    if (
        !move
    ) {

        closePromotionModal();

        return;

    }


    closePromotionModal();


    selectedSquare = null;


    createBoard();

    updateGameStatus();


    if (
        aiMode
        &&
        chess.turn() === "b"
    ) {

        makeAiMove();

    }

}

const promotionButtons =
    document.querySelectorAll(
        ".promotion-piece"
    );


for (
    const button
    of promotionButtons
) {

    button.addEventListener(
        "click",
        function () {

            const selectedPiece =
                button.dataset.piece;


            completePromotion(
                selectedPiece
            );

        }
    );

}
const playAgainButton =
    document.getElementById(
        "play-again-button"
    );


if (
    playAgainButton
) {

    playAgainButton.addEventListener(
        "click",
        function () {

            const gameOverModal =
                document.getElementById(
                    "game-over-modal"
                );


            if (
                gameOverModal
            ) {

                gameOverModal.classList.remove(
                    "show"
                );

            }


            chess.reset();

            gameResultSaved = false;


            selectedSquare = null;


            aiThinking = false;


            whiteTime = 600;


            blackTime = 600;


            stopTimer();


            updateTimerDisplay();


            createBoard();


            updateGameStatus();

        }
    );

}
 
// ================================
// RESIGN GAME
// ================================

const resignButton =
    document.getElementById(
        "resign-button"
    );


if (
    resignButton
) {

    resignButton.addEventListener(
        "click",
        function () {

            const currentPlayer =
                chess.turn() === "w"
                    ? "White"
                    : "Black";


            const winner =
                chess.turn() === "w"
                    ? "Black"
                    : "White";


            const confirmed =
                confirm(
                    currentPlayer
                    +
                    ", are you sure you want to resign?"
                );


            if (
                !confirmed
            ) {

                return;

            }


            stopTimer();


            showGameOverModal(

            "Resignation",

            currentPlayer
            +
            " resigned. "
            +
            winner
            +
            " wins!",

            "🚩"

            );

            saveGameResult(
                winner === "White"
                ?
                "win"
                :
                "loss"
            );

        }
    );

}

let gameResultSaved = false;


function saveGameResult(
    result
) {

    if (
        gameResultSaved
    ) {

        return;

    }


    gameResultSaved = true;


    const moveList =
        chess.history();


    fetch(
        "/save-game-result",
        {

            method: "POST",

            headers: {

                "Content-Type":
                "application/json"

            },

            body: JSON.stringify({

                result:
                result,

                moves:
                moveList.join(" "),

                total_moves:
                moveList.length

            })

        }
    )

    .then(
        response =>
        response.json()
    )

    .then(
        data => {

            console.log(
                "Game result:",
                data
            );

        }
    )

    .catch(
        error => {

            console.error(
                "Could not save game result:",
                error
            );


            gameResultSaved = false;

        }
    );

}

function showGameOverModal(
    title,
    message,
    icon
) {

    const modal =
        document.getElementById(
            "game-over-modal"
        );


    const titleElement =
        document.getElementById(
            "game-over-title"
        );


    const messageElement =
        document.getElementById(
            "game-over-message"
        );


    const iconElement =
        document.getElementById(
            "game-over-icon"
        );


    if (
        !modal
        ||
        !titleElement
        ||
        !messageElement
        ||
        !iconElement
    ) {

        console.error(
            "Game-over popup elements were not found."
        );

        return;

    }


    titleElement.textContent =
        title;


    messageElement.textContent =
        message;


    iconElement.textContent =
        icon;


    modal.classList.add(
        "show"
    );

}
document.addEventListener(
    "DOMContentLoaded",
    function () {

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


        /* Open Chatbot */

        if (
            chatbotToggle
            &&
            chatbotWindow
        ) {

            chatbotToggle.addEventListener(
                "click",
                function () {

                    chatbotWindow.classList.toggle(
                        "show"
                    );

                }
            );

        }


        /* Close Chatbot */

        if (
            chatbotClose
            &&
            chatbotWindow
        ) {

            chatbotClose.addEventListener(
                "click",
                function () {

                    chatbotWindow.classList.remove(
                        "show"
                    );

                }
            );

        }


        /* Send Message */

        function sendChatMessage() {

            const message =
                chatbotInput.value.trim();


            if (
                message === ""
            ) {

                return;

            }


            /* User Message */

            const userMessage =
                document.createElement(
                    "div"
                );


            userMessage.className =
                "user-message";


            userMessage.innerHTML =

                '<div class="message-text">' +

                message +

                '</div>';


            chatbotMessages.appendChild(
                userMessage
            );


            chatbotInput.value =
                "";


            /* Get Bot Response */

            setTimeout(
                function () {

                    const botResponse =
                        getChessResponse(
                            message
                        );


                    const botMessage =
                        document.createElement(
                            "div"
                        );


                    botMessage.className =
                        "bot-message";


                    botMessage.innerHTML =

                        '<div class="bot-avatar">' +

                        '🤖' +

                        '</div>' +

                        '<div class="message-text">' +

                        botResponse +

                        '</div>';


                    chatbotMessages.appendChild(
                        botMessage
                    );


                    chatbotMessages.scrollTop =

                        chatbotMessages.scrollHeight;

                },

                500

            );


            chatbotMessages.scrollTop =

                chatbotMessages.scrollHeight;

        }


        /* Button Click */

        if (
            chatbotSend
        ) {

            chatbotSend.addEventListener(
                "click",
                sendChatMessage
            );

        }


        /* Enter Key */

        if (
            chatbotInput
        ) {

            chatbotInput.addEventListener(
                "keypress",
                function (
                    event
                ) {

                    if (
                        event.key === "Enter"
                    ) {

                        sendChatMessage();

                    }

                }
            );

        }


        /* Chess Responses */

        function getChessResponse(
            message
        ) {

            const question =
                message.toLowerCase();


            if (
                question.includes(
                    "hello"
                )
                ||
                question.includes(
                    "hi"
                )
            ) {

                return

                    "Hello! 👋 How can I help you improve your chess game? ♟️";

            }


            if (
                question.includes(
                    "opening"
                )
            ) {

                return

                    "A good beginner opening is to control the center with e4 or d4, develop your knights and bishops, and castle early.";

            }


            if (
                question.includes(
                    "checkmate"
                )
            ) {

                return

                    "Checkmate happens when the king is in check and has no legal move to escape.";

            }


            if (
                question.includes(
                    "castle"
                )
                ||
                question.includes(
                    "castling"
                )
            ) {

                return

                    "Castling moves your king to safety and activates your rook. Try to castle early when possible.";

            }


            if (
                question.includes(
                    "queen"
                )
            ) {

                return

                    "The queen is the most powerful piece. Avoid bringing it out too early because your opponent can attack it and gain development.";

            }


            if (
                question.includes(
                    "pawn"
                )
            ) {

                return

                    "Pawns control important squares and can be promoted when they reach the opposite side of the board.";

            }


            if (
                question.includes(
                    "knight"
                )
            ) {

                return

                    "Knights move in an L-shape and are especially powerful in closed positions.";

            }


            if (
                question.includes(
                    "bishop"
                )
            ) {

                return

                    "Bishops move diagonally and become stronger in open positions.";

            }


            if (
                question.includes(
                    "rook"
                )
            ) {

                return

                    "Rooks are powerful on open files and especially strong when connected.";

            }


            if (
                question.includes(
                    "draw"
                )
            ) {

                return

                    "A chess game can end in a draw through stalemate, repetition, insufficient material, agreement, or other official rules.";

            }


            if (
                question.includes(
                    "improve"
                )
                ||
                question.includes(
                    "better"
                )
            ) {

                return

                    "To improve at chess: practice tactics daily, study basic openings, review your games, and avoid unnecessary blunders.";

            }


            return

                "🤖 I'm still learning! Try asking me about chess openings, checkmate, castling, pawns, queens, or how to improve at chess.";

        }

    }
);

