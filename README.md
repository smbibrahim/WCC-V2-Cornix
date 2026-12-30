# WCC V2 Cornix Integration

Pine strategy source and TradingView order-fill alert format for Cornix.

## Files

- `WCC_V2_Profit_Cornix_Dynamic_Symbol.pine` — WCC V2 strategy with dynamic symbol formatting and Cornix order-fill messages.

## Dynamic pair formatting

The Pine source builds the pair from TradingView symbol metadata:

- Binance perpetual chart symbol such as `SOLUSDT.P`
- Cornix pair output: `#SOL/USDT`

No coin name is hardcoded in the alert formatter.

## TradingView alert setup

1. Add the Pine strategy to the chart and save it.
2. Create an alert for this strategy.
3. Select **Order fills only**.
4. Set the alert message to:

```text
{{strategy.order.alert_message}}
```

5. Use the Cornix-provided webhook URL and follow Cornix's required alert configuration.

The strategy sends:
- Entry fills: formatted LONG/SHORT messages with pair, exchange, leverage, entry reference, and distant 50%-from-entry TP/SL reference values.
- Exit fills: `/close #BASE/QUOTE`.

## Important execution notes

- The WCC signal-generation logic, sizing formula, native dynamic trailing calculations, optional stop-loss behavior, and strategy order conditions are preserved. Only the pair/message integration and strategy title/quantity-step label were adjusted.
- The displayed Entry/Target/Stoploss values are calculated from the signal-bar close. They are **not guaranteed exchange fill prices**.
- The 50% TP/SL values are message-format reference levels for Cornix parsing; the actual Pine strategy continues to exit using its original trailing/optional stop logic. Confirm Cornix does not place competing active TP/SL orders from those distant values before enabling live trading.
- Test with Binance Futures Demo first. A TradingView alert is not proof that Cornix accepted or executed the command.
- Leverage in the message is set to 20x to match the supplied source configuration. Ensure the exchange/bot leverage matches before testing.
- The source's quantity-step input defaults to 0.001. Check the contract's lot-size rules before using a different pair.

## Secrets

Do not commit Telegram bot tokens, chat IDs, Binance API keys, or webhook secrets. Store credentials as environment variables in the deployment platform.

## WCC V2 — 15-minute signals / 1-minute execution

A separate execution-timeframe strategy is provided:

- `WCC_V2_Profit_15M_Signal_1M_Execution.pine`

### Setup

1. Open the Binance perpetual symbol on TradingView.
2. Set the chart to **1 minute**.
3. Add the new strategy, **WCC V2 | 15M Signal / 1M Execution**.
4. Create a **new strategy alert** using **Order fills only**.
5. Set the alert message to `{{strategy.order.alert_message}}` and use the same Cornix webhook URL.
6. Test on Binance Futures Demo before using it live.

### Execution design

- The original WCC indicator and state-machine calculations execute inside a 15-minute `request.security()` context.
- Entry and logical-exit events are accepted only when the 15-minute candle is confirmed, on its final 1-minute chart bar.
- Market entries are submitted at that boundary and fill on the next 1-minute open, matching the original next-bar-open scheduling.
- The native trailing exits run on the 1-minute strategy chart. The original 1.3% activation distance, offset interpolation function, optional SL distance, and 2% collateral sizing / 20x notional assumptions are retained. The favourable high/low and dynamic offset are refreshed using each 1-minute candle.
- Cornix entry and `/close #BASE/QUOTE` order-fill messages remain attached to the strategy orders.

### Important limitations

- The strategy requires a **1-minute chart** and stops with a runtime error on other chart timeframes.
- It does not require Bar Magnifier or a Premium plan.
- Historical exits are simulated from 1-minute OHLC bars and TradingView's broker-emulator assumptions. This improves time resolution to the minute but does not reproduce the exact exchange tick or second.
- Create a new TradingView alert for this fork. The existing 15-minute strategy alert remains associated with the old strategy.
- This fork has been committed to GitHub and structurally checked, but has not been compiled or backtested in TradingView. Validate its signals and fills on the Binance Futures Demo account first.


## 15-minute signal confirmation chart

A separate visual-only companion indicator is available:

- `WCC_V2_15M_Signal_Confirmation.pine`

Use it on a **15-minute chart** to see the same WCC long/short entry events and logical exit events that the execution strategy calculates in its 15-minute signal function.

The indicator:
- Uses the same WCC inputs and the same copied `f_wcc_signal_engine()` function as the 15M/1M execution strategy.
- Restores the original `barstate.isconfirmed` conditions because this indicator runs directly on the 15-minute chart, not inside `request.security()`.
- Plots LONG 15m / SHORT 15m entries and optional logical exit markers.
- Does not place orders and does not send Cornix alerts.

### How to verify an entry

1. Open a 15-minute chart and add `WCC V2 | 15M Signal Confirmation`.
2. Open the same symbol on a separate 1-minute chart and add `WCC V2 | 15M Signal / 1M Execution`.
3. Match the timestamp of the 15-minute signal candle to the `LONG 15m` or `SHORT 15m` marker on the 1-minute execution chart. The 1-minute strategy accepts the confirmed 15-minute signal on the final 1-minute bar of that 15-minute period, then submits its market order for the next 1-minute open.

## 1-minute Strategy Tester history

TradingView limits the amount of intraday chart history loaded according to the plan. Its current published historical-bar limits are 5,000 for Basic, 10,000 for Essential/Plus, 20,000 for Premium and 40,000 for Ultimate. On a 24/7 market, 10,000 one-minute bars represent approximately 6.9 days; 20,000 represent approximately 13.9 days. Actual availability can be shorter for a symbol with less stored history.

Deep Backtesting is available on Premium and higher plans, up to 2 million bars and 1 million trades. Its results appear in the Strategy Report tab only; they do not produce matching chart markers. It is not available on plans below Premium.

The 15-minute companion indicator solves signal-timeframe visibility. It does not extend the 1-minute strategy's backtest history.
