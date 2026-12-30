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
