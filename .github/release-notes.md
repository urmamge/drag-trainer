**Drag Trainer now updates itself.** You'll need to download this one by hand, and after that new versions download on their own.

**Download `Drag-Trainer.exe` below and run it.** There's no installer. Windows may show a "Windows protected your PC" warning the first time because the app isn't code-signed. Click **More info → Run anyway**. The [README](https://github.com/urmamge/drag-trainer#is-it-safe) explains why and how to check the file yourself.

Don't want camera features? [v1.0.3](https://github.com/urmamge/drag-trainer/releases/tag/v1.0.3) has everything here except hand tracking and replays. Both versions share the same saved scores.

### New in v1.1.3
- It checks GitHub for a new version when it opens and every 12 hours after that, and you can turn that off in Settings.
- Opening the app twice doesn't break it any more. The second launch was deleting files the first one needed.
- Hand tracking says when your camera disconnects or tracking stops working, instead of freezing. The camera list is wide enough to read, and it notices a phone you connect while it's open.
- Pressing Reset doesn't push out your older replays any more, and it says when a clip couldn't be saved or when you need to calibrate first.
- Only guided sessions count towards your 2 a day now. Free clicking still adds to your minutes.
- Practice reminders come every 2 hours at most. They were popping up every 30 seconds if you hadn't practised yet.
- The Start Menu shortcut that Windows notifications add actually opens the app now.
- The hand tracking panel said video was never saved. It is if you turn on **Record my drags**, so it says that now.
- It has a proper icon, and the scrollbars aren't bright white any more.

### Removing your data
The README had the wrong folder name before. Your scores and replays are in `%APPDATA%\drag-trainer`.

### Checking the download
This exe was built by GitHub Actions straight from the tagged source code. `SHA256SUMS.txt` has its checksum, and the build is attested by GitHub:

```
gh attestation verify Drag-Trainer.exe --repo urmamge/drag-trainer
```
