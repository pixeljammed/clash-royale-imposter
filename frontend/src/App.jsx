import React, { useState, useEffect } from 'react';
import { socket } from './socket';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  const createRoom = async () => {
    const res = await fetch('http://localhost:5000/create-room', { method: 'POST' });
    const data = await res.json();
    navigate(`/room/${data.roomCode}`);
  };

  return (
    <div className="container">
      <h1>Imposter Game</h1>
      <button onClick={createRoom}>Create Room</button>
    </div>
  );
}

function Room() {
  const { roomCode } = useParams();
  const [users, setUsers] = useState([]);
  const [gameState, setGameState] = useState('lobby'); // lobby, playing
  const [role, setRole] = useState('');

  // Join room on mount
  useEffect(() => {
    socket.connect();
    socket.emit('join', { room: roomCode });

    return () => {
      socket.disconnect();
    };
  }, [roomCode]);

  useEffect(() => {
    socket.on('user_joined', (data) => {
      setUsers(data.users);
    });

    socket.on('user_left', (data) => {
      setUsers(data.users);
    });

    socket.on('game_started', (data) => {
      setGameState('playing');
      setRole(data.role);
    });

    socket.on('game_ended', () => {
      setGameState('lobby');
      setRole('');
    });

    socket.on('error', (err) => {
        alert(err.message);
    });

    return () => {
      socket.off('user_joined');
      socket.off('user_left');
      socket.off('game_started');
      socket.off('game_ended');
      socket.off('error');
    };
  }, []);

  const startGame = () => {
    socket.emit('start_game', { room: roomCode });
  };

  const endGame = () => {
    socket.emit('end_game', { room: roomCode });
  };

  const copyLink = () => {
    const url = `${window.location.origin}/room/${roomCode}`;
    navigator.clipboard.writeText(url);
    alert('Link copied!');
  };

  if (gameState === 'playing') {
    return (
      <div className="container">
        <h1>Game On!</h1>
        <div className={`role ${role === 'IMPOSTER' ? 'imposter' : 'innocent'}`}>
          {role}
        </div>
        <button onClick={endGame}>End Game</button>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Room: {roomCode}</h1>
      <button onClick={copyLink}>Copy Invite Link</button>
      <h3>Players:</h3>
      <ul>
        {users.map((u, i) => <li key={u}>Player {i + 1}</li>)}
      </ul>
      <button onClick={startGame}>Start Game</button>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/room/:roomCode" element={<Room />} />
      </Routes>
    </Router>
  );
}

export default App;
