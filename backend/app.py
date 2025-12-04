from flask import Flask, request, jsonify
from flask_socketio import SocketIO, emit, join_room, leave_room
from flask_cors import CORS
import random
import string

app = Flask(__name__)
app.config['SECRET_KEY'] = 'EPSTIEN_FUCK_SEX'
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Store room state: { room_code: { 'users': [sid], 'state': 'lobby', 'imposter': None } }
rooms = {}

def generate_room_code():
    while True:
        code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        if code not in rooms:
            return code

@app.route('/create-room', methods=['POST'])
def create_room():
    room_code = generate_room_code()
    rooms[room_code] = {
        'users': [],
        'state': 'lobby',
        'imposter': None
    }
    return jsonify({'roomCode': room_code})

@app.route('/check-room/<room_code>', methods=['GET'])
def check_room(room_code):
    if room_code in rooms:
        return jsonify({'exists': True})
    return jsonify({'exists': False}), 404

@socketio.on('join')
def on_join(data):
    room = data['room']

    if room not in rooms:
        emit('error', {'message': 'Room not found'})
        return

    join_room(room)
    if request.sid not in rooms[room]['users']:
        rooms[room]['users'].append(request.sid)

    emit('user_joined', {'users': rooms[room]['users']}, room=room)
    print(f"User {request.sid} joined {room}")

@socketio.on('disconnect')
def on_disconnect():
    for room_code, room_data in rooms.items():
        if request.sid in room_data['users']:
            room_data['users'].remove(request.sid)
            leave_room(room_code)
            emit('user_left', {'users': room_data['users']}, room=room_code)

            # Clean up empty rooms
            if not room_data['users']:
                del rooms[room_code]
            break

@socketio.on('start_game')
def on_start_game(data):
    room = data['room']
    if room in rooms:
        users = rooms[room]['users']
        if len(users) < 2:
             emit('error', {'message': 'Not enough players'})
             return

        imposter_sid = random.choice(users)
        rooms[room]['imposter'] = imposter_sid
        rooms[room]['state'] = 'playing'

        for sid in users:
            role = 'IMPOSTER' if sid == imposter_sid else 'NOT IMPOSTER'
            emit('game_started', {'role': role}, room=sid)

@socketio.on('end_game')
def on_end_game(data):
    room = data['room']
    if room in rooms:
        rooms[room]['state'] = 'lobby'
        rooms[room]['imposter'] = None
        emit('game_ended', {}, room=room)

if __name__ == '__main__':
    socketio.run(app, debug=True, port=5000)
