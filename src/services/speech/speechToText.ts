// Provide a local typing for import.meta.env to satisfy TypeScript when
// the global declaration is not available in the project config.
declare global {
  interface ImportMeta {
    readonly env: {
      VITE_API_URL: string;
      [key: string]: unknown;
    };
  }
}

export {}; // ensure this file is treated as a module for the above declaration

export async function recordAndSendAudio(durationMs = 4000) {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: true,
  });

  const mediaRecorder = new MediaRecorder(stream);

  const audioChunks: Blob[] = [];

  return new Promise<string>((resolve) => {
    mediaRecorder.ondataavailable = (event) => {
      audioChunks.push(event.data);
    };

    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, {
        type: "audio/wav",
      });

      const formData = new FormData();

      formData.append("file", audioBlob, "recording.wav");

      console.log("API URL:", import.meta.env.VITE_API_URL);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/transcribe`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      resolve(data.text);
    };

    mediaRecorder.start();

    setTimeout(() => {
      mediaRecorder.stop();
    }, durationMs);
  });
}