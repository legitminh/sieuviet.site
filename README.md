# siêw việt

the standalone guide and interactive web demo for the siêw việt vietnamese keyboard.

```sh
pnpm install
pnpm dev
```

the production build is deployed to github pages from `main`.

optional sign-in and per-keyboard shortcut words use Supabase: see [supabase/README.md](supabase/README.md).

## languages and spelling

the interface is written in quốc ngữ, english and chinese. siêw việt text is never written by hand: `src/lib/orthography/orthography.ts` converts the quốc ngữ text by rule, in both directions. put `⟦…⟧` around a word that must stay in quốc ngữ. traditional chinese for the guides comes from `scripts/traditional.py`. after editing the converter, run `pnpm test:orthography` and `pnpm orthography:sync`, which copies it to the keyboard apps and minh.website.
