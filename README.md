# WCC V2 Cornix Integration

## Active strategy: original WCC 15-minute

Use this file for the active WCC V2 logic and Cornix integration:

- `WCC_V2_Profit_Cornix_Dynamic_Symbol.pine`
- TradingView strategy title: **WCC V2 Profit | Dynamic Pair**
- Apply it to the symbol's **15-minute chart**.
- This remains the active strategy. The 15m-signal/1m-execution scripts are experimental forks and should not be added alongside it for the same symbol.

## Position sizing modes

The active Pine script now has three selectable sizing modes under **Position sizing**.

### 1. Fixed Trade Amount

- Pine input: **Fixed Trade Amount / Collateral (USDT)**.
- The value is treated as the collateral budget per trade, including the estimated entry fee; the strategy converts it to notional using the selected leverage.
- For Cornix, configure the Signals Bot **Amount per Trade** as **Fixed USD Amount** with the same collateral amount. Cornix does not receive a fixed-USD amount from a free-text signal directive; this is a bot-side setting.

### 2. % of Equity

- Pine input: **Collateral Budget (% of Equity)**.
- Default: **2%**.
- The Cornix message includes `Amount per trade: 2%` (or the selected percentage).
- TradingView sizes from Strategy Tester equity. Cornix calculates the percentage against its own portfolio balance for the pair, so the two quantities can differ.

### 3. % Risk

- Pine inputs: **Risk per Trade (% of Equity)**, **Risk Sizing Stop Distance (%)**, and **Risk Mode Maximum Collateral (% Equity)**.
- The strategy estimates notional size as risk budget divided by the configured stop distance, with a maximum collateral cap.
- The Cornix signal includes a Risk Management directive and a stop price so Cornix can calculate its risk-based amount.
- **Important:** Risk sizing is only a sizing model. If the Pine optional fixed SL is disabled, the TradingView backtest does not have that protective stop. The Cornix signal still includes the risk-sizing stop; therefore Cornix execution can differ from TradingView's Strategy Tester.

## Leverage and margin mode

- Defaults: **10x Isolated**.
- The entry message generates the selected directive dynamically, for example `Leverage: Isolated (10X)`.
- Set the Cornix Signals Bot leverage configuration to **Channel** to follow the signal's margin mode and multiplier. A Personal/Exactly-X configuration can override the signal.
- TradingView's strategy declaration has default `margin_long=10` and `margin_short=10`, which corresponds to 10x. The **Leverage (X)** input changes order sizing and the Cornix message. Pine does not allow a normal input to dynamically change the declaration's `margin_long` / `margin_short` values. When changing the leverage input away from 10x, also set TradingView Strategy Settings → Properties → Long/Short leverage to the same multiplier. The required margin percentage is 100 divided by the leverage multiplier.
- Isolated/Cross is sent to Cornix. TradingView's broker emulator does not simulate Binance's isolated-vs-cross liquidation, funding, or exchange-specific margin rules.

## Cornix signal format and alerts

The active script sends a structured signal containing:

- Pair in dynamic `#BASE/QUOTE` format.
- `Exchanges: Binance Futures`.
- `Signal Type: Regular (Long/Short)`.
- Dynamic leverage and margin mode.
- Percentage amount or Risk Management directive when selected.
- Entry, Take-Profit Targets, and Stop Targets.

For **Fixed Trade Amount**, set the same fixed USD collateral amount in the Cornix bot configuration; no unsupported fixed-USD text directive is added to the signal.

The native trailing-stop exit, optional fixed-SL exit, WCC logical close, and opposite-direction reversal all send:

```text
/close #BASE/QUOTE
```

### TradingView alert setup

1. Apply **WCC V2 Profit | Dynamic Pair** to the required Binance USDT perpetual chart on 15 minutes.
2. Create a new alert after adding/updating the script.
3. Select the strategy condition.
4. Choose **Order fills and alert() function calls**. This is needed for the pre-close command on an opposite-direction reversal.
5. For the order-fill Message field, use exactly:

```text
{{strategy.order.alert_message}}
```

6. Enable Webhook URL and paste the webhook URL provided by the Cornix bot.
7. Set the Cornix Signals Bot leverage setting to **Channel** if it should follow the message.

Existing TradingView alerts keep a snapshot of the script and settings from when they were created. Recreate the alert after changing or replacing the strategy.

### TP/SL notes

- The strategy's actual profit exits remain controlled by the WCC native dynamic trailing logic and WCC logical-close conditions.
- The Cornix message carries numeric TP/SL parser targets. In non-risk modes, the distant legacy 50%-from-entry levels are retained when the Pine fixed SL is off; when fixed SL is on, the configured SL distance is used.
- Cornix may treat these parsed targets as actual bot-side TP/SL orders. Validate the behavior in Binance Futures Demo before live use.
- Entry values use the signal-bar close, not a guaranteed exchange fill price.
- Quantity-step default is 0.001. Verify the contract's lot-size precision for every pair.

## Render service: `wcc-v2-cornix`

The Render service connected to this repository is a **Telegram relay**, not a trading engine and not a Cornix execution webhook.

- `GET /health` reports service health.
- `POST /webhook` forwards the received message text to the configured Telegram chat.
- It uses Render environment variable names `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.
- Do **not** use the Render relay URL as the Cornix strategy webhook. TradingView strategy alerts for Cornix should use the webhook URL supplied by Cornix directly.
- The Render service is configured for automatic deployment from the repository's `main` branch. Updating the Pine source or README can trigger a redeploy of the unchanged Node relay; the relay itself does not calculate sizing or leverage.

## Experimental forks

These are separate research scripts, not the active strategy for the original WCC setup:

- `WCC_V2_Profit_15M_Signal_1M_Execution.pine`
- `WCC_V2_Profit_15M_Trailing_1M_Exit_Monitor.pine`

Do not run an experimental fork alongside the active strategy for the same symbol unless duplicate execution is intentional.

## Secrets

Do not commit Telegram bot tokens, chat IDs, Binance API keys, or webhook secrets to this repository.
