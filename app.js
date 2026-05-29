require('dotenv').config();
const express = require('express');
const app = express();
const userRoutes = require('./routes/userRoutes');
app.use(express.json());

const cleanOrigin = (origin) => {
  if (!origin) return '';
  return origin.replace(/\/$/, '').trim().toLowerCase();
};

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => cleanOrigin(o))
  : [];

console.log('Sanitized Allowed Origins:', allowedOrigins);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const cleanedOrigin = cleanOrigin(origin);
  
  console.log(`Incoming request: ${req.method} ${req.url} from Origin: ${origin}`);
  
  if (allowedOrigins.includes(cleanedOrigin)) {
    res.header('Access-Control-Allow-Origin', origin);
    console.log(`-> CORS allowed for origin: ${origin}`);
  } else {
    console.log(`-> CORS blocked for origin: ${origin} (Not in allowed list)`);
  }
  
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.get('/api/health', (req, res) => {
  res.sendStatus(200);
});

app.use('/api', userRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));