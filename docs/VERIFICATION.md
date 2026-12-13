# Acceptance and verification

25 November 2026 — version 1.3.0, competitive field and banking.

## Goal and authority

Replace passive traffic with opponents at matching pace, make drafting useful for overtaking, display race position, allow defending and losing first place, and bank the oval corners. Repository: langzonedev/Nascar, main. Existing explicit authority permits direct commits and GitHub Pages publication. No binary build required.

## Behaviour

- Twelve-car rolling start, player in P12; eleven persistent, numbered rivals.
- Position uses unwrapped total distance, including regained places and lap differences. Physical proximity wraps around the oval separately.
- Matched engine performance within one percent of baseline, small racing-line differences, gradually increasing automatic pace.
- Player charges a boost by following another car for approximately 1.65 seconds. Boost automatically fires for 2.8 seconds; steer into a clear lane to pass.
- Rivals also draft and boost, including behind the player. They select a clear adjacent lane to pass, with braking when the current line is blocked. No rank-based speed changes or teleporting.
- P1 accumulates lead time and additional score. The HUD shows position, next-car/chaser gap and nearby rivals. Results include best position and lead time.
- Two smooth left bends per lap, with raised outer edge, projected lane heights, aligned car lean, mild outward drift and slightly quicker inside line. This is arcade geometry/handling, not a tyre or suspension simulation.
- Wall pressure scrubs speed. Full-screen two-direction input remains unchanged.

## Automated checks

JavaScript syntax checks and twenty-six deterministic Node tests:

- Repeating, continuous oval curvature and banking.
- Draft alignment/safe range, collision separation, charge decay and boost lockout.
- Persistent field, unique opponent identities and matched engine pace.
- Position changes, regained places, unwrapped ranking and physical lap wrapping.
- Rival drafting produces boost; blocked rivals brake without rear-ending the player.
- A boosted rival can pull out and pass the player.
- The full field seeks slipstreams and generates its own boosts over a 30-second simulation.
- Matched pace preserves a gap; boost provides an overtaking advantage.
- Both screen halves steer; release stops lateral steering velocity.
- Pause freezes progress; resume continues the same run.
- Contact preserves the run, cancels boost, slows the car and recovers automatically.
- Repeated contact triggers a temporary spin and recovery; retry clears heat/spin state.
- A single impact, including boost-speed contact, never causes an immediate spin.
- Cooldowns suppress repeated frame penalties while solid separation prevents ghosting through a rival.
- Heat decays during clean driving; recovery clears the slowdown.
- Ending a paused run closes the pause panel.
- In a controlled leader fixture, draft charging and steering out produces P1, an overtake and lead time.

## Browser review

Desktop title, banked track rendering and race/result screens reviewed. Portrait 390 × 844 and landscape 844 × 390 reviewed through responsive browser frames. Position HUD and slipstream meter confirmed in a live portrait run. The waiting-worker update prompt was accepted and returned the app to the updated menu.

## Limits

Automated checks establish mechanics and controlled race scenarios, not human skill balance or enjoyment. No claim of an independently playtested full-field win. Physical phone touch, installation, offline cold starts, speaker output and sustained device frame pacing still need device confirmation. Banking is stylised Canvas projection, not a full 3D physics engine.

## Release and rollback

GitHub Actions runs syntax/tests before deploying main. Worker cache version is `redline-v1.3.0`. Revert the release commit and redeploy for rollback; increment worker cache version on subsequent changed releases.

The live check exposed mixed cached assets after publication. Script, mechanics import and stylesheet URLs now carry a release version, and the worker precaches those exact URLs.

## Contact behaviour in 1.2.0

Bump: 0.85-second settling period, boost/charge cancelled, immediate speed loss. Heat rises by 0.34–0.58 based on closing speed, then cools at 0.12/second. Hits register at most once per 0.65 seconds, including when multiple cars overlap. Threshold 1 triggers a 1.6-second spin at 42% target pace and 35% steering response. Spin recovery protection lasts 2.6 seconds from spin onset; physical bumper separation remains active throughout. A single heavy hit stays below the spin threshold. The run ends only through Pause → End run.

## Visual pass in 1.2.1

Asphalt is filled as a continuous ribbon instead of alternating per-segment trapezoids, eliminating horizontal seams. Kerb stripes are restricted to the road edges. All driving messages share one compact HUD container; short landscape screens place it to the left. Browser review covered the banked desktop menu, a 390 × 844 portrait race and an 844 × 390 landscape race. Road remained smooth and car remained unobstructed in those checks. Existing twenty mechanics/flow tests passed.

## Lap and driving pass in 1.3.0

A checkered stripe and overhead gantry are rendered at the physical lap boundary. Four numbered turn boards and the back-straight board distinguish sectors. Current/last/PB lap times are visible in the lap HUD, with lap completion messages in the existing feedback dock. Best lap persists locally. A monotonic completed-lap count prevents a bump back across the stripe from counting the same lap twice; crossing time is interpolated within a simulation step.

The optional green line uses a smooth wide-entry, inside-apex, wide-exit path on both bends. Player and rivals share the same line-to-speed function. Cornering costs base speed, and deviation costs more; speed-dependent outward pull requires steering. Rivals choose the ideal line in clear air while respecting occupied lanes. No position-dependent speed changes were added.

Six additional tests cover guide continuity/turn order, line-speed advantage and corner pull, lap timing/PB/no double count, actual game-loop crossing and retry, a steering pilot gaining more distance than coasting into the wall, and a poorly driven leader losing P1 to a clean-driving rival. All 26 tests passed. Desktop/portrait/landscape browser review confirmed the live timer, turn board, green line and functioning LINE toggle. Physical-device handling and human difficulty balance still need player feedback.

## Track-relative handling in 1.4.0
The former permanent outward drift and independently calculated banking angle made the driver repeatedly correct the lane. Neutral steering now follows the local track tangent and settles without forced drift. Corner load affects manual lane changes only. Projection integrates curvature around the player anchor; car tyre contact, banking roll and heading shear derive from the same projected road. No automatic racing-line selection, draft/rival changes or removal of line-speed penalties. Existing touch controls, collision recovery and zoom prevention retained. Regression: neutral lap, boost lane hold, manual steering, wall handling, projection continuity, camera anchor and car surface alignment. Real-device visual feel remains to validate.

## Rigid car presentation in 1.4.1
Operator reported exaggerated car tilt on banked corners. Removed the affine heading shear and compounded camera roll. The displayed cross-slope is reduced to 18% of the prior visual bank (handling bank is unchanged); car sprites remain rigid and track the same projected road at a mild angle. Normal steering, lane holding, racing-line pace and contact spin remain unchanged. Automated real Chromium smoke captures straight, entry, apex and exit with player and rivals; verifies rigid Canvas transforms and bounded roll, and exercises manual steering. Physical tablet visual review still required.
