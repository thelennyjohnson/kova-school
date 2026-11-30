KOVA background music assets

These supplied MP3s are the active background tracks:

  house.mp3       House      "Steady beat for focus"
  classical.mp3   Classical  "Calm piano and strings"
  nature.mp3      Nature     "Wind, water and birds"

The player in src/core/music.ts tries these files first. If a file is unavailable,
unplayable, or the device is offline, it falls back to the built-in synthesised track.
The music player honors the learner's saved choice and browser playback restrictions.

The four short quiz-feedback sounds are in public/sfx/ and are loaded by
src/core/sfx.ts. They play for correct answers, wrong answers, and module-check results.
