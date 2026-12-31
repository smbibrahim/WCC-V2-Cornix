# WCC V2 Cornix Alert Relay

This repository hosts the **webhook relay only**. The WCC trading strategy and all of its configurable settings live in TradingView.

## Alert flow

```text
TradingView WCC strategy
  -> TradingView strategy alert
  -> Render POST /webhook
  -> Telegram channel/chat
  -> Cornix reads and executes the signal
```

The relay forwards the incoming TradingView alert text to the configured Telegram destination. It does not calculate indicators, generate entries or exits, change position size, choose leverage, or manage trades.

## TradingView is the source of truth

Configure these in the WCC strategy's TradingView Inputs:

- Position sizing mode: Fixed Trade Amount, % of Equity, or % Risk.
- Fixed collateral amount, equity allocation, or risk percentage and stop-distance inputs.
- Leverage multiplier and margin mode.
- WCC entry, dynamic trailing and optional stop-loss settings.

The Pine strategy builds the outgoing Cornix message from those configured inputs. GitHub and Render do not maintain a second set of strategy parameters.

Cornix signal messages can carry the supported dynamic fields, including:
- `Leverage: Isolated (10X)` or `Leverage: Cross (10X)`
- `Amount per trade: 2%` for percentage allocation
- `Risk management: Risk 1% of your portfolio` for risk-percentage sizing
- Exact entry, take-profit and stop prices

For **Fixed Trade Amount**, set Cornix's Amount per Trade to the matching Fixed USD Amount in the Cornix bot/configuration. The TradingView strategy's fixed collateral input controls TradingView's simulated order size; the relay cannot configure the user's Cornix bot account amount.

Cornix parses leverage and supported amount/risk values from signal text. A Cornix bot's own fixed leverage or amount settings may override or take precedence depending on its configuration. Set the bot to follow the signal/channel where appropriate.

## TradingView alert setup

1. Add the active WCC strategy to the chart and configure all strategy inputs in TradingView.
2. Create a new strategy alert after changing the script or settings.
3. Choose **Order fills and alert() function calls** when the strategy uses both order-fill messages and `alert()` close messages.
4. For strategy order-fill messages, use:

```text
{{strategy.order.alert_message}}
```

5. Enable Webhook URL and use:

```text
https://wcc-v2-cornix.onrender.com/webhook
```

6. Make sure the Telegram bot configured on Render can post to the Telegram channel/chat that Cornix monitors.

Existing TradingView alerts keep a snapshot of the script and inputs from when they were created. Recreate the alert after changing the WCC strategy or its inputs.

## Render relay

The Render service is `wcc-v2-cornix`.

- `GET /` returns basic service status.
- `GET /health` returns `{"ok":true}` when the app is healthy.
- `POST /webhook` accepts plain-text alert messages or JSON with a `message` or `text` field, then forwards the message to Telegram.
- Required Render environment variable names: `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`. Values remain configured privately in Render and must never be committed here.
- The relay applies a per-source rate limit and rejects empty or oversized messages.

## Scope

This repository intentionally contains only the relay application and its runtime manifest. Pine strategy files are maintained in TradingView, not duplicated here.

## Secrets

Never commit Telegram bot tokens, chat IDs, Binance API keys, or webhook secrets.
