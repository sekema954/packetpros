const { spawn } = require("child_process");
const ffmpeg = require("ffmpeg-static");
const fs = require("fs");
const path = require("path");

// ==========================================
// CONFIGURATION
// ==========================================

const INPUT_FILE =
  "/Users/admin/Downloads/C0523_6.mp4";

const OUTPUT_FILE =
  "/Users/admin/Desktop/packet_pros/src/assets/videos/C0523_6_compressed.mp4";

const CRF = 28;
const RESOLUTION = 720;
const FPS = 30;
const KEEP_AUDIO = true;

// ==========================================
// VALIDATION
// ==========================================

if (!fs.existsSync(INPUT_FILE)) {
  console.error("Input video not found.");
  process.exit(1);
}

if (!ffmpeg || !fs.existsSync(ffmpeg)) {
  console.error("FFmpeg binary not found.");
  process.exit(1);
}

fs.mkdirSync(path.dirname(OUTPUT_FILE), {
  recursive: true,
});

const originalSize =
  fs.statSync(INPUT_FILE).size / (1024 * 1024);

console.log("========================================");
console.log("PACKETPROS VIDEO COMPRESSOR");
console.log("========================================");
console.log(`Original size: ${originalSize.toFixed(2)} MB`);
console.log("Compressing video...\n");

// ==========================================
// COMPRESSION SETTINGS
// ==========================================

const args = [
  "-y",
  "-i", INPUT_FILE,

  // Video compression
  "-c:v", "libx264",
  "-preset", "veryslow",
  "-crf", String(CRF),

  // Reduce resolution and frame rate
  "-vf",
  `scale=-2:trunc(min(ih\\,${RESOLUTION})/2)*2,fps=min(source_fps\\,${FPS})`,

  // Browser compatibility
  "-pix_fmt", "yuv420p",

  // Remove unnecessary metadata
  "-map_metadata", "-1",
  "-map_chapters", "-1",

  // Select video stream
  "-map", "0:v:0",

  // Audio settings
  ...(KEEP_AUDIO
    ? [
        "-map", "0:a:0?",
        "-c:a", "aac",
        "-b:a", "96k",
      ]
    : ["-an"]),

  // Optimize website playback
  "-movflags", "+faststart",

  OUTPUT_FILE,
];

// ==========================================
// EXECUTE COMPRESSION
// ==========================================

const processVideo = spawn(ffmpeg, args);

processVideo.stderr.on("data", (data) => {
  process.stderr.write(data);
});

processVideo.on("error", (error) => {
  console.error("Compression error:", error.message);
});

processVideo.on("close", (code) => {
  if (code !== 0) {
    console.error(`Compression failed with code ${code}`);
    return;
  }

  const compressedSize =
    fs.statSync(OUTPUT_FILE).size / (1024 * 1024);

  const reduction =
    (1 - compressedSize / originalSize) * 100;

  console.log("\n========================================");
  console.log("COMPRESSION SUCCESSFUL");
  console.log("========================================");

  console.log(`Original:   ${originalSize.toFixed(2)} MB`);
  console.log(`Compressed: ${compressedSize.toFixed(2)} MB`);
  console.log(`Reduction:  ${reduction.toFixed(2)}%`);
  console.log(`Saved to:   ${OUTPUT_FILE}`);
});