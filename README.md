# WCC V2 Cornix - Combined Multi-Timeframe Strategy

## Main strategy

Use one strategy file:

- `WCC_V2_Profit_15M_Signal_1M_Execution.pine`
- TradingView strategy title: **WCC V2 | Combined 15M Signal + 1M Exit**

This is a single strategy, not a separate indicator plus strategy.

## Timeframe design

- **Signal engine: 15 minutes.** The original WCC state machine, T3, Range Filter, ADX, RSI, MACD, SAR, and confirmed long/short entry conditions are calculated in the 15-minute context.
- **Execution engine: 1 minute.** The strategy must be applied to a 1-minute chart. Entries are submitted only after the relevant 15-minute candle is confirmed. The native trailing orders, dynamic offset refresh, optional stop loss, exit fills, and strategy trade accounting run on the 1-minute chart.
- The 15-minute source candle is drawn on the 1-minute chart at its own timestamp. The marker text identifies the 15-minute signal and includes the signal candle's date/time.
- The combined on-chart dashboard shows 15-minute long/short signal counts and logical exits, alongside 1-minute closed trades, win rate, net P&L, profit factor, and current position.

## What the two result sections mean

The **15-minute section** reports the source signal stream and its confirmed events. The **1-minute section** reports the actual strategy execution and performance.

TradingView produces one native Strategy Tester report per strategy, using the strategy's chart timeframe. This combined strategy runs on 1 minute because its exits must be evaluated on 1-minute bars. It therefore has one native 1-minute Strategy Tester report; the 15-minute source signals and counts are shown in the same chart and dashboard, not as a second independent native Strategy Tester report.

## How to apply

1. Open the required Binance USDT perpetual symbol.
2. Set the chart to **1 minute**.
3. Add **WCC V2 | Combined 15M Signal + 1M Exit**.
4. Confirm the chart shows the 15-minute source candle at signal time, the 1-minute execution markers, and the combined results table.
5. Create a new strategy alert and choose **Order fills only**.
6. Set the message to:

```text
{{strategy.order.alert_message}}
```

7. Use the Cornix webhook URL and test on Binance Futures Demo before any live use.

Create a new alert for this combined strategy. An existing alert attached to the previous 15-minute strategy does not automatically switch to this one.

## Execution settings retained

- 15-minute WCC signal conditions.
- 1-minute trailing exit execution.
- Original 1.3% activation-distance input.
- Original dynamic offset interpolation inputs and formula.
- Optional fixed stop-loss input and distance.
- 2% equity collateral budget, 20x notional sizing assumption, 0.04% entry-fee allowance, and 0.001 quantity-step default.
- Dynamic Cornix pair formatting and `/close #BASE/QUOTE` order-fill message.

The strategy's one-minute exit logic is a lower-timeframe execution fork. It should be backtested against the original source and validated on Demo; it has not been compiled or tested in TradingView from this environment.

## History limitation

Because the strategy runs on a 1-minute chart, its native Strategy Tester history is limited by the amount of 1-minute chart data TradingView loads for the symbol and plan. The 15-minute signal engine does not make the 1-minute execution report cover a longer date range.

## Other source files

- `WCC_V2_Profit_Cornix_Dynamic_Symbol.pine` is the earlier single-timeframe WCC/Cornix strategy and is retained for reference/comparison.
- Do not add the earlier script and the combined script as simultaneous trading strategies for the same symbol unless you intentionally want duplicate orders/alerts.

## Secrets

Do not commit Telegram bot tokens, chat IDs, Binance API keys, or webhook secrets. Store credentials as environment variables in the deployment platform.
