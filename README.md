# Thin Air

A badminton smash leaves the racket at 565 km/h and lands 17 metres away. Take the air out of the sky and it goes 2.5 kilometres.

**[Open it](https://tringytrongy.github.io/thinair/)** · works on a phone, no install

![Draining the air from the sky while the camera pulls back](media/thinair.gif)

Drag the air slider and the sky, the camera and thirteen sports all move with it. Or leave for Mars, the Moon or Titan.

## The idea

In 2014 Baptiste Texier, Caroline Cohen, David Quéré and Christophe Clanet noticed that a sports field is about as long as its ball can fly, and that drag sets that distance. This page lets you test it by turning the drag off.

With our air, eight of the thirteen fields end within half a field of where a record hit lands. Without it, the order turns upside down. The shuttle, which needs one of the smallest courts, flies furthest of all, because it has the fastest hit and nothing left to stop it.

## How it is worked out

A ball slows by *v*²/*L*, where *L* is its terminal speed squared over *g*. That one length says how far it gets before the air wins: 4.6 m for a shuttle, 235 m for a golf ball. `src/flight.js` steps the flight with fourth-order Runge–Kutta and searches for the angle that carries furthest.

| Check | Result |
|---|---|
| Against an independent solver (SciPy DOP853, tolerance 1e-10) | within 0.2 m on all 13 sports |
| No air: range should be *v*²/*g* at 45° | within 0.1% |
| Energy never rises along a flight | holds |
| A steep fall ends at terminal speed | holds |
| Against the paper's printed ranges | **9 to 44% longer than theirs** |

That last row is not a bug. The printed ranges follow a closed-form approximation, and the tests reproduce it from the formula. It lands short of the full solution. For the one shot the authors filmed, a clear at 58 m/s and 52°, the shuttle came down near 9 m. The approximation gives 7.7 and this model gives 10.2.

## Limits

- Balls are points with quadratic drag. No spin, lift or wind. A real golf ball stays up longer.
- Everything launches from ground level at its best angle. Nobody smashes upwards, so the 17 m is what the air allows, not a shot anyone has played.
- The drag coefficient stays as measured on Earth. On Mars and Titan that is a guess.
- The 565 km/h smash was a [Guinness World Records](https://www.olympics.com/en/news/fastest-badminton-smash-hit-satwiksairaj-rankireddy-india-guinness-world-record) test in a gymnasium by Satwiksairaj Rankireddy in April 2023, not a match shot. The other speeds are from the paper and may have been beaten since.

## Run it

```sh
node serve.js     # http://localhost:4174
npm test          # Node 20 or later, no dependencies
```

## Sources

- Texier, Cohen, Quéré, Clanet, [On the size of sports fields](https://doi.org/10.1088/1367-2630/16/3/033039), New J. Phys. 16 (2014) 033039. Sizes, speeds and terminal speeds.
- Cohen, Darbois Texier, Quéré, Clanet, [The physics of badminton](https://doi.org/10.1088/1367-2630/17/6/063001), New J. Phys. 17 (2015) 063001.

Type is Dela Gothic One and Onest, both under the OFL. Code is MIT. Built with Claude Code.
