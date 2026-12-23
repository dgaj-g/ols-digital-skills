# J1 Lesson 9 — Sound Booth — SOURCES for every fact a pupil sees

Gathered 22–23 Dec 2026. A pupil line that states a fact about the real world must rest on one entry here.
Everything else on screen is the lesson's own game (her beat, the Crusher, the Squeezer, the listeners): made up, and never passed off as real.
The sounds are real: the page makes every sound from numbers, really re-samples it and really rounds it to the levels shown. Nothing is a recording and nothing is faked.
Nothing was downloaded. The build window opens each link once more before go-live.

S1. Course map: `/Users/damiengartland/Desktop/Claude Work/Digital Skills Roadmap/0. KS3 Digital Technology Overhaul/07. Curriculum Map J1 — Your Digital World.md`, lines 518–566 (J1 Lesson 9).
- Objective, recap pool, end question ("bit depth does not change speed or length"), self-evaluation lines.
- File size = sample rate × bit depth × channels × seconds ÷ 8 (bytes).
- Channels: stereo is two channels (a left speaker and a right speaker); mono is one. Used by the Live show's Speakers control and the extra "Left or right?".
- Sample rate = how OFTEN the sound is measured; bit depth = how PRECISELY (how many levels).
- A sound clip is saved as .mp3; .csv, .pdf and .png are for tables, documents and pictures.
- CD: 44,100 samples a second.

S2. The ear: about 20 Hz to about 20,000 Hz.
- University of Colorado Boulder, physics demonstrations, "Range of Hearing". https://physicslabs.colorado.edu/demos/oscillations-and-waves/acoustics/pitch/range-of-hearing/
- The top of the range is for young ears and falls with age (same page).
- Pupil lines: "An ear cannot hear below 20 Hz or above 20,000 Hz." · "Too high or too low: nobody hears it."
- The lesson states only the 20 and 20,000 figures. It gives no figure for older ears.

S3. A sound needs more than double its pitch in samples a second.
- The sampling theorem. Carnegie Mellon University, course book 15-322, ch. 7.3 "Sampling in practice": for 20 kHz, more than 40 kHz. https://www.cs.cmu.edu/~15322/book/ch07/03.html
- Wikibooks, A-level Computing (AQA), "Nyquist theorem". https://en.wikibooks.org/wiki/A-level_Computing/AQA/Paper_2/Fundamentals_of_data_representation/Nyquist-theorem
- Pupil lines: "It needs more than double its pitch." · "{name}: {hz} Hz. It needs over {n} samples a second." (n is always 2 × hz, worked out by the engine; gate G10.)

S4. A CD: 44,100 samples a second, 16 bits a sample.
- S1 (44,100), and CMU ch. 7.3 (44.1 kHz chosen for the compact disc). Oak National Academy, "Calculation of sound file sizes". https://www.thenational.academy/teachers/programmes/computing-secondary-ks4-gcse-ocr/units/representation-of-text-images-and-sound/lessons/calculation-of-sound-file-sizes
- Pupil line: "A CD takes 44,100 numbers every second. No hand is that fast."

S5. Compression: an MP3 throws away what an ear cannot hear, and is about 10 times smaller.
- Carnegie Mellon University, course book 15-322, ch. 15.2 "Lossy compression": about 10 times smaller than CD sound (1,411 kilobits a second), hard to hear the difference. https://www.cs.cmu.edu/~15322/book/ch15/02.html
- Physics Today, "The perceptual basis for audio compression": a loud sound hides a quiet one near it (masking). https://physicstoday.aip.org/quick-study/the-perceptual-basis-for-audio-compression
- Pupil lines: "Throwing those away is called compression. An MP3 is about 10 times smaller." · "An ear also misses a quiet sound hidden under a loud one." · "An MP3 is a squeezed sound file."
- The word "about" stays on the line: the real figure depends on the settings (10 to 12 times is usual).

S6. Arithmetic the engine works out, checked by the gates (no outside source needed).
- One more bit means twice the levels (2, 4, 8, 16, 32, 64): gate G4.
- Halve the samples a second, or the bits, or go from two speakers to one, and the file halves: gates G5 and G10.
- Every KB and MB figure on screen comes from `BoothEngine.size(rate, bits, channels, seconds)`: gate G10.

What is NOT a real-world fact, and is never worded as one: the Crusher and his bids, the Squeezer's percentage, "last week's show kept 64", the booth records, the listeners and what makes them leave (the game's own rule: a stream over the line stutters; too few samples or bits crackle; one speaker loses the ones who want stereo).
