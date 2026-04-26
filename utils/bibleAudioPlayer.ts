import * as Speech from 'expo-speech';

class BibleAudioPlayer {
  private verses: string[] = [];
  private index = 0;
  private isPlaying = false;
  private language = 'fr-FR';
  private onUpdate?: (index: number) => void;

  load(verses: string[], language: string, onUpdate?: (i: number) => void) {
    this.verses = verses;
    this.language = language;
    this.index = 0;
    this.onUpdate = onUpdate;
  }

  play(startIndex = 0) {
    this.index = startIndex;
    this.isPlaying = true;
    this.speakNext();
  }

  private speakNext = () => {
    if (!this.isPlaying || this.index >= this.verses.length) {
      this.stop();
      return;
    }

    const text = this.verses[this.index];

    this.onUpdate?.(this.index);

    Speech.speak(text, {
      language: this.language,
      rate: 0.9,
      pitch: 1,
      onDone: () => {
        this.index += 1;
        this.speakNext();
      },
    });
  };

  pause() {
    this.isPlaying = false;
    Speech.stop();
  }

  resume() {
    if (this.index < this.verses.length) {
      this.isPlaying = true;
      this.speakNext();
    }
  }

  stop() {
    this.isPlaying = false;
    this.index = 0;
    Speech.stop();
  }

  getCurrentIndex() {
    return this.index;
  }

  isActive() {
    return this.isPlaying;
  }
}

export const bibleAudioPlayer = new BibleAudioPlayer();