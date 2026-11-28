import { readFile } from "node:fs/promises";
import { join } from "node:path";
import init, { loadDictionaryFromBytes, TokenizerBuilder } from "lindera-wasm";

const AKAR = process.cwd();
const KAMUS = join(AKAR, ".kamus", "unidic");
const baca = (nama) => readFile(join(KAMUS, nama));

await init({
  module_or_path: await readFile(
    join(AKAR, "node_modules", "lindera-wasm", "lindera_wasm_bg.wasm"),
  ),
});

const kamus = loadDictionaryFromBytes(
  await baca("metadata.json"),
  await baca("dict.trie"),
  await baca("dict.valsidx"),
  await baca("dict.vals"),
  await baca("dict.wordsidx"),
  await baca("dict.words"),
  await baca("matrix.mtx"),
  await baca("char_def.bin"),
  await baca("unk.bin"),
);

const tokenizer = new TokenizerBuilder().setDictionaryInstance(kamus).build();

for (const teks of process.argv.slice(2)) {
  console.log(`\n== ${teks} ==`);
  for (const t of tokenizer.tokenize(teks)) {
    console.log(
      `${t.surface}\t[6]${t.details[6] ?? ""}\t[9]${t.details[9] ?? ""}\t[0]${t.details[0]}/${t.details[1]}`,
    );
  }
}
