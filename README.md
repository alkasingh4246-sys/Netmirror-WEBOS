# NetMirror for LG webOS — unofficial port

**Status:** TV UI prototype. This is not an APK-to-IPK conversion and does not yet include the original service integration or video playback.

## Startup behavior
- Launch directly into the Home screen
- No login page, sign-in prompt, or account screen in the startup flow

## Current scope
- 1920×1080 TV-first interface
- Remote navigation (arrows, OK, Back)
- Home, Movies, Series, My List sections
- webOS app metadata and packaging layout

## Not implemented
- Original React Native source recovery
- API host/configuration or account integration
- Live catalogue data or playback
- DRM/access-control bypass

Android React Native/Hermes and Media3 binaries cannot run directly on webOS; the app must be reimplemented using web technologies and webOS-supported playback. Connect only services and content you are authorised to use.

## Package
With LG webOS TV SDK / CLI installed, run `ares-package .` from this directory. Install the generated IPK on a TV configured for Developer Mode using the webOS CLI.
