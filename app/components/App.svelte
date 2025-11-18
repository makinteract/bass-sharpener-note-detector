<script lang="ts">
  import { NoteDetector } from './note-detector';

  const noteDetector = new NoteDetector();
  let currentNote = '';
  const allNotes = [
    'C',
    'C#',
    'D',
    'D#',
    'E',
    'F',
    'F#',
    'G',
    'G#',
    'A',
    'A#',
    'B',
  ];
  let fixedNote = 'C';
  let matchStartTime: number | null = null;
  let sustainTimeout: ReturnType<typeof setTimeout> | null = null;

  // Audio context for beep
  let audioContext: AudioContext | null = null;

  // Listen for sound events
  noteDetector.addEventListener('noteDetector.soundEvent', (e: any) => {
    const { noteText } = e.detail;
    currentNote = noteText;
    console.log('Detected Note:', currentNote);

    // Check if detected note matches the fixed note
    if (currentNote === fixedNote) {
      if (matchStartTime === null) {
        // Start tracking the match
        matchStartTime = Date.now();

        // Set timeout for 3 seconds
        if (sustainTimeout) clearTimeout(sustainTimeout);
        sustainTimeout = setTimeout(() => {
          playBeep();
          randomizeNote();
          matchStartTime = null;
        }, 2000);
      }
    } else {
      // Note doesn't match, reset tracking
      if (sustainTimeout) {
        clearTimeout(sustainTimeout);
        sustainTimeout = null;
      }
      matchStartTime = null;
    }
  });

  function playBeep() {
    if (!audioContext) {
      audioContext = new AudioContext();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800; // Beep frequency
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.2
    );

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
  }

  function startDetection() {
    console.log('Start button clicked');
    try {
      noteDetector.getLiveInput();
    } catch (error) {
      console.error('Error starting detection:', error);
    }
  }

  function stopDetection() {
    console.log('Stop button clicked');
    try {
      noteDetector.stopLiveInput();
      currentNote = '';
      if (sustainTimeout) {
        clearTimeout(sustainTimeout);
        sustainTimeout = null;
      }
      matchStartTime = null;
    } catch (error) {
      console.error('Error stopping detection:', error);
    }
  }

  function randomizeNote() {
    const randomIndex = Math.floor(Math.random() * allNotes.length);
    fixedNote = allNotes[randomIndex];
    console.log('Randomized to:', fixedNote);
  }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
<main>
  <!-- Large fixed note at the top -->
  <div class="fixed-note" class:matched={currentNote === fixedNote}>
    {fixedNote}
  </div>

  <!-- All notes display -->
  <div class="all-notes">
    {#each allNotes as note}
      <div class="note-item" class:active={currentNote === note}>
        {note}
      </div>
    {/each}
  </div>

  <!-- Controls at the bottom -->
  <div class="controls">
    <button on:click={startDetection}> Start </button>
    <button on:click={stopDetection}> Stop </button>
  </div>
</main>

<style>
  main {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-around;
    height: 100vh;
    background-color: #1a1a1a;
    padding: 1.5rem;
    overflow: hidden;
  }

  .fixed-note {
    font-size: 12rem;
    font-weight: bold;
    color: white;
    text-align: center;
    margin: 0;
    transition: color 0.3s;
  }

  .fixed-note.matched {
    color: #00ff00;
  }

  .all-notes {
    display: flex;
    justify-content: space-evenly;
    width: 100%;
    gap: 0.5rem;
    margin: 1rem 0;
  }

  .note-item {
    font-size: 2rem;
    font-weight: bold;
    color: #666;
    text-align: center;
    flex: 1;
    transition: color 0.3s;
  }

  .note-item.active {
    color: #00ff00;
  }

  .controls {
    display: flex;
    gap: 1rem;
    margin: 0;
    position: relative;
    z-index: 1000;
    pointer-events: auto;
  }

  button {
    padding: 1rem 2rem;
    font-size: 1.2rem;
    font-weight: bold;
    border: 2px solid #4a4a4a;
    border-radius: 8px;
    background-color: #2a2a2a;
    color: white;
    cursor: pointer;
    transition: all 0.2s;
    pointer-events: auto;
    position: relative;
    z-index: 1001;
    user-select: none;
    -webkit-app-region: no-drag;
  }

  button:hover {
    background-color: #3a3a3a;
  }

  button:active {
    background-color: #4a4a4a;
    transform: scale(0.98);
  }
</style>
