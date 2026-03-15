import express from 'express';
import cors from 'cors';
import path from 'path';
import locationsRouter from './routes/locations';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../public')));

app.use('/api/locations', locationsRouter);

// Serve index.html for all non-API routes (SPA fallback)
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
