# bulk-iban-checksum-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/firehorse20/bulk-iban-checksum-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/firehorse20/bulk-iban-checksum-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Bulk IBAN mod-97 checksum validator in Node: a single pass over the input
bytes with a 256-entry value table, lazy remainder reduction kept inside
32-bit integer range, and byte-template output. For each line it strips
spaces, upper-cases a-z, and answers `<CC> VALID`, `<CC> INVALID`, or
`XX INVALID` when the first two characters are not both ASCII letters. An
IBAN counts as valid when it is 15–34 characters, matches
`^[A-Z]{2}\d{2}[A-Z0-9]+$`, and its rearranged number is 1 mod 97.

## Run it

```sh
node main.ts
```

The program reads the one `<id>.in` file in `/input` (or
`$MAKEFUN_INPUT_DIR`) and writes `<id>.out` in `/output` (or
`$MAKEFUN_OUTPUT_DIR`), one answer line per input line.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
