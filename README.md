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

## 1-minute exit-marker refinement

The Pine chart layer can optionally refine a strategy exit marker using lower-timeframe candles:

- On chart timeframes above 1 minute, it requests 1-minute intrabars with `request.security_lower_tf()`.
- It stores a rolling buffer of up to 50,000 lower-timeframe bars so an exit marked at a later chart-bar calculation can still be matched to earlier minutes.
- For each closed trade, it searches between the recorded entry and exit times for the first minute whose high/low range contains TradingView's recorded strategy exit price.
- A matching marker is labelled `✓≈1m`. The marker is an **estimate**, based on minute OHLC ranges, not an exact tick timestamp and not a Cornix/exchange-confirmed fill time.
- If no matching minute is found, the marker falls back to TradingView's recorded exit time.
- The option is enabled by default under **Chart plots → Refine exit marker with lower-timeframe data (estimate)**.

This is visual-only. It does not change WCC entries, exits, dynamic trailing, stop-loss rules, position sizing, or Cornix alerts.
