const mineflayer = require('mineflayer');

const host = process.env.SERVER_HOST;
const username = process.env.BOT_USERNAME;
const port = Number(process.env.SERVER_PORT || 25565);
if (!host || !username || !Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Set SERVER_HOST, BOT_USERNAME and a valid SERVER_PORT.');
  process.exit(1);
}

const auth = process.env.BOT_AUTH || 'offline';
if (!['offline', 'microsoft'].includes(auth)) {
  console.error('BOT_AUTH must be offline or microsoft.');
  process.exit(1);
}
const options = { host, port, username, auth };
if (process.env.MC_VERSION) options.version = process.env.MC_VERSION;
const password = process.env.SERVER_PASSWORD || '';
if (/\s/.test(password)) {
  console.error('The server plugin password must not contain whitespace.');
  process.exit(1);
}

const bot = mineflayer.createBot(options);
let joined = false;
let started = false;
let awaitingAuth = false;
let authSent = false;
let startTimer;
let jumpTimer;
let releaseTimer;

function startAfk() {
  if (!joined || started || awaitingAuth) return;
  started = true;
  bot.chat('/afk');
  console.log('Sent /afk. Jumping every 10 seconds.');
  jumpTimer = setInterval(() => {
    if (!joined) return;
    bot.setControlState('jump', true);
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => {
      if (joined) bot.setControlState('jump', false);
    }, 250);
  }, 10000);
}

bot.on('spawn', () => {
  joined = true;
  console.log('Joined the server.');
  clearTimeout(startTimer);
  // Give authentication prompts time to arrive before sending /afk.
  if (!started) startTimer = setTimeout(startAfk, 5000);
});

bot.on('messagestr', (message, position, json, sender) => {
  // Ignore player chat so another player cannot trigger a password command.
  if (position !== 'system') return;
  if (sender && !/^0{8}-?0{4}-?0{4}-?0{4}-?0{12}$/.test(String(sender))) return;
  const plain = message.replace(/§./g, '');
  const register = /\/(?:register|reg)\b/i.test(plain);
  const login = /\/(?:login|l)\b/i.test(plain);
  if (register || login) {
    awaitingAuth = true;
    clearTimeout(startTimer);
    if (authSent) return;
    if (!password) {
      console.error('Server requires a plugin password. Set SERVER_PASSWORD and restart.');
      bot.quit();
      return;
    }
    authSent = true;
    bot.chat(register ? '/register ' + password + ' ' + password : '/login ' + password);
    console.log('Sent the requested authentication command.');
    return;
  }
  if (awaitingAuth && /(?:successfully (?:logged in|registered)|(?:login|registration) successful|you (?:are now|have been) (?:logged in|registered))/i.test(plain)) {
    awaitingAuth = false;
    clearTimeout(startTimer);
    startTimer = setTimeout(startAfk, 1500);
  }
});

function cleanup() {
  joined = false;
  clearTimeout(startTimer);
  clearInterval(jumpTimer);
  clearTimeout(releaseTimer);
}
bot.on('kicked', (reason) => console.error('Server kicked the bot:', typeof reason === 'string' ? reason : JSON.stringify(reason)));
bot.on('error', (err) => console.error('Connection error:', err.code || '', err.message));
bot.on('end', (reason) => {
  console.log('Disconnected:', reason);
  cleanup();
});
process.on('SIGINT', () => { cleanup(); bot.quit(); process.exit(0); });
process.on('SIGTERM', () => { cleanup(); bot.quit(); process.exit(0); });
