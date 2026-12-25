# Minecraft AFK bot

This bot joins one Java Edition server, sends /afk after joining or after a recognized authentication success message, and jumps once every 10 seconds. Use it only with an account and server where bots and AFK rewards are allowed.

## Setup

Install Node.js 22 or newer. In this folder run npm install. Copy .env.example to .env and edit the values. Then run npm start. Stop with Ctrl+C.

SERVER_HOST is the server address. SERVER_PORT defaults to 25565. BOT_USERNAME identifies the bot. BOT_AUTH=offline is for servers that permit offline connections and use a login plugin. BOT_AUTH=microsoft uses Mineflayer's Microsoft sign-in flow for licensed accounts. SERVER_PASSWORD is only the server plugin password, never your Microsoft password. Keep .env private and use your host's secret environment settings when deploying.

The bot recognizes common /login and /register prompts and English success messages. Servers with different messages need the patterns in bot.js adjusted. If authentication succeeds but /afk is not sent, check the server's success message. The bot does not reconnect automatically after a disconnect.

## Hosting

Upload the project to a Node.js host that supports long-running processes. Set the start command to npm start and configure the environment variables in the host's secrets/settings panel. Some hosts suspend idle services. Check the server rules before enabling the bot. Do not upload .env or node_modules.
