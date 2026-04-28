import express from 'express';
import multer from 'multer';
import csv from 'csv-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, `orders_${Date.now()}.csv`)
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) cb(null, true);
    else cb(new Error('Only CSV files allowed'));
  }
});

let uploadedOrders = [];

router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (row) => results.push(row))
    .on('end', () => {
      uploadedOrders = results;
      if (global.broadcast) global.broadcast({ type: 'ORDERS_UPLOADED', count: results.length });
      res.json({ success: true, message: `${results.length} orders uploaded successfully`, preview: results.slice(0, 5), filePath: req.file.path });
    })
    .on('error', (err) => res.status(500).json({ error: err.message }));
});

router.get('/', (req, res) => {
  res.json({ orders: uploadedOrders, count: uploadedOrders.length });
});

export default router;