# Unshuffled

A tool that reconstructs the original playback order of a shuffled video — using nothing but the pixels.

## The Problem

Video frames are split into PNGs and their filenames are randomized. There are no timestamps, no metadata, no audio. The only signal is the visual content of each image. This tool figures out the correct sequence.

## How It Works

Consecutive video frames look similar — not much changes between them. So finding the right order is a shortest-path problem: find the sequence of frames that minimises total visual difference from one frame to the next.

1. Each PNG is decoded to a greyscale thumbnail (max 64×64px) using [sharp](https://sharp.pixelplumbing.com/)
2. A mean absolute pixel difference (MAD) score is computed between every pair of frames, building an N×N distance matrix
3. A greedy nearest-neighbour walk finds the path with the lowest total cost, tried from every possible starting frame
4. The direction (forward vs reverse) is chosen by preferring the darker starting frame

## Usage

```bash
docker build -t unshuffled .
docker run --rm --network none -v /path/to/video/:/frames:ro unshuffled
```

Prints filenames to stdout, one per line, in reconstructed order.

## Example

The `examples/digits/` folder contains five shuffled frames showing the numbers 1–5 on coloured backgrounds.

```bash
node order.js examples/digits

# Output:
# 27cecfd2.png   ← 1
# 4e8585ae.png   ← 2
# 79e53b10.png   ← 3
# c93f39e4.png   ← 4
# 914dc7bc.png   ← 5
```

## Stack

| Layer | Choice |
|---|---|
| Runtime | Node.js 22 |
| Language | JavaScript (ESM) |
| Image decoding | sharp ^0.33.5 |
| Container | Docker (`node:22-slim`) |

## Limitations

See [`NOTES.md`](./NOTES.md) for a full breakdown of what works and where it fails.
