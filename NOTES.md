What I tried

*Original approach*
Initially, the code sorted the image filenames alphabetically and printed them in reverse order.

However, the filenames were randomly generated, so sorting them did not give the correct order of the video frames.

*My current approach – Comparing frames*
I realised that two frames next to each other in a video usually look very similar. So, instead of relying on filenames, I tried comparing the actual images to find the most likely order.

Here's how it works:

1. *Read the images*: I load each PNG image and convert it into a small, 64×64 greyscale image. This makes the images easier and faster to compare.

2. *Compare images*: I compare every image with the others by checking how much their pixel values differ. A smaller difference means the two frames look more similar.

3. *Find the order*: Starting with one frame, I repeatedly select the most similar frame that hasn't been used yet. I do this with different starting frames and keep the sequence with the lowest total difference.

4. *Choose the direction*: The algorithm can find the correct sequence but cannot easily tell whether it should play forward or backward. Currently, I use brightness as a simple guess, assuming the video might start with a darker frame.

This approach works correctly for the digits example, where it produces the expected order: 1 → 2 → 3 → 4 → 5.

*What can still go wrong?*
Although the current approach works in simple cases, there are a few situations where it may not produce the correct order.

1. *Scene changes*

When a video suddenly changes from one scene to another, the images look very different. The algorithm may struggle to identify where that scene change belongs and can place some frames in the wrong order.

2. *Very similar frames*

Sometimes a video contains many frames that look almost identical, such as a person talking or a camera showing a still scene. In these cases, the algorithm may struggle to decide which frame should come next.

3. *Forward or backward order*

The algorithm can find a sequence, but it cannot reliably determine which end is the beginning. Using brightness to guess the direction does not always work.

4. *Limitations of the current algorithm*

The algorithm always chooses the closest-looking unused frame. However, the best next choice at one step does not always lead to the best overall sequence.

A better approach could look at the complete sequence instead of making decisions one frame at a time.

5. *Loss of colour information*

Currently, I convert images to greyscale to make comparisons simpler and faster. However, this means colour differences are ignored. In videos where colour changes are important, this could affect the results.

*In simple terms: What does my solution actually do?*
Imagine you have 100 photos taken from a video, but someone has mixed them up.

Instead of looking at their filenames, you:
- Look at how each photo appears.
- Find which photos look most similar.
- Connect the most similar photos together.
- Repeat until every photo has been placed in a sequence.
That's essentially what my current algorithm does.

The main limitation: Similarity between two images is a useful clue, but it doesn't guarantee that they were actually next to each other in the original video.