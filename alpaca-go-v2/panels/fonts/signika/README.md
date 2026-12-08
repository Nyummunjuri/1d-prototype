# Signika variable webfont for Scout Goals

The live game keeps its original static Signika-620 file. This screen mock uses a local CSS alias, Scout Signika, for the same family's real 300–700 weights. The alias does not rename the font's internal family.

- Source family: https://github.com/google/fonts/tree/main/ofl/signika
- Export CSS: https://fonts.googleapis.com/css2?family=Signika:wght@300..700&display=swap
- Unmodified Latin WOFF2: https://fonts.gstatic.com/s/signika/v29/vEFO2_JTCgwQ5ejvMV0Ox_Kg1UwJ0tKfX6bBjM4.woff2
- Copyright 2018 The Signika Project Authors. License: SIL OFL 1.1; see OFL.txt.
- Loaded locally; no Google Fonts request occurs when the mock runs. English game text fits the Latin subset.
- Runtime size: 42,240 bytes, variable weights 300–700.
- The temporary larger TTF was removed; only the runtime WOFF2 and license remain.
