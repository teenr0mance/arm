import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  Paper
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  SupportAgent as TicketIcon,
  People as ClientIcon,
  Book as KnowledgeIcon
} from '@mui/icons-material';

//импорты компонентов страниц
import Dashboard from './pages/Dashboard';
import Tickets from './pages/Tickets';
import TicketDetail from './pages/TicketDetail';
import Clients from './pages/Clients';
import KnowledgeBase from './pages/KnowledgeBase';


//компоненты входа
function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username && password) {
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('username', username);
      onLogin();
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 8, p: 4, boxShadow: 3, borderRadius: 2, bgcolor: 'white' }}>
        <Typography variant="h4" align="center" gutterBottom color="primary">
          АРМ Техподдержки
        </Typography>
        <Typography variant="h6" align="center" gutterBottom>
        </Typography>
        
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Логин"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ width: '100%', padding: '10px', margin: '10px 0' }}
          />
          <input
            type="password"
            placeholder="Пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: '10px', margin: '10px 0' }}
          />
          <Button
            fullWidth
            variant="contained"
            type="submit"
            sx={{ mt: 2 }}
          >
            Войти
          </Button>
        </form>
        
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
        </Typography>
      </Box>
    </Container>
  );
}

// ========== ГЛАВНЫЙ КОМПОНЕНТ APP ==========
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
    setIsLoggedIn(loggedIn);
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  const username = localStorage.getItem('username') || 'Специалист';

  return (
    <Router>
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              АРМ техподдержки
            </Typography>
            <Typography variant="body2" sx={{ mr: 2 }}>
              {username}
            </Typography>
            <Button color="inherit" onClick={handleLogout}>
              Выйти
            </Button>
          </Toolbar>
        </AppBar>

        <Container sx={{ mt: 3 }}>
          {/* Навигация */}
          <Paper sx={{ p: 1, mb: 3, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button component={Link} to="/" startIcon={<DashboardIcon />}>
              Дашборд
            </Button>
            <Button component={Link} to="/tickets" startIcon={<TicketIcon />}>
              Тикеты
            </Button>
            <Button component={Link} to="/clients" startIcon={<ClientIcon />}>
              Клиенты
            </Button>
            <Button component={Link} to="/knowledge" startIcon={<KnowledgeIcon />}>
              База знаний
            </Button>
          </Paper>

          {/* Контент страниц */}
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/tickets/:id" element={<TicketDetail />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/knowledge" element={<KnowledgeBase />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Container>
      </Box>
    </Router>
  );
}

export default App;