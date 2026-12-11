# Keep quote-path WhatsApp chats in Sales

## What I found
- A chat goes to Technical Support when the customer is in support mode, wrote from the app, or has **any** support ticket with the same number.
- The ticket check does not look at the ticket's status, so a customer whose ticket was already resolved stays in Technical Support forever, even when they now ask for a quote on WhatsApp.
- In the live data right now: no chat is in support mode or from the app, no ticket is open, and one chat sits in Technical Support only because of an old resolved ticket.

## Change
1. Count only tickets that are not resolved when deciding a chat belongs to Technical Support. Once the ticket is resolved, the chat returns to Sales and Marketing automatically.
2. Check in the app that the affected chat now shows under Sales and Marketing, and that a chat with an open ticket still shows under Technical Support.

## Technical details
- `isSupportCustomer` in `src/lib/crm-sections.ts`: filter `tickets` to `status !== 'resolved'` (field already returned by the tickets list).
- Add a test to `src/test/support-routing.test.ts`: resolved ticket → sales; open ticket → support.
