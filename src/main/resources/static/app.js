(function () {
  'use strict';

  const recordBtn      = document.getElementById('recordBtn');
  const clearBtn       = document.getElementById('clearBtn');
  const summarizeBtn   = document.getElementById('summarizeBtn');
  const transcriptArea = document.getElementById('transcriptArea');
  const statusEl       = document.getElementById('status');
  const summarySection = document.getElementById('summarySection');
  const summaryContent = document.getElementById('summaryContent');
  const errorBanner    = document.getElementById('errorBanner');
  const charCount      = document.getElementById('charCount');

  let recognition = null;
  let isRecording = false;

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    setStatus(
      'Web Speech API is not supported in this browser. Please use Chrome or Edge.',
      'status-recording'
    );
    recordBtn.disabled = true;
  } else {
    recognition = new SpeechRecognition();
    recognition.continuous     = true;
    recognition.interimResults = true;
    recognition.lang           = 'en-US';

    recognition.onstart = () => {
      isRecording = true;
      recordBtn.textContent = 'Stop Recording';
      recordBtn.classList.add('recording');
      setStatus('Recording… speak now', 'status-recording');
    };

    recognition.onend = () => {
      // Auto-restart if user hasn't explicitly stopped (Chrome fires onend after ~60s silence)
      if (isRecording) recognition.start();
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        }
      }
      if (finalTranscript) {
        transcriptArea.value += finalTranscript;
        updateCharCount();
        updateSummarizeBtn();
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        showError('Microphone access was denied. Please allow microphone access and try again.');
        stopRecording();
      } else if (event.error !== 'no-speech') {
        showError('Speech recognition error: ' + event.error);
      }
    };
  }

  recordBtn.addEventListener('click', () => {
    if (isRecording) stopRecording();
    else startRecording();
  });

  clearBtn.addEventListener('click', () => {
    if (isRecording) stopRecording();
    transcriptArea.value = '';
    summarySection.hidden = true;
    summaryContent.textContent = '';
    hideError();
    updateCharCount();
    updateSummarizeBtn();
    setStatus('Ready — click "Start Recording" to begin', 'status-idle');
  });

  summarizeBtn.addEventListener('click', sendToBackend);

  transcriptArea.addEventListener('input', () => {
    updateCharCount();
    updateSummarizeBtn();
  });

  function startRecording() {
    hideError();
    recognition.start();
  }

  function stopRecording() {
    isRecording = false;
    recognition.stop();
    recordBtn.textContent = 'Start Recording';
    recordBtn.classList.remove('recording');
    setStatus('Recording stopped', 'status-idle');
  }

  async function sendToBackend() {
    const transcript = transcriptArea.value.trim();
    if (!transcript) return;

    summarizeBtn.disabled = true;
    recordBtn.disabled    = true;
    setStatus('Generating summary…', 'status-loading');
    summarySection.hidden = true;
    hideError();

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript })
      });

      const data = await response.json();

      if (!response.ok) {
        showError(data.error || 'An unknown error occurred.');
        return;
      }

      summaryContent.textContent = data.summary;
      summarySection.hidden = false;
      summarySection.scrollIntoView({ behavior: 'smooth' });
      setStatus('Summary ready', 'status-idle');
    } catch (err) {
      showError('Network error: ' + err.message);
    } finally {
      summarizeBtn.disabled = false;
      recordBtn.disabled    = false;
    }
  }

  function setStatus(message, cssClass) {
    statusEl.textContent = message;
    statusEl.className   = 'status ' + cssClass;
  }

  function showError(message) {
    errorBanner.textContent = message;
    errorBanner.hidden = false;
  }

  function hideError() {
    errorBanner.hidden = true;
    errorBanner.textContent = '';
  }

  function updateCharCount() {
    const len = transcriptArea.value.length;
    charCount.textContent = len.toLocaleString() + ' character' + (len === 1 ? '' : 's');
  }

  function updateSummarizeBtn() {
    summarizeBtn.disabled = transcriptArea.value.trim().length === 0;
  }

})();
