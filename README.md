# WCC V2 Cornix Integration

## Active strategy: original WCC 15-minute

Use this file for the original WCC logic and Cornix integration:

- `WCC_V2_Profit_Cornix_Dynamic_Symbol.pine`
- TradingView strategy title: **WCC V2 Profit | Dynamic Pair**
- Apply it to the symbol's **15-minute chart**.

The experimental combined 15m-signal/1m-execution fork is not the active strategy for this setup.

## Where to configure the Cornix alert

The Cornix alert is created in **TradingView**, not in Pine Editor and not in the Render service.

1. Open the required Binance USDT perpetual chart and set it to **15 minutes**.
2. Add **WCC V2 Profit | Dynamic Pair** to the chart.
3. Click **Create Alert**.
4. Under **Condition**, choose **WCC V2 Profit | Dynamic Pair**.
5. Choose **Order fills only**.
6. In the **Message** field, paste exactly:

```text
{{strategy.order.alert_message}}
```

7. Open **Notifications** and enable **Webhook URL**.
8. Paste the webhook URL supplied by your configured Cornix bot.
9. Create the alert.

Use the Cornix webhook URL for trade execution. Do not use the Render Telegram relay URL for this Cornix strategy alert. The Render relay is a separate Telegram-forwarding service.

## Messages sent by this strategy

- Long entry fill: formatted Cornix LONG message, including the dynamic `#BASE/QUOTE` pair.
- Short entry fill: formatted Cornix SHORT message, including the dynamic `#BASE/QUOTE` pair.
- Native trailing-stop exit, optional SL exit, or WCC logical close: `/close #BASE/QUOTE`.

The pair is built from TradingView's symbol metadata; it is not hardcoded to one coin.

## Important

- Select **Order fills only** so TradingView sends the `alert_message` attached to each strategy order.
- Recreate the alert after changing or replacing the strategy. Existing TradingView alerts keep a snapshot of the script and settings from when they were created.
- Use Binance Futures Demo for testing before live use.
- The strategy message's Entry/Target/Stoploss references are not guaranteed to equal the exchange's actual fill prices. Confirm the Cornix bot's TP/SL parsing and settings before live use.
- Leverage in the entry message is 20x; ensure the Binance/Cornix bot uses the intended leverage.
- Quantity-step default is 0.001; verify the contract's lot-size precision for every pair.
- This original strategy does not require Bar Magnifier or a Premium TradingView plan.

## Experimental fork

`WCC_V2_Profit_15M_Signal_1M_Execution.pine` is an experimental separate strategy. Do not add it alongside the original strategy for the same symbol while using the original Cornix alert.

## Secrets

Do not commit Telegram bot tokens, chat IDs, Binance API keys, or webhook secrets to this repository.

 
## WCC V2 — 15m trailing / 1m exit monitor (15m chart)

A separate experimental strategy fork is provided:

- `WCC_V2_Profit_15M_Trailing_1M_Exit_Monitor.pine`
- Strategy title: **WCC V2 | 15M Trailing + 1M Exit Monitor**
- Run it on a **15-minute chart**.

### Design

- WCC entry/state calculations remain on the 15-minute chart. Entry orders are submitted only when the 15-minute candle is confirmed.
- The original 1.3% trailing activation distance and dynamic offset interpolation formula are retained.
- The active trailing stop is recalculated and advanced only at confirmed 15-minute closes. The stop order then remains active during the next 15-minute candle.
- `request.security_lower_tf()` retrieves the available ordered 1-minute candles inside each 15-minute candle. The script finds the first 1-minute candle whose range touches the stop and places the exit marker at that minute and price.
- The strategy uses separate LONG and SHORT price-based protective orders. Their fill alerts retain the Cornix `/close #BASE/QUOTE` message.
- The optional fixed SL distance remains available and is combined with the trailing stop using the tighter stop price.

### Important execution and backtest limits

- `calc_on_every_tick=true` allows the live strategy to recalculate on realtime ticks. WCC entry decisions remain gated to the confirmed 15-minute close.
- On live bars, the native price-based stop order can trigger as price reaches it. The 1-minute intrabar array is used to identify and label the first available minute that touched the stop.
- The trailing level itself changes only after a 15-minute candle confirms. If activation or a new favourable extreme occurs during a 15-minute candle, the revised trailing level is submitted after that candle closes and applies to subsequent price movement. This is a deliberate 15-minute trailing cadence.
- On historical 15-minute bars, TradingView's native Strategy Tester still uses its 15-minute broker-emulator assumptions for fill simulation and P&L. The lower-timeframe array can identify the first 1-minute candle that touched the submitted stop and anchor the marker to it; it does not turn the native Strategy Tester into a true 1-minute fill simulator.
- The 1-minute data available to `request.security_lower_tf()` is limited by TradingView's plan and data availability. When an intrabar array is empty or does not include the relevant minute, the chart marker falls back to TradingView's recorded exit time.
- The script has been committed and structurally checked but has not been compiled or backtested in TradingView. Test it on Binance Futures Demo before replacing the original WCC alert.

### Alert setup

Create a new strategy alert for this fork, choose **Order fills only**, and use:

```text
{{strategy.order.alert_message}}
```

Use the Cornix webhook URL. Do not run this experimental fork simultaneously with the original WCC strategy for the same symbol unless duplicate orders are intentional.
