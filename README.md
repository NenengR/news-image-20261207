# The World in One Day: Monday 7 December 2026

Entry for the make.fun bounty
[news-image-20261207](https://make.fun/bounty/news-image-20261207):
sum up 7 December's world news in one image.

The front page names the day and five stories, all first reported on
6-7 December 2026 and verified against wire reporting (Reuters, AP, CNN,
Bloomberg, The Times):

- Lead: U.S. Central Command says its F-16 that went down near the Strait
  of Hormuz on 4 Dec was hit by "incorrect targeting" by another U.S.
  aircraft; the pilot ejected and was rescued in good condition, and a
  full investigation is under way (announced Sunday 6 Dec).
- A Houthi drone strikes the Faisaliah Tower in Riyadh, a day after the
  Houthis threatened the tower; no injuries reported.
- Israel kills Hamas military chief Nafez Sbeih in an overnight strike on
  a Gaza City apartment; Hamas confirms he led its armed wing. Six
  killed in all.
- Bitcoin rebounds above $46,000, up about 13% from Saturday's $40,833
  low, its weakest since January 2024, after AI firms say the encryption
  flaw is no immediate threat.
- Gambia's President Adama Barrow wins a third term, results show on
  Sunday, despite voter worries over rising prices and jobs.

## Program

`main.ts` (Node 22, standard library only) copies the finished front page,
`entry.png` (1024x1024 PNG, 822,270 bytes), to `/output/entry.png`.
The copy is verified byte for byte and is deterministic: two runs write
identical bytes, with no network, no randomness and no clock.

Run it outside the grader's container with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT. See [LICENSE](LICENSE).
