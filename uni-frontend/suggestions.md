I have a responsive chat/messaging feature in my UniRankers application using GetStream (Stream Chat) with React/Next.js.

I am facing a mobile-specific issue.

CURRENT BEHAVIOR:

Desktop:
- The chat page shows the list of conversations/users.
- When I click on a conversation/user, the messaging window opens correctly.
- I can see previous messages and send new messages.
- Everything works correctly.

Mobile:
- The chat page correctly shows the conversation list.
- But when I tap/click on a conversation/user, the messaging window does not become visible.
- It looks like either the click is not working OR the channel is selected but the message window remains hidden because of responsive CSS/layout logic.

EXPECTED MOBILE BEHAVIOR:

On desktop:

------------------------------------------------
| Chat List       | Active Message Window      |
|                 |                            |
| User 1          | Messages                   |
| User 2          |                            |
| User 3          | Message Input              |
------------------------------------------------

The chat list and active conversation should remain visible side-by-side.

On mobile:

Step 1:
-------------------
|     Chat List   |
|                 |
| User 1          |
| User 2          |
| User 3          |
-------------------

When the user taps User 1:

Step 2:
-------------------
| <- Back | User 1|
|                 |
| Messages        |
|                 |
|                 |
| Message Input   |
-------------------

When the Back button is clicked, return to the chat list.

YOUR TASK:

First, inspect my existing chat implementation before making changes.

Do NOT rewrite the entire chat system or change working GetStream functionality unnecessarily.

STEP 1 — Find the relevant code

Find all components/files related to:
- GetStream / Stream Chat
- Chat page
- ChannelList
- Channel
- Window
- MessageList
- MessageInput
- ChannelHeader
- Custom channel preview components
- Mobile/responsive chat components

Understand how selecting a conversation currently works.

STEP 2 — Diagnose the mobile issue

Check whether clicking/tapping a conversation on mobile actually selects or activates the GetStream channel.

Temporarily add debugging logs if necessary.

Determine whether:

A. The click/tap handler is not firing.

OR

B. The channel is being selected correctly, but the message window is hidden on mobile.

OR

C. The message window is rendering outside the mobile viewport because of width/position CSS.

OR

D. Another element/overlay is blocking touch/click events.

Check specifically for CSS/Tailwind classes such as:

hidden
md:block
md:flex
lg:block
absolute
fixed
overflow-hidden
w-[...]
min-w-[...]
pointer-events-none
z-index / z-[...]

Also inspect parent containers for fixed desktop widths or positioning that could push the message window outside the mobile viewport.

STEP 3 — Fix the responsive behavior

If the problem is that both the chat list and message window are designed for desktop, implement proper responsive navigation.

On desktop:
- Keep the conversation list and message window side-by-side.
- Do not break the current desktop UI.

On mobile:
- Initially show only the conversation list.
- When a user selects a conversation, hide the conversation list and show the selected channel/message window.
- Add a mobile-only Back button in the message window.
- Clicking Back should hide the message window and return to the conversation list.

Use existing GetStream active-channel state if possible.

If additional React state is necessary, use something similar to:

const [showMobileChat, setShowMobileChat] = useState(false);

When a conversation is selected:

setShowMobileChat(true);

When the mobile Back button is clicked:

setShowMobileChat(false);

Use responsive Tailwind classes so the logic is approximately:

Conversation list:
${showMobileChat ? "hidden" : "block"} md:block

Message window:
${showMobileChat ? "block" : "hidden"} md:block

However, adapt this solution to my existing architecture rather than copying it blindly.

STEP 4 — Check GetStream integration

Make sure:
- The selected channel is correctly set as the active channel.
- Channel switching continues to work.
- Existing messages load correctly.
- Message sending continues to work.
- Real-time messaging continues to work.
- ChannelList functionality is not broken.

Do not create a second independent chat state if GetStream already provides the required active channel state.

STEP 5 — Check mobile touch/click problems

If the channel selection handler is not firing, inspect:
- z-index conflicts
- invisible overlays
- absolute/fixed positioned elements
- pointer-events
- parent click handlers
- bottom navigation overlapping content
- event propagation issues

Fix the actual root cause instead of adding unnecessary workarounds.

STEP 6 — Check mobile layout

Make sure:
- The chat window uses the available mobile width.
- No desktop fixed width causes horizontal overflow.
- The message list is scrollable.
- The message input stays accessible.
- The bottom navigation does not cover the message input.
- The layout works with 100% width on small screens.
- Height calculations account for the top navbar and bottom mobile navigation.

STEP 7 — Clean up

After identifying the problem:
- Remove temporary console.log statements.
- Keep changes minimal.
- Do not modify unrelated files.
- Do not change backend APIs.
- Do not rewrite GetStream integration if it already works.

Finally, explain:

1. What caused the mobile issue.
2. Which file(s) contained the issue.
3. What code you changed.
4. Why it worked on desktop but failed on mobile.
5. How the new mobile navigation works.
6. Whether the issue was related to GetStream or only responsive UI/state/CSS.