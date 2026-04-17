const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const cors = require('cors');

const app = express();


const GROUP_ID = '5515997157698-1597162957@g.us';

let ultimaMensagem = null;
app.use(cors({
  origin: '*'
}));
const client = new Client({
  authStrategy: new LocalAuth({
    clientId: "quadra-bot"
  }),
  puppeteer: {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu'
    ]
  }
});

client.on('qr', qr => {
  console.log('Escaneia o QR 👇');
  qrcode.generate(qr, { small: true });
});

client.on('ready', async () => {
  console.log('Bot online 🚀');

  // espera carregar tudo
  await new Promise(r => setTimeout(r, 5000));

  try {
    const chats = await client.getChats();
    const chat = chats.find(c => c.id._serialized === GROUP_ID);

    if (chat) {
      const messages = await chat.fetchMessages({ limit: 1 });
      ultimaMensagem = messages[0]?.body || null;
    }

  } catch (err) {
    console.error(err);
  }
});

// 🔥 Atualiza em tempo real
client.on('message', msg => {
  if (msg.from === GROUP_ID) {
    ultimaMensagem = msg.body;
    console.log('Atualizada:', ultimaMensagem);
  }
});

client.initialize();

// 🌐 ENDPOINT
app.get('/ultima-mensagem', (req, res) => {
  res.json({
    mensagem: ultimaMensagem
  });
});

// healthcheck (importante pra deploy)
app.get('/', (req, res) => {
  res.send('Bot rodando 🚀');
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('Rodando na porta ' + PORT);
});