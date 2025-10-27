const express = require('express');
const app = express();
const path = require('path');

const PORT = process.env.PORT || 3000;

// serve static files from "public" folder
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 RoboLabo server running on port ${PORT}`);
});
