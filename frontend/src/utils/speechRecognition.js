// Web Speech Recognition Engine for Live Real-World Calling & Real-Time Meeting Analysis

export class LiveSpeechAnalyzer {
  constructor(onTranscriptChunk, onSpeechStateChange) {
    this.recognition = null;
    this.isListening = false;
    this.onTranscriptChunk = onTranscriptChunk;
    this.onSpeechStateChange = onSpeechStateChange;
    this.init();
  }

  init() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onstart = () => {
        this.isListening = true;
        if (this.onSpeechStateChange) this.onSpeechStateChange(true);
      };

      this.recognition.onend = () => {
        if (this.isListening) {
          try {
            this.recognition.start();
          } catch (e) {
            // Already started or busy
          }
        } else {
          if (this.onSpeechStateChange) this.onSpeechStateChange(false);
        }
      };

      this.recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript && this.onTranscriptChunk) {
          this.onTranscriptChunk({
            text: finalTranscript.trim(),
            isFinal: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          });
        } else if (interimTranscript && this.onTranscriptChunk) {
          this.onTranscriptChunk({
            text: interimTranscript.trim(),
            isFinal: false,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          });
        }
      };

      this.recognition.onerror = (event) => {
        console.warn('Speech recognition status/error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          this.isListening = false;
          if (this.onSpeechStateChange) this.onSpeechStateChange(false);
        }
      };
    }
  }

  start() {
    if (this.recognition && !this.isListening) {
      try {
        this.isListening = true;
        this.recognition.start();
      } catch (e) {
        console.warn('Recognition start exception:', e);
      }
    }
  }

  stop() {
    this.isListening = false;
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        console.warn('Recognition stop exception:', e);
      }
    }
  }
}
