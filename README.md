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

## Historical intrabar exit simulation

The strategy now enables TradingView's native Bar Magnifier by default:

- The original WCC entry conditions, native trailing-stop order, dynamic offset formulas, optional stop-loss and Cornix order-fill alerts remain in the strategy.
- Bar Magnifier gives TradingView's historical broker emulator access to lower-timeframe OHLC data when simulating fills, instead of relying only on assumed price movement within each 15-minute candle.
- On a 15-minute chart, TradingView currently selects **2-minute** intrabars for Bar Magnifier. It does not use 1-minute bars for this chart interval.
- TradingView documents Bar Magnifier availability for Premium and Ultimate accounts. If the account does not have access, setting the declaration parameter does not enable the feature.
- TradingView limits the lower-timeframe history available to Bar Magnifier to 200,000 intrabars, so older trades may still use the default broker-emulator assumptions.
- The chart marker is now drawn from the broker emulator's recorded closed-trade bar. There are no manual exchange-time inputs or fabricated exchange markers.

Bar Magnifier improves historical fill simulation; it does not guarantee the same tick-level fill price/time as a live exchange or Cornix. Exact second-level execution matching requires actual exchange trade/fill data.
