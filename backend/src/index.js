const app = require('./app');

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`Issue tracker backend listening on http://${HOST}:${PORT}`);
});
