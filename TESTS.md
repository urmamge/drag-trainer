# Tests

What should work in Drag Trainer, checked in a clean Windows VM before each release. The ids stay the same so test reports can point at them.

## All cases

| Area | Case | What it checks | v1.0 | v1.1 |
|---|---|---|:-:|:-:|
| Start | [first-run](#first-run) | Opens with no scores and no errors | ✓ | ✓ |
| Start | [start-twice](#start-twice) | A second launch doesn't break the first | ✓ | ✓ |
| Start | [close-quits](#close-quits) | The X leaves nothing running | ✓ | ✓ |
| Start | [odd-path](#odd-path) | Runs from a folder with spaces and accents | ✓ | ✓ |
| Timed | [timed-run](#timed-run) | Clicks, CPS, history and best agree | ✓ | ✓ |
| Timed | [timed-late-clicks](#timed-late-clicks) | Clicks after time runs out don't count | ✓ | ✓ |
| Timed | [timed-right-button](#timed-right-button) | Only the chosen button counts | ✓ | ✓ |
| Timed | [history-clear](#history-clear) | Clear only removes what's shown | ✓ | ✓ |
| Drag practice | [drag-split](#drag-split) | Clicks over 100ms apart start a new drag | ✓ | ✓ |
| Drag practice | [coach-report](#coach-report) | A report shows after 5 drags and a pause | ✓ | ✓ |
| Gap check | [gap-setting](#gap-setting) | Max gap moves the line and keeps its own best | ✓ | ✓ |
| Gap check | [bridge-coach](#bridge-coach) | Bridge advice only shows when it's on | ✓ | ✓ |
| Practice | [session-stop](#session-stop) | Stopping early unlocks everything | ✓ | ✓ |
| Practice | [session-counts](#session-counts) | Only guided sessions use up the 2 a day | ✓ | ✓ |
| Practice | [reminder](#reminder) | A notification shows when practice is due | ✓ | ✓ |
| Practice | [reminder-shortcut](#reminder-shortcut) | The Start Menu shortcut works after closing | ✓ | ✓ |
| Saving | [close-after-best](#close-after-best) | A best set just before closing is kept | ✓ | ✓ |
| Saving | [kill-after-best](#kill-after-best) | Ending the task doesn't break saved scores | ✓ | ✓ |
| Saving | [broken-data](#broken-data) | Rubbish in the saved data doesn't stop it | ✓ | ✓ |
| Saving | [switch-versions](#switch-versions) | v1.0 and v1.1 share scores | ✓ | ✓ |
| Saving | [uninstall-folder](#uninstall-folder) | The readme names the right folder | ✓ | ✓ |
| Updates | [update-restart](#update-restart) | Restart now opens the new version | ✓ | ✓ |
| Updates | [update-close](#update-close) | Closing puts the update in place | ✓ | ✓ |
| Updates | [update-bad](#update-bad) | A tampered update is refused | ✓ | ✓ |
| Updates | [update-own-line](#update-own-line) | v1.0 only updates to v1.0 | ✓ | ✓ |
| Updates | [update-off](#update-off) | Turning it off stops the checks | ✓ | ✓ |
| Updates | [update-read-only](#update-read-only) | A folder it can't write to is explained | ✓ | ✓ |
| Updates | [update-offline](#update-offline) | No internet doesn't get in the way | ✓ | ✓ |
| Window | [small-window](#small-window) | Nothing cut off at the smallest size | ✓ | ✓ |
| Window | [scaling-150](#scaling-150) | Usable at 150% scaling | ✓ | ✓ |
| Privacy | [no-network](#no-network) | Only contacts GitHub, for updates | ✓ | ✓ |
| Camera | [camera-none](#camera-none) | No camera is explained |  | ✓ |
| Camera | [camera-no-gpu](#camera-no-gpu) | Works without a graphics card |  | ✓ |
| Camera | [camera-start-stop](#camera-start-stop) | Stop and start again still tracks |  | ✓ |
| Camera | [camera-unplugged](#camera-unplugged) | Losing the camera is explained |  | ✓ |
| Camera | [record-uncalibrated](#record-uncalibrated) | Recording asks for calibration |  | ✓ |
| Camera | [replays-reset](#replays-reset) | Reset doesn't push out old replays |  | ✓ |
| Camera | [replays-empty](#replays-empty) | Empty Replays says how to make some |  | ✓ |
| Camera | [real-hand](#real-hand) | The whole thing with a real hand |  | by hand |

## Test data

Scores, practice history and settings are in local storage, and replays are in IndexedDB, all under `%APPDATA%\drag-trainer`. Downloaded updates go in its `updates` folder.

For the update cases, set `DRAG_TRAINER_RELEASES` to the address of a JSON file shaped like GitHub's releases list. Updates still have to be signed with the real key, using `scripts/sign-update.mjs`.

---

## Start

### first-run
**Steps:** open the exe on a PC that's never had it.

**Expected:** the window opens with everything at 0, 'No runs yet.' and no error.

### start-twice
**Steps:** open the exe, open it again while it's running, then use the first window (in v1.1, start the camera too).

**Expected:** no second window, the first comes to the front, and everything in it still works.

### close-quits
**Steps:** close the window and look in Task Manager.

**Expected:** no Drag Trainer process left after a few seconds.

### odd-path
**Steps:** put the exe in a folder like `Mé app` and open it.

**Expected:** it opens and saves scores as normal.

## Timed

### timed-run
**Steps:** do a 1s run.

**Expected:** CPS is clicks divided by seconds, and the pad, History and Best all show the same number.

### timed-late-clicks
**Steps:** keep clicking past the end of a 0.5s run.

**Expected:** the count stops at the end and a new run doesn't start until Reset.

### timed-right-button
**Steps:** pick Right, left click the pad, then right click it.

**Expected:** the left click does nothing and the right click starts the run.

### history-clear
**Steps:** with runs at two lengths, press Clear on This length. Cancel once, then accept.

**Expected:** cancel keeps everything. Accept removes that length and keeps the other.

## Drag practice

### drag-split
**Steps:** click quickly 5 times, wait half a second, click quickly 5 times.

**Expected:** 2 drags of 5.

### coach-report
**Steps:** do 5 drags, then wait 2 seconds.

**Expected:** the Coach shows the number of drags, the average and at least one tip.

## Gap check

### gap-setting
**Steps:** do a run at 100ms, switch to 50ms in Settings, then switch back.

**Expected:** the line and its label move, and each setting has its own best clean run.

### bridge-coach
**Steps:** do a run with Bridge coach off, then on.

**Expected:** god bridging is only mentioned when it's on.

## Practice

### session-stop
**Steps:** start a session, stop it after a few seconds.

**Expected:** Mode, Button and Reset are greyed out during the session and work again after.

### session-counts
**Steps:** do over 2 minutes of free clicking, then over 2 minutes of a guided session.

**Expected:** both add to the minutes, but only the session adds to 'of 2 sessions'.

### reminder
**Steps:** open the app between 09:00 and 23:00 with no practice logged and leave it for 5 minutes. Do it again outside those hours.

**Expected:** one notification in the day and no more for 2 hours, none at night.

### reminder-shortcut
**Steps:** get a reminder, close the app, then open Drag Trainer from the Start Menu.

**Expected:** it opens, and the taskbar shows the app's icon.

## Saving

### close-after-best
**Steps:** set a new best, press X straight away, reopen.

**Expected:** the best is still there.

### kill-after-best
**Steps:** set a best, wait a minute, set another, end the task, reopen.

**Expected:** it opens and the first best is there. The second might not be.

### broken-data
**Steps:** set `runs` to `null` and `practice` to `{}` in local storage, reopen.

**Expected:** it opens with an empty history and the Practice panel works.

### switch-versions
**Steps:** set a best in one, close it, open the other. Then the other way round.

**Expected:** the scores are the same in both.

### uninstall-folder
**Steps:** follow the uninstall steps in the readme.

**Expected:** the folder and shortcut are where it says, and there are no scores left after.

## Updates

### update-restart
**Steps:** with a newer signed release available, wait for the notice and press Restart now.

**Expected:** the new version opens, the exe has been replaced, and scores are still there.

### update-close
**Steps:** with an update ready, close the app instead. Wait 30 seconds and reopen the exe.

**Expected:** the loading picture shows for a moment but the app stays closed, and the reopened exe is the new version.

### update-bad
**Steps:** serve a release with a changed exe, one with a changed update.json, and one whose version doesn't match its tag.

**Expected:** all three say it couldn't get updates and the exe isn't touched.

### update-own-line
**Steps:** offer v1.0.x and v1.1.x releases that are both newer.

**Expected:** each version only takes its own.

### update-off
**Steps:** untick Automatic updates, reopen, watch the network.

**Expected:** nothing is contacted until Check now is pressed.

### update-read-only
**Steps:** run it from a folder the user can't write to, with an update available.

**Expected:** it says the update is out and offers a download.

### update-offline
**Steps:** open it with the network off.

**Expected:** it works as normal, and Settings says it couldn't get updates.

## Window

### small-window
**Steps:** shrink the window as far as it goes and try each mode, with the camera on as well in v1.1.

**Expected:** every bar and button is visible, with no page scrollbar.

### scaling-150
**Steps:** set Windows to 150% on a 1080p screen.

**Expected:** the window fits and nothing overlaps.

## Privacy

### no-network
**Steps:** watch the network for 5 minutes, with the camera on in v1.1.

**Expected:** GitHub is the only thing it talks to.

## Camera

### camera-none
**Steps:** press Start camera with no camera connected.

**Expected:** 'No camera found. Connect one, then press Start camera again.'

### camera-no-gpu
**Steps:** start the camera on a PC or VM with no graphics driver.

**Expected:** the preview runs and the frame rate isn't 0.

### camera-start-stop
**Steps:** start, stop and start the camera.

**Expected:** the frame rate comes back each time.

### camera-unplugged
**Steps:** disconnect the camera while it's on.

**Expected:** the preview closes, it says the camera disconnected, and Start camera works once it's back.

### record-uncalibrated
**Steps:** turn on Record my drags without calibrating, with a hand in view.

**Expected:** the preview says 'Calibrate to start recording', not REC.

### replays-reset
**Steps:** record drags, pressing Reset between each one 11 times.

**Expected:** it's still one session in Replays.

### replays-empty
**Steps:** open Replays with nothing saved.

**Expected:** it says to turn on Record my drags.

### real-hand
**Steps:** set up a phone camera, calibrate, record 10 drags, play them back, delete them.

**Expected:** the green finger line follows the finger, clips play and Delete all removes them.
