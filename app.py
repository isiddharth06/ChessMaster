from datetime import datetime

import os

from dotenv import load_dotenv

from google import genai


from flask import (
    Flask,
    render_template,
    request,
    redirect,
    url_for,
    flash,
    session
)

from flask_sqlalchemy import SQLAlchemy

from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)


app = Flask(__name__)

load_dotenv()

gemini_client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

gemini_api_key = os.getenv("GEMINI_API_KEY", "").strip()


app.config["SECRET_KEY"] = "change-this-to-a-secret-key"


app.config["SQLALCHEMY_DATABASE_URI"] = (
    "sqlite:///chessmaster.db"
)


app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False


db = SQLAlchemy(app)


class User(db.Model):

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    username = db.Column(
        db.String(80),
        unique=True,
        nullable=False
    )

    password = db.Column(
        db.String(255),
        nullable=False
    )




class Game(db.Model):

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("user.id"),
        nullable=False
    )

    result = db.Column(
        db.String(50),
        nullable=False
    )

    moves = db.Column(
        db.Text,
        nullable=False
    )

    total_moves = db.Column(
        db.Integer,
        default=0
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )


@app.route("/")
def home():

    return render_template(
        "index.html"
    )


@app.route(
    "/signup",
    methods=["GET", "POST"]
)
def signup():

    if request.method == "POST":

        username = request.form.get(
            "username"
        ).strip()

        password = request.form.get(
            "password"
        )


        if username == "" or password == "":

            flash(
                "Please fill in all fields."
            )

            return redirect(
                url_for("signup")
            )


        existing_user = (
            User.query.filter_by(
                username=username
            ).first()
        )


        if existing_user:

            flash(
                "Username already exists."
            )

            return redirect(
                url_for("signup")
            )


        hashed_password = (
            generate_password_hash(
                password
            )
        )


        new_user = User(

            username=username,

            password=hashed_password

        )


        db.session.add(
            new_user
        )


        db.session.commit()


        flash(
            "Account created successfully. Please log in."
        )


        return redirect(
            url_for("login")
        )


    return render_template(
        "signup.html"
    )


@app.route(
    "/login",
    methods=["GET", "POST"]
)
def login():

    if request.method == "POST":

        username = request.form.get(
            "username"
        ).strip()

        password = request.form.get(
            "password"
        )


        user = User.query.filter_by(
            username=username
        ).first()


        if (
            user
            and
            check_password_hash(
                user.password,
                password
            )
        ):

            session["user_id"] = user.id

            session["username"] = (
                user.username
            )


            flash(
                "Login successful."
            )


            return redirect(
                url_for("home")
            )


        flash(
            "Invalid username or password."
        )


        return redirect(
            url_for("login")
        )


    return render_template(
        "login.html"
    )


@app.route("/logout")
def logout():

    session.clear()


    flash(
        "You have been logged out."
    )


    return redirect(
        url_for("home")
    )


@app.route("/play")
def play():

    if "user_id" not in session:

        flash(
            "Please log in to play chess."
        )

        return redirect(
            url_for("login")
        )


    difficulty = request.args.get(
        "difficulty",
        "local"
    )


    return render_template(

        "chess.html",

        difficulty=difficulty

    )
    

@app.route(
    "/save-game",
    methods=["POST"]
)
def save_game():

    if "user_id" not in session:

        return {
            "success": False,
            "message": "Please log in."
        }, 401


    data = request.get_json()


    result = data.get(
        "result",
        "Game in progress"
    )


    moves = data.get(
        "moves",
        []
    )


    new_game = Game(

        user_id=session["user_id"],

        result=result,

        moves=" ".join(moves),

        total_moves=len(moves)

    )


    db.session.add(
        new_game
    )


    db.session.commit()


    return {

        "success": True,

        "message": "Game saved successfully."

    }

@app.route("/dashboard")
def dashboard():

    if "user_id" not in session:

        flash(
            "Please log in to view your dashboard."
        )

        return redirect(
            url_for("login")
        )


    games = (
        Game.query
        .filter_by(
            user_id=session["user_id"]
        )
        .order_by(
            Game.created_at.desc()
        )
        .all()
    )


    total_games = len(
        games
    )


    wins = sum(

        1

        for game in games

        if game.result == "win"

    )


    losses = sum(

        1

        for game in games

        if game.result == "loss"

    )


    draws = sum(

        1

        for game in games

        if game.result == "draw"

    )


    in_progress = sum(

        1

        for game in games

        if game.result == "Game in progress"

    )


    return render_template(

        "dashboard.html",

        games=games,

        total_games=total_games,

        white_wins=wins,

        black_wins=losses,

        draws=draws,

        in_progress=in_progress

    )

@app.route("/profile")
def profile():

    if "user_id" not in session:

        flash(
            "Please log in to view your profile."
        )

        return redirect(
            url_for("login")
        )


    user = User.query.get(
        session["user_id"]
    )


    games = (
        Game.query
        .filter_by(
            user_id=session["user_id"]
        )
        .order_by(
            Game.created_at.desc()
        )
        .all()
    )


    total_games = len(
        games
    )


    wins = 0

    losses = 0

    draws = 0


    for game in games:

        if game.result == "win":

            wins += 1


        elif game.result == "loss":

            losses += 1


        elif game.result == "draw":


            draws += 1


    completed_games = (

        wins

        +

        losses

        +

        draws

    )


    if completed_games > 0:

        win_percentage = round(

            (
                wins
                /
                completed_games
            )
            *
            100,

            1

        )

    else:

        win_percentage = 0


    rating = (

        800

        +

        (
            wins
            *
            25
        )

        -

        (
            losses
            *
            15
        )

        +

        (
            draws
            *
            5
        )

    )


    return render_template(

        "profile.html",

        username=user.username,

        total_games=total_games,

        wins=wins,

        losses=losses,

        draws=draws,

        rating=rating,

        win_percentage=win_percentage

    )

@app.route("/ai")
def ai():

    if "user_id" not in session:

        flash(
            "Please log in first."
        )

        return redirect(
            url_for("login")
        )

    return render_template(
        "ai.html"
    )

@app.route(
    "/save-game-result",
    methods=["POST"]
)
def save_game_result():

    if "user_id" not in session:

        return {

            "success": False,

            "message":
            "User is not logged in"

        }, 401


    data = request.get_json()


    if not data:

        return {

            "success": False,

            "message":
            "No game data received"

        }, 400


    result = data.get(
        "result"
    )


    moves = data.get(
        "moves",
        ""
    )


    total_moves = data.get(
        "total_moves",
        0
    )


    if result not in [

        "win",

        "loss",

        "draw"

    ]:

        return {

            "success": False,

            "message":
            "Invalid game result"

        }, 400


    new_game = Game(

        user_id=
        session["user_id"],

        result=
        result,

        moves=
        moves,

        total_moves=
        total_moves

    )


    db.session.add(
        new_game
    )


    db.session.commit()


    return {

        "success": True,

        "message":
        "Game result saved successfully"

    }


@app.route(
    "/chat",
    methods=["POST"]
)
def chat():

    try:

        if not gemini_api_key:

            return {

                "success": False,

                "message":
                "The AI assistant is not configured. Set GEMINI_API_KEY in the environment."

            }, 503

        data = request.get_json()


        if not data:

            return {

                "success": False,

                "message":
                "No data received"

            }, 400


        user_message = data.get(
            "message",
            ""
        ).strip()


        if not user_message:

            return {

                "success": False,

                "message":
                "Please enter a message"

            }, 400


        prompt = f"""
You are ChessMaster Assistant, a friendly and intelligent AI assistant.

You are part of the ChessMaster application, but you can answer
both chess-related and general questions.

You can help users with topics such as:

- Chess
- Programming
- Python
- JavaScript
- Technology
- Computers
- Education
- General knowledge
- Science
- History
- Everyday questions

Give clear, helpful, and accurate answers.

If a user asks a question unrelated to chess, answer it normally.
Do not refuse a question simply because it is not about chess.

Keep answers reasonably concise unless the user requests
a detailed explanation.

User question:
{user_message}
"""


        chat_session = gemini_client.chats.create(

            model="gemini-2.5-flash"

        )

        response = chat_session.send_message(

            message=prompt

        )


        if not response.text:

            return {

                "success": False,

                "message":
                "The AI assistant returned an empty response."

            }, 502

        return {

            "success": True,

            "response":
            response.text

        }


    except Exception as error:

        print(
            "Gemini Error:",
            error
        )

        if "UNAUTHENTICATED" in str(error) or "401" in str(error):

            return {

                "success": False,

                "message":
                "GEMINI_API_KEY is invalid or expired. Create a new Gemini API key."

            }, 503


        return {

            "success": False,

            "message":
            "Sorry, the AI assistant is temporarily unavailable."

        }, 500

with app.app_context():

        db.create_all()
        
if __name__ == "__main__":

    
    app.run(
        host="0.0.0.0",
        port=5001,
        debug=True
    )