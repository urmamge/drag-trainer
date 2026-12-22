**Drag Trainer now updates itself.** You'll need to download this one by hand, and after that new versions download on their own.

**Download `Drag-Trainer.exe` below and run it.** There's no installer. Windows may show a "Windows protected your PC" warning the first time because the app isn't code-signed. Click **More info → Run anyway**. The [README](https://github.com/urmamge/drag-trainer#is-it-safe) explains why and how to check the file yourself.

This is the version without hand tracking, and it only ever updates to newer v1.0 versions. [v1.1.3](https://github.com/urmamge/drag-trainer/releases/tag/v1.1.3) has the camera features. Both versions share the same saved scores.

### New in v1.0.3
- It checks GitHub for a new version when it opens and every 12 hours after that, and you can turn that off in Settings.
- Opening the app twice doesn't break it any more. The second launch was deleting files the first one needed.
- Only guided sessions count towards your 2 a day now. Free clicking still adds to your minutes.
- Practice reminders come every 2 hours at most. They were popping up every 30 seconds if you hadn't practised yet.
- The Start Menu shortcut that Windows notifications add actually opens the app now.
- It has a proper icon, and the scrollbars aren't bright white any more.

### Removing your data
The README had the wrong folder name before. Your scores are in `%APPDATA%\drag-trainer`.

### Checking the download
This exe was built by GitHub Actions straight from the tagged source code. `SHA256SUMS.txt` has its checksum, and the build is attested by GitHub:

```
gh attestation verify Drag-Trainer.exe --repo urmamge/drag-trainer
```
