# Glasses controls

![Starting a thread on the glasses](https://raw.githubusercontent.com/astorrer/threadlens/main/assets/screenshots/compose.png)

Swipe to move, tap to choose and double tap to go back. Tap and then hold to open the menu.

| Where | What to do |
| --- | --- |
| Threads | Highlight a thread and open the menu. **Pin or unpin** keeps it at the top, or stops keeping it there. **Snooze until tomorrow** hides it until 8 a.m. local time. **Settle** files it away. For six seconds the menu offers **Undo settle**. Hold to jump to the top. |
| Dashboard | Swipe through the cards: what needs you, all machines, then each machine. Tap a machine to see only its threads. Double tap to go back to its card. |
| Needs you card | If several threads are waiting, tap, then swipe to one. Tap an approval twice to allow it, or use **Allow** and **Deny** in the menu. A question opens its thread. |
| Usage | Swipe to a provider and tap to list its accounts. Accounts signed in on one machine are named after it. |
| Open thread | Use the menu to pin or unpin, settle, or stop an active run. Pinning changes T3’s own pinned list. |
| New thread | Swipe to choose a project. When several machines are paired, tap to switch between machine and project. Hold to record your request. Start with "In" and a project's name to send it to that project. |
| Pending question | Tap to open it, swipe through choices, then tap to select. For an approval, read the action before choosing a decision. |
| Reading history | Swipe back to review older output. Tap to jump to the latest reply. For faster scrolling, select **Display → Each swipe scrolls → A whole screen**. |

![A dashboard card with two threads that need you](https://raw.githubusercontent.com/astorrer/threadlens/main/assets/screenshots/dashboard.png)

## Change your mind before sending

To confirm every message, turn on **Voice → Review before sending** on the phone: letting go stops the recording, a tap sends it, a swipe discards it and a hold adds more. With **Read replies aloud** on too, swipe to hear the message before you send it, and double tap to discard it.

While the agent is still working, the review also offers a queue. A tap adds your message to what the agent is doing now. Swipe up to hold it until the agent finishes, and swipe down to hear it (or to discard it, with reading aloud off). **Queue recording** in the menu does the same.

Release the touchpad to start the countdown. Swipe to send immediately. Tap to pause, then hold to discard or swipe to send. A paused message expires after a minute. The menu also offers **Cancel voice send**. A zero-second delay skips the countdown.

Changing the selected thread on the phone leaves the queued reply addressed to its original thread. T3 can already be transcribing audio during the countdown. Cancelling prevents delivery to the thread.

## Group threads by project

On the phone, turn on **Display → Group by project**. Threads that need you come first, then pinned threads, then a heading for each project. Swipes skip the headings. The phone’s list follows the same order.

## Open a T3 group

Threads you grouped in T3 share one row. Tap it to show its threads; double tap inside the group to close it. Highlight the group’s row and choose **Settle** or **Snooze until tomorrow** to do it to the whole group. To list every thread on its own, turn off **Display → Show T3 groups** on the phone.

## See a thread’s pull request

When T3 links a pull request to the open thread, its number shows at the bottom right with a symbol:

| Symbol | Meaning |
| --- | --- |
| ■ | A check failed |
| ★ | Changes were requested, or it has a conflict |
| ▶ | Checks are running |
| ☆ | Open, and a draft or not reviewed yet |
| ● | Ready to merge |
| ○ | Merged |
| □ | Closed |

With several pull requests, the one that needs attention first is shown. **+2** means two more are open. The line makes room for your voice message while you record and send.

## Send T3’s suggestion

In T3, turn on **Settings → Labs → Suggest next prompt**, then reopen Thread Lens. When a thread finishes, the suggestion shows at the bottom. Tap, then hold, and choose **Send: …**.

## Listen to replies

1. In T3, open **Settings → Voice** and download a voice, or add a cloud provider's key. This needs T3 server 0.1.15 or later.
2. On the phone, turn on **Voice → Read replies aloud** and tap **Test the voice**.
3. In a thread, tap, then hold, and choose **Read latest reply**.

Tap to pause or resume. On the thread list, or when a question or approval is waiting, a tap still opens it. Double tap to stop; the next double tap goes back. Leaving the thread also stops it. **Turn on auto-read** in the same menu reads each new reply when its thread finishes.

The phone plays sound only after a touch on its screen. Each time the app starts, tap **Turn on sound** at the top of the phone page.

## Read tables

Each row becomes a short, labelled line.

![A table presented as short, labelled rows](https://raw.githubusercontent.com/astorrer/threadlens/main/assets/screenshots/table.png)
