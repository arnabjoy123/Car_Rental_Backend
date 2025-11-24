// server.js
import express from 'express';
import cors from 'cors';
import { generateWalletPass } from './generic_pass.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/generate-pass', async (req, res) => {
  try {
    const jwt = await generateWalletPass();
    res.json({ jwt });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error generating Wallet pass');
  }
});

app.listen(3000, () => console.log('✅ Server running on http://localhost:3000'));
