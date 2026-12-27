export async function uploadSample(file: File, base: string) {
  // Simulated host callback. Replace this with your application's upload.
  await new Promise((resolve) => setTimeout(resolve, 600));
  const filename = file.type.startsWith("image/")
    ? "publish-flow.svg"
    : file.type.startsWith("video/")
      ? "sample.webm"
      : file.type.startsWith("audio/")
        ? "chime.mp3"
        : "release-notes.txt";
  return new URL(filename, base).href;
}
